import crypto from "node:crypto";
import { z } from "zod";
import { withTransaction, writeAuditLog } from "../db/database.js";
import { requireRole, requireAuth } from "../middleware/auth.js";
import { resolveMerchantEntitlements } from "../shared/profiles.js";
import { BUNDLED_TIERS } from "../shared/catalog.js";
import { toCsv, uid } from "../utils/security.js";
import { emitOutboxEvent } from "../events/eventBus.js";
import {
  PLATFORM_ADMIN_TENANT_ID,
  addMonthsIso,
  computeRenewalHealth,
  cycleFromMonths,
  daysUntil,
  requirePlatformAdmin
} from "../utils/subscriptionBilling.js";

const PLAN_TIER_IDS = ["Starter", "Growth", "Professional", "Enterprise"];
const STORE_STATUSES = ["Live", "Trial", "Past Due", "Suspended"];
const SUB_STATUSES = ["Active", "Selected", "Pending payment", "Past due", "Suspended", "Cancelled"];
const REQUEST_STATUSES = ["Submitted", "In Review", "Walkthrough Scheduled", "Quoted", "Completed", "Declined", "Closed"];
const BILLING_CYCLES = ["monthly", "quarterly", "annual"];

const TIER_PRICE_MAP = Object.fromEntries(
  BUNDLED_TIERS.map((t) => [t.id, Number(t.monthlyMinorBDT || 0)])
);

function extractExternalUrl(tenant) {
  if (!tenant) return null;
  const notes = String(tenant.notes || "");
  const match = notes.match(/https?:\/\/[^\s)]+/i);
  if (match) return match[0];
  if (tenant.id === "ten_rexyl_textile" || tenant.slug === "rexyl-textile") {
    return "https://rexyl-sourcing-desk.onrender.com/";
  }
  return null;
}

function serializeSubscription(row, invoiceMap = new Map()) {
  const inv = row.invoice_id ? invoiceMap.get(row.invoice_id) : null;
  const d = daysUntil(row.renews_at);
  return {
    id: row.id,
    tenantId: row.tenant_id,
    solutionId: row.solution_id,
    solutionName: row.solution_name,
    planName: row.plan_name,
    currencyCode: row.currency_code || "BDT",
    priceMinor: Number(row.price_minor || 0),
    preferredMethod: row.preferred_method || "Bank transfer",
    status: row.status || "Selected",
    billingCycle: row.billing_cycle || "monthly",
    renewsAt: row.renews_at || null,
    lastRenewedAt: row.last_renewed_at || null,
    autoRenew: Boolean(row.auto_renew),
    invoiceId: row.invoice_id || null,
    invoiceNumber: inv?.invoice_number || null,
    invoiceStatus: inv?.status || null,
    payToken: inv?.pay_token || null,
    hasPendingInvoice: Boolean(inv && (inv.status === "Sent" || inv.status === "Overdue")),
    daysUntilRenewal: d,
    renewalHealth: computeRenewalHealth(row.status, row.renews_at),
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at
  };
}

async function createRenewalInvoice(tx, { tenantId, customerName, customerEmail, itemName, months, monthlyPriceMinor, totalMinor, note }) {
  const invId = uid("inv");
  const today = new Date();
  const issueDate = today.toISOString().slice(0, 10);
  const dueDate = new Date(today.getTime() + 7 * 86400 * 1000).toISOString().slice(0, 10);
  const payToken = `pt_${crypto.randomBytes(6).toString("hex")}`;
  const invNumber = `INV-RNW-${String(Date.now()).slice(-6)}`;
  const lineItems = [
    {
      description: `${itemName} (${months} month${months > 1 ? "s" : ""} renewal)`,
      qty: months,
      unitPriceMinor: monthlyPriceMinor
    }
  ];

  await tx.prepare(`
    INSERT INTO invoices (
      id, tenant_id, invoice_number, pay_token, order_id, customer_name, customer_email,
      customer_address, currency_code, subtotal_minor, discount_minor, tax_rate_bps,
      tax_minor, total_minor, status, issue_date, due_date, line_items_json, note, created_at
    )
    VALUES (?, ?, ?, ?, NULL, ?, ?, '', 'BDT', ?, 0, 0, 0, ?, 'Sent', ?, ?, ?, ?, ?)
  `).run(
    invId,
    tenantId,
    invNumber,
    payToken,
    customerName || "Registered Merchant",
    customerEmail || "",
    totalMinor,
    totalMinor,
    issueDate,
    dueDate,
    JSON.stringify(lineItems),
    note || `Service renewal invoice (${months} mo)`,
    today.toISOString()
  );

  return { id: invId, invoiceNumber: invNumber, payToken, totalMinor, status: "Sent" };
}

const subRenewSchema = z.object({
  months: z.union([z.literal(1), z.literal(3), z.literal(12)]).default(1),
  preferredMethod: z.string().trim().min(2).max(60).optional(),
  generateInvoice: z.boolean().optional().default(true)
});

