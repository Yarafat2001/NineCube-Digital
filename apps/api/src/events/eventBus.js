import { withTransaction, writeAuditLog } from "../db/database.js";
import { isTransientPostgresError } from "../db/postgres.js";
import { uid } from "../utils/security.js";
import { ALLOWED_WEBHOOK_EVENTS, dispatchOutgoingWebhooksForEvent } from "../utils/webhookDispatcher.js";

export async function emitOutboxEvent(dbOrTx, {
  tenantId,
  eventType,
  aggregateType,
  aggregateId,
  payload = {},
  idempotencyKey = null,
  availableAt = null
}) {
  const id = uid("evt");
  const now = new Date().toISOString();
  const avail = availableAt || now;
  const res = await dbOrTx.prepare(`
    INSERT INTO outbox_events (
      id, tenant_id, event_type, aggregate_type, aggregate_id,
      idempotency_key, payload_json, status, attempts, available_at, created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 0, ?, ?)
    ON CONFLICT (idempotency_key) DO NOTHING
  `).run(
    id,
    tenantId,
    eventType,
    aggregateType,
    aggregateId,
    idempotencyKey || null,
    JSON.stringify(payload ?? {}),
    avail,
    now
  );
  return { id, inserted: res.changes > 0, createdAt: now };
}

const CMP_ALERT_EVENT_PREFIXES = [
  "order.",
  "inventory.",
  "product.",
  "shipment.",
  "invoice.",
  "department.",
  "kpi.",
  "project.",
  "executive_order.",
  "finance.",
  "connector."
];

const DISPATCH_NOTIFICATION_TYPES = new Set([
  "invoice.sent",
  "invoice.reminder_queued",
  "invoice.settled",
  "invoice.paid_via_link",
  "shipment.booked",
  "lead.walkthrough_requested",
  "club.application_saved",
  "club.verified",
  "service_request.submitted",
  "subscription.selected",
  "ticket.created"
]);

function shouldRefreshCmpProjection(eventType) {
  return CMP_ALERT_EVENT_PREFIXES.some((prefix) => eventType.startsWith(prefix));
}

function canListenerReceiveEvent(listener, event, payload) {
  if (!listener || listener.tenantId !== event.tenant_id) return false;
  const role = listener.role;
  const type = event.event_type;

  if (role === "Owner") return true;

  if (role === "Staff") {
    return (
      !type.startsWith("finance.") &&
      !type.startsWith("connector.") &&
      type !== "billing.settings_updated"
    );
  }

  if (role === "Inventory") {
    return (
      type.startsWith("product.") ||
      type.startsWith("inventory.") ||
      type.startsWith("order.") ||
      type.startsWith("shipment.")
    );
  }

  if (role === "Customer") {
    const targetEmail = String(payload?.customerEmail || "").trim().toLowerCase();
    const viewerEmail = String(listener.email || "").trim().toLowerCase();
    if (!targetEmail || !viewerEmail || targetEmail !== viewerEmail) return false;
    return (
      type.startsWith("order.") ||
      type.startsWith("shipment.") ||
      type.startsWith("invoice.") ||
      type.startsWith("ticket.")
    );
  }

  return false;
}

