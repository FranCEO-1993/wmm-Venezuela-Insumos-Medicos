CREATE TABLE supplier_stock_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supplier_name TEXT NOT NULL,
    item_name TEXT NOT NULL,
    reported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    angel_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE supplier_stock_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow angels to insert stock reports"
ON supplier_stock_reports
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Allow all users to read stock reports"
ON supplier_stock_reports
FOR SELECT
TO authenticated, anon
USING (true);

CREATE INDEX idx_supplier_stock_reports_supplier_item ON supplier_stock_reports(supplier_name, item_name);
CREATE INDEX idx_supplier_stock_reports_reported_at ON supplier_stock_reports(reported_at);
