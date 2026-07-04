-- Create the brokerages table
CREATE TABLE brokerages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE brokerages ENABLE ROW LEVEL SECURITY;

-- Policies
-- For now, allow any authenticated user to see all brokerages.
-- This will be refined once user/brokerage relationships are established.
CREATE POLICY "Authenticated users can view brokerages"
ON brokerages
FOR SELECT
TO authenticated
USING (true);