export function createEventDispatcher(db, { buildAttentionAlerts, webhookFetch = globalThis.fetch }) {
  const listeners = new Map();
  let drainPromise = null;
  let drainScheduled = false;
  let drainTimer = null;
  let pollTimer = null;
  let heartbeatInterval = null;
  let consecutivePollErrors = 0;
  let stopped = false;

  async function upsertCmpProjection(dbOrTx, tenantId, eventId = null, eventType = null) {
    const alerts = await buildAttentionAlerts(dbOrTx, tenantId);
    const now = new Date().toISOString();
    await dbOrTx.prepare(`
      INSERT INTO cmp_alert_projections (tenant_id, alerts_json, event_seq, last_event_id, last_event_type, updated_at)
      VALUES (?, ?, 1, ?, ?, ?)
      ON CONFLICT (tenant_id) DO UPDATE SET
        alerts_json = EXCLUDED.alerts_json,
        event_seq = cmp_alert_projections.event_seq + 1,
        last_event_id = COALESCE(EXCLUDED.last_event_id, cmp_alert_projections.last_event_id),
        last_event_type = COALESCE(EXCLUDED.last_event_type, cmp_alert_projections.last_event_type),
        updated_at = EXCLUDED.updated_at
    `).run(tenantId, JSON.stringify(alerts), eventId, eventType, now);

    return { alerts, updatedAt: now };
  }

  function broadcast(event, payload) {
    const tenantListeners = listeners.get(event.tenant_id);
    if (!tenantListeners || tenantListeners.size === 0) return 0;

    const message = {
      id: event.id,
      tenantId: event.tenant_id,
      eventType: event.event_type,
      aggregateType: event.aggregate_type,
      aggregateId: event.aggregate_id,
      payload,
      createdAt: event.created_at
    };

    let delivered = 0;
    for (const listener of tenantListeners) {
      if (!canListenerReceiveEvent(listener, event, payload)) continue;
      try {
        listener.send(message);
        delivered += 1;
      } catch {
        // Ignore broken sockets; close handler removes them
      }
    }
    return delivered;
  }

  async function runIdempotentConsumer(event, consumerName, handler) {
    const alreadyDelivered = await db.prepare(`
      SELECT id FROM event_deliveries
      WHERE outbox_event_id = ? AND consumer_name = ? AND status = 'delivered'
    `).get(event.id, consumerName);
    if (alreadyDelivered) {
      return { executed: false, skipped: true };
    }

    const detail = await handler();
    const now = new Date().toISOString();
    await db.prepare(`
      INSERT INTO event_deliveries (id, tenant_id, outbox_event_id, consumer_name, status, detail, created_at)
      VALUES (?, ?, ?, ?, 'delivered', ?, ?)
      ON CONFLICT (outbox_event_id, consumer_name) DO UPDATE SET
        status = 'delivered',
        detail = EXCLUDED.detail
    `).run(uid("evd"), event.tenant_id, event.id, consumerName, String(detail || "ok"), now);

    return { executed: true, skipped: false, detail: String(detail || "ok") };
  }

  async function processSingleEvent(event) {
    let payload = {};
    try {
      payload = JSON.parse(event.payload_json || "{}");
    } catch {
      payload = {};
    }

    if (event.event_type === "connector.webhook_received") {
      await runIdempotentConsumer(event, "connector_async_ingestor", async () => {
        const provider = String(payload.provider || "");
        const externalId = String(payload.externalEventId || `${provider.toLowerCase()}_async_${event.id}`);
        const now = new Date().toISOString();

        const outcome = await withTransaction(db, async (tx) => {
          const lockClause = tx.dialect === "postgres" ? " FOR UPDATE" : "";
          const connector = await tx.prepare(
            `SELECT * FROM connectors WHERE tenant_id = ? AND provider = ?${lockClause}`
          ).get(event.tenant_id, provider);

          if (!connector) {
            throw new Error(`Connector '${provider}' not found for tenant`);
          }
          if (connector.status !== "Connected") {
            throw new Error(`Connector '${provider}' is ${connector.status}; connect before ingesting events`);
          }

          await tx.prepare("UPDATE connectors SET last_sync_at = ?, events_synced = events_synced + 1 WHERE id = ?")
            .run(now, connector.id);

          let createdOrderNumber = null;
          if (provider === "WooCommerce" && payload.simulateOrder !== false) {
            if (tx.dialect === "postgres") {
              await tx.prepare("SELECT id FROM tenants WHERE id = ? FOR UPDATE").get(event.tenant_id);
            }
            const orderId = uid("ord");
            const cnt = (await tx.prepare("SELECT COUNT(*) AS c FROM orders WHERE tenant_id = ?").get(event.tenant_id)).c;
            createdOrderNumber = `WC-${2040 + Number(cnt)}`;
            await tx.prepare(`
              INSERT INTO orders (id, tenant_id, order_number, customer_name, customer_email, channel, status, currency_code, total_minor, payment_status, payment_gateway, items_json, created_at)
              VALUES (?, ?, ?, 'WooCommerce Webhook Buyer', 'wc-webhook@example.com', 'WooCommerce', 'Processing', 'BDT', 3800, 'Paid', 'SSLCommerz', ?, ?)
            `).run(
              orderId,
              event.tenant_id,
              createdOrderNumber,
              JSON.stringify([{ sku: "DT-102", name: "Classic Bi-Fold Wallet", qty: 2, price_minor: 1800 }]),
              now
            );
            await tx.prepare(`
              INSERT INTO ledger_entries (id, tenant_id, entry_type, department_id, category, description, currency_code, amount_minor, entry_date, reference_id, created_by, created_at)
              VALUES (?, ?, 'income', 'sales', 'WooCommerce Async Webhook', ?, 'BDT', 3800, ?, ?, 'cce_async', ?)
            `).run(uid("led"), event.tenant_id, `Async webhook ${createdOrderNumber}`, now.slice(0, 10), orderId, now);
          }

          await writeAuditLog(tx, {
            tenantId: event.tenant_id,
            actorUserId: String(payload.actorUserId || "cce_async"),
            actorRole: "Owner",
            action: "connector.async_processed",
            entityType: "connector",
            entityId: connector.id,
            after: { provider, externalId, orderNumber: createdOrderNumber }
          });

          await emitOutboxEvent(tx, {
            tenantId: event.tenant_id,
            eventType: "connector.synced",
            aggregateType: "connector",
            aggregateId: connector.id,
            idempotencyKey: `con_synced:${event.id}`,
            payload: { provider, externalId, orderNumber: createdOrderNumber, asyncProcessed: true }
          });

          return createdOrderNumber
            ? `${provider} async event processed -> ${createdOrderNumber}`
            : `${provider} async event synced`;
        });

        return outcome;
      });
    }

    if (event.event_type === "order.placed" || event.event_type === "inventory.adjusted") {
      await runIdempotentConsumer(event, "inventory_reorder_guard", async () => {
        const lowSkus = await db.prepare(`
          SELECT id, sku, name, stock_qty, reorder_point
          FROM products
          WHERE tenant_id = ? AND is_active = 1 AND stock_qty <= reorder_point
          ORDER BY stock_qty ASC
        `).all(event.tenant_id);

        if (lowSkus.length === 0) {
          return "All active SKUs above reorder threshold";
        }

        const primary = lowSkus[0];
        await emitOutboxEvent(db, {
          tenantId: event.tenant_id,
          eventType: "inventory.below_reorder",
          aggregateType: "product",
          aggregateId: primary.id,
          idempotencyKey: `reorder:${event.id}:${primary.id}`,
          payload: {
            lowCount: lowSkus.length,
            sku: primary.sku,
            name: primary.name,
            stockQty: primary.stock_qty,
            reorderPoint: primary.reorder_point
          }
        });

        return `${lowSkus.length} SKU(s) at or below reorder point (${primary.sku}: ${primary.stock_qty})`;
      });
    }

    if (DISPATCH_NOTIFICATION_TYPES.has(event.event_type)) {
      await runIdempotentConsumer(event, "billing_fulfillment_dispatcher", async () => {
        return `Dispatched downstream workflow for ${event.event_type}`;
      });
    }

    if (ALLOWED_WEBHOOK_EVENTS.has(event.event_type)) {
      await runIdempotentConsumer(event, "outgoing_webhook_dispatcher", async () => {
        const res = await dispatchOutgoingWebhooksForEvent(db, event, payload, { fetchImpl: webhookFetch });
        if (res.matched === 0) {
          return `No active webhooks subscribed to ${event.event_type}`;
        }
        return `Dispatched ${res.delivered}/${res.matched} outgoing webhook(s)${res.failed ? ` (${res.failed} failed)` : ""}`;
      });
    }

    if (shouldRefreshCmpProjection(event.event_type)) {
      await runIdempotentConsumer(event, "cmp_alert_projector", async () => {
        const { alerts } = await upsertCmpProjection(db, event.tenant_id, event.id, event.event_type);
        return `Projected ${alerts.length} CMP alert(s)`;
      });
    }

    await runIdempotentConsumer(event, "live_stream_broadcaster", async () => {
      const recipients = broadcast(event, payload);
      return `Streamed to ${recipients} active listener(s)`;
    });
  }

  async function flushPendingEvents(limit = 50) {
    if (stopped) return { processed: 0, failed: 0 };
    if (drainPromise) return drainPromise;

    drainPromise = (async () => {
      let processed = 0;
      let failed = 0;

      for (let i = 0; i < limit; i += 1) {
        if (stopped) break;
        const now = new Date().toISOString();
        const candidate = await db.prepare(`
          SELECT * FROM outbox_events
          WHERE status = 'pending' AND available_at <= ?
          ORDER BY created_at ASC
          LIMIT 1
        `).get(now);

        if (!candidate) break;

        const claim = await db.prepare(`
          UPDATE outbox_events
          SET status = 'processing', attempts = attempts + 1
          WHERE id = ? AND status = 'pending'
        `).run(candidate.id);

        if (claim.changes === 0) continue;

        try {
          await processSingleEvent(candidate);
          const doneAt = new Date().toISOString();
          await db.prepare(`
            UPDATE outbox_events
            SET status = 'processed', processed_at = ?, last_error = NULL
            WHERE id = ?
          `).run(doneAt, candidate.id);
          processed += 1;
        } catch (error) {
          const attempts = Number(candidate.attempts || 0) + 1;
          const nextStatus = attempts >= 5 ? "failed" : "pending";
          const backoffMs = Math.min(30000, 1000 * (2 ** attempts));
          const nextAvailable = new Date(Date.now() + backoffMs).toISOString();
          try {
            await db.prepare(`
              UPDATE outbox_events
              SET status = ?, available_at = ?, last_error = ?
              WHERE id = ?
            `).run(nextStatus, nextAvailable, String(error?.message || error).slice(0, 400), candidate.id);
          } catch {
            // DB connection itself dropped; event stays recoverable
          }
          failed += 1;
        }
      }

      return { processed, failed };
    })();

    try {
      return await drainPromise;
    } finally {
      drainPromise = null;
    }
  }

  function scheduleDrain() {
    if (stopped || drainScheduled) return;
    drainScheduled = true;
    drainTimer = setTimeout(() => {
      drainScheduled = false;
      drainTimer = null;
      if (!stopped) {
        flushPendingEvents(50).catch((err) => {
          if (!isTransientPostgresError(err)) {
            console.error("[NineCube EventBus] Background drain error:", err?.message || err);
          }
        });
      }
    }, 15);
    drainTimer.unref?.();
  }

  async function publish(options) {
    const res = await emitOutboxEvent(db, options);
    if (res.inserted) scheduleDrain();
    return res;
  }

  function subscribe(tenantId, authInfo, send, close) {
    if (!listeners.has(tenantId)) {
      listeners.set(tenantId, new Set());
    }
    const entry = {
      tenantId,
      role: authInfo.role,
      userId: authInfo.userId,
      email: authInfo.email,
      send,
      close
    };
    listeners.get(tenantId).add(entry);

    return () => {
      const set = listeners.get(tenantId);
      if (!set) return;
      set.delete(entry);
      if (set.size === 0) listeners.delete(tenantId);
    };
  }

  function scheduleNextPoll(delayMs = 15000) {
    if (stopped) return;
    if (pollTimer) {
      clearTimeout(pollTimer);
      pollTimer = null;
    }
    pollTimer = setTimeout(async () => {
      pollTimer = null;
      if (stopped) return;
      try {
        await flushPendingEvents(50);
        consecutivePollErrors = 0;
        scheduleNextPoll(15000);
      } catch (err) {
        consecutivePollErrors += 1;
        if (!isTransientPostgresError(err) || consecutivePollErrors >= 3) {
          console.warn("[NineCube EventBus] Poll drain retry:", err?.message || err);
        }
        const backoff = Math.min(60000, 15000 * (2 ** Math.min(consecutivePollErrors - 1, 2)));
        scheduleNextPoll(backoff);
      }
    }, delayMs);
    pollTimer.unref?.();
  }

  function start() {
    if (stopped || pollTimer) return;
    scheduleNextPoll(15000);

    heartbeatInterval = setInterval(() => {
      if (stopped) return;
      const now = new Date().toISOString();
      for (const set of listeners.values()) {
        for (const listener of set) {
          try {
            listener.send({ eventType: "system.heartbeat", ts: now }, "heartbeat");
          } catch {
            // ignore dead stream
          }
        }
      }
    }, 20000);
    heartbeatInterval.unref?.();
  }

  function stop() {
    stopped = true;
    if (drainTimer) {
      clearTimeout(drainTimer);
      drainTimer = null;
    }
    if (pollTimer) {
      clearTimeout(pollTimer);
      pollTimer = null;
    }
    if (heartbeatInterval) {
      clearInterval(heartbeatInterval);
      heartbeatInterval = null;
    }
    for (const set of listeners.values()) {
      for (const listener of set) {
        try {
          listener.close?.();
        } catch {
          // ignore
        }
      }
      set.clear();
    }
    listeners.clear();
  }

  return {
    publish,
    scheduleDrain,
    flushPendingEvents,
    upsertCmpProjection,
    subscribe,
    start,
    stop
  };
}
