-- Migration 009: NineCube HQ platform service catalog overrides & monitoring

CREATE TABLE IF NOT EXISTS platform_catalog_overrides (
  item_id TEXT PRIMARY KEY,
  item_kind TEXT NOT NULL CHECK (item_kind IN ('bundle', 'saas', 'custom')),
  price_minor INTEGER,
  is_active INTEGER NOT NULL DEFAULT 1,
  admin_note TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);