const subPatchSchema = z.object({
  autoRenew: z.boolean().optional(),
  preferredMethod: z.string().trim().min(2).max(60).optional(),
  billingCycle: z.enum(BILLING_CYCLES).optional(),
  status: z.enum(SUB_STATUSES).optional()
});

const merchantPatchSchema = z.object({
  planTier: z.enum(PLAN_TIER_IDS).optional(),
  storeStatus: z.enum(STORE_STATUSES).optional(),
  renewsAt: z.string().nullable().optional(),
  notes: z.string().max(1000).optional()
});

const merchantRenewSchema = z.object({
  planTier: z.enum(PLAN_TIER_IDS).optional(),
  months: z.union([z.literal(1), z.literal(3), z.literal(12)]).default(1),
  preferredMethod: z.string().trim().min(2).max(60).default("Bank transfer"),
  mode: z.enum(["activate_paid", "issue_invoice"]).default("activate_paid"),
  note: z.string().max(300).optional()
});

const requestStatusSchema = z.object({
  status: z.enum(REQUEST_STATUSES).optional(),
  leadStage: z.enum(["New", "Contacted", "Demo", "Proposal", "Won", "Lost"]).optional(),
  assignedTo: z.string().trim().max(120).nullable().optional(),
  followUpAt: z.string().nullable().optional(),
  lostReason: z.string().max(300).nullable().optional()
});

