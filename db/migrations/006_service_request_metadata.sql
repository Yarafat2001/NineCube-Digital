-- Align public enlistment metadata with registration profile fields.
ALTER TABLE service_requests
  ADD COLUMN IF NOT EXISTS business_type TEXT NOT NULL DEFAULT 'Retail / E-commerce';

ALTER TABLE service_requests
  ADD COLUMN IF NOT EXISTS stage TEXT NOT NULL DEFAULT 'Already selling';
