-- Create the contacts table
CREATE TABLE IF NOT EXISTS public.contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brokerage_id UUID NOT NULL REFERENCES public.brokerages(id) ON DELETE CASCADE,
    first_name TEXT,
    last_name TEXT,
    email TEXT,
    phone TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    archived_at TIMESTAMPTZ
);

COMMENT ON TABLE public.contacts IS 'Contact information for clients, leads, etc.';

-- Add indexes for frequent lookups
CREATE INDEX IF NOT EXISTS idx_contacts_brokerage_id ON public.contacts(brokerage_id);
CREATE INDEX IF NOT EXISTS idx_contacts_email ON public.contacts(email);

-- Trigger to automatically update the updated_at column
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_contacts_updated_at
BEFORE UPDATE ON public.contacts
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Enable Row Level Security
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can see contacts within their brokerage.
CREATE POLICY "Allow users to see contacts in their brokerage"
ON public.contacts
FOR SELECT
USING (brokerage_id = (SELECT brokerage_id FROM public.users WHERE id = auth.uid()));

-- Users with 'admin' or 'owner' or 'broker' roles can insert contacts for their brokerage.
CREATE POLICY "Allow authorized users to insert contacts"
ON public.contacts
FOR INSERT
WITH CHECK (
    brokerage_id = (SELECT brokerage_id FROM public.users WHERE id = auth.uid()) AND
    (SELECT role FROM public.users WHERE id = auth.uid()) IN ('owner', 'admin', 'broker')
);

-- Users with 'admin' or 'owner' or 'broker' roles can update contacts in their brokerage.
CREATE POLICY "Allow authorized users to update contacts"
ON public.contacts
FOR UPDATE
USING (
    brokerage_id = (SELECT brokerage_id FROM public.users WHERE id = auth.uid()) AND
    (SELECT role FROM public.users WHERE id = auth.uid()) IN ('owner', 'admin', 'broker')
);

-- Note: No DELETE policy to enforce soft-deletes via 'archived_at'.

-- Add table to publication for realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.contacts;
