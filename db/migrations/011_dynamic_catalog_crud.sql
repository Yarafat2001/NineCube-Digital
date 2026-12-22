-- PostgreSQL 16+ Migration 011: Full Dynamic Service Catalog CRUD (Add / Edit / Pause / Soft-Delete)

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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE platform_catalog_overrides ADD COLUMN IF NOT EXISTS is_deleted INTEGER NOT NULL DEFAULT 0;
ALTER TABLE platform_catalog_overrides ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE platform_catalog_overrides ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE platform_catalog_overrides ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE platform_catalog_overrides ADD COLUMN IF NOT EXISTS price_label TEXT;
ALTER TABLE platform_catalog_overrides ADD COLUMN IF NOT EXISTS features_json TEXT;

CREATE INDEX IF NOT EXISTS idx_catalog_items_kind_active ON catalog_items (item_kind, is_active, is_deleted);
