-- NineCube Digital — Hybrid Event-Driven Transactional Outbox, CQRS Projections & Delivery Log

CREATE TABLE IF NOT EXISTS outbox_events (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  aggregate_type TEXT NOT NULL,
  aggregate_id TEXT NOT NULL,
  idempotency_key TEXT UNIQUE,
  payload_json JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','processed','failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  available_at TIMESTAMPTZ NOT NULL,
  processed_at TIMESTAMPTZ,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS cmp_alert_projections (
  tenant_id TEXT PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
  alerts_json JSONB NOT NULL,
  event_seq INTEGER NOT NULL DEFAULT 0,
  last_event_id TEXT,
  last_event_type TEXT,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS event_deliveries (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  outbox_event_id TEXT NOT NULL REFERENCES outbox_events(id) ON DELETE CASCADE,
  consumer_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('delivered','skipped','failed')),
  detail TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL,
  UNIQUE (outbox_event_id, consumer_name)
);

CREATE INDEX IF NOT EXISTS idx_outbox_pending ON outbox_events (status, available_at, created_at);
CREATE INDEX IF NOT EXISTS idx_outbox_tenant_created ON outbox_events (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_event_deliveries_tenant_created ON event_deliveries (tenant_id, created_at DESC);
