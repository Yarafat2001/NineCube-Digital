-- NineCube Digital — Production PostgreSQL 16 Schema (Roadmap Days 1-2)
-- Multi-tenant RLS + Integer minor-unit multi-currency + Immutable audit_logs

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS tenants (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  business_name TEXT NOT NULL,
  business_type TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'Already selling',
  default_currency TEXT NOT NULL DEFAULT 'BDT' CHECK (default_currency IN ('BDT','USD','AED','GBP','EUR','SGD')),
  plan_tier TEXT NOT NULL DEFAULT 'Starter' CHECK (plan_tier IN ('Starter','Growth','Professional','Enterprise')),
  store_status TEXT NOT NULL DEFAULT 'Live',
  is_sandbox BOOLEAN NOT NULL DEFAULT FALSE,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS memberships (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('Guest','Customer','Staff','Inventory','Owner')),
  department_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, user_id)
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  sku TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Retail',
  currency_code TEXT NOT NULL DEFAULT 'BDT',
  price_minor BIGINT NOT NULL CHECK (price_minor >= 0),
  stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  reorder_point INTEGER NOT NULL DEFAULT 10,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, sku)
);

CREATE TABLE IF NOT EXISTS inventory_ledger (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  delta_qty INTEGER NOT NULL,
  balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
  reason TEXT NOT NULL CHECK (reason IN ('initial_seed','restock','order_lock','rto_return','qc_writeoff','manual_adjustment')),
  reference_id TEXT,
  actor_user_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  order_number TEXT NOT NULL,
  customer_id TEXT,
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  customer_phone TEXT,
  channel TEXT NOT NULL DEFAULT 'Storefront',
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Processing','Packed','Shipped','Delivered','RTO','Cancelled')),
  currency_code TEXT NOT NULL DEFAULT 'BDT',
  total_minor BIGINT NOT NULL CHECK (total_minor >= 0),
  payment_status TEXT NOT NULL DEFAULT 'Unpaid' CHECK (payment_status IN ('Unpaid','Pending','Paid','Refunded')),
  payment_gateway TEXT NOT NULL DEFAULT 'COD',
  items_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, order_number)
);

CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL,
  pay_token TEXT UNIQUE NOT NULL,
  order_id TEXT REFERENCES orders(id),
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  customer_address TEXT DEFAULT '',
  currency_code TEXT NOT NULL DEFAULT 'BDT',
  subtotal_minor BIGINT NOT NULL CHECK (subtotal_minor >= 0),
  discount_minor BIGINT NOT NULL DEFAULT 0 CHECK (discount_minor >= 0),
  tax_rate_bps INTEGER NOT NULL DEFAULT 0 CHECK (tax_rate_bps >= 0),
  tax_minor BIGINT NOT NULL DEFAULT 0 CHECK (tax_minor >= 0),
  total_minor BIGINT NOT NULL CHECK (total_minor >= 0),
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft','Sent','Overdue','Paid','Void')),
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  line_items_json JSONB NOT NULL,
  note TEXT DEFAULT '',
  reminder_count INTEGER NOT NULL DEFAULT 0,
  last_reminded_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, invoice_number)
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  invoice_id TEXT REFERENCES invoices(id),
  order_id TEXT REFERENCES orders(id),
  gateway TEXT NOT NULL CHECK (gateway IN ('Stripe','SSLCommerz','bKash','Bank','COD','Manual')),
  gateway_ref TEXT NOT NULL,
  currency_code TEXT NOT NULL DEFAULT 'BDT',
  amount_minor BIGINT NOT NULL CHECK (amount_minor > 0),
  status TEXT NOT NULL DEFAULT 'Settled' CHECK (status IN ('Pending','Settled','Failed','Refunded')),
  settled_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shipments (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  carrier TEXT NOT NULL CHECK (carrier IN ('Steadfast','DHL','Pathao','RedX')),
  tracking_code TEXT NOT NULL,
  zone TEXT NOT NULL DEFAULT 'Dhaka Metro',
  status TEXT NOT NULL DEFAULT 'Booked' CHECK (status IN ('Booked','In Transit','Out for Delivery','Delivered','RTO')),
  sla_days NUMERIC(4,1) NOT NULL DEFAULT 1.5,
  booked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ledger_entries (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  entry_type TEXT NOT NULL CHECK (entry_type IN ('income','expense')),
  department_id TEXT,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  currency_code TEXT NOT NULL DEFAULT 'BDT',
  amount_minor BIGINT NOT NULL CHECK (amount_minor > 0),
  entry_date DATE NOT NULL,
  reference_id TEXT,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS service_requests (
  id TEXT PRIMARY KEY,
  tenant_id TEXT,
  requester_name TEXT NOT NULL,
  requester_email TEXT NOT NULL,
  requester_phone TEXT,
  business_name TEXT,
  service_id TEXT NOT NULL,
  service_name TEXT NOT NULL,
  preferred_channel TEXT NOT NULL DEFAULT 'WhatsApp',
  notes TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted','In Review','Walkthrough Scheduled','Quoted','Closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS club_applications (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  trade_role TEXT NOT NULL,
  market_focus TEXT NOT NULL,
  primary_interest TEXT NOT NULL,
  annual_volume TEXT,
  status TEXT NOT NULL DEFAULT 'Pending verification' CHECK (status IN ('Pending verification','Verified Member','Declined')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id)
);

CREATE TABLE IF NOT EXISTS raw_connector_events (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  external_event_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload_json JSONB NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, provider, external_event_id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  actor_user_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  before_json JSONB,
  after_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row-Level Security on tenant-scoped tables
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ledger_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
