import { z } from "zod";
import { withTransaction, writeAuditLog } from "../db/database.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { BUNDLED_TIERS, CUSTOM_SERVICES, DEPARTMENTS_BASE, GLOSSARY, SAAS_MODULES } from "../shared/catalog.js";
import { toCsv, uid } from "../utils/security.js";
import { emitOutboxEvent } from "../events/eventBus.js";
import { activateSubscriptionForInvoice, handleVoidedSubscriptionInvoice } from "../utils/subscriptionBilling.js";

const productSchema = z.object({
  sku: z.string().trim().min(2).max(40),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).default(""),
  category: z.string().trim().max(60).default("Retail"),
  priceMinor: z.number().int().min(0),
  stockQty: z.number().int().min(0),
  reorderPoint: z.number().int().min(0).default(10)
});

const adjustStockSchema = z.object({
  deltaQty: z.number().int().refine((n) => n !== 0, "Delta cannot be zero"),
  reason: z.enum(["restock", "rto_return", "qc_writeoff", "manual_adjustment"]),
  referenceId: z.string().trim().max(80).default("")
});

const storeSettingsSchema = z.object({
  businessName: z.string().trim().min(2).max(140),
  storeStatus: z.enum(["Draft", "Ready for review", "Live"]),
  defaultCurrency: z.enum(["BDT", "USD"]).default("BDT")
});

const invoiceSchema = z.object({
  customerName: z.string().trim().min(2).max(140),
  customerEmail: z.string().trim().email().optional().or(z.literal("")),
  customerAddress: z.string().trim().max(400).default(""),
  currencyCode: z.enum(["BDT", "USD"]).default("BDT"),
  issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  discountMinor: z.number().int().min(0).default(0),
  taxRateBps: z.number().int().min(0).max(5000).default(0),
  note: z.string().trim().max(800).default(""),
  status: z.enum(["Draft", "Sent"]).default("Sent"),
  lineItems: z.array(z.object({
    desc: z.string().trim().min(1).max(200),
    qty: z.number().int().min(1).max(10000),
    unitMinor: z.number().int().min(0)
  })).min(1)
});

const expenseSchema = z.object({
  description: z.string().trim().min(2).max(200),
  category: z.string().trim().min(2).max(60),
  amountMinor: z.number().int().min(1),
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
});

const projectSchema = z.object({
  departmentId: z.string().min(2),
  name: z.string().trim().min(2).max(140),
  description: z.string().trim().max(400).default(""),
  ownerName: z.string().trim().max(100).default(""),
  budgetMinor: z.number().int().min(0).default(0),
  dueDate: z.string().max(20).default(""),
  status: z.enum(["Planned", "In progress", "Needs attention", "Delayed", "Done"]).default("In progress")
});

const execOrderSchema = z.object({
  departmentId: z.string().min(2),
  title: z.string().trim().min(2).max(160),
  directive: z.string().trim().min(4).max(800),
  priority: z.enum(["Low", "Normal", "High", "Urgent"]).default("High"),
  dueDate: z.string().max(20).default("")
});

const billingSettingsSchema = z.object({
  legalName: z.string().trim().min(2).max(160),
  taxId: z.string().trim().max(80).default(""),
  invoicePrefix: z.string().trim().min(1).max(12).regex(/^[A-Za-z0-9-]+$/, "Prefix must use letters, numbers, or dashes"),
  defaultDueDays: z.number().int().min(0).max(180).default(14),
  footerNote: z.string().trim().max(400).default("")
});

export async function computeDepartments(db, tenantId) {
  const [expRows, kpiRows, projectRows, expenseRows, instructionRows] = await Promise.all([
    db.prepare(`
      SELECT department_id, COALESCE(SUM(amount_minor), 0) AS total
      FROM ledger_entries
      WHERE tenant_id = ? AND entry_type = 'expense' AND department_id IS NOT NULL
      GROUP BY department_id
    `).all(tenantId),
    db.prepare(`
      SELECT department_id, kpi_index, label, actual_value, target_value, lower_is_better
      FROM department_kpis
      WHERE tenant_id = ?
      ORDER BY department_id ASC, kpi_index ASC
    `).all(tenantId),
    db.prepare(`
      SELECT * FROM projects
      WHERE tenant_id = ?
      ORDER BY created_at DESC
    `).all(tenantId),
    db.prepare(`
      SELECT * FROM (
        SELECT *, ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY entry_date DESC, created_at DESC) AS rn
        FROM ledger_entries
        WHERE tenant_id = ? AND entry_type = 'expense' AND department_id IS NOT NULL
      ) AS ranked_expenses
      WHERE rn <= 8
    `).all(tenantId),
    db.prepare(`
      SELECT * FROM executive_orders
      WHERE tenant_id = ?
      ORDER BY created_at DESC
    `).all(tenantId)
  ]);

  const spentByDept = new Map();
  for (const row of expRows) {
    spentByDept.set(row.department_id, Number(row.total || 0));
  }

  const kpisByDept = new Map();
  for (const k of kpiRows) {
    if (!kpisByDept.has(k.department_id)) kpisByDept.set(k.department_id, []);
    kpisByDept.get(k.department_id).push({
      index: k.kpi_index,
      label: k.label,
      actual: k.actual_value,
      target: k.target_value,
      lowerIsBetter: Boolean(k.lower_is_better)
    });
  }

  const projectsByDept = new Map();
  for (const p of projectRows) {
    if (!projectsByDept.has(p.department_id)) projectsByDept.set(p.department_id, []);
    projectsByDept.get(p.department_id).push(p);
  }

  const expensesByDept = new Map();
  for (const row of expenseRows) {
    const { rn: _rn, ...expense } = row;
    if (!expensesByDept.has(expense.department_id)) expensesByDept.set(expense.department_id, []);
    expensesByDept.get(expense.department_id).push(expense);
  }

  const instructionsByDept = new Map();
  for (const inst of instructionRows) {
    if (!instructionsByDept.has(inst.department_id)) instructionsByDept.set(inst.department_id, []);
    instructionsByDept.get(inst.department_id).push(inst);
  }

  return DEPARTMENTS_BASE.map((d) => {
    const spentMinor = spentByDept.get(d.id) || 0;
    const projects = projectsByDept.get(d.id) || [];
    return {
      id: d.id,
      name: d.name,
      summary: d.summary,
      budgetMinor: d.budgetMinor,
      spentMinor,
      remainingMinor: d.budgetMinor - spentMinor,
      projectCount: projects.length,
      kpis: kpisByDept.get(d.id) || [],
      projects,
      expenses: expensesByDept.get(d.id) || [],
      instructions: instructionsByDept.get(d.id) || [],
      related: d.related
    };
  });
}

