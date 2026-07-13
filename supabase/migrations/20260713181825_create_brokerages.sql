-- Create the brokerages table
CREATE TABLE public.brokerages (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    name text NOT NULL,
    CONSTRAINT brokerages_pkey PRIMARY KEY (id)
);

-- Enable Row Level Security
ALTER TABLE public.brokerages ENABLE ROW LEVEL SECURITY;

-- Add policies
CREATE POLICY "Allow authenticated users to read all brokerages"
ON public.brokerages
FOR SELECT
TO authenticated
USING (true);
