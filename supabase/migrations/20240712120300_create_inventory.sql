-- Create the inventory_status type
CREATE TYPE inventory_status AS ENUM ('available', 'under_contract', 'sold');

-- Create the inventory table
CREATE TABLE inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brokerage_id UUID NOT NULL REFERENCES brokerages(id) ON DELETE CASCADE,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  length_ft NUMERIC NOT NULL,
  price_cents INTEGER NOT NULL,
  status inventory_status NOT NULL DEFAULT 'available',
  photos JSONB,
  specs JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_inventory_brokerage_id ON inventory(brokerage_id);
CREATE INDEX idx_inventory_status ON inventory(status);

-- Enable Row Level Security
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can manage inventory in their own brokerage" ON inventory
  FOR ALL
  USING (brokerage_id = get_brokerage_id_for_uid())
  WITH CHECK (brokerage_id = get_brokerage_id_for_uid());
