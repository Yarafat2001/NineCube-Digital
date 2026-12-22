-- Migration 008: Merchant subscription lifecycle & renewal tracking

ALTER TABLE tenants
  ADD COLUMN IF NOT EXISTS renews_at TEXT;

ALTER TABLE tenants
  ADD COLUMN IF NOT EXISTS notes TEXT NOT NULL DEFAULT '';

ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS billing_cycle TEXT NOT NULL DEFAULT 'monthly';

ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS renews_at TEXT;

ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS last_renewed_at TEXT;

ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS auto_renew INTEGER NOT NULL DEFAULT 1;

ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS invoice_id TEXT;

ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS updated_at TEXT;

CREATE INDEX IF NOT EXISTS idx_tenants_status_plan ON tenants (store_status, plan_tier);
CREATE INDEX IF NOT EXISTS idx_subscriptions_renews_at ON subscriptions (renews_at);
