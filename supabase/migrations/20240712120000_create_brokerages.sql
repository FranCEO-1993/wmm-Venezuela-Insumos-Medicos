-- Create the brokerages table
CREATE TABLE brokerages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE brokerages ENABLE ROW LEVEL SECURITY;

-- Policies
-- TODO: Add policies that scope access to a user's brokerage affiliation.
-- For now, allow public read access.
CREATE POLICY "Allow public read access to brokerages" ON brokerages
  FOR SELECT
  USING (true);
