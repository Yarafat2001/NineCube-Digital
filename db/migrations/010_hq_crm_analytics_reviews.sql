-- PostgreSQL 16+ Migration 010: HQ Executive Analytics, Retention, Lead CRM & Reviews
-- Applied automatically on Render startup via DATABASE_URL_UNPOOLED

-- 1. Extend tenants with lifecycle, conversion & retention fields
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMPTZ;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS lifecycle_stage TEXT NOT NULL DEFAULT 'Active';
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS health_score INTEGER NOT NULL DEFAULT 80;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS retention_status TEXT NOT NULL DEFAULT 'Healthy';
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS exit_reason TEXT;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS exit_note TEXT;

-- 2. Extend service_requests with CRM convince/conversion funnel fields
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS lead_stage TEXT NOT NULL DEFAULT 'New';
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS assigned_to TEXT;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS follow_up_at TIMESTAMPTZ;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS lost_reason TEXT;

-- 3. Extend tickets with priority, category, SLA & resolution metadata
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS priority TEXT NOT NULL DEFAULT 'Normal';
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'General';
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS resolution_note TEXT NOT NULL DEFAULT '';
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMPTZ;

-- 4. Merchant Ratings & Reviews (Owner submits, HQ monitors & replies)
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
  replied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Retention / Stay-or-Exit Decision Log
CREATE TABLE IF NOT EXISTS retention_events (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  actor_user_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  event_type TEXT NOT NULL,
  reason_category TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. PostgreSQL Performance Indexes for HQ Executive Dashboard
CREATE INDEX IF NOT EXISTS idx_tenants_lifecycle_retention ON tenants (lifecycle_stage, retention_status);
CREATE INDEX IF NOT EXISTS idx_service_requests_lead_stage ON service_requests (lead_stage, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tickets_priority_status ON tickets (priority, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_merchant_reviews_tenant_created ON merchant_reviews (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_retention_events_tenant_created ON retention_events (tenant_id, created_at DESC);
