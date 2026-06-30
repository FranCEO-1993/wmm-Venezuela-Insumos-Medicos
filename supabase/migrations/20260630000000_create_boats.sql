-- Create the boats table to store inventory
CREATE TABLE IF NOT EXISTS public.boats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brokerage_id UUID NOT NULL REFERENCES public.brokerages(id) ON DELETE CASCADE,
    make TEXT NOT NULL,
    model TEXT NOT NULL,
    year INT NOT NULL,
    length_ft INT NOT NULL,
    price_cents BIGINT NOT NULL,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'under_contract', 'sold', 'in_pdi')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    archived_at TIMESTAMPTZ
);

COMMENT ON TABLE public.boats IS 'Marine vessel inventory for a brokerage.';
COMMENT ON COLUMN public.boats.price_cents IS 'Price in cents to avoid floating point issues.';

-- Add foreign key index
CREATE INDEX IF NOT EXISTS idx_boats_brokerage_id ON public.boats(brokerage_id);
-- Add index on status for quick filtering
CREATE INDEX IF NOT EXISTS idx_boats_status ON public.boats(status);

-- Trigger to automatically update the updated_at column
CREATE TRIGGER set_boats_updated_at
BEFORE UPDATE ON public.boats
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Enable Row Level Security
ALTER TABLE public.boats ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can see boats within their brokerage.
CREATE POLICY "Allow users to see boats in their brokerage"
ON public.boats
FOR SELECT
USING (brokerage_id = (SELECT brokerage_id FROM public.users WHERE id = auth.uid()));

-- Users with 'admin' or 'owner' or 'broker' roles can insert boats for their brokerage.
CREATE POLICY "Allow authorized users to insert boats"
ON public.boats
FOR INSERT
WITH CHECK (
    brokerage_id = (SELECT brokerage_id FROM public.users WHERE id = auth.uid()) AND
    (SELECT role FROM public.users WHERE id = auth.uid()) IN ('owner', 'admin', 'broker')
);

-- Users with 'admin' or 'owner' or 'broker' roles can update boats in their brokerage.
CREATE POLICY "Allow authorized users to update boats"
ON public.boats
FOR UPDATE
USING (
    brokerage_id = (SELECT brokerage_id FROM public.users WHERE id = auth.uid()) AND
    (SELECT role FROM public.users WHERE id = auth.uid()) IN ('owner', 'admin', 'broker')
);

-- Note: No DELETE policy to enforce soft-deletes via 'archived_at'.

-- Add table to publication for realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.boats;