export function registerMerchantRoutes(app, db, eventBus = null) {
  // ---------- DYNAMIC ENTITLEMENTS & BUSINESS PROFILE (Any authenticated tenant) ----------
  app.get("/api/merchant/entitlements", { preHandler: requireAuth }, async (req) => {
    const [tenant, subRows] = await Promise.all([
      db.prepare("SELECT * FROM tenants WHERE id = ?").get(req.auth.tenantId),
      db.prepare("SELECT solution_id, status FROM subscriptions WHERE tenant_id = ?").all(req.auth.tenantId)
    ]);
    return {
      entitlements: resolveMerchantEntitlements({
        tenant: tenant || req.auth,
        subscriptions: subRows,
        role: req.auth.role,
        departmentId: req.auth.departmentId || null
      })
    };
  });

  // ---------- MERCHANT SELF-SERVICE: MY SUBSCRIPTIONS & RENEWALS ----------
  app.get("/api/subscriptions", { preHandler: requireRole(["Staff", "Owner"]) }, async (req) => {
    const tid = req.auth.tenantId;
    const [tenant, subRows, reqRows, invRows] = await Promise.all([
      db.prepare("SELECT id, slug, business_name, business_type, stage, default_currency, plan_tier, store_status, renews_at, notes, created_at FROM tenants WHERE id = ?").get(tid),
      db.prepare("SELECT * FROM subscriptions WHERE tenant_id = ? ORDER BY created_at DESC").all(tid),
      db.prepare("SELECT * FROM service_requests WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 30").all(tid),
      db.prepare("SELECT id, invoice_number, pay_token, status, total_minor FROM invoices WHERE tenant_id = ?").all(tid)
    ]);

    const invoiceMap = new Map(invRows.map((i) => [i.id, i]));
    const subscriptions = subRows.map((r) => serializeSubscription(r, invoiceMap));

    return {
      tenant: tenant
        ? {
            id: tenant.id,
            slug: tenant.slug,
            businessName: tenant.business_name,
            businessType: tenant.business_type,
            stage: tenant.stage,
            defaultCurrency: tenant.default_currency,
            planTier: tenant.plan_tier,
            storeStatus: tenant.store_status,
            renewsAt: tenant.renews_at || null,
            externalUrl: extractExternalUrl(tenant),
            daysUntilRenewal: daysUntil(tenant.renews_at),
            renewalHealth: computeRenewalHealth(tenant.store_status === "Live" ? "Active" : tenant.store_status, tenant.renews_at),
            monthlyRateMinor: TIER_PRICE_MAP[tenant.plan_tier] ?? 0,
            createdAt: tenant.created_at
          }
        : null,
      subscriptions,
      serviceRequests: reqRows
    };
  });

  // Ensures merchants with zero subscription rows (e.g., legacy DB) can initiate a plan renewal invoice cleanly
  app.post("/api/subscriptions/plan/renew", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const parsed = subRenewSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid renewal request", issues: parsed.error.flatten() });
    }
    const tid = req.auth.tenantId;
    const tenant = await db.prepare("SELECT * FROM tenants WHERE id = ?").get(tid);
    if (!tenant) return reply.code(404).send({ error: "Tenant not found." });

    const planTier = tenant.plan_tier || "Professional";
    const monthlyRate = TIER_PRICE_MAP[planTier] ?? 0;
    const { months, preferredMethod } = parsed.data;
    const totalMinor = monthlyRate * months;
    const billingCycle = cycleFromMonths(months);
    const now = new Date().toISOString();

    let createdInvoice = null;
    let subId = null;

    const existingBundle = await db.prepare(`
      SELECT * FROM subscriptions WHERE tenant_id = ? AND solution_id LIKE 'bundle_%' ORDER BY created_at DESC LIMIT 1
    `).get(tid);

    if (existingBundle?.invoice_id) {
      const openInv = await db.prepare("SELECT id, invoice_number, pay_token, status FROM invoices WHERE id = ? AND tenant_id = ?").get(existingBundle.invoice_id, tid);
      if (openInv && (openInv.status === "Sent" || openInv.status === "Overdue")) {
        return reply.code(409).send({
          error: `Invoice ${openInv.invoice_number} is already awaiting payment. Settle or void it before creating another.`,
          invoice: openInv
        });
      }
    }

    await withTransaction(db, async (tx) => {
      if (totalMinor > 0) {
        createdInvoice = await createRenewalInvoice(tx, {
          tenantId: tid,
          customerName: tenant.business_name,
          customerEmail: req.auth.email,
          itemName: `NineCube ${planTier} Bundle`,
          months,
          monthlyPriceMinor: monthlyRate,
          totalMinor,
          note: `Plan renewal (${months} mo) · ${preferredMethod || "SSLCommerz"}`
        });
      }

      if (existingBundle) {
        subId = existingBundle.id;
        await tx.prepare(`
          UPDATE subscriptions
          SET status = ?, billing_cycle = ?, preferred_method = ?, invoice_id = COALESCE(?, invoice_id), updated_at = ?
          WHERE id = ? AND tenant_id = ?
        `).run(createdInvoice ? "Pending payment" : "Active", billingCycle, preferredMethod || existingBundle.preferred_method, createdInvoice?.id || null, now, subId, tid);
      } else {
        subId = uid("sub");
        await tx.prepare(`
          INSERT INTO subscriptions (
            id, tenant_id, solution_id, solution_name, plan_name, currency_code, price_minor,
            preferred_method, status, billing_cycle, renews_at, auto_renew, invoice_id, created_at, updated_at
          )
          VALUES (?, ?, ?, ?, ?, 'BDT', ?, ?, ?, ?, ?, 1, ?, ?, ?)
        `).run(
          subId,
          tid,
          `bundle_${planTier}`,
          `NineCube ${planTier} Bundle`,
          planTier,
          monthlyRate,
          preferredMethod || "SSLCommerz",
          createdInvoice ? "Pending payment" : "Active",
          billingCycle,
          tenant.renews_at || now,
          createdInvoice?.id || null,
          now,
          now
        );
      }

      await writeAuditLog(tx, {
        tenantId: tid,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "subscription.renewal_invoiced",
        entityType: "subscription",
        entityId: subId,
        after: { planTier, months, totalMinor, invoiceId: createdInvoice?.id || null }
      });
    });

    const updated = await db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(subId);
    const invMap = new Map();
    if (createdInvoice) {
      invMap.set(createdInvoice.id, {
        id: createdInvoice.id,
        invoice_number: createdInvoice.invoiceNumber,
        pay_token: createdInvoice.payToken,
        status: createdInvoice.status
      });
    }
    return reply.code(201).send({
      subscription: serializeSubscription(updated, invMap),
      invoice: createdInvoice
    });
  });

  app.patch("/api/subscriptions/:id", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    if (req.auth.role === "Staff" && req.auth.departmentId && req.auth.departmentId !== "finance") {
      return reply.code(403).send({ error: "Only Owner or Finance staff can modify subscription settings." });
    }
    const parsed = subPatchSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid subscription update payload", issues: parsed.error.flatten() });
    }
    const existing = await db.prepare("SELECT * FROM subscriptions WHERE id = ? AND tenant_id = ?").get(req.params.id, req.auth.tenantId);
    if (!existing) return reply.code(404).send({ error: "Subscription not found." });

    const nextAutoRenew = parsed.data.autoRenew !== undefined ? (parsed.data.autoRenew ? 1 : 0) : existing.auto_renew;
    const nextMethod = parsed.data.preferredMethod ?? existing.preferred_method;
    const nextCycle = parsed.data.billingCycle ?? existing.billing_cycle ?? "monthly";
    const nextStatus = parsed.data.status ?? existing.status;
    const now = new Date().toISOString();

    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        UPDATE subscriptions
        SET auto_renew = ?, preferred_method = ?, billing_cycle = ?, status = ?, updated_at = ?
        WHERE id = ? AND tenant_id = ?
      `).run(nextAutoRenew, nextMethod, nextCycle, nextStatus, now, existing.id, req.auth.tenantId);

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "subscription.updated",
        entityType: "subscription",
        entityId: existing.id,
        before: { status: existing.status, autoRenew: Boolean(existing.auto_renew), preferredMethod: existing.preferred_method },
        after: { status: nextStatus, autoRenew: Boolean(nextAutoRenew), preferredMethod: nextMethod, billingCycle: nextCycle }
      });
    });

    const updated = await db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(existing.id);
    return { subscription: serializeSubscription(updated) };
  });

  app.post("/api/subscriptions/:id/renew", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    if (req.auth.role === "Staff" && req.auth.departmentId && req.auth.departmentId !== "finance") {
      return reply.code(403).send({ error: "Only Owner or Finance staff can initiate service renewals." });
    }
    const parsed = subRenewSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid renewal request", issues: parsed.error.flatten() });
    }
    const existing = await db.prepare("SELECT * FROM subscriptions WHERE id = ? AND tenant_id = ?").get(req.params.id, req.auth.tenantId);
    if (!existing) return reply.code(404).send({ error: "Subscription not found." });

    // Prevent duplicate unpaid renewal invoices for the same subscription
    if (existing.invoice_id) {
      const openInv = await db.prepare("SELECT id, invoice_number, pay_token, status FROM invoices WHERE id = ? AND tenant_id = ?").get(existing.invoice_id, req.auth.tenantId);
      if (openInv && (openInv.status === "Sent" || openInv.status === "Overdue")) {
        return reply.code(409).send({
          error: `Invoice ${openInv.invoice_number} is already awaiting payment. Settle or void it before creating another.`,
          invoice: openInv
        });
      }
    }

    const { months, preferredMethod, generateInvoice } = parsed.data;
    const billingCycle = cycleFromMonths(months);
    const now = new Date().toISOString();
    const monthlyRate = Number(existing.price_minor || 0);
    const totalMinor = monthlyRate * months;
    let createdInvoice = null;

    await withTransaction(db, async (tx) => {
      if (generateInvoice && totalMinor > 0) {
        createdInvoice = await createRenewalInvoice(tx, {
          tenantId: req.auth.tenantId,
          customerName: req.auth.businessName || req.auth.fullName,
          customerEmail: req.auth.email,
          itemName: `${existing.solution_name} (${existing.plan_name})`,
          months,
          monthlyPriceMinor: monthlyRate,
          totalMinor,
          note: `Renewal for ${existing.solution_name} · ${preferredMethod || existing.preferred_method}`
        });

        // Keep existing renews_at untouched until the invoice is actually paid!
        await tx.prepare(`
          UPDATE subscriptions
          SET status = 'Pending payment', billing_cycle = ?, preferred_method = ?, invoice_id = ?, updated_at = ?
          WHERE id = ? AND tenant_id = ?
        `).run(billingCycle, preferredMethod || existing.preferred_method, createdInvoice.id, now, existing.id, req.auth.tenantId);
      } else {
        const nextRenewsAt = addMonthsIso(existing.renews_at, months);
        await tx.prepare(`
          UPDATE subscriptions
          SET status = 'Active', billing_cycle = ?, preferred_method = ?, renews_at = ?, last_renewed_at = ?, updated_at = ?
          WHERE id = ? AND tenant_id = ?
        `).run(billingCycle, preferredMethod || existing.preferred_method, nextRenewsAt, now, now, existing.id, req.auth.tenantId);

        if (existing.solution_id.startsWith("bundle_")) {
          await tx.prepare("UPDATE tenants SET renews_at = ?, store_status = 'Live' WHERE id = ?").run(nextRenewsAt, req.auth.tenantId);
        }
      }

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: createdInvoice ? "subscription.renewal_invoiced" : "subscription.renewed",
        entityType: "subscription",
        entityId: existing.id,
        before: { renewsAt: existing.renews_at, status: existing.status },
        after: { months, billingCycle, invoiceId: createdInvoice?.id || null, totalMinor }
      });

      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "subscription.renewed",
        aggregateType: "subscription",
        aggregateId: existing.id,
        idempotencyKey: `sub_renew:${existing.id}:${Date.now()}`,
        payload: { solutionName: existing.solution_name, months, totalMinor, awaitingPayment: Boolean(createdInvoice) }
      });
    });

    eventBus?.scheduleDrain();
    const updated = await db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(existing.id);
    const invMap = new Map();
    if (createdInvoice) {
      invMap.set(createdInvoice.id, {
        id: createdInvoice.id,
        invoice_number: createdInvoice.invoiceNumber,
        pay_token: createdInvoice.payToken,
        status: createdInvoice.status
      });
    }
    return reply.send({
      subscription: serializeSubscription(updated, invMap),
      invoice: createdInvoice
    });
  });

  // ---------- ADMIN MERCHANT MANAGEMENT PANEL (Platform Admin only!) ----------
  app.get("/api/admin/merchants", { preHandler: requirePlatformAdmin }, async (req) => {
    const search = String(req.query?.search || "").trim().toLowerCase();
    const statusFilter = String(req.query?.status || "").trim();
    const planFilter = String(req.query?.plan || "").trim();

    const [tenantRows, ownerRows, subRows, reqRows, sandboxRow, outboxRows, unpaidInvRow] = await Promise.all([
      db.prepare("SELECT * FROM tenants WHERE is_sandbox = 0 AND id != ? ORDER BY created_at DESC").all(PLATFORM_ADMIN_TENANT_ID),
      db.prepare(`
        SELECT m.tenant_id, u.id AS user_id, u.full_name, u.email, u.phone
        FROM memberships m
        JOIN users u ON u.id = m.user_id
        WHERE m.role = 'Owner'
        ORDER BY m.created_at ASC
      `).all(),
      db.prepare("SELECT * FROM subscriptions ORDER BY created_at DESC").all(),
      db.prepare("SELECT * FROM service_requests ORDER BY created_at DESC").all(),
      db.prepare("SELECT COUNT(*) AS c FROM tenants WHERE is_sandbox = 1").get(),
      db.prepare("SELECT status, COUNT(*) AS c FROM outbox_events GROUP BY status").all(),
      db.prepare("SELECT COUNT(*) AS c, COALESCE(SUM(total_minor), 0) AS tot FROM invoices WHERE status IN ('Sent','Overdue')").get()
    ]);

    const outboxCounts = { pending: 0, processing: 0, processed: 0, failed: 0 };
    for (const r of outboxRows) {
      if (r.status in outboxCounts) outboxCounts[r.status] = Number(r.c || 0);
    }

    const ownerByTenant = new Map();
    for (const o of ownerRows) {
      if (!ownerByTenant.has(o.tenant_id)) ownerByTenant.set(o.tenant_id, o);
    }

    const subsByTenant = new Map();
    for (const s of subRows) {
      if (!subsByTenant.has(s.tenant_id)) subsByTenant.set(s.tenant_id, []);
      subsByTenant.get(s.tenant_id).push(s);
    }

    const reqsByTenant = new Map();
    for (const r of reqRows) {
      if (!r.tenant_id) continue;
      if (!reqsByTenant.has(r.tenant_id)) reqsByTenant.set(r.tenant_id, []);
      reqsByTenant.get(r.tenant_id).push(r);
    }

    let totalMrrMinor = 0;
    let activeCount = 0;
    let expiringSoonCount = 0;
    let pastDueCount = 0;

    const allMerchants = tenantRows.map((t) => {
      const owner = ownerByTenant.get(t.id) || null;
      const tSubs = subsByTenant.get(t.id) || [];
      const activeSubs = tSubs.filter((s) => s.status === "Active" || s.status === "Pending payment");
      const tReqs = reqsByTenant.get(t.id) || [];
      const openReqs = tReqs.filter((r) => r.status === "Submitted" || r.status === "In review" || r.status === "Quoted");

      const subMrr = activeSubs.reduce((sum, s) => sum + Number(s.price_minor || 0), 0);
      const mrrMinor = subMrr > 0 ? subMrr : (t.store_status === "Live" ? (TIER_PRICE_MAP[t.plan_tier] ?? 0) : 0);

      const d = daysUntil(t.renews_at);
      const health = computeRenewalHealth(t.store_status === "Live" ? "Active" : t.store_status, t.renews_at);

      if (t.store_status === "Live") activeCount += 1;
      if (t.store_status === "Past Due" || t.store_status === "Suspended" || health === "expired") pastDueCount += 1;
      if (health === "expiring_soon") expiringSoonCount += 1;
      if (t.store_status === "Live" || t.store_status === "Trial") totalMrrMinor += mrrMinor;

      return {
        id: t.id,
        slug: t.slug,
        businessName: t.business_name,
        businessType: t.business_type,
        stage: t.stage,
        planTier: t.plan_tier,
        storeStatus: t.store_status,
        defaultCurrency: t.default_currency || "BDT",
        renewsAt: t.renews_at || null,
        externalUrl: extractExternalUrl(t),
        daysUntilRenewal: d,
        renewalHealth: health,
        notes: t.notes || "",
        createdAt: t.created_at,
        owner: owner
          ? { userId: owner.user_id, fullName: owner.full_name, email: owner.email, phone: owner.phone }
          : null,
        totalSubscriptions: tSubs.length,
        activeSubscriptions: activeSubs.length,
        openServiceRequests: openReqs.length,
        mrrMinor
      };
    });

    const filtered = allMerchants.filter((m) => {
      if (statusFilter === "Expiring") {
        if (m.renewalHealth !== "expiring_soon") return false;
      } else if (statusFilter && statusFilter !== "All" && m.storeStatus !== statusFilter) {
        return false;
      }
      if (planFilter && planFilter !== "All" && m.planTier !== planFilter) return false;
      if (search) {
        const hay = `${m.businessName} ${m.slug} ${m.owner?.fullName || ""} ${m.owner?.email || ""} ${m.owner?.phone || ""}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const pendingRequests = reqRows.filter((r) => r.status === "Submitted" || r.status === "In review" || r.status === "Quoted").length;

    return {
      summary: {
        totalMerchants: allMerchants.length,
        activeMerchants: activeCount,
        expiringSoon: expiringSoonCount,
        pastDue: pastDueCount,
        mrrMinor: totalMrrMinor,
        pendingRequests
      },
      systemHealth: {
        dbEngine: db.dialect === "postgres" ? "PostgreSQL" : "SQLite",
        outboxPending: outboxCounts.pending + outboxCounts.processing,
        outboxFailed: outboxCounts.failed,
        outboxProcessed: outboxCounts.processed,
        sandboxTenants: Number(sandboxRow?.c || 0),
        unpaidInvoicesCount: Number(unpaidInvRow?.c || 0),
        unpaidInvoicesMinor: Number(unpaidInvRow?.tot || 0),
        uptimeSeconds: Math.round(process.uptime())
      },
      merchants: filtered,
      serviceRequests: reqRows.slice(0, 50)
    };
  });

  app.get("/api/admin/merchants/export.csv", { preHandler: requirePlatformAdmin }, async (_req, reply) => {
    const [tenantRows, ownerRows, subRows] = await Promise.all([
      db.prepare("SELECT * FROM tenants WHERE is_sandbox = 0 AND id != ? ORDER BY created_at DESC").all(PLATFORM_ADMIN_TENANT_ID),
      db.prepare(`
        SELECT m.tenant_id, u.full_name, u.email, u.phone
        FROM memberships m JOIN users u ON u.id = m.user_id
        WHERE m.role = 'Owner' ORDER BY m.created_at ASC
      `).all(),
      db.prepare("SELECT tenant_id, price_minor, status FROM subscriptions").all()
    ]);

    const ownerByTenant = new Map();
    for (const o of ownerRows) {
      if (!ownerByTenant.has(o.tenant_id)) ownerByTenant.set(o.tenant_id, o);
    }
    const mrrByTenant = new Map();
    for (const s of subRows) {
      if (s.status === "Active" || s.status === "Pending payment") {
        mrrByTenant.set(s.tenant_id, (mrrByTenant.get(s.tenant_id) || 0) + Number(s.price_minor || 0));
      }
    }

    const csv = toCsv(
      ["Business Name", "Slug", "Owner Name", "Owner Email", "Phone", "Plan Tier", "Status", "Renews At", "Days Left", "MRR (BDT)", "Created At"],
      tenantRows.map((t) => {
        const owner = ownerByTenant.get(t.id);
        const subMrr = mrrByTenant.get(t.id) || 0;
        const mrr = subMrr > 0 ? subMrr : (t.store_status === "Live" ? (TIER_PRICE_MAP[t.plan_tier] ?? 0) : 0);
        return [
          t.business_name,
          t.slug,
          owner?.full_name || "",
          owner?.email || "",
          owner?.phone || "",
          t.plan_tier,
          t.store_status,
          t.renews_at ? String(t.renews_at).slice(0, 10) : "",
          daysUntil(t.renews_at) ?? "",
          mrr,
          String(t.created_at || "").slice(0, 10)
        ];
      })
    );
    reply.header("Content-Type", "text/csv; charset=utf-8");
    reply.header("Content-Disposition", 'attachment; filename="ninecube-merchants.csv"');
    return csv;
  });

  app.get("/api/admin/merchants/:tenantId", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const tid = req.params.tenantId;
    const tenant = await db.prepare("SELECT * FROM tenants WHERE id = ? AND is_sandbox = 0").get(tid);
    if (!tenant) return reply.code(404).send({ error: "Merchant tenant not found." });

    const [members, subRows, invRows, reqRows, auditRows] = await Promise.all([
      db.prepare(`
        SELECT m.role, m.department_id, m.created_at, u.id AS user_id, u.full_name, u.email, u.phone
        FROM memberships m
        JOIN users u ON u.id = m.user_id
        WHERE m.tenant_id = ?
        ORDER BY m.created_at ASC
      `).all(tid),
      db.prepare("SELECT * FROM subscriptions WHERE tenant_id = ? ORDER BY created_at DESC").all(tid),
      db.prepare("SELECT id, invoice_number, pay_token, status, total_minor, due_date, created_at FROM invoices WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 15").all(tid),
      db.prepare("SELECT * FROM service_requests WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 20").all(tid),
      db.prepare("SELECT id, actor_role, action, entity_type, entity_id, after_json, created_at FROM audit_logs WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 15").all(tid)
    ]);

    const invMap = new Map(invRows.map((i) => [i.id, i]));

    return {
      merchant: {
        id: tenant.id,
        slug: tenant.slug,
        businessName: tenant.business_name,
        businessType: tenant.business_type,
        stage: tenant.stage,
        planTier: tenant.plan_tier,
        storeStatus: tenant.store_status,
        defaultCurrency: tenant.default_currency || "BDT",
        renewsAt: tenant.renews_at || null,
        externalUrl: extractExternalUrl(tenant),
        daysUntilRenewal: daysUntil(tenant.renews_at),
        renewalHealth: computeRenewalHealth(tenant.store_status === "Live" ? "Active" : tenant.store_status, tenant.renews_at),
        notes: tenant.notes || "",
        createdAt: tenant.created_at
      },
      members,
      subscriptions: subRows.map((s) => serializeSubscription(s, invMap)),
      invoices: invRows,
      serviceRequests: reqRows,
      auditLogs: auditRows
    };
  });

  app.patch("/api/admin/merchants/:tenantId", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const parsed = merchantPatchSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid merchant update", issues: parsed.error.flatten() });
    }
    const tid = req.params.tenantId;
    const existing = await db.prepare("SELECT * FROM tenants WHERE id = ? AND is_sandbox = 0").get(tid);
    if (!existing) return reply.code(404).send({ error: "Merchant tenant not found." });

    const nextPlan = parsed.data.planTier ?? existing.plan_tier;
    const nextStatus = parsed.data.storeStatus ?? existing.store_status;
    const nextRenewsAt = parsed.data.renewsAt !== undefined ? parsed.data.renewsAt : existing.renews_at;
    const nextNotes = parsed.data.notes !== undefined ? parsed.data.notes : (existing.notes || "");

    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        UPDATE tenants
        SET plan_tier = ?, store_status = ?, renews_at = ?, notes = ?
        WHERE id = ?
      `).run(nextPlan, nextStatus, nextRenewsAt, nextNotes, tid);

      await writeAuditLog(tx, {
        tenantId: tid,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "admin.merchant_updated",
        entityType: "tenant",
        entityId: tid,
        before: { planTier: existing.plan_tier, storeStatus: existing.store_status, renewsAt: existing.renews_at },
        after: { planTier: nextPlan, storeStatus: nextStatus, renewsAt: nextRenewsAt, notes: nextNotes }
      });
    });

    const updated = await db.prepare("SELECT * FROM tenants WHERE id = ?").get(tid);
    return {
      merchant: {
        id: updated.id,
        planTier: updated.plan_tier,
        storeStatus: updated.store_status,
        renewsAt: updated.renews_at,
        notes: updated.notes
      }
    };
  });

  app.post("/api/admin/merchants/:tenantId/renew", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const parsed = merchantRenewSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid merchant renewal payload", issues: parsed.error.flatten() });
    }
    const tid = req.params.tenantId;
    const tenant = await db.prepare("SELECT * FROM tenants WHERE id = ? AND is_sandbox = 0").get(tid);
    if (!tenant) return reply.code(404).send({ error: "Merchant tenant not found." });

    const planTier = parsed.data.planTier || tenant.plan_tier;
    const months = parsed.data.months;
    const billingCycle = cycleFromMonths(months);
    const monthlyRate = TIER_PRICE_MAP[planTier] ?? 0;
    const totalMinor = monthlyRate * months;
    const now = new Date().toISOString();
    const isPaid = parsed.data.mode === "activate_paid";
    const nextRenewsAt = isPaid ? addMonthsIso(tenant.renews_at, months) : tenant.renews_at;
    let createdInvoice = null;

    const owner = await db.prepare(`
      SELECT u.full_name, u.email FROM memberships m
      JOIN users u ON u.id = m.user_id
      WHERE m.tenant_id = ? AND m.role = 'Owner'
      LIMIT 1
    `).get(tid);

    await withTransaction(db, async (tx) => {
      if (!isPaid && totalMinor > 0) {
        createdInvoice = await createRenewalInvoice(tx, {
          tenantId: tid,
          customerName: tenant.business_name,
          customerEmail: owner?.email || "",
          itemName: `NineCube ${planTier} Plan`,
          months,
          monthlyPriceMinor: monthlyRate,
          totalMinor,
          note: parsed.data.note || `Admin renewal invoice (${months} mo) · ${parsed.data.preferredMethod}`
        });
      }

      if (isPaid) {
        await tx.prepare(`
          UPDATE tenants SET plan_tier = ?, store_status = 'Live', renews_at = ? WHERE id = ?
        `).run(planTier, nextRenewsAt, tid);
      } else {
        await tx.prepare(`
          UPDATE tenants SET plan_tier = ?, store_status = 'Past Due' WHERE id = ?
        `).run(planTier, tid);
      }

      const bundleSub = await tx.prepare(`
        SELECT * FROM subscriptions WHERE tenant_id = ? AND solution_id LIKE 'bundle_%' ORDER BY created_at DESC LIMIT 1
      `).get(tid);

      if (bundleSub) {
        await tx.prepare(`
          UPDATE subscriptions
          SET solution_id = ?, solution_name = ?, plan_name = ?, price_minor = ?, preferred_method = ?,
              status = ?, billing_cycle = ?, renews_at = ?, last_renewed_at = COALESCE(?, last_renewed_at), invoice_id = COALESCE(?, invoice_id), updated_at = ?
          WHERE id = ?
        `).run(
          `bundle_${planTier}`,
          `NineCube ${planTier} Bundle`,
          planTier,
          monthlyRate,
          parsed.data.preferredMethod,
          isPaid ? "Active" : "Pending payment",
          billingCycle,
          isPaid ? nextRenewsAt : bundleSub.renews_at,
          isPaid ? now : null,
          createdInvoice?.id || null,
          now,
          bundleSub.id
        );
      } else {
        await tx.prepare(`
          INSERT INTO subscriptions (
            id, tenant_id, solution_id, solution_name, plan_name, currency_code, price_minor,
            preferred_method, status, billing_cycle, renews_at, last_renewed_at, auto_renew, invoice_id, created_at, updated_at
          )
          VALUES (?, ?, ?, ?, ?, 'BDT', ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)
        `).run(
          uid("sub"),
          tid,
          `bundle_${planTier}`,
          `NineCube ${planTier} Bundle`,
          planTier,
          monthlyRate,
          parsed.data.preferredMethod,
          isPaid ? "Active" : "Pending payment",
          billingCycle,
          isPaid ? nextRenewsAt : (tenant.renews_at || now),
          isPaid ? now : null,
          createdInvoice?.id || null,
          now,
          now
        );
      }

      if (isPaid && totalMinor > 0) {
        await tx.prepare(`
          INSERT INTO ledger_entries (id, tenant_id, entry_type, department_id, category, description, currency_code, amount_minor, entry_date, reference_id, created_by, created_at)
          VALUES (?, ?, 'expense', 'finance', 'Platform subscription', ?, 'BDT', ?, ?, ?, ?, ?)
        `).run(
          uid("led"),
          tid,
          `NineCube ${planTier} renewal (${months} mo · ${parsed.data.preferredMethod})`,
          totalMinor,
          now.slice(0, 10),
          `renew:${tid}`,
          req.auth.userId,
          now
        );
      }

      await writeAuditLog(tx, {
        tenantId: tid,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: isPaid ? "admin.merchant_renewed" : "admin.merchant_renewal_invoiced",
        entityType: "tenant",
        entityId: tid,
        before: { planTier: tenant.plan_tier, storeStatus: tenant.store_status, renewsAt: tenant.renews_at },
        after: { planTier, months, mode: parsed.data.mode, renewsAt: nextRenewsAt, totalMinor, invoiceId: createdInvoice?.id || null }
      });

      await emitOutboxEvent(tx, {
        tenantId: tid,
        eventType: "subscription.renewed",
        aggregateType: "tenant",
        aggregateId: tid,
        idempotencyKey: `admin_renew:${tid}:${Date.now()}`,
        payload: { planTier, months, mode: parsed.data.mode, renewsAt: nextRenewsAt }
      });
    });

    eventBus?.scheduleDrain();
    return reply.send({
      ok: true,
      planTier,
      storeStatus: isPaid ? "Live" : "Past Due",
      renewsAt: nextRenewsAt,
      totalMinor,
      invoice: createdInvoice
    });
  });

  app.patch("/api/admin/service-requests/:id", { preHandler: requirePlatformAdmin }, async (req, reply) => {
    const parsed = requestStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request status" });
    }
    const existing = await db.prepare("SELECT * FROM service_requests WHERE id = ?").get(req.params.id);
    if (!existing) return reply.code(404).send({ error: "Service request not found." });

    const nextStatus = parsed.data.status ?? existing.status;
    const nextLeadStage = parsed.data.leadStage ?? existing.lead_stage ?? "New";
    const nextAssigned = parsed.data.assignedTo !== undefined ? parsed.data.assignedTo : (existing.assigned_to || null);
    const nextFollowUp = parsed.data.followUpAt !== undefined ? parsed.data.followUpAt : (existing.follow_up_at || null);
    const nextLostReason = parsed.data.lostReason !== undefined ? parsed.data.lostReason : (existing.lost_reason || null);

    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        UPDATE service_requests
        SET status = ?, lead_stage = ?, assigned_to = ?, follow_up_at = ?, lost_reason = ?
        WHERE id = ?
      `).run(nextStatus, nextLeadStage, nextAssigned, nextFollowUp, nextLostReason, existing.id);
      if (existing.tenant_id) {
        await writeAuditLog(tx, {
          tenantId: existing.tenant_id,
          actorUserId: req.auth.userId,
          actorRole: req.auth.role,
          action: "admin.service_request_updated",
          entityType: "service_request",
          entityId: existing.id,
          before: { status: existing.status, leadStage: existing.lead_stage },
          after: { status: nextStatus, leadStage: nextLeadStage, assignedTo: nextAssigned, lostReason: nextLostReason }
        });
      }
    });

    return { ok: true, id: existing.id, status: nextStatus, leadStage: nextLeadStage };
  });
}
