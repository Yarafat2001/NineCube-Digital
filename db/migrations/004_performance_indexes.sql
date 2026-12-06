-- NineCube Digital — Composite Performance Indexes for Tenant-Scoped Queries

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
