-- Create a type for deal stages to enforce consistency
CREATE TYPE public.deal_status AS ENUM (
    'lead',
    'quote',
    'deposit',
    'contract',
    'sea_trial',
    'pdi',
    'delivery',
    'archived'
);

-- Create the deals table to track sales pipeline
CREATE TABLE IF NOT EXISTS public.deals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brokerage_id UUID NOT NULL REFERENCES public.brokerages(id) ON DELETE CASCADE,
    boat_id UUID REFERENCES public.boats(id) ON DELETE SET NULL,
    buyer_contact_id UUID, -- FK will be added when contacts table is created
    broker_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    status public.deal_status NOT NULL DEFAULT 'lead',
    price_cents BIGINT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    archived_at TIMESTAMPTZ
);

COMMENT ON TABLE public.deals IS 'Sales pipeline for marine vessels.';
COMMENT ON COLUMN public.deals.buyer_contact_id IS 'References the contact buying the boat.';
COMMENT ON COLUMN public.deals.broker_id IS 'References the user (broker) managing the deal.';
COMMENT ON COLUMN public.deals.price_cents IS 'Agreed price in cents.';

-- Add indexes for frequent lookups
CREATE INDEX IF NOT EXISTS idx_deals_brokerage_id ON public.deals(brokerage_id);
CREATE INDEX IF NOT EXISTS idx_deals_boat_id ON public.deals(boat_id);
CREATE INDEX IF NOT EXISTS idx_deals_broker_id ON public.deals(broker_id);
CREATE INDEX IF NOT EXISTS idx_deals_status ON public.deals(status);

-- Trigger to automatically update the updated_at column
CREATE TRIGGER set_deals_updated_at
BEFORE UPDATE ON public.deals
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Enable Row Level Security
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can see deals within their brokerage.
CREATE POLICY "Allow users to see deals in their brokerage"
ON public.deals
FOR SELECT
USING (brokerage_id = (SELECT brokerage_id FROM public.users WHERE id = auth.uid()));

-- Users with 'admin' or 'owner' or 'broker' roles can insert deals for their brokerage.
CREATE POLICY "Allow authorized users to insert deals"
ON public.deals
FOR INSERT
WITH CHECK (
    brokerage_id = (SELECT brokerage_id FROM public.users WHERE id = auth.uid()) AND
    (SELECT role FROM public.users WHERE id = auth.uid()) IN ('owner', 'admin', 'broker')
);

-- Users with 'admin' or 'owner' or 'broker' roles can update deals in their brokerage.
CREATE POLICY "Allow authorized users to update deals"
ON public.deals
FOR UPDATE
USING (
    brokerage_id = (SELECT brokerage_id FROM public.users WHERE id = auth.uid()) AND
    (SELECT role FROM public.users WHERE id = auth.uid()) IN ('owner', 'admin', 'broker')
);

-- Note: No DELETE policy to enforce soft-deletes via 'archived_at'.

-- Add table to publication for realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.deals;
