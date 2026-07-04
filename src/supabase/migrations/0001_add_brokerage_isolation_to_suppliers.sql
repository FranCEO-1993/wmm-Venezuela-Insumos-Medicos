-- Add brokerage_id to suppliers and enforce tenant isolation
ALTER TABLE public.suppliers
  ADD COLUMN brokerage_id UUID REFERENCES public.brokerages(id);

-- Add an index for faster lookups on brokerage_id
CREATE INDEX ON public.suppliers (brokerage_id);

-- Drop the old, insecure policies
DROP POLICY "Allow authenticated read access" ON public.suppliers;
DROP POLICY "Allow individual insert access" ON public.suppliers;
DROP POLICY "Allow individual update access" ON public.suppliers;

-- Create new policies scoped to brokerage_id
-- 1. Allow users to read suppliers within their own brokerage
CREATE POLICY "Allow read access based on brokerage"
  ON public.suppliers
  FOR SELECT
  USING (brokerage_id = (
    SELECT current_setting('request.jwt.claims', true)::jsonb ->> 'brokerage_id'
  )::uuid);

-- 2. Allow users to insert suppliers into their own brokerage
CREATE POLICY "Allow insert access based on brokerage"
  ON public.suppliers
  FOR INSERT
  WITH CHECK (brokerage_id = (
    SELECT current_setting('request.jwt.claims', true)::jsonb ->> 'brokerage_id'
  )::uuid);

-- 3. Allow users to update suppliers within their own brokerage
CREATE POLICY "Allow update access based on brokerage"
  ON public.suppliers
  FOR UPDATE
  USING (brokerage_id = (
    SELECT current_setting('request.jwt.claims', true)::jsonb ->> 'brokerage_id'
  )::uuid)
  WITH CHECK (brokerage_id = (
    SELECT current_setting('request.jwt.claims', true)::jsonb ->> 'brokerage_id'
  )::uuid);
