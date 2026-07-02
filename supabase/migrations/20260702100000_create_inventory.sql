-- supabase/migrations/20260702100000_create_inventory.sql

-- Create the inventory status enum type
CREATE TYPE public.inventory_status AS ENUM (
    'available',
    'under_contract',
    'sold',
    'in_pdi'
);

-- Create the inventory table
CREATE TABLE public.inventory (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    brokerage_id uuid NOT NULL REFERENCES public.brokerages(id) ON DELETE CASCADE,
    make text NOT NULL,
    model text NOT NULL,
    year integer NOT NULL,
    length_ft integer NOT NULL,
    price_cents integer NOT NULL,
    status public.inventory_status NOT NULL DEFAULT 'available',
    photos jsonb DEFAULT '[]'::jsonb,
    specs jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now(),
    archived_at timestamp with time zone
);

-- Add table-level comments
COMMENT ON TABLE public.inventory IS 'Stores boat inventory for each brokerage.';

-- Add column-level comments
COMMENT ON COLUMN public.inventory.price_cents IS 'Price of the boat in cents.';
COMMENT ON COLUMN public.inventory.specs IS 'Additional specifications for the boat.';
COMMENT ON COLUMN public.inventory.photos IS 'Array of URLs for boat images.';

-- Create indexes for foreign keys and frequently filtered columns
CREATE INDEX ON public.inventory (brokerage_id);
CREATE INDEX ON public.inventory (status);

-- Enable Row Level Security
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Allow users to see inventory from their own brokerage
CREATE POLICY "Allow users to access their own brokerage inventory"
ON public.inventory
FOR SELECT
USING (auth.jwt()->>'brokerage_id' = brokerage_id::text);

-- RLS Policy: Allow users to manage inventory from their own brokerage
CREATE POLICY "Allow users to manage their own brokerage inventory"
ON public.inventory
FOR ALL
USING (auth.jwt()->>'brokerage_id' = brokerage_id::text)
WITH CHECK (auth.jwt()->>'brokerage_id' = brokerage_id::text);

-- Function to handle updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at on row modification
CREATE TRIGGER on_inventory_update
BEFORE UPDATE ON public.inventory
FOR EACH ROW
EXECUTE PROCEDURE public.handle_updated_at();