export function registerOpsRoutes(app, db, eventBus = null) {
  // ---------- STORE & INVENTORY ----------
  app.get("/api/store/products", { preHandler: requireRole(["Inventory", "Staff", "Owner"]) }, async (req) => {
    const [products, ledger] = await Promise.all([
      db.prepare("SELECT * FROM products WHERE tenant_id = ? ORDER BY created_at ASC").all(req.auth.tenantId),
      db.prepare(`
        SELECT il.*, p.sku, p.name AS product_name
        FROM inventory_ledger il JOIN products p ON p.id = il.product_id
        WHERE il.tenant_id = ? ORDER BY il.created_at DESC LIMIT 30
      `).all(req.auth.tenantId)
    ]);
    return { products, ledger };
  });

  app.post("/api/store/products", { preHandler: requireRole(["Inventory", "Staff", "Owner"]) }, async (req, reply) => {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid product fields", issues: parsed.error.flatten() });
    const d = parsed.data;
    const id = uid("prd");
    const now = new Date().toISOString();

    try {
      await withTransaction(db, async (tx) => {
      await tx.prepare(`
        INSERT INTO products (id, tenant_id, sku, name, description, category, currency_code, price_minor, stock_qty, reorder_point, is_active, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'BDT', ?, ?, ?, 1, ?)
      `).run(id, req.auth.tenantId, d.sku, d.name, d.description, d.category, d.priceMinor, d.stockQty, d.reorderPoint, now);

      await tx.prepare(`
        INSERT INTO inventory_ledger (id, tenant_id, product_id, delta_qty, balance_after, reason, reference_id, actor_user_id, created_at)
        VALUES (?, ?, ?, ?, ?, 'restock', 'INITIAL', ?, ?)
      `).run(uid("invl"), req.auth.tenantId, id, d.stockQty, d.stockQty, req.auth.userId, now);

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "product.created",
        entityType: "product",
        entityId: id,
        after: d
      });

      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "product.created",
        aggregateType: "product",
        aggregateId: id,
        idempotencyKey: `prd:${id}`,
        payload: { sku: d.sku, name: d.name, stockQty: d.stockQty, reorderPoint: d.reorderPoint }
      });
      });
    } catch (err) {
      if (err.code === "23505" || String(err.message).toLowerCase().includes("unique")) {
        return reply.code(409).send({ error: `SKU '${d.sku}' already exists.` });
      }
      throw err;
    }

    eventBus?.scheduleDrain();
    return reply.code(201).send((await db.prepare("SELECT * FROM products WHERE id = ?").get(id)));
  });

  app.post("/api/store/products/:id/adjust", { preHandler: requireRole(["Inventory", "Owner"]) }, async (req, reply) => {
    const parsed = adjustStockSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid adjustment payload" });
    const { deltaQty, reason, referenceId } = parsed.data;

    return withTransaction(db, async (tx) => {
      const lockClause = tx.dialect === "postgres" ? " FOR UPDATE" : "";
      const product = await tx.prepare(`SELECT * FROM products WHERE id = ? AND tenant_id = ?${lockClause}`).get(req.params.id, req.auth.tenantId);
      if (!product) {
        return reply.code(404).send({ error: "Product not found" });
      }
      const nextQty = product.stock_qty + deltaQty;
      if (nextQty < 0) {
        return reply.code(409).send({ error: "Stock balance cannot go below 0." });
      }
      const now = new Date().toISOString();
      await tx.prepare("UPDATE products SET stock_qty = ? WHERE id = ?").run(nextQty, product.id);
      const invLedgerId = uid("invl");
      await tx.prepare(`
        INSERT INTO inventory_ledger (id, tenant_id, product_id, delta_qty, balance_after, reason, reference_id, actor_user_id, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(invLedgerId, req.auth.tenantId, product.id, deltaQty, nextQty, reason, referenceId || null, req.auth.userId, now);

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "inventory.adjusted",
        entityType: "product",
        entityId: product.id,
        before: { stockQty: product.stock_qty },
        after: { stockQty: nextQty, deltaQty, reason }
      });

      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "inventory.adjusted",
        aggregateType: "product",
        aggregateId: product.id,
        idempotencyKey: `inv_adj:${invLedgerId}`,
        payload: { sku: product.sku, name: product.name, stockQty: nextQty, deltaQty, reason }
      });
      eventBus?.scheduleDrain();
      return reply.send({ ok: true, stockQty: nextQty });
    });
  });

  app.patch("/api/store/settings", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const parsed = storeSettingsSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid shop settings" });
    const { businessName, storeStatus, defaultCurrency } = parsed.data;
    const before = (await db.prepare("SELECT business_name, store_status, default_currency FROM tenants WHERE id = ?").get(req.auth.tenantId));
    (await db.prepare(`
      UPDATE tenants SET business_name = ?, store_status = ?, default_currency = ? WHERE id = ?
    `).run(businessName, storeStatus, defaultCurrency, req.auth.tenantId));
    await writeAuditLog(db, {
      tenantId: req.auth.tenantId,
      actorUserId: req.auth.userId,
      actorRole: req.auth.role,
      action: "store.settings_updated",
      entityType: "tenant",
      entityId: req.auth.tenantId,
      before,
      after: { businessName, storeStatus, defaultCurrency }
    });
    await eventBus?.publish({
      tenantId: req.auth.tenantId,
      eventType: "store.settings_updated",
      aggregateType: "tenant",
      aggregateId: req.auth.tenantId,
      payload: { businessName, storeStatus, defaultCurrency }
    });
    return { ok: true, businessName, storeStatus, defaultCurrency };
  });

  app.get("/api/store/orders", { preHandler: requireRole(["Inventory", "Staff", "Owner", "Customer"]) }, async (req) => {
    const ordersPromise = req.auth.role === "Customer"
      ? db.prepare("SELECT * FROM orders WHERE tenant_id = ? AND (customer_id = ? OR LOWER(customer_email) = LOWER(?)) ORDER BY created_at DESC").all(req.auth.tenantId, req.auth.userId, req.auth.email)
      : db.prepare("SELECT * FROM orders WHERE tenant_id = ? ORDER BY created_at DESC").all(req.auth.tenantId);
    const [orders, shipments] = await Promise.all([
      ordersPromise,
      db.prepare("SELECT * FROM shipments WHERE tenant_id = ?").all(req.auth.tenantId)
    ]);
    const shipMap = new Map(shipments.map((s) => [s.order_id, s]));
    return {
      orders: orders.map((o) => ({
        ...o,
        items: JSON.parse(o.items_json || "[]"),
        shipment: shipMap.get(o.id) || null
      }))
    };
  });

  app.post("/api/store/orders/:id/dispatch", { preHandler: requireRole(["Inventory", "Staff", "Owner"]) }, async (req, reply) => {
    const { carrier = "Steadfast", zone = "Dhaka Metro" } = req.body || {};
    const order = (await db.prepare("SELECT * FROM orders WHERE id = ? AND tenant_id = ?").get(req.params.id, req.auth.tenantId));
    if (!order) return reply.code(404).send({ error: "Order not found" });

    const now = new Date().toISOString();
    const trackingCode = `${carrier === "DHL" ? "DHL" : "SF"}-${Math.floor(100000 + Math.random() * 899999)}`;
    const shipmentId = uid("shp");
    return withTransaction(db, async (tx) => {
      const lockClause = tx.dialect === "postgres" ? " FOR UPDATE" : "";
      const lockedOrder = await tx.prepare(`SELECT * FROM orders WHERE id = ? AND tenant_id = ?${lockClause}`).get(order.id, req.auth.tenantId);
      if (!lockedOrder) return reply.code(404).send({ error: "Order not found" });
      const existing = await tx.prepare("SELECT * FROM shipments WHERE order_id = ?").get(lockedOrder.id);
      if (existing) return reply.send({ ok: true, shipment: existing });

      await tx.prepare(`
        INSERT INTO shipments (id, tenant_id, order_id, carrier, tracking_code, zone, status, sla_days, booked_at)
        VALUES (?, ?, ?, ?, ?, ?, 'Booked', ?, ?)
      `).run(shipmentId, req.auth.tenantId, lockedOrder.id, carrier, trackingCode, zone, zone === "Dhaka Metro" ? 1.2 : 2.8, now);
      await tx.prepare("UPDATE orders SET status = 'Shipped' WHERE id = ?").run(lockedOrder.id);

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "shipment.booked",
        entityType: "shipment",
        entityId: shipmentId,
        after: { orderNumber: lockedOrder.order_number, carrier, trackingCode, zone }
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "shipment.booked",
        aggregateType: "shipment",
        aggregateId: shipmentId,
        idempotencyKey: `shp:${shipmentId}`,
        payload: {
          orderId: lockedOrder.id,
          orderNumber: lockedOrder.order_number,
          customerEmail: lockedOrder.customer_email,
          carrier,
          trackingCode,
          zone
        }
      });
      eventBus?.scheduleDrain();
      const shipment = await tx.prepare("SELECT * FROM shipments WHERE id = ?").get(shipmentId);
      return reply.code(201).send({ ok: true, shipment });
    });
  });

  // ---------- BILLING & INVOICES ----------
  app.get("/api/invoices", { preHandler: requireRole(["Staff", "Owner", "Customer"]) }, async (req) => {
    const rowsPromise = req.auth.role === "Customer"
      ? db.prepare("SELECT * FROM invoices WHERE tenant_id = ? AND LOWER(customer_email) = LOWER(?) ORDER BY created_at DESC").all(req.auth.tenantId, req.auth.email)
      : db.prepare("SELECT * FROM invoices WHERE tenant_id = ? ORDER BY created_at DESC").all(req.auth.tenantId);
    const subsPromise = req.auth.role === "Customer"
      ? Promise.resolve([])
      : db.prepare("SELECT * FROM subscriptions WHERE tenant_id = ? ORDER BY created_at DESC").all(req.auth.tenantId);

    const [rows, subscriptions] = await Promise.all([rowsPromise, subsPromise]);

    return {
      invoices: rows.map((r) => ({ ...r, lineItems: JSON.parse(r.line_items_json || "[]") })),
      subscriptions
    };
  });

  app.post("/api/invoices", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const parsed = invoiceSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid invoice fields", issues: parsed.error.flatten() });
    const d = parsed.data;
    const subtotalMinor = d.lineItems.reduce((sum, li) => sum + li.qty * li.unitMinor, 0);
    const taxableBase = Math.max(0, subtotalMinor - d.discountMinor);
    const taxMinor = Math.round((taxableBase * d.taxRateBps) / 10000);
    const totalMinor = taxableBase + taxMinor;
    const id = uid("inv");
    const payToken = uid("payt");
    const now = new Date().toISOString();

    return withTransaction(db, async (tx) => {
      if (tx.dialect === "postgres") {
        await tx.prepare("SELECT id FROM tenants WHERE id = ? FOR UPDATE").get(req.auth.tenantId);
      }
      const count = (await tx.prepare("SELECT COUNT(*) AS c FROM invoices WHERE tenant_id = ?").get(req.auth.tenantId)).c;
      const tState = await tx.prepare("SELECT billing_settings_json FROM tenant_state WHERE tenant_id = ?").get(req.auth.tenantId);
      let prefix = "INV";
      if (tState?.billing_settings_json) {
        try {
          const parsedSettings = JSON.parse(tState.billing_settings_json);
          if (parsedSettings?.invoicePrefix) prefix = String(parsedSettings.invoicePrefix).trim().toUpperCase();
        } catch {
          // keep default prefix
        }
      }
      const invoiceNumber = `${prefix}-${1001 + count}`;

      await tx.prepare(`
        INSERT INTO invoices (id, tenant_id, invoice_number, pay_token, customer_name, customer_email, customer_address, currency_code, subtotal_minor, discount_minor, tax_rate_bps, tax_minor, total_minor, status, issue_date, due_date, line_items_json, note, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, req.auth.tenantId, invoiceNumber, payToken, d.customerName, d.customerEmail || "", d.customerAddress, d.currencyCode, subtotalMinor, d.discountMinor, d.taxRateBps, taxMinor, totalMinor, d.status, d.issueDate, d.dueDate, JSON.stringify(d.lineItems), d.note, now);

      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "invoice.created",
        entityType: "invoice",
        entityId: id,
        after: { invoiceNumber, customerName: d.customerName, totalMinor, status: d.status }
      });

      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "invoice.created",
        aggregateType: "invoice",
        aggregateId: id,
        idempotencyKey: `inv_create:${id}`,
        payload: { invoiceNumber, customerName: d.customerName, customerEmail: d.customerEmail || "", totalMinor, status: d.status }
      });
      eventBus?.scheduleDrain();

      const created = await tx.prepare("SELECT * FROM invoices WHERE id = ?").get(id);
      return reply.code(201).send({ ...created, lineItems: JSON.parse(created.line_items_json) });
    });
  });

  app.post("/api/invoices/:id/send", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const inv = (await db.prepare("SELECT * FROM invoices WHERE id = ? AND tenant_id = ?").get(req.params.id, req.auth.tenantId));
    if (!inv) return reply.code(404).send({ error: "Invoice not found" });
    if (inv.status !== "Draft") return reply.code(400).send({ error: "Only Draft invoices can be sent." });
    await withTransaction(db, async (tx) => {
      await tx.prepare("UPDATE invoices SET status = 'Sent' WHERE id = ?").run(inv.id);
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "invoice.sent",
        entityType: "invoice",
        entityId: inv.id,
        before: { status: "Draft" },
        after: { status: "Sent", payUrl: `/pay/i/${inv.pay_token}` }
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "invoice.sent",
        aggregateType: "invoice",
        aggregateId: inv.id,
        idempotencyKey: `inv_sent:${inv.id}`,
        payload: { invoiceNumber: inv.invoice_number, customerEmail: inv.customer_email, payUrl: `/pay/i/${inv.pay_token}` }
      });
    });
    eventBus?.scheduleDrain();
    return { ok: true, status: "Sent", payUrl: `/pay/i/${inv.pay_token}` };
  });

  app.post("/api/invoices/:id/remind", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const inv = (await db.prepare("SELECT * FROM invoices WHERE id = ? AND tenant_id = ?").get(req.params.id, req.auth.tenantId));
    if (!inv) return reply.code(404).send({ error: "Invoice not found" });
    if (inv.status === "Paid" || inv.status === "Void") return reply.code(400).send({ error: "Cannot remind Paid/Void invoices." });
    const now = new Date().toISOString();
    const nextReminderCount = inv.reminder_count + 1;
    await withTransaction(db, async (tx) => {
      await tx.prepare("UPDATE invoices SET reminder_count = reminder_count + 1, last_reminded_at = ? WHERE id = ?").run(now, inv.id);
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "invoice.reminder_queued",
        entityType: "invoice",
        entityId: inv.id,
        after: { reminderCount: nextReminderCount, channel: "Email + WhatsApp", payUrl: `/pay/i/${inv.pay_token}` }
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "invoice.reminder_queued",
        aggregateType: "invoice",
        aggregateId: inv.id,
        idempotencyKey: `inv_rem:${inv.id}:${nextReminderCount}`,
        payload: { invoiceNumber: inv.invoice_number, customerEmail: inv.customer_email, reminderCount: nextReminderCount }
      });
    });
    eventBus?.scheduleDrain();
    return { ok: true, reminderCount: nextReminderCount, lastRemindedAt: now };
  });

  app.post("/api/invoices/:id/pay", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const { gateway = "Bank" } = req.body || {};
    const now = new Date().toISOString();
    return withTransaction(db, async (tx) => {
      const lockClause = tx.dialect === "postgres" ? " FOR UPDATE" : "";
      const inv = await tx.prepare(`SELECT * FROM invoices WHERE id = ? AND tenant_id = ?${lockClause}`).get(req.params.id, req.auth.tenantId);
      if (!inv) return reply.code(404).send({ error: "Invoice not found" });
      if (inv.status === "Paid") return reply.send({ ok: true, status: "Paid" });
      if (inv.status === "Void") return reply.code(400).send({ error: "Cannot record payment for a voided invoice." });

      await tx.prepare("UPDATE invoices SET status = 'Paid', paid_at = ? WHERE id = ?").run(now, inv.id);
      await tx.prepare(`
        INSERT INTO payments (id, tenant_id, invoice_id, gateway, gateway_ref, currency_code, amount_minor, status, settled_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'Settled', ?)
      `).run(uid("pay"), req.auth.tenantId, inv.id, gateway, `${gateway.toUpperCase()}-${inv.invoice_number}`, inv.currency_code, inv.total_minor, now);
      const activation = await activateSubscriptionForInvoice(tx, {
        invoice: inv,
        now,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role
      });
      if (activation.isRenewalInvoice) {
        await tx.prepare(`
          INSERT INTO ledger_entries (id, tenant_id, entry_type, department_id, category, description, currency_code, amount_minor, entry_date, reference_id, created_by, created_at)
          VALUES (?, ?, 'expense', 'finance', 'Platform subscription', ?, 'BDT', ?, ?, ?, ?, ?)
        `).run(uid("led"), req.auth.tenantId, `${inv.invoice_number} subscription renewal (${gateway})`, inv.total_minor, now.slice(0, 10), inv.id, req.auth.userId, now);
      } else {
        await tx.prepare(`
          INSERT INTO ledger_entries (id, tenant_id, entry_type, department_id, category, description, currency_code, amount_minor, entry_date, reference_id, created_by, created_at)
          VALUES (?, ?, 'income', 'sales', 'Invoice Settlement', ?, 'BDT', ?, ?, ?, ?, ?)
        `).run(uid("led"), req.auth.tenantId, `${inv.invoice_number} (${inv.customer_name})`, inv.total_minor, now.slice(0, 10), inv.id, req.auth.userId, now);
      }
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "invoice.payment_recorded",
        entityType: "invoice",
        entityId: inv.id,
        before: { status: inv.status },
        after: { status: "Paid", gateway, totalMinor: inv.total_minor }
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "invoice.settled",
        aggregateType: "invoice",
        aggregateId: inv.id,
        idempotencyKey: `inv_settled:${inv.id}`,
        payload: { invoiceNumber: inv.invoice_number, customerEmail: inv.customer_email, gateway, totalMinor: inv.total_minor }
      });
      eventBus?.scheduleDrain();
      return { ok: true, status: "Paid" };
    });
  });

  // Strictly Owner-only voiding (RBAC test target!)
  app.post("/api/invoices/:id/void", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const inv = (await db.prepare("SELECT * FROM invoices WHERE id = ? AND tenant_id = ?").get(req.params.id, req.auth.tenantId));
    if (!inv) return reply.code(404).send({ error: "Invoice not found" });
    await withTransaction(db, async (tx) => {
      const now = new Date().toISOString();
      await tx.prepare("UPDATE invoices SET status = 'Void' WHERE id = ?").run(inv.id);
      await handleVoidedSubscriptionInvoice(tx, { invoice: inv, now });
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "invoice.voided",
        entityType: "invoice",
        entityId: inv.id,
        before: { status: inv.status },
        after: { status: "Void" }
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "invoice.voided",
        aggregateType: "invoice",
        aggregateId: inv.id,
        idempotencyKey: `inv_void:${inv.id}`,
        payload: { invoiceNumber: inv.invoice_number, customerEmail: inv.customer_email }
      });
    });
    eventBus?.scheduleDrain();
    return { ok: true, status: "Void" };
  });

  app.get("/api/invoices/export.csv", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const rows = (await db.prepare("SELECT * FROM invoices WHERE tenant_id = ? ORDER BY issue_date DESC").all(req.auth.tenantId));
    const csv = toCsv([
      ["Invoice", "Customer", "Issue Date", "Due Date", "Status", "Currency", "Total"],
      ...rows.map((r) => [r.invoice_number, r.customer_name, r.issue_date, r.due_date, r.status, r.currency_code, r.total_minor])
    ]);
    return reply.header("Content-Type", "text/csv; charset=utf-8").header("Content-Disposition", 'attachment; filename="ninecube-invoices.csv"').send(csv);
  });

  app.patch("/api/billing/settings", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const parsed = billingSettingsSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid billing settings", issues: parsed.error.flatten() });
    const next = { ...parsed.data, invoicePrefix: parsed.data.invoicePrefix.toUpperCase() };
    const tState = await db.prepare("SELECT billing_settings_json FROM tenant_state WHERE tenant_id = ?").get(req.auth.tenantId);
    const before = tState?.billing_settings_json ? JSON.parse(tState.billing_settings_json) : {};
    await db.prepare("UPDATE tenant_state SET billing_settings_json = ? WHERE tenant_id = ?").run(JSON.stringify(next), req.auth.tenantId);
    await writeAuditLog(db, {
      tenantId: req.auth.tenantId,
      actorUserId: req.auth.userId,
      actorRole: req.auth.role,
      action: "billing.settings_updated",
      entityType: "tenant_state",
      entityId: req.auth.tenantId,
      before,
      after: next
    });
    await eventBus?.publish({
      tenantId: req.auth.tenantId,
      eventType: "billing.settings_updated",
      aggregateType: "tenant_state",
      aggregateId: req.auth.tenantId,
      payload: next
    });
    return { ok: true, billingSettings: next };
  });

  // ---------- TEAMS & BUDGETS ----------
  app.get("/api/departments", { preHandler: requireRole(["Staff", "Owner"]) }, async (req) => {
    return { departments: await computeDepartments(db, req.auth.tenantId) };
  });

  app.post("/api/departments/:id/expenses", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const parsed = expenseSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid expense payload" });
    const d = parsed.data;
    const id = uid("led");
    const now = new Date().toISOString();
    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        INSERT INTO ledger_entries (id, tenant_id, entry_type, department_id, category, description, currency_code, amount_minor, entry_date, created_by, created_at)
        VALUES (?, ?, 'expense', ?, ?, ?, 'BDT', ?, ?, ?, ?)
      `).run(id, req.auth.tenantId, req.params.id, d.category, d.description, d.amountMinor, d.entryDate, req.auth.userId, now);
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "department.expense_recorded",
        entityType: "ledger_entry",
        entityId: id,
        after: { departmentId: req.params.id, amountMinor: d.amountMinor, description: d.description }
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "department.expense_recorded",
        aggregateType: "ledger_entry",
        aggregateId: id,
        idempotencyKey: `dept_exp:${id}`,
        payload: { departmentId: req.params.id, amountMinor: d.amountMinor, description: d.description }
      });
    });
    eventBus?.scheduleDrain();
    return reply.code(201).send({ ok: true, id });
  });

  app.patch("/api/departments/:id/kpis/:index", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const val = Number(req.body?.actualValue);
    if (!Number.isFinite(val)) return reply.code(400).send({ error: "Invalid KPI numeric value" });
    const idx = Number(req.params.index);
    const existing = (await db.prepare(`
      SELECT * FROM department_kpis WHERE tenant_id = ? AND department_id = ? AND kpi_index = ?
    `).get(req.auth.tenantId, req.params.id, idx));
    if (!existing) return reply.code(404).send({ error: "KPI not found" });
    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        UPDATE department_kpis SET actual_value = ? WHERE tenant_id = ? AND department_id = ? AND kpi_index = ?
      `).run(val, req.auth.tenantId, req.params.id, idx);
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "kpi.updated",
        entityType: "department_kpi",
        entityId: `${req.params.id}:${idx}`,
        before: { actualValue: existing.actual_value },
        after: { actualValue: val }
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "kpi.updated",
        aggregateType: "department_kpi",
        aggregateId: `${req.params.id}:${idx}`,
        payload: { departmentId: req.params.id, kpiIndex: idx, actualValue: val }
      });
    });
    eventBus?.scheduleDrain();
    return { ok: true, actualValue: val };
  });

  app.post("/api/projects", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid project payload" });
    const d = parsed.data;
    const id = uid("prj");
    const now = new Date().toISOString();
    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        INSERT INTO projects (id, tenant_id, department_id, name, description, owner_name, budget_minor, due_date, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, req.auth.tenantId, d.departmentId, d.name, d.description, d.ownerName, d.budgetMinor, d.dueDate, d.status, now);
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "project.created",
        entityType: "project",
        entityId: id,
        after: d
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "project.created",
        aggregateType: "project",
        aggregateId: id,
        idempotencyKey: `prj:${id}`,
        payload: d
      });
    });
    eventBus?.scheduleDrain();
    return reply.code(201).send((await db.prepare("SELECT * FROM projects WHERE id = ?").get(id)));
  });

  app.patch("/api/projects/:id", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const status = String(req.body?.status || "");
    if (!["Planned", "In progress", "Needs attention", "Delayed", "Done"].includes(status)) {
      return reply.code(400).send({ error: "Invalid project status" });
    }
    const existing = (await db.prepare("SELECT * FROM projects WHERE id = ? AND tenant_id = ?").get(req.params.id, req.auth.tenantId));
    if (!existing) return reply.code(404).send({ error: "Project not found" });
    await withTransaction(db, async (tx) => {
      await tx.prepare("UPDATE projects SET status = ? WHERE id = ?").run(status, existing.id);
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "project.status_updated",
        entityType: "project",
        entityId: existing.id,
        before: { status: existing.status },
        after: { status }
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "project.status_updated",
        aggregateType: "project",
        aggregateId: existing.id,
        payload: { status, departmentId: existing.department_id }
      });
    });
    eventBus?.scheduleDrain();
    return { ok: true, status };
  });

  app.post("/api/executive-orders", { preHandler: requireRole(["Owner"]) }, async (req, reply) => {
    const parsed = execOrderSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid instruction payload" });
    const d = parsed.data;
    const id = uid("ordx");
    const now = new Date().toISOString();
    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        INSERT INTO executive_orders (id, tenant_id, department_id, title, directive, priority, due_date, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'Sent', ?)
      `).run(id, req.auth.tenantId, d.departmentId, d.title, d.directive, d.priority, d.dueDate, now);
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "executive_order.issued",
        entityType: "executive_order",
        entityId: id,
        after: d
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "executive_order.issued",
        aggregateType: "executive_order",
        aggregateId: id,
        idempotencyKey: `ordx:${id}`,
        payload: d
      });
    });
    eventBus?.scheduleDrain();
    return reply.code(201).send((await db.prepare("SELECT * FROM executive_orders WHERE id = ?").get(id)));
  });

  app.patch("/api/executive-orders/:id", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const status = String(req.body?.status || "");
    if (!["Sent", "In progress", "Stuck", "Done"].includes(status)) {
      return reply.code(400).send({ error: "Invalid instruction status" });
    }
    const existing = (await db.prepare("SELECT * FROM executive_orders WHERE id = ? AND tenant_id = ?").get(req.params.id, req.auth.tenantId));
    if (!existing) return reply.code(404).send({ error: "Instruction not found" });
    await withTransaction(db, async (tx) => {
      await tx.prepare("UPDATE executive_orders SET status = ? WHERE id = ?").run(status, existing.id);
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "executive_order.status_updated",
        entityType: "executive_order",
        entityId: existing.id,
        before: { status: existing.status },
        after: { status }
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "executive_order.status_updated",
        aggregateType: "executive_order",
        aggregateId: existing.id,
        payload: { status, departmentId: existing.department_id }
      });
    });
    eventBus?.scheduleDrain();
    return { ok: true, status };
  });

  // ---------- HELP DESK TICKETS ----------
  app.get("/api/tickets", { preHandler: requireRole(["Staff", "Owner", "Customer"]) }, async (req) => {
    if (req.auth.role === "Customer") {
      return { tickets: (await db.prepare("SELECT * FROM tickets WHERE tenant_id = ? AND LOWER(customer_email) = LOWER(?) ORDER BY created_at DESC").all(req.auth.tenantId, req.auth.email)) };
    }
    return { tickets: (await db.prepare("SELECT * FROM tickets WHERE tenant_id = ? ORDER BY created_at DESC").all(req.auth.tenantId)) };
  });

  app.post("/api/tickets", { preHandler: requireAuth }, async (req, reply) => {
    const subject = String(req.body?.subject || "").trim();
    const orderNumber = String(req.body?.orderNumber || "").trim();
    if (subject.length < 4) return reply.code(400).send({ error: "Subject must be at least 4 characters." });
    const id = uid("tck");
    const now = new Date().toISOString();
    return withTransaction(db, async (tx) => {
      if (tx.dialect === "postgres") {
        await tx.prepare("SELECT id FROM tenants WHERE id = ? FOR UPDATE").get(req.auth.tenantId);
      }
      const count = (await tx.prepare("SELECT COUNT(*) AS c FROM tickets WHERE tenant_id = ?").get(req.auth.tenantId)).c;
      const num = `TCK-${301 + count}`;
      await tx.prepare(`
        INSERT INTO tickets (id, tenant_id, ticket_number, customer_name, customer_email, order_number, subject, status, assigned_to, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'Open', 'Nadia Karim', ?)
      `).run(id, req.auth.tenantId, num, req.auth.fullName, req.auth.email, orderNumber, subject, now);
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "ticket.created",
        entityType: "ticket",
        entityId: id,
        after: { ticketNumber: num, subject }
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "ticket.created",
        aggregateType: "ticket",
        aggregateId: id,
        idempotencyKey: `tck:${id}`,
        payload: { ticketNumber: num, subject, customerEmail: req.auth.email }
      });
      eventBus?.scheduleDrain();
      return reply.code(201).send(await tx.prepare("SELECT * FROM tickets WHERE id = ?").get(id));
    });
  });

  app.patch("/api/tickets/:id", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const status = String(req.body?.status || "");
    if (!["Open", "In Progress", "Resolved"].includes(status)) return reply.code(400).send({ error: "Invalid ticket status" });
    (await db.prepare("UPDATE tickets SET status = ? WHERE id = ? AND tenant_id = ?").run(status, req.params.id, req.auth.tenantId));
    return { ok: true, status };
  });

  // ---------- SOLUTIONS, QUOTES & ONBOARDING ----------
  app.get("/api/solutions", async (_req, reply) => {
    const [overrides, customRows] = await Promise.all([
      db.prepare("SELECT * FROM platform_catalog_overrides").all(),
      db.prepare("SELECT * FROM catalog_items WHERE is_deleted = 0 AND is_active = 1 ORDER BY created_at DESC").all()
    ]);
    const ovMap = new Map(overrides.map((o) => [o.item_id, o]));
    const parseArr = (raw, fallback) => {
      if (!raw) return fallback;
      try {
        const p = JSON.parse(raw);
        return Array.isArray(p) ? p : fallback;
      } catch {
        return fallback;
      }
    };

    const saas = SAAS_MODULES
      .filter((m) => {
        const ov = ovMap.get(m.id);
        return ov ? (Boolean(ov.is_active) && !Number(ov.is_deleted)) : true;
      })
      .map((m) => {
        const ov = ovMap.get(m.id);
        if (!ov) return m;
        return {
          ...m,
          name: ov.name || m.name,
          cat: ov.category || m.cat,
          desc: ov.description ?? m.desc,
          priceBDT: ov.price_minor !== null ? Number(ov.price_minor) : m.priceBDT,
          features: ov.features_json ? parseArr(ov.features_json, m.features) : m.features
        };
      });

    const custom = CUSTOM_SERVICES
      .filter((c) => {
        const ov = ovMap.get(c.id);
        return ov ? (Boolean(ov.is_active) && !Number(ov.is_deleted)) : true;
      })
      .map((c) => {
        const ov = ovMap.get(c.id);
        if (!ov) return c;
        return {
          ...c,
          name: ov.name || c.name,
          cat: ov.category || c.cat,
          desc: ov.description ?? c.desc,
          price: ov.price_label || (ov.price_minor !== null ? `From ৳${Number(ov.price_minor).toLocaleString()}` : c.price),
          features: ov.features_json ? parseArr(ov.features_json, c.features) : c.features
        };
      });

    const bundles = BUNDLED_TIERS
      .filter((b) => {
        const ov = ovMap.get(`bundle_${b.id}`);
        return ov ? (Boolean(ov.is_active) && !Number(ov.is_deleted)) : true;
      })
      .map((b) => {
        const ov = ovMap.get(`bundle_${b.id}`);
        if (!ov) return b;
        return {
          ...b,
          name: ov.name ? ov.name.replace(/\s+Bundle$/i, "") : b.name,
          tagline: ov.description ?? b.tagline,
          monthlyMinorBDT: ov.price_minor !== null ? Number(ov.price_minor) : b.monthlyMinorBDT,
          includes: ov.features_json ? parseArr(ov.features_json, b.includes) : b.includes
        };
      });

    for (const row of customRows) {
      const feats = parseArr(row.features_json, []);
      if (row.item_kind === "saas") {
        saas.push({
          id: row.id,
          cat: row.category || "grow",
          name: row.name,
          alt: row.name,
          type: row.model_label || "SaaS Module",
          priceBDT: row.price_minor !== null ? Number(row.price_minor) : 0,
          unit: "/month",
          model: "Monthly subscription",
          desc: row.description || "",
          features: feats
        });
      } else if (row.item_kind === "bundle") {
        bundles.push({
          id: row.id,
          name: row.name,
          tagline: row.description || row.tagline || "",
          monthlyMinorBDT: row.price_minor !== null ? Number(row.price_minor) : 0,
          limits: row.model_label || "Custom bundle",
          includes: feats
        });
      } else {
        custom.push({
          id: row.id,
          cat: row.category || "grow",
          name: row.name,
          alt: row.name,
          model: row.model_label || "Custom Service",
          price: row.price_label || (row.price_minor !== null ? `৳${Number(row.price_minor).toLocaleString()}` : "Request a quote"),
          desc: row.description || "",
          features: feats
        });
      }
    }

    reply.header("Cache-Control", "public, max-age=15, stale-while-revalidate=30");
    return { saas, custom, bundles, glossary: GLOSSARY };
  });

  app.post("/api/subscriptions", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const { solutionId, solutionName, planName, priceMinor = 0, preferredMethod = "Bank transfer" } = req.body || {};
    if (!solutionId || !solutionName) return reply.code(400).send({ error: "Missing solution selection" });

    // Authoritative server-side price & availability lookup (prevents client price tampering)
    const [ov, customItem] = await Promise.all([
      db.prepare("SELECT * FROM platform_catalog_overrides WHERE item_id = ?").get(solutionId),
      db.prepare("SELECT * FROM catalog_items WHERE id = ?").get(solutionId)
    ]);
    if ((ov && (!ov.is_active || Number(ov.is_deleted) === 1)) || (customItem && (!customItem.is_active || Number(customItem.is_deleted) === 1))) {
      return reply.code(400).send({ error: `'${solutionName}' is currently paused or removed by NineCube HQ.` });
    }
    let authoritativePrice = Math.max(0, Math.round(Number(priceMinor || 0)));
    if (customItem && customItem.price_minor !== null) {
      authoritativePrice = Number(customItem.price_minor);
    } else if (ov && ov.price_minor !== null) {
      authoritativePrice = Number(ov.price_minor);
    } else if (String(solutionId).startsWith("bundle_")) {
      const tierId = String(solutionId).slice("bundle_".length);
      const tier = BUNDLED_TIERS.find((b) => b.id === tierId);
      if (tier) authoritativePrice = Number(tier.monthlyMinorBDT || 0);
    } else {
      const mod = SAAS_MODULES.find((m) => m.id === solutionId);
      if (mod) {
        const plan = mod.plans?.find((p) => p.name === planName);
        authoritativePrice = Number(plan ? plan.price : mod.priceBDT || 0);
      }
    }

    const id = uid("sub");
    const now = new Date().toISOString();
    const renewsAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        INSERT INTO subscriptions (id, tenant_id, solution_id, solution_name, plan_name, currency_code, price_minor, preferred_method, status, billing_cycle, renews_at, auto_renew, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, 'BDT', ?, ?, 'Selected', 'monthly', ?, 1, ?, ?)
      `).run(id, req.auth.tenantId, solutionId, solutionName, planName || "Standard", authoritativePrice, preferredMethod, renewsAt, now, now);
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "subscription.selected",
        entityType: "subscription",
        entityId: id,
        after: { solutionName, planName, preferredMethod }
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "subscription.selected",
        aggregateType: "subscription",
        aggregateId: id,
        idempotencyKey: `sub:${id}`,
        payload: { solutionName, planName, preferredMethod }
      });
    });
    eventBus?.scheduleDrain();
    return reply.code(201).send((await db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(id)));
  });

  app.get("/api/service-requests", { preHandler: requireRole(["Staff", "Owner"]) }, async (req) => {
    return {
      requests: (await db.prepare("SELECT * FROM service_requests WHERE tenant_id = ? ORDER BY created_at DESC").all(req.auth.tenantId))
    };
  });

  app.post("/api/service-requests", { preHandler: requireRole(["Staff", "Owner"]) }, async (req, reply) => {
    const { serviceId, serviceName, preferredChannel = "WhatsApp", notes } = req.body || {};
    if (!serviceId || !notes || String(notes).trim().length < 4) {
      return reply.code(400).send({ error: "Please describe what you need help with." });
    }
    const id = uid("req");
    const now = new Date().toISOString();
    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        INSERT INTO service_requests (id, tenant_id, requester_name, requester_email, requester_phone, business_name, business_type, stage, service_id, service_name, preferred_channel, notes, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Submitted', ?)
      `).run(
        id,
        req.auth.tenantId,
        req.auth.fullName,
        req.auth.email,
        req.auth.phone,
        req.auth.businessName,
        req.auth.businessType || "Retail / E-commerce",
        req.auth.stage || "Already selling",
        serviceId,
        serviceName,
        preferredChannel,
        String(notes).trim(),
        now
      );
      await writeAuditLog(tx, {
        tenantId: req.auth.tenantId,
        actorUserId: req.auth.userId,
        actorRole: req.auth.role,
        action: "service_request.submitted",
        entityType: "service_request",
        entityId: id,
        after: { serviceName, preferredChannel }
      });
      await emitOutboxEvent(tx, {
        tenantId: req.auth.tenantId,
        eventType: "service_request.submitted",
        aggregateType: "service_request",
        aggregateId: id,
        idempotencyKey: `sreq:${id}`,
        payload: { serviceName, preferredChannel }
      });
    });
    eventBus?.scheduleDrain();
    return reply.code(201).send((await db.prepare("SELECT * FROM service_requests WHERE id = ?").get(id)));
  });

  app.patch("/api/onboarding/activation", { preHandler: requireAuth }, async (req) => {
    const tState = (await db.prepare("SELECT * FROM tenant_state WHERE tenant_id = ?").get(req.auth.tenantId));
    const current = tState ? JSON.parse(tState.activation_json) : {};
    const updated = { ...current, ...(req.body || {}) };
    (await db.prepare("UPDATE tenant_state SET activation_json = ? WHERE tenant_id = ?").run(JSON.stringify(updated), req.auth.tenantId));
    return { activation: updated };
  });

  app.post("/api/onboarding/dismiss-help", { preHandler: requireAuth }, async (req) => {
    const key = String(req.body?.key || "");
    if (!key) return { ok: false };
    const tState = (await db.prepare("SELECT * FROM tenant_state WHERE tenant_id = ?").get(req.auth.tenantId));
    const dismissed = tState ? JSON.parse(tState.dismissed_json) : {};
    dismissed[key] = true;
    (await db.prepare("UPDATE tenant_state SET dismissed_json = ? WHERE tenant_id = ?").run(JSON.stringify(dismissed), req.auth.tenantId));
    return { dismissed };
  });
}
