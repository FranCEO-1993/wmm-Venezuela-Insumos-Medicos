-- Create the brokerages table
CREATE TABLE IF NOT EXISTS public.brokerages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add comments to the table and columns
COMMENT ON TABLE public.brokerages IS 'Stores brokerage firm information.';
COMMENT ON COLUMN public.brokerages.id IS 'Unique identifier for the brokerage.';
COMMENT ON COLUMN public.brokerages.name IS 'Name of the brokerage firm.';
COMMENT ON COLUMN public.brokerages.created_at IS 'Timestamp of when the brokerage was created.';

-- Enable Row Level Security
ALTER TABLE public.brokerages ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Policy: Allow authenticated users to see their own brokerage
CREATE POLICY "Allow authenticated users to see their own brokerage"
ON public.brokerages
FOR SELECT
USING (auth.uid() IN (SELECT user_id FROM public.user_profiles WHERE brokerage_id = id));

-- Policy: Disallow all public access
-- (Implicitly handled by default-deny, but can be made explicit if needed)

-- Create an index on the name column for faster lookups
CREATE INDEX IF NOT EXISTS idx_brokerages_name ON public.brokerages(name);
