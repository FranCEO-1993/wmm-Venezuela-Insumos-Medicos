-- Create the deal_stage type
CREATE TYPE deal_stage AS ENUM (
  'lead',
  'quote',
  'deposit',
  'contract',
  'sea_trial',
  'pdi',
  'delivery'
);

-- Create the deals table
CREATE TABLE deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brokerage_id UUID NOT NULL REFERENCES brokerages(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE RESTRICT,
  inventory_id UUID NOT NULL REFERENCES inventory(id) ON DELETE RESTRICT,
  stage deal_stage NOT NULL DEFAULT 'lead',
  value_cents INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_deals_brokerage_id ON deals(brokerage_id);
CREATE INDEX idx_deals_contact_id ON deals(contact_id);
CREATE INDEX idx_deals_inventory_id ON deals(inventory_id);
CREATE INDEX idx_deals_stage ON deals(stage);

-- Enable Row Level Security
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can manage deals in their own brokerage" ON deals
  FOR ALL
  USING (brokerage_id = get_brokerage_id_for_uid())
  WITH CHECK (brokerage_id = get_brokerage_id_for_uid());
