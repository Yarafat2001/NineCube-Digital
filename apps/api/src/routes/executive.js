import { z } from "zod";
import { withTransaction, writeAuditLog } from "../db/database.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { computeDepartments } from "./ops.js";
import { BUNDLED_TIERS, CUSTOM_SERVICES, MERCHANT_CLUB_DIRECTORY, SAAS_MODULES } from "../shared/catalog.js";
import { buildWorkspaceGuideReply } from "../shared/guide.js";
import { toCsv, uid } from "../utils/security.js";
import { emitOutboxEvent } from "../events/eventBus.js";
import {
  ALLOWED_WEBHOOK_EVENTS,
  WEBHOOK_EVENT_CATALOG,
  buildSampleEventData,
  deliverSingleWebhook,
  generateWebhookSecret,
  maskWebhookSecret,
  serializeWebhookRow,
  validateWebhookUrl
} from "../utils/webhookDispatcher.js";

const txnSchema = z.object({
  entryType: z.enum(["income", "expense"]),
  departmentId: z.string().nullable().optional(),
  category: z.string().trim().min(2).max(60),
  description: z.string().trim().min(2).max(200),
  amountMinor: z.number().int().min(1),
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
});

const clubSchema = z.object({
  businessName: z.string().trim().min(2).max(140),
  tradeRole: z.enum(["Manufacturer", "Supplier / Wholesaler", "Distributor / Retailer", "Importer / Exporter", "Service Provider"]),
  marketFocus: z.string().trim().min(2).max(120),
  primaryInterest: z.string().trim().min(2).max(200),
  annualVolume: z.string().trim().max(80).default("")
});

const asyncIngestSchema = z.object({
  externalEventId: z.string().trim().min(1).max(120).optional(),
  eventType: z.string().trim().min(1).max(80).optional(),
  simulateOrder: z.boolean().optional(),
  payload: z.record(z.unknown()).optional()
}).optional();

const webhookEventEnum = z.string().trim().refine((val) => ALLOWED_WEBHOOK_EVENTS.has(val), {
  message: "Unsupported webhook event type"
});

const webhookCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  targetUrl: z.string().trim().min(10).max(500),
  events: z.array(webhookEventEnum).min(1, "Select at least one order or inventory event").max(20),
  isActive: z.boolean().optional().default(true)
});

const webhookUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  targetUrl: z.string().trim().min(10).max(500).optional(),
  events: z.array(webhookEventEnum).min(1, "Select at least one order or inventory event").max(20).optional(),
  isActive: z.boolean().optional(),
  rotateSecret: z.boolean().optional()
});

const webhookTestSchema = z.object({
  eventType: webhookEventEnum.optional()
}).optional();

export async function buildAttentionAlerts(db, tenantId, precomputedDepts = null) {
  const alerts = [];
  const [depts, lowStockRow, overdueInv, slowShip] = await Promise.all([
    precomputedDepts ? Promise.resolve(precomputedDepts) : computeDepartments(db, tenantId),
    db.prepare("SELECT COUNT(*) AS c FROM products WHERE tenant_id = ? AND stock_qty <= reorder_point").get(tenantId),
    db.prepare("SELECT COUNT(*) AS c, COALESCE(SUM(total_minor),0) AS tot FROM invoices WHERE tenant_id = ? AND status = 'Overdue'").get(tenantId),
    db.prepare("SELECT COUNT(*) AS c, MAX(sla_days) AS max_sla FROM shipments WHERE tenant_id = ? AND sla_days > 2.5").get(tenantId)
  ]);

  for (const d of depts) {
    const pct = d.budgetMinor > 0 ? (d.spentMinor / d.budgetMinor) * 100 : 0;
    if (pct >= 100) {
      alerts.push({ id: `bud-${d.id}`, severity: "critical", title: `${d.name} exceeded monthly budget (${pct.toFixed(0)}%)`, detail: `Spent ${d.spentMinor.toLocaleString()} of ${d.budgetMinor.toLocaleString()} BDT`, actionLabel: "Inspect team", route: "departments", meta: d.id });
    } else if (pct >= 80) {
      alerts.push({ id: `bud-${d.id}`, severity: "warn", title: `${d.name} at ${pct.toFixed(0)}% of budget`, detail: `Remaining headroom: ${d.remainingMinor.toLocaleString()} BDT`, actionLabel: "Inspect team", route: "departments", meta: d.id });
    }
    for (const k of d.kpis) {
      const ratio = k.lowerIsBetter ? (k.target / Math.max(k.actual, 0.0001)) : (k.actual / Math.max(k.target, 0.0001));
      if (ratio < 0.85) {
        alerts.push({ id: `kpi-${d.id}-${k.index}`, severity: "critical", title: `${d.name}: ${k.label} behind target`, detail: `Current ${k.actual} vs goal ${k.lowerIsBetter ? "at most " : ""}${k.target}`, actionLabel: "Update KPI", route: "departments", meta: d.id });
      }
    }
  }

  const lowStock = Number(lowStockRow?.c || 0);
  if (lowStock > 0) {
    alerts.push({ id: "inv-low", severity: "warn", title: `${lowStock} SKU${lowStock > 1 ? "s" : ""} below reorder point`, detail: "Atomic ledger recommends restock PO before weekend demand.", actionLabel: "Open stock", route: "store" });
  }

  const overdueCount = Number(overdueInv?.c || 0);
  const overdueTotal = Number(overdueInv?.tot || 0);
  if (overdueCount > 0) {
    alerts.push({ id: "inv-over", severity: "critical", title: `${overdueCount} overdue invoice (${overdueTotal.toLocaleString()} BDT)`, detail: "Hosted payment link ready to remind customer.", actionLabel: "Open billing", route: "billing" });
  }

  const slowCount = Number(slowShip?.c || 0);
  if (slowCount > 0) {
    alerts.push({ id: "shp-sla", severity: "warn", title: `Courier delivery time rising (${slowShip.max_sla} days)`, detail: "Chattogram route exceeding 2.5-day SLA benchmark.", actionLabel: "Review orders", route: "store" });
  }

  return alerts;
}

