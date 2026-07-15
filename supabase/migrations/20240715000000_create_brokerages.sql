-- Create the brokerages table
CREATE TABLE brokerages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE brokerages ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Allow authenticated users to see their own brokerage"
ON brokerages
FOR SELECT
USING (
  id IN (
    SELECT brokerage_id FROM users WHERE id = auth.uid()
  )
);

CREATE POLICY "Allow owners to create brokerages"
ON brokerages
FOR INSERT
WITH CHECK (
  (SELECT role FROM users WHERE id = auth.uid()) = 'owner'
);
