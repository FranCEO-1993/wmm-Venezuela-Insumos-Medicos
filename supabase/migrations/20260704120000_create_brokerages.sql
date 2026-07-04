-- Create the brokerages table
CREATE TABLE public.brokerages (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    name text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.brokerages ENABLE ROW LEVEL SECURITY;

-- Add a policy to allow users to see brokerages they are a part of.
-- This is a placeholder policy and will be updated when users and roles are implemented.
CREATE POLICY "Allow full access to own brokerage"
ON public.brokerages
AS PERMISSIVE FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Add comments to the table and columns
COMMENT ON TABLE public.brokerages IS 'Represents a marine brokerage firm.';
COMMENT ON COLUMN public.brokerages.id IS 'Unique identifier for the brokerage.';
COMMENT ON COLUMN public.brokerages.name IS 'Name of the brokerage firm.';
COMMENT ON COLUMN public.brokerages.created_at IS 'Timestamp of when the brokerage was created.';
