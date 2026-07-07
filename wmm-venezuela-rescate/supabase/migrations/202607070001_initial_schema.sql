CREATE TABLE
  public.suppliers (
    id UUID DEFAULT gen_random_uuid() NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    name TEXT NOT NULL,
    contact_info JSONB,
    operational_status TEXT DEFAULT 'unverified'::TEXT NOT NULL,
    last_verified_at TIMESTAMP WITH TIME ZONE,
    stock_summary TEXT,
    CONSTRAINT suppliers_pkey PRIMARY KEY (id)
  );

ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON public.suppliers FOR
SELECT
  USING (TRUE);