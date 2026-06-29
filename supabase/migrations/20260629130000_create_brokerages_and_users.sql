-- Create the core multi-tenancy table: brokerages
CREATE TABLE IF NOT EXISTS public.brokerages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.brokerages IS 'Each record represents a distinct marine brokerage, the top-level tenant.';

-- Create a table for users and their roles within a brokerage
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY, -- Corresponds to Clerk user_id
    brokerage_id UUID REFERENCES public.brokerages(id),
    first_name TEXT,
    last_name TEXT,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('owner', 'admin', 'broker', 'viewer')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.users IS 'Stores user profiles and their role within a specific brokerage.';
COMMENT ON COLUMN public.users.id IS 'FK to auth.users.id via Clerk JWT.';

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_brokerage_id ON public.users(brokerage_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);

-- Function to set updated_at timestamp
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Triggers to automatically update the updated_at column
CREATE TRIGGER set_brokerages_updated_at
BEFORE UPDATE ON public.brokerages
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_users_updated_at
BEFORE UPDATE ON public.users
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Enable Row Level Security
ALTER TABLE public.brokerages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can see the brokerage they belong to.
CREATE POLICY "Allow users to see their own brokerage"
ON public.brokerages
FOR SELECT
USING (id = (SELECT brokerage_id FROM public.users WHERE id = auth.uid()));

-- Users can see other users within the same brokerage.
CREATE POLICY "Allow users to see colleagues"
ON public.users
FOR SELECT
USING (brokerage_id = (SELECT brokerage_id FROM public.users WHERE id = auth.uid()));

-- Users can update their own profile information.
CREATE POLICY "Allow users to update their own profile"
ON public.users
FOR UPDATE
USING (id = auth.uid());

-- Brokerage owners can update brokerage settings (placeholder, more specific later)
CREATE POLICY "Allow owners to update their brokerage"
ON public.brokerages
FOR UPDATE
USING (
    (SELECT role FROM public.users WHERE id = auth.uid()) = 'owner' AND
    id = (SELECT brokerage_id FROM public.users WHERE id = auth.uid())
);

-- Publications for realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.brokerages, public.users;
