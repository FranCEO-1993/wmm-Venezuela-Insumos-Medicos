-- supabase/migrations/20240705000000_create_brokerages.sql

-- Create the brokerages table
CREATE TABLE IF NOT EXISTS public.brokerages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMPTZ WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    name TEXT NOT NULL
);

-- Add comments to the table and columns
COMMENT ON TABLE public.brokerages IS 'Stores brokerage firms.';
COMMENT ON COLUMN public.brokerages.id IS 'Unique identifier for the brokerage.';
COMMENT ON COLUMN public.brokerages.created_at IS 'Timestamp of when the brokerage was created.';
COMMENT ON COLUMN public.brokerages.name IS 'The name of the brokerage firm.';

-- Enable Row Level Security
ALTER TABLE public.brokerages ENABLE ROW LEVEL SECURITY;

-- Create policies
-- This is a placeholder policy. In the future, we will link users to brokerages
-- and allow them to see only their own brokerage. For now, we allow all authenticated users.
CREATE POLICY "Allow authenticated users to see all brokerages"
ON public.brokerages
FOR SELECT
TO authenticated
USING (true);
