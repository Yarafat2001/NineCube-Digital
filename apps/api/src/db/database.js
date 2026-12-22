import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { DEPARTMENTS_BASE } from "../shared/catalog.js";
import { hashPassword, uid } from "../utils/security.js";

export function createDatabase(dbPath = ":memory:") {
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA synchronous = NORMAL;");
  db.exec("PRAGMA temp_store = MEMORY;");
  db.exec("PRAGMA cache_size = -16000;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS tenants (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      business_name TEXT NOT NULL,
      business_type TEXT NOT NULL,
      stage TEXT NOT NULL DEFAULT 'Already selling',
      default_currency TEXT NOT NULL DEFAULT 'BDT',
      plan_tier TEXT NOT NULL DEFAULT 'Professional',
      store_status TEXT NOT NULL DEFAULT 'Live',
      is_sandbox INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      full_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS memberships (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('Guest','Customer','Staff','Inventory','Owner')),
      department_id TEXT,
      created_at TEXT NOT NULL,
      UNIQUE (tenant_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      sku TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Retail',
      currency_code TEXT NOT NULL DEFAULT 'BDT',
      price_minor INTEGER NOT NULL CHECK (price_minor >= 0),
      stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
      reorder_point INTEGER NOT NULL DEFAULT 10,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      UNIQUE (tenant_id, sku)
    );

    CREATE TABLE IF NOT EXISTS inventory_ledger (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      delta_qty INTEGER NOT NULL,
      balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
      reason TEXT NOT NULL,
      reference_id TEXT,
      actor_user_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      order_number TEXT NOT NULL,
      customer_id TEXT,
      customer_name TEXT NOT NULL,
      customer_email TEXT,
      customer_phone TEXT,
      channel TEXT NOT NULL DEFAULT 'Storefront',
      status TEXT NOT NULL DEFAULT 'Pending',
      currency_code TEXT NOT NULL DEFAULT 'BDT',
      total_minor INTEGER NOT NULL CHECK (total_minor >= 0),
      payment_status TEXT NOT NULL DEFAULT 'Unpaid',
      payment_gateway TEXT NOT NULL DEFAULT 'COD',
      items_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE (tenant_id, order_number)
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      invoice_number TEXT NOT NULL,
      pay_token TEXT UNIQUE NOT NULL,
      order_id TEXT,
      customer_name TEXT NOT NULL,
      customer_email TEXT,
      customer_address TEXT DEFAULT '',
      currency_code TEXT NOT NULL DEFAULT 'BDT',
      subtotal_minor INTEGER NOT NULL DEFAULT 0,
      discount_minor INTEGER NOT NULL DEFAULT 0,
      tax_rate_bps INTEGER NOT NULL DEFAULT 0,
      tax_minor INTEGER NOT NULL DEFAULT 0,
      total_minor INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'Draft',
      issue_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      line_items_json TEXT NOT NULL,
      note TEXT DEFAULT '',
      reminder_count INTEGER NOT NULL DEFAULT 0,
      last_reminded_at TEXT,
      paid_at TEXT,
      created_at TEXT NOT NULL,
      UNIQUE (tenant_id, invoice_number)
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      invoice_id TEXT,
      order_id TEXT,
      gateway TEXT NOT NULL,
      gateway_ref TEXT NOT NULL,
      currency_code TEXT NOT NULL DEFAULT 'BDT',
      amount_minor INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Settled',
      settled_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS shipments (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      order_id TEXT NOT NULL,
      carrier TEXT NOT NULL,
      tracking_code TEXT NOT NULL,
      zone TEXT NOT NULL DEFAULT 'Dhaka Metro',
      status TEXT NOT NULL DEFAULT 'Booked',
      sla_days REAL NOT NULL DEFAULT 1.5,
      booked_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ledger_entries (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      entry_type TEXT NOT NULL CHECK (entry_type IN ('income','expense')),
      department_id TEXT,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      currency_code TEXT NOT NULL DEFAULT 'BDT',
      amount_minor INTEGER NOT NULL CHECK (amount_minor > 0),
      entry_date TEXT NOT NULL,
      reference_id TEXT,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      department_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      owner_name TEXT NOT NULL DEFAULT '',
      budget_minor INTEGER NOT NULL DEFAULT 0,
      due_date TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'In progress',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS executive_orders (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      department_id TEXT NOT NULL,
      title TEXT NOT NULL,
      directive TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'High',
      due_date TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Sent',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS department_kpis (
      tenant_id TEXT NOT NULL,
      department_id TEXT NOT NULL,
      kpi_index INTEGER NOT NULL,
      label TEXT NOT NULL,
      actual_value REAL NOT NULL,
      target_value REAL NOT NULL,
      lower_is_better INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (tenant_id, department_id, kpi_index)
    );

    CREATE TABLE IF NOT EXISTS connectors (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      provider TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Available',
      account_label TEXT DEFAULT '',
      last_sync_at TEXT,
      events_synced INTEGER NOT NULL DEFAULT 0,
      config_json TEXT DEFAULT '{}',
      UNIQUE (tenant_id, provider)
    );

    CREATE TABLE IF NOT EXISTS raw_connector_events (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      provider TEXT NOT NULL,
      external_event_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      processed_at TEXT NOT NULL,
      UNIQUE (tenant_id, provider, external_event_id)
    );

    CREATE TABLE IF NOT EXISTS service_requests (
      id TEXT PRIMARY KEY,
      tenant_id TEXT,
      requester_name TEXT NOT NULL,
      requester_email TEXT NOT NULL,
      requester_phone TEXT DEFAULT '',
      business_name TEXT DEFAULT '',
      business_type TEXT NOT NULL DEFAULT 'Retail / E-commerce',
      stage TEXT NOT NULL DEFAULT 'Already selling',
      service_id TEXT NOT NULL,
      service_name TEXT NOT NULL,
      preferred_channel TEXT NOT NULL DEFAULT 'WhatsApp',
      notes TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Submitted',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      solution_id TEXT NOT NULL,
      solution_name TEXT NOT NULL,
      plan_name TEXT NOT NULL,
      currency_code TEXT NOT NULL DEFAULT 'BDT',
      price_minor INTEGER NOT NULL DEFAULT 0,
      preferred_method TEXT NOT NULL DEFAULT 'Bank transfer',
      status TEXT NOT NULL DEFAULT 'Selected',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS club_applications (
      id TEXT PRIMARY KEY,
      tenant_id TEXT UNIQUE NOT NULL,
      business_name TEXT NOT NULL,
      trade_role TEXT NOT NULL,
      market_focus TEXT NOT NULL,
      primary_interest TEXT NOT NULL,
      annual_volume TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending verification',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tickets (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      ticket_number TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT DEFAULT '',
      order_number TEXT DEFAULT '',
      subject TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open',
      assigned_to TEXT DEFAULT 'Customer Help',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS guide_messages (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('user','bot')),
      text TEXT NOT NULL,
      actions_json TEXT DEFAULT '[]',
      suggestions_json TEXT DEFAULT '[]',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tenant_state (
      tenant_id TEXT PRIMARY KEY,
      activation_json TEXT NOT NULL,
      dismissed_json TEXT NOT NULL,
      billing_settings_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      actor_user_id TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      before_json TEXT,
      after_json TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS outbox_events (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      aggregate_type TEXT NOT NULL,
      aggregate_id TEXT NOT NULL,
      idempotency_key TEXT UNIQUE,
      payload_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','processed','failed')),
      attempts INTEGER NOT NULL DEFAULT 0,
      available_at TEXT NOT NULL,
      processed_at TEXT,
      last_error TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cmp_alert_projections (
      tenant_id TEXT PRIMARY KEY,
      alerts_json TEXT NOT NULL,
      event_seq INTEGER NOT NULL DEFAULT 0,
      last_event_id TEXT,
      last_event_type TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS event_deliveries (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      outbox_event_id TEXT NOT NULL,
      consumer_name TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('delivered','skipped','failed')),
      detail TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      UNIQUE (outbox_event_id, consumer_name)
    );

    CREATE TABLE IF NOT EXISTS outgoing_webhooks (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      name TEXT NOT NULL,
      target_url TEXT NOT NULL,
      events_json TEXT NOT NULL DEFAULT '[]',
      signing_secret TEXT NOT NULL,
      secret_preview TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      last_triggered_at TEXT,
      last_status_code INTEGER,
      last_error TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS webhook_deliveries (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      webhook_id TEXT NOT NULL REFERENCES outgoing_webhooks(id) ON DELETE CASCADE,
      outbox_event_id TEXT,
      event_type TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('delivered','failed')),
      http_status INTEGER,
      duration_ms INTEGER NOT NULL DEFAULT 0,
      response_excerpt TEXT NOT NULL DEFAULT '',
      is_test INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS platform_catalog_overrides (
      item_id TEXT PRIMARY KEY,
      item_kind TEXT NOT NULL CHECK (item_kind IN ('bundle', 'saas', 'custom')),
      price_minor INTEGER,
      is_active INTEGER NOT NULL DEFAULT 1,
      admin_note TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS merchant_reviews (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      author_user_id TEXT NOT NULL,
      service_id TEXT,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      title TEXT NOT NULL DEFAULT '',
      comment TEXT NOT NULL,
      sentiment TEXT NOT NULL DEFAULT 'neutral',
      hq_reply TEXT NOT NULL DEFAULT '',
      replied_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS retention_events (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
      actor_user_id TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      event_type TEXT NOT NULL,
      reason_category TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS catalog_items (
      id TEXT PRIMARY KEY,
      item_kind TEXT NOT NULL CHECK (item_kind IN ('bundle', 'saas', 'custom')),
      category TEXT NOT NULL DEFAULT 'grow',
      name TEXT NOT NULL,
      tagline TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      model_label TEXT NOT NULL DEFAULT '',
      price_minor INTEGER,
      price_label TEXT NOT NULL DEFAULT '',
      features_json TEXT NOT NULL DEFAULT '[]',
      is_active INTEGER NOT NULL DEFAULT 1,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS promo_codes (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed')),
      discount_value INTEGER NOT NULL CHECK (discount_value > 0),
      applies_to_tier TEXT NOT NULL DEFAULT 'All',
      max_uses INTEGER,
      used_count INTEGER NOT NULL DEFAULT 0,
      valid_until TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_memberships_user_tenant ON memberships (user_id, tenant_id);
    CREATE INDEX IF NOT EXISTS idx_products_tenant_created ON products (tenant_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_products_tenant_stock ON products (tenant_id, stock_qty, reorder_point);
    CREATE INDEX IF NOT EXISTS idx_inventory_ledger_tenant_created ON inventory_ledger (tenant_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_orders_tenant_created ON orders (tenant_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_orders_tenant_customer ON orders (tenant_id, customer_id);
    CREATE INDEX IF NOT EXISTS idx_orders_tenant_pay_status ON orders (tenant_id, payment_status);
    CREATE INDEX IF NOT EXISTS idx_shipments_tenant_order ON shipments (tenant_id, order_id);
    CREATE INDEX IF NOT EXISTS idx_invoices_tenant_created ON invoices (tenant_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_invoices_tenant_status ON invoices (tenant_id, status);
    CREATE INDEX IF NOT EXISTS idx_payments_tenant_status ON payments (tenant_id, status);
    CREATE INDEX IF NOT EXISTS idx_ledger_entries_tenant_type_dept ON ledger_entries (tenant_id, entry_type, department_id);
    CREATE INDEX IF NOT EXISTS idx_ledger_entries_tenant_date ON ledger_entries (tenant_id, entry_date DESC, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_projects_tenant_dept_created ON projects (tenant_id, department_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_exec_orders_tenant_dept_created ON executive_orders (tenant_id, department_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_raw_conn_events_tenant_proc ON raw_connector_events (tenant_id, processed_at DESC);
    CREATE INDEX IF NOT EXISTS idx_subscriptions_tenant_created ON subscriptions (tenant_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_service_requests_tenant_created ON service_requests (tenant_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_tickets_tenant_created ON tickets (tenant_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_guide_messages_tenant_user_created ON guide_messages (tenant_id, user_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_created ON audit_logs (tenant_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_outbox_pending ON outbox_events (status, available_at, created_at);
    CREATE INDEX IF NOT EXISTS idx_outbox_tenant_created ON outbox_events (tenant_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_event_deliveries_tenant_created ON event_deliveries (tenant_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_outgoing_webhooks_tenant_created ON outgoing_webhooks (tenant_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_webhook_deliveries_tenant_created ON webhook_deliveries (tenant_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_webhook_deliveries_webhook_created ON webhook_deliveries (webhook_id, created_at DESC);
  `);

  ensureSqliteColumn(
    db,
    "service_requests",
    "business_type",
    "TEXT NOT NULL DEFAULT 'Retail / E-commerce'"
  );
  ensureSqliteColumn(db, "service_requests", "stage", "TEXT NOT NULL DEFAULT 'Already selling'");
  ensureSqliteColumn(db, "tenants", "renews_at", "TEXT");
  ensureSqliteColumn(db, "tenants", "notes", "TEXT NOT NULL DEFAULT ''");
  ensureSqliteColumn(db, "subscriptions", "billing_cycle", "TEXT NOT NULL DEFAULT 'monthly'");
  ensureSqliteColumn(db, "subscriptions", "renews_at", "TEXT");
  ensureSqliteColumn(db, "subscriptions", "last_renewed_at", "TEXT");
  ensureSqliteColumn(db, "subscriptions", "auto_renew", "INTEGER NOT NULL DEFAULT 1");
  ensureSqliteColumn(db, "subscriptions", "invoice_id", "TEXT");
  ensureSqliteColumn(db, "subscriptions", "updated_at", "TEXT");

  // Migration 010 parity columns for offline SQLite dev/test runner
  ensureSqliteColumn(db, "tenants", "trial_ends_at", "TEXT");
  ensureSqliteColumn(db, "tenants", "lifecycle_stage", "TEXT NOT NULL DEFAULT 'Active'");
  ensureSqliteColumn(db, "tenants", "health_score", "INTEGER NOT NULL DEFAULT 80");
  ensureSqliteColumn(db, "tenants", "retention_status", "TEXT NOT NULL DEFAULT 'Healthy'");
  ensureSqliteColumn(db, "tenants", "exit_reason", "TEXT");
  ensureSqliteColumn(db, "tenants", "exit_note", "TEXT");

  ensureSqliteColumn(db, "service_requests", "lead_stage", "TEXT NOT NULL DEFAULT 'New'");
  ensureSqliteColumn(db, "service_requests", "assigned_to", "TEXT");
  ensureSqliteColumn(db, "service_requests", "follow_up_at", "TEXT");
  ensureSqliteColumn(db, "service_requests", "lost_reason", "TEXT");

  ensureSqliteColumn(db, "tickets", "priority", "TEXT NOT NULL DEFAULT 'Normal'");
  ensureSqliteColumn(db, "tickets", "category", "TEXT NOT NULL DEFAULT 'General'");
  ensureSqliteColumn(db, "tickets", "resolution_note", "TEXT NOT NULL DEFAULT ''");
  ensureSqliteColumn(db, "tickets", "resolved_at", "TEXT");

  // Migration 011 parity columns for dynamic catalog CRUD
  ensureSqliteColumn(db, "platform_catalog_overrides", "is_deleted", "INTEGER NOT NULL DEFAULT 0");
  ensureSqliteColumn(db, "platform_catalog_overrides", "name", "TEXT");
  ensureSqliteColumn(db, "platform_catalog_overrides", "description", "TEXT");
  ensureSqliteColumn(db, "platform_catalog_overrides", "category", "TEXT");
  ensureSqliteColumn(db, "platform_catalog_overrides", "price_label", "TEXT");
  ensureSqliteColumn(db, "platform_catalog_overrides", "features_json", "TEXT");

  return db;
}

function ensureSqliteColumn(db, table, column, definition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!columns.some((row) => row.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export async function withTransaction(db, callback) {
  if (db.dialect === "postgres") return db.transaction(callback);

  db.exec("BEGIN IMMEDIATE");
  try {
    const result = await callback(db);
    db.exec("COMMIT");
    return result;
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch (rollbackError) {
      error.rollbackError = rollbackError;
    }
    throw error;
  }
}

export async function writeAuditLog(db, { tenantId, actorUserId, actorRole, action, entityType, entityId, before = null, after = null }) {
  (await db.prepare(`
    INSERT INTO audit_logs (id, tenant_id, actor_user_id, actor_role, action, entity_type, entity_id, before_json, after_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    uid("aud"),
    tenantId,
    actorUserId,
    actorRole,
    action,
    entityType,
    entityId,
    before ? JSON.stringify(before) : null,
    after ? JSON.stringify(after) : null,
    new Date().toISOString()
  ));
}

export async function seedNineCubeHqTenant(db) {
  const existing = await db.prepare("SELECT id FROM tenants WHERE id = 'ten_ninecube_hq'").get();
  if (existing) return false;

  const now = new Date().toISOString();
  const tenantId = "ten_ninecube_hq";
  const adminId = "usr_ninecube_admin";

  await db.prepare(`
    INSERT INTO tenants (id, slug, business_name, business_type, stage, default_currency, plan_tier, store_status, is_sandbox, expires_at, renews_at, notes, created_at)
    VALUES (?, 'ninecube-hq', 'NineCube Digital HQ', 'Professional Services', 'Managing multiple branches', 'BDT', 'Enterprise', 'Live', 0, NULL, NULL, 'Internal NineCube Platform HQ Control Plane', ?)
  `).run(tenantId, now);

  await db.prepare(`
    INSERT INTO users (id, email, phone, full_name, password_hash, created_at)
    VALUES (?, 'admin@ninecubedigital.online', '+880 1700 000001', 'NineCube HQ Admin', ?, ?)
    ON CONFLICT DO NOTHING
  `).run(adminId, hashPassword("NineCube2026!"), now);

  await db.prepare(`
    INSERT INTO memberships (id, tenant_id, user_id, role, department_id, created_at)
    VALUES (?, ?, ?, 'Owner', NULL, ?)
    ON CONFLICT DO NOTHING
  `).run(uid("mem"), tenantId, adminId, now);

  await db.prepare(`
    INSERT INTO tenant_state (tenant_id, activation_json, dismissed_json, billing_settings_json)
    VALUES (?, ?, '{}', ?)
    ON CONFLICT DO NOTHING
  `).run(
    tenantId,
    JSON.stringify({ business: true, solution: true, setup: true, confirm: true }),
    JSON.stringify({
      legalName: "NineCube Digital",
      taxId: "BIN-NINECUBE-HQ",
      invoicePrefix: "NC-",
      defaultDueDays: 7,
      footerNote: "NineCube Digital HQ — Platform Billing & Operations"
    })
  );

  await writeAuditLog(db, {
    tenantId,
    actorUserId: adminId,
    actorRole: "Owner",
    action: "platform.hq_initialized",
    entityType: "tenant",
    entityId: tenantId,
    after: { email: "admin@ninecubedigital.online", role: "Platform Admin" }
  });

  return true;
}

export async function seedRexylMerchantTenant(db) {
  const now = new Date().toISOString();
  const renewsAt = new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString();
  const tenantId = "ten_rexyl_textile";
  const ownerId = "usr_rexyl_md";
  const rexylPwHash = hashPassword("ChangeMe!2026");

  // Always ensure all 4 Rexyl team accounts exist idempotently (even on upgraded DBs)
  const rexylUsers = [
    { id: "usr_rexyl_md", email: "md@rexyl.net", phone: "+880 1711 220099", name: "Rexyl Managing Director", role: "Owner", dept: null },
    { id: "usr_rexyl_lead", email: "lead@rexyl.net", phone: "+880 1711 220100", name: "Rexyl Sourcing Lead", role: "Staff", dept: "operations" },
    { id: "usr_rexyl_coord", email: "coordinator@rexyl.net", phone: "+880 1711 220101", name: "Rexyl Coordinator", role: "Staff", dept: "sales" },
    { id: "usr_rexyl_fin", email: "finance@rexyl.net", phone: "+880 1711 220102", name: "Rexyl Finance", role: "Staff", dept: "finance" }
  ];

  const existing = await db.prepare("SELECT id FROM tenants WHERE id = ?").get(tenantId);
  if (!existing) {
    await db.prepare(`
      INSERT INTO tenants (id, slug, business_name, business_type, stage, default_currency, plan_tier, store_status, is_sandbox, expires_at, renews_at, notes, created_at)
      VALUES (?, 'rexyl-textile', 'Rexyl Textile Limited', 'Manufacturing', 'Growing an existing business', 'BDT', 'Enterprise', 'Live', 0, NULL, ?, ?, ?)
    `).run(
      tenantId,
      renewsAt,
      "Live external system: https://rexyl-sourcing-desk.onrender.com/ (Rexyl Sourcing Desk — Next.js 16)",
      now
    );
  }

  for (const u of rexylUsers) {
    await db.prepare(`
      INSERT INTO users (id, email, phone, full_name, password_hash, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT DO NOTHING
    `).run(u.id, u.email, u.phone, u.name, rexylPwHash, now);
    await db.prepare(`
      UPDATE users SET password_hash = ?, full_name = ? WHERE id = ?
    `).run(rexylPwHash, u.name, u.id);
    await db.prepare(`
      INSERT INTO memberships (id, tenant_id, user_id, role, department_id, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT DO NOTHING
    `).run(uid("mem"), tenantId, u.id, u.role, u.dept, now);
  }

  if (existing) return false;

  const alignedServices = [
    { solutionId: "bundle_Enterprise", name: "NineCube Enterprise Bundle", plan: "Enterprise", price: 48000 },
    { solutionId: "seo", name: "SEO & Google Visibility", plan: "B2B Export SEO", price: 15000 },
    { solutionId: "social", name: "Social Media Handling", plan: "LinkedIn & Meta Growth", price: 12000 },
    { solutionId: "marketing", name: "Online Ads & Campaigns", plan: "Lead Acquisition", price: 10000 },
    { solutionId: "inventory", name: "Stock Tracker", plan: "Fabric & Sample Ledger", price: 3000 },
    { solutionId: "accountingpro", name: "Full Accounting (Advanced)", plan: "Billing & Reconciliation", price: 8000 },
    { solutionId: "orders", name: "Sales & Orders Tracker", plan: "Sourcing Order Pipeline", price: 2000 },
    { solutionId: "integration", name: "Payments & Delivery Integration", plan: "Rexyl Render Desk Sync", price: 5000 }
  ];

  for (const s of alignedServices) {
    await db.prepare(`
      INSERT INTO subscriptions (
        id, tenant_id, solution_id, solution_name, plan_name, currency_code, price_minor,
        preferred_method, status, billing_cycle, renews_at, last_renewed_at, auto_renew, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, 'BDT', ?, 'Bank transfer', 'Active', 'monthly', ?, ?, 1, ?, ?)
    `).run(uid("sub"), tenantId, s.solutionId, s.name, s.plan, s.price, renewsAt, now, now, now);
  }

  await db.prepare(`
    INSERT INTO service_requests (
      id, tenant_id, requester_name, requester_email, requester_phone, business_name, business_type, stage,
      service_id, service_name, preferred_channel, notes, status, created_at
    )
    VALUES (?, ?, 'Rexyl MD', 'md@rexyl.net', '+880 1711 220099', 'Rexyl Textile Limited', 'Manufacturing', 'Growing an existing business',
            'seo', 'SEO & Google Visibility', 'WhatsApp',
            'Technical SEO audit, sitemap/robots verification, and B2B buyer keyword targeting for https://rexyl-sourcing-desk.onrender.com/',
            'In review', ?)
  `).run(uid("req"), tenantId, now);

  await db.prepare(`
    INSERT INTO tenant_state (tenant_id, activation_json, dismissed_json, billing_settings_json)
    VALUES (?, ?, '{}', ?)
    ON CONFLICT DO NOTHING
  `).run(
    tenantId,
    JSON.stringify({ business: true, solution: true, setup: true, confirm: false }),
    JSON.stringify({
      legalName: "Rexyl Textile Limited",
      taxId: "BIN-REXYL-2026",
      invoicePrefix: "RXL-",
      defaultDueDays: 14,
      footerNote: "Managed via NineCube Digital · https://rexyl-sourcing-desk.onrender.com/"
    })
  );

  await writeAuditLog(db, {
    tenantId,
    actorUserId: ownerId,
    actorRole: "Owner",
    action: "merchant.rexyl_onboarded",
    entityType: "tenant",
    entityId: tenantId,
    after: { externalUrl: "https://rexyl-sourcing-desk.onrender.com/", alignedCount: alignedServices.length }
  });

  return true;
}

export async function seedTenantWorkspace(db, {
  tenantId,
  slug,
  businessName,
  businessType = "Fashion / Lifestyle",
  stage = "Already selling",
  isSandbox = false,
  actorUserId = "usr_owner_demo",
  createDemoUsers = false
}) {
  const now = new Date().toISOString();
  const expiresAt = isSandbox ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() : null;
  const renewsAt = new Date(Date.now() + (isSandbox ? 24 * 60 * 60 * 1000 : 12 * 24 * 60 * 60 * 1000)).toISOString();

  (await db.prepare(`
    INSERT INTO tenants (id, slug, business_name, business_type, stage, default_currency, plan_tier, store_status, is_sandbox, expires_at, renews_at, created_at)
    VALUES (?, ?, ?, ?, ?, 'BDT', 'Professional', 'Live', ?, ?, ?, ?)
  `).run(tenantId, slug, businessName, businessType, stage, isSandbox ? 1 : 0, expiresAt, renewsAt, now));

  await db.prepare(`
    INSERT INTO subscriptions (id, tenant_id, solution_id, solution_name, plan_name, currency_code, price_minor, preferred_method, status, billing_cycle, renews_at, last_renewed_at, auto_renew, created_at, updated_at)
    VALUES (?, ?, 'bundle_Professional', 'NineCube Professional Bundle', 'Professional', 'BDT', 24000, 'Bank transfer', 'Active', 'monthly', ?, ?, 1, ?, ?)
  `).run(uid("sub"), tenantId, renewsAt, now, now, now);

  if (createDemoUsers) {
    const pwHash = hashPassword("NineCube2026!");
    const demoUsers = [
      { id: "usr_owner_demo", email: "owner@dhakathread.com", phone: "+880 1711 000101", name: "Tariq Rahman", role: "Owner", dept: null },
      { id: "usr_staff_demo", email: "staff@dhakathread.com", phone: "+880 1711 000102", name: "Nadia Karim", role: "Staff", dept: "operations" },
      { id: "usr_inv_demo", email: "inventory@dhakathread.com", phone: "+880 1711 000103", name: "Rafiq Hasan", role: "Inventory", dept: "inventory" },
      { id: "usr_cust_demo", email: "customer@dhakathread.com", phone: "+880 1711 000104", name: "Amina Chowdhury", role: "Customer", dept: null }
    ];
    for (const u of demoUsers) {
      (await db.prepare(`
        INSERT INTO users (id, email, phone, full_name, password_hash, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT DO NOTHING
      `).run(u.id, u.email, u.phone, u.name, pwHash, now));
      (await db.prepare(`
        INSERT INTO memberships (id, tenant_id, user_id, role, department_id, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT DO NOTHING
      `).run(uid("mem"), tenantId, u.id, u.role, u.dept, now));
    }
  }

  // Products & atomic inventory ledger
  const seedProducts = [
    { id: uid("prd"), sku: "DT-101", name: "Leather Tote Bag", desc: "Full-grain vegetable-tanned leather work tote", cat: "Bags", price: 4500, qty: 18, reorder: 10 },
    { id: uid("prd"), sku: "DT-102", name: "Classic Bi-Fold Wallet", desc: "Hand-stitched slim RFID wallet", cat: "Accessories", price: 1800, qty: 32, reorder: 12 },
    { id: uid("prd"), sku: "DT-103", name: "Crossbody Messenger", desc: "Everyday travel messenger with brass clasp", cat: "Bags", price: 3200, qty: 7, reorder: 10 },
    { id: uid("prd"), sku: "DT-104", name: "Jamdani Heritage Shawl", desc: "Artisan-woven cotton-silk shawl", cat: "Apparel", price: 5400, qty: 5, reorder: 8 },
    { id: uid("prd"), sku: "DT-105", name: "Canvas Weekender Duffle", desc: "Cabin-ready waxed canvas travel bag", cat: "Bags", price: 6200, qty: 14, reorder: 6 }
  ];

  for (const p of seedProducts) {
    (await db.prepare(`
      INSERT INTO products (id, tenant_id, sku, name, description, category, currency_code, price_minor, stock_qty, reorder_point, is_active, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'BDT', ?, ?, ?, 1, ?)
    `).run(p.id, tenantId, p.sku, p.name, p.desc, p.cat, p.price, p.qty, p.reorder, now));

    (await db.prepare(`
      INSERT INTO inventory_ledger (id, tenant_id, product_id, delta_qty, balance_after, reason, reference_id, actor_user_id, created_at)
      VALUES (?, ?, ?, ?, ?, 'initial_seed', 'SEED', ?, ?)
    `).run(uid("invl"), tenantId, p.id, p.qty, p.qty, actorUserId, now));
  }

  // Orders & shipments
  const ord1 = uid("ord");
  const ord2 = uid("ord");
  const ord3 = uid("ord");
  const seedOrders = [
    { id: ord1, num: "NC-1022", cid: "usr_cust_demo", cname: "Amina Chowdhury", cemail: "customer@dhakathread.com", ch: "Storefront", status: "Delivered", total: 4500, payStatus: "Paid", gw: "SSLCommerz", items: [{ sku: "DT-101", name: "Leather Tote Bag", qty: 1, price_minor: 4500 }] },
    { id: ord2, num: "NC-1023", cid: "usr_cust_demo", cname: "Amina Chowdhury", cemail: "customer@dhakathread.com", ch: "WooCommerce", status: "Shipped", total: 3200, payStatus: "Paid", gw: "Stripe", items: [{ sku: "DT-103", name: "Crossbody Messenger", qty: 1, price_minor: 3200 }] },
    { id: ord3, num: "NC-1024", cid: null, cname: "Sylhet Gift House", cemail: "orders@sylhetgift.bd", ch: "Storefront", status: "Pending", total: 5400, payStatus: "Unpaid", gw: "COD", items: [{ sku: "DT-104", name: "Jamdani Heritage Shawl", qty: 1, price_minor: 5400 }] }
  ];
  for (const o of seedOrders) {
    (await db.prepare(`
      INSERT INTO orders (id, tenant_id, order_number, customer_id, customer_name, customer_email, customer_phone, channel, status, currency_code, total_minor, payment_status, payment_gateway, items_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, '+880 1711 000104', ?, ?, 'BDT', ?, ?, ?, ?, ?)
    `).run(o.id, tenantId, o.num, o.cid, o.cname, o.cemail, o.ch, o.status, o.total, o.payStatus, o.gw, JSON.stringify(o.items), now));
  }

  (await db.prepare(`
    INSERT INTO shipments (id, tenant_id, order_id, carrier, tracking_code, zone, status, sla_days, booked_at)
    VALUES (?, ?, ?, 'Steadfast', 'SF-882410', 'Dhaka Metro', 'Delivered', 1.2, ?),
           (?, ?, ?, 'Steadfast', 'SF-882495', 'Chattogram', 'In Transit', 3.4, ?)
  `).run(uid("shp"), tenantId, ord1, now, uid("shp"), tenantId, ord2, now));

  // Seed 4 realistic invoices (with hosted pay tokens)
  const seedInvoices = [
    {
      num: "INV-1001", token: `pay_${tenantId.slice(-4)}_1001`, cust: "Gulshan Boutique", email: "accounts@gulshanboutique.bd",
      status: "Paid", issue: "2026-11-04", due: "2026-11-18",
      items: [{ desc: "Leather Tote Bag (Wholesale x8)", qty: 8, unitMinor: 4200 }, { desc: "Packaging & Tags", qty: 1, unitMinor: 12600 }],
      subtotal: 46200, total: 46200, paidAt: "2026-11-12T10:20:00Z"
    },
    {
      num: "INV-1002", token: `pay_${tenantId.slice(-4)}_1002`, cust: "Dhaka Fashion Hub", email: "finance@dhakafashion.com",
      status: "Sent", issue: "2026-11-28", due: "2026-12-12",
      items: [{ desc: "Crossbody Messenger (Wholesale x20)", qty: 20, unitMinor: 3000 }, { desc: "Express Courier Dispatch", qty: 1, unitMinor: 10000 }],
      subtotal: 70000, total: 70000, paidAt: null
    },
    {
      num: "INV-1003", token: `pay_${tenantId.slice(-4)}_1003`, cust: "Sylhet Gift House", email: "billing@sylhetgift.bd",
      status: "Overdue", issue: "2026-11-08", due: "2026-11-22",
      items: [{ desc: "Jamdani Heritage Shawl (x8)", qty: 8, unitMinor: 5000 }, { desc: "Gift Box Finishing", qty: 8, unitMinor: 1000 }],
      subtotal: 48000, total: 48000, paidAt: null
    },
    {
      num: "INV-1004", token: `pay_${tenantId.slice(-4)}_1004`, cust: "Chattogram Retail", email: "ap@ctgretail.com",
      status: "Draft", issue: "2026-12-03", due: "2026-12-17",
      items: [{ desc: "Classic Bi-Fold Wallet (x15)", qty: 15, unitMinor: 1500 }, { desc: "Display Counter Tray", qty: 1, unitMinor: 2500 }],
      subtotal: 25000, total: 25000, paidAt: null
    }
  ];

  for (const inv of seedInvoices) {
    const invId = uid("inv");
    (await db.prepare(`
      INSERT INTO invoices (id, tenant_id, invoice_number, pay_token, customer_name, customer_email, customer_address, currency_code, subtotal_minor, discount_minor, tax_rate_bps, tax_minor, total_minor, status, issue_date, due_date, line_items_json, note, created_at, paid_at)
      VALUES (?, ?, ?, ?, ?, ?, 'House 14, Road 11, Banani, Dhaka', 'BDT', ?, 0, 0, 0, ?, ?, ?, ?, ?, 'Thank you for your business. Pay securely via link.', ?, ?)
    `).run(invId, tenantId, inv.num, inv.token, inv.cust, inv.email, inv.subtotal, inv.total, inv.status, inv.issue, inv.due, JSON.stringify(inv.items), now, inv.paidAt));

    if (inv.status === "Paid") {
      (await db.prepare(`
        INSERT INTO payments (id, tenant_id, invoice_id, gateway, gateway_ref, currency_code, amount_minor, status, settled_at)
        VALUES (?, ?, ?, 'SSLCommerz', ?, 'BDT', ?, 'Settled', ?)
      `).run(uid("pay"), tenantId, invId, `SSL-${inv.num}`, inv.total, inv.paidAt));
    }
  }

  // Ledger entries (Real SQL Money & Profit—replaces static cash: 410000!)
  const seedLedger = [
    { type: "income", dept: "sales", cat: "Storefront Sales", desc: "November storefront & marketplace settlements", amt: 1250000, date: "2026-11-30" },
    { type: "income", dept: "sales", cat: "Invoice Settlement", desc: "INV-1001 Gulshan Boutique settled", amt: 46200, date: "2026-11-12" },
    { type: "expense", dept: "sales", cat: "Salaries", desc: "Sales commissions & showroom staffing", amt: 168000, date: "2026-11-28" },
    { type: "expense", dept: "operations", cat: "Operations", desc: "Steadfast dispatch & warehouse fulfillment", amt: 214000, date: "2026-11-29" },
    { type: "expense", dept: "inventory", cat: "Buying stock", desc: "Leather hide & brass hardware restock", amt: 126000, date: "2026-11-25" },
    { type: "expense", dept: "finance", cat: "General", desc: "Audit, gateway fees & accounting software", amt: 97000, date: "2026-11-26" },
    { type: "expense", dept: "marketing", cat: "Marketing", desc: "Meta & Google Search acquisition campaigns", amt: 154000, date: "2026-11-27" },
    { type: "expense", dept: "support", cat: "General", desc: "Customer support desk & returns handling", amt: 74000, date: "2026-11-24" },
    { type: "expense", dept: "team", cat: "Salaries", desc: "Admin & staff training workshops", amt: 102000, date: "2026-11-28" }
  ];
  for (const e of seedLedger) {
    (await db.prepare(`
      INSERT INTO ledger_entries (id, tenant_id, entry_type, department_id, category, description, currency_code, amount_minor, entry_date, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'BDT', ?, ?, ?, ?)
    `).run(uid("led"), tenantId, e.type, e.dept, e.cat, e.desc, e.amt, e.date, actorUserId, now));
  }

  // Department KPIs & real Projects (fixes Proto B's contradictory project counts!)
  for (const d of DEPARTMENTS_BASE) {
    for (const [idx, [label, actual, target, lower]] of d.kpis.entries()) {
      await db.prepare(`
        INSERT INTO department_kpis (tenant_id, department_id, kpi_index, label, actual_value, target_value, lower_is_better)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(tenantId, d.id, idx, label, actual, target, lower ? 1 : 0);
    }
  }

  const seedProjects = [
    { dept: "sales", name: "Eid Collection Wholesale Outreach", desc: "Onboard 15 regional retail partners", owner: "Nadia Karim", budget: 45000, due: "2026-12-20", status: "In progress" },
    { dept: "operations", name: "Chattogram Hub SLA Tightening", desc: "Reduce Chattogram delivery average under 2.0 days", owner: "Rafiq Hasan", budget: 30000, due: "2026-12-15", status: "Needs attention" },
    { dept: "inventory", name: "Q4 Barcode & Reorder Audit", desc: "Tag all SKUs with reorder thresholds", owner: "Rafiq Hasan", budget: 18000, due: "2026-12-18", status: "In progress" }
  ];
  for (const p of seedProjects) {
    (await db.prepare(`
      INSERT INTO projects (id, tenant_id, department_id, name, description, owner_name, budget_minor, due_date, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(uid("prj"), tenantId, p.dept, p.name, p.desc, p.owner, p.budget, p.due, p.status, now));
  }

  // Executive instructions
  (await db.prepare(`
    INSERT INTO executive_orders (id, tenant_id, department_id, title, directive, priority, due_date, status, created_at)
    VALUES (?, ?, 'operations', 'Audit Chattogram courier delays', 'Split urgent Chattogram orders between Steadfast and DHL until SLA drops below 2.0 days.', 'High', '2026-12-10', 'In progress', ?),
           (?, ?, 'inventory', 'Restock DT-103 and DT-104 immediately', 'Raise purchase order for 40 units each before weekend campaign.', 'High', '2026-12-09', 'Sent', ?)
  `).run(uid("ordx"), tenantId, now, uid("ordx"), tenantId, now));

  // Layer 3 Connectors (CCE v1)
  const seedConnectors = [
    { provider: "WooCommerce", category: "Storefront", status: "Connected", label: "dhakathread.com/wp-json/wc/v3", lastSync: now, events: 142 },
    { provider: "SSLCommerz", category: "Payment Gateway", status: "Connected", label: "BDT Gateway · bKash & Nagad", lastSync: now, events: 89 },
    { provider: "Stripe", category: "International Gateway", status: "Connected", label: "BDT & USD Global Connect", lastSync: now, events: 34 },
    { provider: "Steadfast", category: "Courier & Fulfillment", status: "Connected", label: "API Key ••••74F2", lastSync: now, events: 67 },
    { provider: "Shopify", category: "Storefront (Week 3-4)", status: "Available", label: "Ready for CCE v1 OAuth", lastSync: null, events: 0 }
  ];
  for (const c of seedConnectors) {
    (await db.prepare(`
      INSERT INTO connectors (id, tenant_id, provider, category, status, account_label, last_sync_at, events_synced)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(uid("con"), tenantId, c.provider, c.category, c.status, c.label, c.lastSync, c.events));
  }

  // Support tickets
  (await db.prepare(`
    INSERT INTO tickets (id, tenant_id, ticket_number, customer_name, customer_email, order_number, subject, status, assigned_to, created_at)
    VALUES (?, ?, 'TCK-301', 'Amina Chowdhury', 'customer@dhakathread.com', 'NC-1023', 'Requesting Chattogram courier tracking update', 'Open', 'Nadia Karim', ?),
           (?, ?, 'TCK-302', 'Gulshan Boutique', 'accounts@gulshanboutique.bd', 'NC-1022', 'VAT invoice PDF copy confirmed', 'Resolved', 'Nadia Karim', ?)
  `).run(uid("tck"), tenantId, now, uid("tck"), tenantId, now));

  // Tenant onboarding & billing settings
  (await db.prepare(`
    INSERT INTO tenant_state (tenant_id, activation_json, dismissed_json, billing_settings_json)
    VALUES (?, ?, '{}', ?)
  `).run(
    tenantId,
    JSON.stringify({ business: true, solution: true, setup: false, confirm: false }),
    JSON.stringify({
      legalName: businessName,
      taxId: "BIN-00481920-0102",
      invoicePrefix: "INV",
      defaultDueDays: 14,
      footerNote: "Payable via hosted Stripe / SSLCommerz link or bank transfer."
    })
  ));

  // Seed initial audit log
  await writeAuditLog(db, {
    tenantId,
    actorUserId,
    actorRole: "Owner",
    action: "tenant.provisioned",
    entityType: "tenant",
    entityId: tenantId,
    after: { businessName, slug, isSandbox }
  });
}
