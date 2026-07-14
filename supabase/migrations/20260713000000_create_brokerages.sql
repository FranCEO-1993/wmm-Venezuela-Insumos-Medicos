-- Create the brokerages table
CREATE TABLE brokerages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE brokerages ENABLE ROW LEVEL SECURITY;

-- Policies
-- This is a placeholder. In a real multi-tenant app, you'd have a policy
-- that restricts access based on user's brokerage affiliation.
-- For now, we'll allow all authenticated users to see all brokerages.
CREATE POLICY "Allow authenticated users to read brokerages"
  ON brokerages FOR SELECT
  TO authenticated
  USING (true);

-- No INSERT/UPDATE/DELETE policies for now, will be handled by admin or specific roles later.
