-- Create the brokerages table
CREATE TABLE brokerages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE brokerages ENABLE ROW LEVEL SECURITY;

-- Policies
-- TODO: This will be updated when users and roles are implemented.
-- For now, allow all authenticated users to see all brokerages.
CREATE POLICY "Allow all authenticated users to read brokerages"
ON brokerages
FOR SELECT
TO authenticated
USING (true);