export function registerExecutiveRoutes(app, db, eventBus = null, options = {}) {
  const webhookFetch = options.webhookFetch || globalThis.fetch;
  // ---------- MONEY & PROFIT (Owner-only!) ----------
  app.get("/api/finance/summary", { preHandler: requireRole(["Owner"]) }, async (req) => {
    const tid = req.auth.tenantId;
    const [ledgerTotals, recRow, paidRow, entries, deptRows] = await Promise.all([
      db.prepare("SELECT entry_type, COALESCE(SUM(amount_minor),0) AS t FROM ledger_entries WHERE tenant_id = ? GROUP BY entry_type").all(tid),
      db.prepare("SELECT COALESCE(SUM(total_minor),0) AS t FROM invoices WHERE tenant_id = ? AND status IN ('Sent','Overdue')").get(tid),
      db.prepare("SELECT COALESCE(SUM(amount_minor),0) AS t FROM payments WHERE tenant_id = ? AND status = 'Settled'").get(tid),
      db.prepare("SELECT * FROM ledger_entries WHERE tenant_id = ? ORDER BY entry_date DESC, created_at DESC LIMIT 20").all(tid),
      computeDepartments(db, tid)
    ]);

    let salesMinor = 0;
    let expensesMinor = 0;
    for (const row of ledgerTotals) {
      if (row.entry_type === "income") salesMinor = Number(row.t || 0);
      else if (row.entry_type === "expense") expensesMinor = Number(row.t || 0);
    }
    const depts = deptRows.map((d) => ({ id: d.id, name: d.name, spentMinor: d.spentMinor, budgetMinor: d.budgetMinor }));
    const profitMinor = salesMinor - expensesMinor;
    const marginPct = salesMinor > 0 ? (profitMinor / salesMinor) * 100 : 0;

    return {
      salesMinor,
      expensesMinor,
      profitMinor,
      marginPct,
      receivablesMinor: Number(recRow?.t || 0),
      settledPaymentsMinor: Number(paidRow?.t || 0),
      departmentSpend: depts,
      entries
    };
  });

  app.post("/api/finance/transactions", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const parsed = txnSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid transaction fields" });
    const d = parsed.data;
    const id = uid("led");
    const now = new Date().toISOString();
    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        INSERT INTO ledger_entries (id, tenant_id, entry_type, department_id, category, description, currency_code, amount_minor, entry_date, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'BDT', ?, ?, ?, ?)
      `).run(id, req.auth.tenantId, d.entryType, d.departmentId || null, d.category, d.description, d.amountMinor, d.entryDate, req.auth.userId, now);
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "finance.transaction_recorded",
        entityType: "ledger_entry",
        entityId: id,
        after: d
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "finance.transaction_recorded",
        aggregateType: "ledger_entry",
        aggregateId: id,
        idempotencyKey: `fin:${id}`,
        payload: d
      });
    });
    eventBus?.scheduleDrain();
    return reply.code(201).send((await db.prepare("SELECT * FROM ledger_entries WHERE id = ?").get(id)));
  });

  app.get("/api/finance/export.csv", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const rows = (await db.prepare("SELECT * FROM ledger_entries WHERE tenant_id = ? ORDER BY entry_date DESC").all(req.auth.tenantId));
    const csv = toCsv([
      ["Date", "Type", "Department", "Category", "Description", "Currency", "Amount"],
      ...rows.map((r) => [r.entry_date, r.entry_type, r.department_id || "General", r.category, r.description, r.currency_code, r.amount_minor])
    ]);
    return reply.header("Content-Type", "text/csv; charset=utf-8").header("Content-Disposition", 'attachment; filename="ninecube-ledger.csv"').send(csv);
  });

  // ---------- LAYER 3 CONNECTORS HUB (Owner-only) ----------
  app.get("/api/connectors", { preHandler: requireRole(["Owner"]) }, async (req) => {
    const [connectors, recentEvents] = await Promise.all([
      db.prepare("SELECT * FROM connectors WHERE tenant_id = ? ORDER BY provider ASC").all(req.auth.tenantId),
      db.prepare("SELECT * FROM raw_connector_events WHERE tenant_id = ? ORDER BY processed_at DESC LIMIT 12").all(req.auth.tenantId)
    ]);
    return { connectors, recentEvents };
  });

  app.post("/api/connectors/:provider/connect", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const provider = req.params.provider;
    const accountLabel = String(req.body?.accountLabel || `${provider} Live Endpoint`).trim();
    const con = (await db.prepare("SELECT * FROM connectors WHERE tenant_id = ? AND provider = ?").get(req.auth.tenantId, provider));
    if (!con) return reply.code(404).send({ error: "Connector not found" });
    const now = new Date().toISOString();
    (await db.prepare("UPDATE connectors SET status = 'Connected', account_label = ?, last_sync_at = ? WHERE id = ?").run(accountLabel, now, con.id));
    await writeAuditLog(db, {
      tenantId: req.auth.tenantId,
      actorUserId: req.auth.userId,
      actorRole: req.auth.role,
      action: "connector.connected",
      entityType: "connector",
      entityId: con.id,
      after: { provider, accountLabel }
    });
    await eventBus?.publish({
      tenantId: req.auth.tenantId,
      eventType: "connector.connected",
      aggregateType: "connector",
      aggregateId: con.id,
      payload: { provider, accountLabel }
    });
    return { ok: true, status: "Connected" };
  });

  app.post("/api/connectors/:provider/sync", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const provider = req.params.provider;
    const con = (await db.prepare("SELECT * FROM connectors WHERE tenant_id = ? AND provider = ?").get(req.auth.tenantId, provider));
    if (!con) return reply.code(404).send({ error: "Connector not found" });
    if (con.status !== "Connected") return reply.code(400).send({ error: "Connector must be connected before syncing." });

    const externalId = String(req.body?.externalEventId || `${provider.toLowerCase()}_evt_${Date.now()}`);
    const now = new Date().toISOString();
    return withTransaction(db, async (tx) => {
      const lockClause = tx.dialect === "postgres" ? " FOR UPDATE" : "";
      const lockedConnector = await tx.prepare(
        `SELECT * FROM connectors WHERE tenant_id = ? AND provider = ?${lockClause}`
      ).get(req.auth.tenantId, provider);
      if (!lockedConnector) return reply.code(404).send({ error: "Connector not found" });
      if (lockedConnector.status !== "Connected") {
        return reply.code(400).send({ error: "Connector must be connected before syncing." });
      }

      const inserted = await tx.prepare(`
        INSERT INTO raw_connector_events (id, tenant_id, provider, external_event_id, event_type, payload_json, processed_at)
        VALUES (?, ?, ?, ?, 'cce.sync.batch', ?, ?)
        ON CONFLICT (tenant_id, provider, external_event_id) DO NOTHING
      `).run(uid("cevt"), req.auth.tenantId, provider, externalId, JSON.stringify({ provider, syncedAt: now, records: 1 }), now);
      if (inserted.changes === 0) {
        return { ok: true, deduplicated: true, message: "Event already ingested idempotently." };
      }

      await tx.prepare("UPDATE connectors SET last_sync_at = ?, events_synced = events_synced + 1 WHERE id = ?").run(now, lockedConnector.id);

      if (provider === "WooCommerce") {
        if (tx.dialect === "postgres") {
          await tx.prepare("SELECT id FROM tenants WHERE id = ? FOR UPDATE").get(req.auth.tenantId);
        }
        const orderId = uid("ord");
        const cnt = (await tx.prepare("SELECT COUNT(*) AS c FROM orders WHERE tenant_id = ?").get(req.auth.tenantId)).c;
        const orderNumber = `WC-${2040 + cnt}`;
        await tx.prepare(`
          INSERT INTO orders (id, tenant_id, order_number, customer_name, customer_email, channel, status, currency_code, total_minor, payment_status, payment_gateway, items_json, created_at)
          VALUES (?, ?, ?, 'WooCommerce Synced Buyer', 'wc-buyer@example.com', 'WooCommerce', 'Processing', 'BDT', 3800, 'Paid', 'SSLCommerz', ?, ?)
        `).run(orderId, req.auth.tenantId, orderNumber, JSON.stringify([{ sku: "DT-102", name: "Classic Bi-Fold Wallet", qty: 2, price_minor: 1800 }]), now);
        await tx.prepare(`
          INSERT INTO ledger_entries (id, tenant_id, entry_type, department_id, category, description, currency_code, amount_minor, entry_date, reference_id, created_by, created_at)
          VALUES (?, ?, 'income', 'sales', 'WooCommerce Sync', ?, 'BDT', 3800, ?, ?, 'cce_v1', ?)
        `).run(uid("led"), req.auth.tenantId, `CCE v1 synced ${orderNumber}`, now.slice(0, 10), orderId, now);
      }

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "connector.synced",
        entityType: "connector",
        entityId: lockedConnector.id,
        after: { provider, externalId }
      });

      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "connector.synced",
        aggregateType: "connector",
        aggregateId: lockedConnector.id,
        idempotencyKey: `con_sync:${req.auth.tenantId}:${provider}:${externalId}`,
        payload: { provider, externalId }
      });
      eventBus?.scheduleDrain();

      return { ok: true, deduplicated: false, syncedAt: now };
    });
  });

  // Async Event-Driven Connector Webhook Ingestion (202 Accepted + Transactional Outbox)
  app.post("/api/connectors/:provider/ingest", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const provider = req.params.provider;
    const parsed = asyncIngestSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid connector webhook payload", issues: parsed.error.flatten() });
    }
    const body = parsed.data || {};
    const externalId = String(body.externalEventId || `${provider.toLowerCase()}_wh_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    const eventType = String(body.eventType || "cce.webhook.received");
    const now = new Date().toISOString();

    const con = await db.prepare("SELECT * FROM connectors WHERE tenant_id = ? AND provider = ?").get(req.auth.tenantId, provider);
    if (!con) return reply.code(404).send({ error: "Connector not found" });
    if (con.status !== "Connected") return reply.code(400).send({ error: "Connector must be connected before ingesting webhook events." });

    const rawId = uid("cevt");
    const result = await withTransaction(db, async (tx) => {
      const inserted = await tx.prepare(`
        INSERT INTO raw_connector_events (id, tenant_id, provider, external_event_id, event_type, payload_json, processed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (tenant_id, provider, external_event_id) DO NOTHING
      `).run(rawId, req.auth.tenantId, provider, externalId, eventType, JSON.stringify(body.payload || { provider, queuedAt: now }), now);

      if (inserted.changes === 0) {
        return { accepted: true, deduplicated: true, status: "already_ingested", externalEventId: externalId };
      }

      const evt = await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "connector.webhook_received",
        aggregateType: "connector",
        aggregateId: con.id,
        idempotencyKey: `ingest:${req.auth.tenantId}:${provider}:${externalId}`,
        payload: {
          provider,
          externalEventId: externalId,
          rawEventId: rawId,
          webhookEventType: eventType,
          simulateOrder: body.simulateOrder ?? (provider === "WooCommerce"),
          actorUserId: req.auth.userId
        }
      });

      return {
        accepted: true,
        deduplicated: false,
        status: "queued",
        externalEventId: externalId,
        outboxEventId: evt.id
      };
    });

    if (!result.deduplicated) {
      eventBus?.scheduleDrain();
    }
    return reply.code(202).send(result);
  });

  app.post("/api/connectors/:provider/disconnect", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const row = (await db.prepare("SELECT * FROM connectors WHERE tenant_id = ? AND provider = ?").get(req.auth.tenantId, req.params.provider));
    if (!row) return reply.code(404).send({ error: "Connector not found" });
    (await db.prepare("UPDATE connectors SET status = 'Disconnected' WHERE id = ?").run(row.id));
    await writeAuditLog(db, {
      tenantId: req.auth.tenantId,
      actorUserId: req.auth.userId,
      actorRole: req.auth.role,
      action: "connector.disconnected",
      entityType: "connector",
      entityId: row.id,
      before: { status: row.status },
      after: { status: "Disconnected", provider: row.provider }
    });
    await eventBus?.publish({
      tenantId: req.auth.tenantId,
      eventType: "connector.disconnected",
      aggregateType: "connector",
      aggregateId: row.id,
      payload: { provider: row.provider }
    });
    return { ok: true, status: "Disconnected" };
  });

  // ---------- OUTGOING MERCHANT WEBHOOKS (Owner-only) ----------
  app.get("/api/connectors/webhooks", { preHandler: requireRole(["Owner"]) }, async (req) => {
    const tid = req.auth.tenantId;
    const [hooks, deliveries] = await Promise.all([
      db.prepare("SELECT * FROM outgoing_webhooks WHERE tenant_id = ? ORDER BY created_at DESC").all(tid),
      db.prepare(`
        SELECT d.*, w.name AS webhook_name, w.target_url AS target_url
        FROM webhook_deliveries d
        JOIN outgoing_webhooks w ON w.id = d.webhook_id
        WHERE d.tenant_id = ?
        ORDER BY d.created_at DESC
        LIMIT 30
      `).all(tid)
    ]);

    return {
      eventCatalog: WEBHOOK_EVENT_CATALOG,
      webhooks: hooks.map(serializeWebhookRow),
      deliveries: deliveries.map((d) => ({
        id: d.id,
        webhookId: d.webhook_id,
        webhookName: d.webhook_name,
        targetUrl: d.target_url,
        outboxEventId: d.outbox_event_id || null,
        eventType: d.event_type,
        status: d.status,
        httpStatus: d.http_status != null ? Number(d.http_status) : null,
        durationMs: Number(d.duration_ms || 0),
        responseExcerpt: d.response_excerpt || "",
        isTest: Boolean(d.is_test),
        createdAt: d.created_at
      }))
    };
  });

  app.post("/api/connectors/webhooks", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const parsed = webhookCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: parsed.error.issues[0]?.message || "Invalid webhook subscription fields",
        issues: parsed.error.flatten()
      });
    }

    const urlCheck = validateWebhookUrl(parsed.data.targetUrl);
    if (!urlCheck.ok) {
      return reply.code(400).send({ error: urlCheck.error });
    }

    const existingCountRow = await db.prepare("SELECT COUNT(*) AS c FROM outgoing_webhooks WHERE tenant_id = ?").get(req.auth.tenantId);
    if (Number(existingCountRow?.c || 0) >= 25) {
      return reply.code(400).send({ error: "Maximum of 25 outgoing webhook endpoints reached for this workspace." });
    }

    const uniqueEvents = Array.from(new Set(parsed.data.events));
    const signingSecret = generateWebhookSecret();
    const secretPreview = maskWebhookSecret(signingSecret);
    const id = uid("whk");
    const now = new Date().toISOString();

    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        INSERT INTO outgoing_webhooks (
          id, tenant_id, name, target_url, events_json, signing_secret, secret_preview,
          is_active, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        req.auth.tenantId,
        parsed.data.name,
        urlCheck.normalizedUrl,
        JSON.stringify(uniqueEvents),
        signingSecret,
        secretPreview,
        parsed.data.isActive ? 1 : 0,
        now,
        now
      );

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "connector.webhook_created",
        entityType: "outgoing_webhook",
        entityId: id,
        after: { name: parsed.data.name, targetUrl: urlCheck.normalizedUrl, events: uniqueEvents, isActive: parsed.data.isActive }
      });
    });

    const created = await db.prepare("SELECT * FROM outgoing_webhooks WHERE id = ? AND tenant_id = ?").get(id, req.auth.tenantId);
    return reply.code(201).send({
      webhook: serializeWebhookRow(created),
      signingSecret
    });
  });

  app.patch("/api/connectors/webhooks/:id", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const parsed = webhookUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: parsed.error.issues[0]?.message || "Invalid webhook update fields",
        issues: parsed.error.flatten()
      });
    }

    const existing = await db.prepare("SELECT * FROM outgoing_webhooks WHERE id = ? AND tenant_id = ?").get(req.params.id, req.auth.tenantId);
    if (!existing) {
      return reply.code(404).send({ error: "Webhook endpoint not found" });
    }

    const d = parsed.data;
    let nextUrl = existing.target_url;
    if (d.targetUrl !== undefined) {
      const urlCheck = validateWebhookUrl(d.targetUrl);
      if (!urlCheck.ok) {
        return reply.code(400).send({ error: urlCheck.error });
      }
      nextUrl = urlCheck.normalizedUrl;
    }

    const nextName = d.name !== undefined ? d.name : existing.name;
    const nextEventsJson = d.events !== undefined
      ? JSON.stringify(Array.from(new Set(d.events)))
      : existing.events_json;
    const nextIsActive = d.isActive !== undefined ? (d.isActive ? 1 : 0) : existing.is_active;

    let rotatedSecret = null;
    let nextSecret = existing.signing_secret;
    let nextPreview = existing.secret_preview;
    if (d.rotateSecret) {
      rotatedSecret = generateWebhookSecret();
      nextSecret = rotatedSecret;
      nextPreview = maskWebhookSecret(rotatedSecret);
    }

    const now = new Date().toISOString();
    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        UPDATE outgoing_webhooks
        SET name = ?, target_url = ?, events_json = ?, signing_secret = ?, secret_preview = ?, is_active = ?, updated_at = ?
        WHERE id = ? AND tenant_id = ?
      `).run(nextName, nextUrl, nextEventsJson, nextSecret, nextPreview, nextIsActive, now, existing.id, req.auth.tenantId);

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: d.rotateSecret ? "connector.webhook_secret_rotated" : "connector.webhook_updated",
        entityType: "outgoing_webhook",
        entityId: existing.id,
        before: { name: existing.name, targetUrl: existing.target_url, isActive: Boolean(existing.is_active) },
        after: { name: nextName, targetUrl: nextUrl, isActive: Boolean(nextIsActive), rotatedSecret: Boolean(d.rotateSecret) }
      });
    });

    const updated = await db.prepare("SELECT * FROM outgoing_webhooks WHERE id = ? AND tenant_id = ?").get(existing.id, req.auth.tenantId);
    return {
      webhook: serializeWebhookRow(updated),
      ...(rotatedSecret ? { signingSecret: rotatedSecret } : {})
    };
  });

  app.delete("/api/connectors/webhooks/:id", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const existing = await db.prepare("SELECT * FROM outgoing_webhooks WHERE id = ? AND tenant_id = ?").get(req.params.id, req.auth.tenantId);
    if (!existing) {
      return reply.code(404).send({ error: "Webhook endpoint not found" });
    }

    await withTransaction(db, async (tx) => {
      await tx.prepare("DELETE FROM outgoing_webhooks WHERE id = ? AND tenant_id = ?").run(existing.id, req.auth.tenantId);
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "connector.webhook_deleted",
        entityType: "outgoing_webhook",
        entityId: existing.id,
        before: { name: existing.name, targetUrl: existing.target_url }
      });
    });

    return { ok: true, id: existing.id };
  });

  app.post("/api/connectors/webhooks/:id/test", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const parsed = webhookTestSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid test event type" });
    }

    const webhook = await db.prepare("SELECT * FROM outgoing_webhooks WHERE id = ? AND tenant_id = ?").get(req.params.id, req.auth.tenantId);
    if (!webhook) {
      return reply.code(404).send({ error: "Webhook endpoint not found" });
    }

    let subscribed = [];
    try {
      subscribed = JSON.parse(webhook.events_json || "[]");
    } catch {
      subscribed = [];
    }
    const eventType = parsed.data?.eventType || subscribed[0] || "order.placed";
    const sampleData = buildSampleEventData(eventType);

    const delivery = await deliverSingleWebhook(db, webhook, eventType, sampleData, {
      isTest: true,
      fetchImpl: webhookFetch
    });

    await writeAuditLog(db, {
      tenantId: req.auth.tenantId,
      actorUserId: req.auth.userId,
      actorRole: req.auth.role,
      action: "connector.webhook_tested",
      entityType: "outgoing_webhook",
      entityId: webhook.id,
      after: { eventType, status: delivery.status, httpStatus: delivery.httpStatus }
    });

    const updated = await db.prepare("SELECT * FROM outgoing_webhooks WHERE id = ? AND tenant_id = ?").get(webhook.id, req.auth.tenantId);
    return {
      delivery,
      webhook: serializeWebhookRow(updated)
    };
  });

  // ---------- LAYER 4 CMP EXECUTIVE COCKPIT (Owner-only) ----------
  app.get("/api/cmp/overview", { preHandler: requireRole(["Owner"]) }, async (req) => {
    const tid = req.auth.tenantId;
    const [ledgerTotals, ordStats, channels, projects, executiveOrders, depts, shippedRow, projectionRow] = await Promise.all([
      db.prepare("SELECT entry_type, COALESCE(SUM(amount_minor),0) AS t FROM ledger_entries WHERE tenant_id = ? GROUP BY entry_type").all(tid),
      db.prepare(`
        SELECT
          COUNT(*) AS count,
          COALESCE(SUM(total_minor),0) AS gmv,
          COALESCE(SUM(CASE WHEN payment_status = 'Paid' THEN 1 ELSE 0 END), 0) AS paid_count
        FROM orders WHERE tenant_id = ?
      `).get(tid),
      db.prepare(`
        SELECT channel, COUNT(*) AS orders, COALESCE(SUM(total_minor),0) AS revenue_minor
        FROM orders WHERE tenant_id = ? GROUP BY channel ORDER BY revenue_minor DESC
      `).all(tid),
      db.prepare("SELECT * FROM projects WHERE tenant_id = ? ORDER BY created_at DESC").all(tid),
      db.prepare("SELECT * FROM executive_orders WHERE tenant_id = ? ORDER BY created_at DESC").all(tid),
      computeDepartments(db, tid),
      db.prepare("SELECT COUNT(*) AS c FROM shipments WHERE tenant_id = ?").get(tid),
      db.prepare("SELECT * FROM cmp_alert_projections WHERE tenant_id = ?").get(tid)
    ]);

    let alerts = null;
    let projectionMeta = null;
    if (projectionRow?.alerts_json) {
      try {
        const parsedAlerts = JSON.parse(projectionRow.alerts_json);
        if (Array.isArray(parsedAlerts)) {
          alerts = parsedAlerts;
          projectionMeta = {
            source: "cqrs_projection",
            eventSeq: Number(projectionRow.event_seq || 1),
            lastEventType: projectionRow.last_event_type || null,
            updatedAt: projectionRow.updated_at
          };
        }
      } catch {
        alerts = null;
      }
    }

    if (!alerts) {
      alerts = await buildAttentionAlerts(db, tid, depts);
      const now = new Date().toISOString();
      if (eventBus?.upsertCmpProjection) {
        await eventBus.upsertCmpProjection(db, tid, null, "cmp.projection_seeded");
      }
      projectionMeta = {
        source: "computed_and_seeded",
        eventSeq: 1,
        lastEventType: "cmp.projection_seeded",
        updatedAt: now
      };
    }

    let liveSales = 0;
    let expensesMinor = 0;
    for (const row of ledgerTotals) {
      if (row.entry_type === "income") liveSales = Number(row.t || 0);
      else if (row.entry_type === "expense") expensesMinor = Number(row.t || 0);
    }
    const ordersCount = Number(ordStats?.count || 0);
    const totalGmv = Number(ordStats?.gmv || 0);
    const settledOrders = Number(ordStats?.paid_count || 0);
    const shippedOrders = Number(shippedRow?.c || 0);

    // 12-week deterministic trend ending at live revenue
    const weeklyTrend = [
      { week: "W1", revenueMinor: 610000 },
      { week: "W2", revenueMinor: 645000 },
      { week: "W3", revenueMinor: 690000 },
      { week: "W4", revenueMinor: 735000 },
      { week: "W5", revenueMinor: 780000 },
      { week: "W6", revenueMinor: 840000 },
      { week: "W7", revenueMinor: 895000 },
      { week: "W8", revenueMinor: 960000 },
      { week: "W9", revenueMinor: 1040000 },
      { week: "W10", revenueMinor: 1120000 },
      { week: "W11", revenueMinor: 1210000 },
      { week: "W12", revenueMinor: liveSales }
    ];

    return {
      kpis: {
        revenueMinor: liveSales,
        expensesMinor,
        netProfitMinor: liveSales - expensesMinor,
        netMarginPct: liveSales > 0 ? ((liveSales - expensesMinor) / liveSales) * 100 : 0,
        ordersCount,
        aovMinor: ordersCount > 0 ? Math.round(totalGmv / ordersCount) : 0,
        conversionRatePct: 2.18,
        reconciliation: { totalOrders: ordersCount, paidOrders: settledOrders, courierBooked: shippedOrders }
      },
      weeklyTrend,
      channels,
      alerts,
      projectionMeta,
      departments: depts,
      projects,
      executiveOrders
    };
  });

  // ---------- EVENT OUTBOX, DELIVERIES & REAL-TIME SSE STREAM ----------
  app.get("/api/events/outbox", { preHandler: requireRole(["Owner"]) }, async (req) => {
    const tid = req.auth.tenantId;
    const limit = Math.min(Math.max(Number(req.query?.limit) || 25, 1), 100);
    const [events, deliveries, countRows, projection] = await Promise.all([
      db.prepare("SELECT * FROM outbox_events WHERE tenant_id = ? ORDER BY created_at DESC LIMIT ?").all(tid, limit),
      db.prepare(`
        SELECT d.*, e.event_type
        FROM event_deliveries d
        JOIN outbox_events e ON e.id = d.outbox_event_id
        WHERE d.tenant_id = ?
        ORDER BY d.created_at DESC
        LIMIT ?
      `).all(tid, limit * 2),
      db.prepare("SELECT status, COUNT(*) AS c FROM outbox_events WHERE tenant_id = ? GROUP BY status").all(tid),
      db.prepare("SELECT event_seq, last_event_id, last_event_type, updated_at FROM cmp_alert_projections WHERE tenant_id = ?").get(tid)
    ]);

    const counts = { pending: 0, processing: 0, processed: 0, failed: 0 };
    for (const row of countRows) {
      counts[row.status] = Number(row.c || 0);
    }

    return {
      counts,
      projection: projection || null,
      events: events.map((ev) => {
        let payload = {};
        try {
          payload = JSON.parse(ev.payload_json || "{}");
        } catch {
          payload = {};
        }
        return { ...ev, payload };
      }),
      deliveries
    };
  });

  app.post("/api/events/outbox/flush", { preHandler: requireRole(["Owner"]) }, async () => {
    if (!eventBus) return { processed: 0, failed: 0 };
    return eventBus.flushPendingEvents(100);
  });

  app.post("/api/events/outbox/:id/retry", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const ev = await db.prepare("SELECT * FROM outbox_events WHERE id = ? AND tenant_id = ?").get(req.params.id, req.auth.tenantId);
    if (!ev) return reply.code(404).send({ error: "Outbox event not found" });
    const now = new Date().toISOString();
    await db.prepare("UPDATE outbox_events SET status = 'pending', available_at = ?, last_error = NULL WHERE id = ? AND tenant_id = ?")
      .run(now, ev.id, req.auth.tenantId);
    const result = eventBus ? await eventBus.flushPendingEvents(50) : { processed: 0, failed: 0 };
    return { ok: true, ...result };
  });

  app.get("/api/events/stream", { preHandler: requireAuth }, async (req, reply) => {
    reply.hijack();
    reply.raw.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no"
    });
    reply.raw.flushHeaders?.();
    reply.raw.write(`event: connected\ndata: ${JSON.stringify({ ok: true, role: req.auth.role, tenantId: req.auth.tenantId })}\n\n`);

    const send = (payload, eventName = "domain") => {
      if (reply.raw.destroyed || reply.raw.writableEnded) return;
      reply.raw.write(`event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`);
    };
    const close = () => {
      if (!reply.raw.destroyed && !reply.raw.writableEnded) {
        reply.raw.end();
      }
    };

    const unsubscribe = eventBus?.subscribe(req.auth.tenantId, req.auth, send, close);
    req.raw.on("close", () => {
      unsubscribe?.();
    });
  });

  // ---------- MERCHANT CLUB ----------
  app.get("/api/club", { preHandler: requireRole(["Staff", "Owner"]) }, async (req) => {
    const application = (await db.prepare("SELECT * FROM club_applications WHERE tenant_id = ?").get(req.auth.tenantId)) || null;
    return { application, directory: MERCHANT_CLUB_DIRECTORY, membershipFeeBDT: 2500 };
  });

  app.post("/api/club/apply", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const parsed = clubSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid Merchant Club application" });
    const d = parsed.data;
    const now = new Date().toISOString();
    const existing = (await db.prepare("SELECT * FROM club_applications WHERE tenant_id = ?").get(req.auth.tenantId));

    await withTransaction(db, async (tx) => {
      if (existing) {
        await tx.prepare(`
          UPDATE club_applications SET business_name = ?, trade_role = ?, market_focus = ?, primary_interest = ?, annual_volume = ?, updated_at = ?
          WHERE tenant_id = ?
        `).run(d.businessName, d.tradeRole, d.marketFocus, d.primaryInterest, d.annualVolume, now, req.auth.tenantId);
      } else {
        await tx.prepare(`
          INSERT INTO club_applications (id, tenant_id, business_name, trade_role, market_focus, primary_interest, annual_volume, status, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending verification', ?)
        `).run(uid("club"), req.auth.tenantId, d.businessName, d.tradeRole, d.marketFocus, d.primaryInterest, d.annualVolume, now);
      }

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "club.application_saved",
        entityType: "club_application",
        entityId: req.auth.tenantId,
        after: d
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "club.application_saved",
        aggregateType: "club_application",
        aggregateId: req.auth.tenantId,
        payload: d
      });
    });
    eventBus?.scheduleDrain();
    return { application: (await db.prepare("SELECT * FROM club_applications WHERE tenant_id = ?").get(req.auth.tenantId)) };
  });

  app.post("/api/club/verify", { preHandler: requireRole(["Owner"]) }, async (req) => {
    const existing = (await db.prepare("SELECT * FROM club_applications WHERE tenant_id = ?").get(req.auth.tenantId));
    if (!existing) return { ok: false, error: "Submit an application first." };
    await withTransaction(db, async (tx) => {
      await tx.prepare("UPDATE club_applications SET status = 'Verified Member', updated_at = ? WHERE tenant_id = ?").run(new Date().toISOString(), req.auth.tenantId);
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "club.verified",
        entityType: "club_application",
        entityId: existing.id,
        after: { status: "Verified Member" }
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "club.verified",
        aggregateType: "club_application",
        aggregateId: existing.id,
        idempotencyKey: `club_verified:${existing.id}`,
        payload: { status: "Verified Member" }
      });
    });
    eventBus?.scheduleDrain();
    return { application: (await db.prepare("SELECT * FROM club_applications WHERE tenant_id = ?").get(req.auth.tenantId)) };
  });

  // ---------- AUDIT LOGS (Owner-only) ----------
  app.get("/api/audit-logs", { preHandler: requireRole(["Owner"]) }, async (req) => {
    const logs = (await db.prepare("SELECT * FROM audit_logs WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 80").all(req.auth.tenantId));
    return {
      logs: logs.map((l) => ({
        ...l,
        before: l.before_json ? JSON.parse(l.before_json) : null,
        after: l.after_json ? JSON.parse(l.after_json) : null
      }))
    };
  });

  // ---------- ASK THE GUIDE (persisted, live metrics, role-safe actions) ----------
  function parseJsonArray(value) {
    try {
      const parsed = JSON.parse(value || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  app.get("/api/guide/chat", { preHandler: requireAuth }, async (req) => {
    const limit = Math.min(Math.max(Number(req.query?.limit) || 200, 1), 500);
    const messages = (await db.prepare(`
      SELECT * FROM (
        SELECT * FROM guide_messages
        WHERE tenant_id = ? AND user_id = ?
        ORDER BY created_at DESC
        LIMIT ?
      ) AS recent_messages ORDER BY created_at ASC
    `).all(req.auth.tenantId, req.auth.userId, limit));

    return {
      context: {
        role: req.auth.role,
        fullName: req.auth.fullName,
        tenantName: req.auth.businessName,
        planTier: req.auth.planTier
      },
      messages: messages.map((m) => ({
        id: m.id,
        role: m.role,
        text: m.text,
        createdAt: m.created_at,
        actions: parseJsonArray(m.actions_json),
        suggestions: parseJsonArray(m.suggestions_json)
      }))
    };
  });

  app.delete("/api/guide/chat", { preHandler: requireAuth }, async (req) => {
    const result = (await db.prepare("DELETE FROM guide_messages WHERE tenant_id = ? AND user_id = ?").run(req.auth.tenantId, req.auth.userId));
    await writeAuditLog(db, {
      tenantId: req.auth.tenantId,
      actorUserId: req.auth.userId,
      actorRole: req.auth.role,
      action: "guide.conversation_cleared",
      entityType: "guide_conversation",
      entityId: req.auth.userId,
      after: { deleted: result.changes }
    });
    return { ok: true, deleted: result.changes };
  });

  app.post("/api/guide/chat", { preHandler: requireAuth }, async (req, reply) => {
    const text = String(req.body?.text || "").trim();
    if (!text) return reply.code(400).send({ error: "Please enter a question." });
    if (text.length > 1000) return reply.code(400).send({ error: "Please keep the question under 1,000 characters." });

    const now = new Date().toISOString();
    const tid = req.auth.tenantId;
    const role = req.auth.role;
    const userId = req.auth.userId;
    const userEmail = req.auth.email || "";

    const isOwner = role === "Owner";
    const isCustomer = role === "Customer";
    const canSeeStock = ["Owner", "Staff", "Inventory"].includes(role);
    const canSeeMoney = ["Owner", "Staff"].includes(role);
    const canSeeOps = ["Owner", "Staff"].includes(role);

    const [
      stockSummaryRow,
      lowStockSkus,
      orders,
      shipments,
      invoices,
      tickets,
      ledgerTotals,
      settledRow,
      connectors,
      webhookRows,
      webhookDeliveries,
      departments,
      clubApplication,
      auditCountRow,
      latestAuditRow,
      subCountRow,
      reqCountRow
    ] = await Promise.all([
      canSeeStock
        ? db.prepare(`
            SELECT COUNT(*) AS sku_count,
                   COALESCE(SUM(stock_qty), 0) AS total_units,
                   COALESCE(SUM(CASE WHEN stock_qty = 0 THEN 1 ELSE 0 END), 0) AS out_of_stock_count
            FROM products
            WHERE tenant_id = ? AND is_active = 1
          `).get(tid)
        : Promise.resolve(null),
      canSeeStock
        ? db.prepare(`
            SELECT sku, name, stock_qty, reorder_point, price_minor
            FROM products
            WHERE tenant_id = ? AND is_active = 1 AND stock_qty <= reorder_point
            ORDER BY stock_qty ASC
          `).all(tid)
        : Promise.resolve([]),
      isCustomer
        ? db.prepare(`
            SELECT id, order_number, customer_name, channel, status, currency_code, total_minor, payment_status, payment_gateway, created_at
            FROM orders
            WHERE tenant_id = ? AND (customer_id = ? OR LOWER(customer_email) = LOWER(?))
            ORDER BY created_at DESC
          `).all(tid, userId, userEmail)
        : db.prepare(`
            SELECT id, order_number, customer_name, channel, status, currency_code, total_minor, payment_status, payment_gateway, created_at
            FROM orders
            WHERE tenant_id = ?
            ORDER BY created_at DESC
          `).all(tid),
      isCustomer
        ? db.prepare(`
            SELECT s.order_id, s.carrier, s.tracking_code, s.status, s.sla_days
            FROM shipments s
            JOIN orders o ON o.id = s.order_id
            WHERE s.tenant_id = ? AND (o.customer_id = ? OR LOWER(o.customer_email) = LOWER(?))
          `).all(tid, userId, userEmail)
        : db.prepare("SELECT order_id, carrier, tracking_code, status, sla_days FROM shipments WHERE tenant_id = ?").all(tid),
      isCustomer
        ? db.prepare(`
            SELECT invoice_number, customer_name, currency_code, total_minor, status, due_date
            FROM invoices
            WHERE tenant_id = ? AND LOWER(customer_email) = LOWER(?)
            ORDER BY created_at DESC
          `).all(tid, userEmail)
        : canSeeMoney
          ? db.prepare(`
              SELECT invoice_number, customer_name, currency_code, total_minor, status, due_date
              FROM invoices
              WHERE tenant_id = ?
              ORDER BY created_at DESC
            `).all(tid)
          : Promise.resolve([]),
      isCustomer
        ? db.prepare(`
            SELECT ticket_number, customer_name, order_number, subject, status, assigned_to
            FROM tickets
            WHERE tenant_id = ? AND LOWER(customer_email) = LOWER(?)
            ORDER BY created_at DESC
          `).all(tid, userEmail)
        : canSeeOps
          ? db.prepare(`
              SELECT ticket_number, customer_name, order_number, subject, status, assigned_to
              FROM tickets
              WHERE tenant_id = ?
              ORDER BY created_at DESC
            `).all(tid)
          : Promise.resolve([]),
      isOwner
        ? db.prepare("SELECT entry_type, COALESCE(SUM(amount_minor), 0) AS t FROM ledger_entries WHERE tenant_id = ? GROUP BY entry_type").all(tid)
        : Promise.resolve([]),
      isOwner
        ? db.prepare("SELECT COALESCE(SUM(amount_minor), 0) AS t FROM payments WHERE tenant_id = ? AND status = 'Settled'").get(tid)
        : Promise.resolve(null),
      isOwner
        ? db.prepare("SELECT provider, status, account_label, events_synced, last_sync_at FROM connectors WHERE tenant_id = ? ORDER BY provider ASC").all(tid)
        : Promise.resolve([]),
      isOwner
        ? db.prepare("SELECT name, target_url, events_json, is_active FROM outgoing_webhooks WHERE tenant_id = ? ORDER BY created_at DESC").all(tid)
        : Promise.resolve([]),
      isOwner
        ? db.prepare("SELECT status, event_type, created_at FROM webhook_deliveries WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 20").all(tid)
        : Promise.resolve([]),
      canSeeOps
        ? computeDepartments(db, tid)
        : Promise.resolve([]),
      canSeeOps
        ? db.prepare("SELECT * FROM club_applications WHERE tenant_id = ?").get(tid)
        : Promise.resolve(null),
      isOwner
        ? db.prepare("SELECT COUNT(*) AS c FROM audit_logs WHERE tenant_id = ?").get(tid)
        : Promise.resolve(null),
      isOwner
        ? db.prepare("SELECT action, entity_type, actor_role, created_at FROM audit_logs WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 1").get(tid)
        : Promise.resolve(null),
      canSeeOps
        ? db.prepare("SELECT COUNT(*) AS c FROM subscriptions WHERE tenant_id = ?").get(tid)
        : Promise.resolve(null),
      canSeeOps
        ? db.prepare("SELECT COUNT(*) AS c FROM service_requests WHERE tenant_id = ?").get(tid)
        : Promise.resolve(null)
    ]);

    let finance = null;
    let attentionAlerts = [];
    if (isOwner) {
      let salesMinor = 0;
      let expensesMinor = 0;
      for (const row of ledgerTotals) {
        if (row.entry_type === "income") salesMinor = Number(row.t || 0);
        else if (row.entry_type === "expense") expensesMinor = Number(row.t || 0);
      }
      const profitMinor = salesMinor - expensesMinor;
      const marginPct = salesMinor > 0 ? (profitMinor / salesMinor) * 100 : 0;
      finance = {
        salesMinor,
        expensesMinor,
        profitMinor,
        marginPct,
        settledPaymentsMinor: Number(settledRow?.t || 0)
      };
      attentionAlerts = await buildAttentionAlerts(db, tid, departments);
    }

    const webhooks = webhookRows.map((w) => ({
      name: w.name,
      targetUrl: w.target_url,
      events: parseJsonArray(w.events_json),
      is_active: Boolean(w.is_active)
    }));

    (await db.prepare(`
      INSERT INTO guide_messages (id, tenant_id, user_id, role, text, actions_json, suggestions_json, created_at)
      VALUES (?, ?, ?, 'user', ?, '[]', '[]', ?)
    `).run(uid("gmsg"), tid, userId, text, now));

    const payload = buildWorkspaceGuideReply({
      text,
      role,
      fullName: req.auth.fullName,
      tenantName: req.auth.businessName,
      planTier: req.auth.planTier,
      defaultCurrency: req.auth.defaultCurrency,
      storeStatus: req.auth.storeStatus,
      isSandbox: req.auth.isSandbox,
      stockSummary: {
        skuCount: Number(stockSummaryRow?.sku_count || 0),
        totalUnits: Number(stockSummaryRow?.total_units || 0),
        outOfStockCount: Number(stockSummaryRow?.out_of_stock_count || 0)
      },
      lowStockSkus,
      orders,
      shipments,
      invoices,
      tickets,
      finance,
      attentionAlerts,
      connectors,
      webhooks,
      webhookDeliveries,
      departments,
      clubApplication: clubApplication || null,
      clubDirectory: canSeeOps ? MERCHANT_CLUB_DIRECTORY : [],
      auditStats: isOwner
        ? { count: Number(auditCountRow?.c || 0), latest: latestAuditRow || null }
        : null,
      catalog: canSeeOps
        ? { bundles: BUNDLED_TIERS, saas: SAAS_MODULES, custom: CUSTOM_SERVICES }
        : {},
      subscriptionsCount: Number(subCountRow?.c || 0),
      serviceRequestsCount: Number(reqCountRow?.c || 0)
    });

    const botTime = new Date(Date.now() + 5).toISOString();
    (await db.prepare(`
      INSERT INTO guide_messages (id, tenant_id, user_id, role, text, actions_json, suggestions_json, created_at)
      VALUES (?, ?, ?, 'bot', ?, ?, ?, ?)
    `).run(uid("gmsg"), tid, userId, payload.text, JSON.stringify(payload.actions), JSON.stringify(payload.suggestions), botTime));

    return {
      ok: true,
      reply: {
        role: "bot",
        text: payload.text,
        actions: payload.actions,
        suggestions: payload.suggestions,
        intent: payload.intent
      }
    };
  });
}
