CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  department_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  owner_name TEXT NOT NULL DEFAULT '',
  budget_minor BIGINT NOT NULL DEFAULT 0,
  due_date TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'In progress',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS executive_orders (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  department_id TEXT NOT NULL,
  title TEXT NOT NULL,
  directive TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'High',
  due_date TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Sent',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS department_kpis (
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  department_id TEXT NOT NULL,
  kpi_index INTEGER NOT NULL,
  label TEXT NOT NULL,
  actual_value DOUBLE PRECISION NOT NULL,
  target_value DOUBLE PRECISION NOT NULL,
  lower_is_better INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (tenant_id, department_id, kpi_index)
);

CREATE TABLE IF NOT EXISTS connectors (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Available',
  account_label TEXT DEFAULT '',
  last_sync_at TIMESTAMPTZ,
  events_synced INTEGER NOT NULL DEFAULT 0,
  config_json JSONB DEFAULT '{}'::jsonb,
  UNIQUE (tenant_id, provider)
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  solution_id TEXT NOT NULL,
  solution_name TEXT NOT NULL,
  plan_name TEXT NOT NULL,
  currency_code TEXT NOT NULL DEFAULT 'BDT',
  price_minor BIGINT NOT NULL DEFAULT 0,
  preferred_method TEXT NOT NULL DEFAULT 'Bank transfer',
  status TEXT NOT NULL DEFAULT 'Selected',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tickets (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  ticket_number TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT DEFAULT '',
  order_number TEXT DEFAULT '',
  subject TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open',
  assigned_to TEXT DEFAULT 'Customer Help',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS guide_messages (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user','bot')),
  text TEXT NOT NULL,
  actions_json JSONB DEFAULT '[]'::jsonb,
  suggestions_json JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tenant_state (
  tenant_id TEXT PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
  activation_json JSONB NOT NULL,
  dismissed_json JSONB NOT NULL,
  billing_settings_json JSONB NOT NULL
);
