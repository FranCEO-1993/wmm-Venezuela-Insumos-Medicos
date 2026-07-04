-- supabase/migrations/0003_add_caracas_distributors.sql

-- Enable RLS on the table if not already enabled
-- Note: The initial schema should have done this, but we ensure it here for idempotency.
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;

-- Insert new suppliers from Caracas
INSERT INTO public.suppliers (name, address, is_operational, notes)
VALUES
  ('AVPharma C.A.', 'Banco Lara, Piso OF P-N 12 A, Caracas, Miranda, 1060', true, 'Distribuidor autorizado de Bayer.'),
  ('Drogueria VAAMED', 'Caracas', true, 'Contacto: 0424-1272295, admon.vaamed@gmail.com'),
  ('Laboratorios Farma', 'Los Ruices, Caracas', true, 'Fabricante farmacéutico.'),
  ('Adium Venezuela', 'Caracas', true, 'Laboratorio farmacéutico.');

-- Policies for the suppliers table
-- Allow public read access
DROP POLICY IF EXISTS "Allow public read access" ON public.suppliers;
CREATE POLICY "Allow public read access"
ON public.suppliers
FOR SELECT
TO public
USING (true);

-- Allow admin write access
DROP POLICY IF EXISTS "Allow admin write access" ON public.suppliers;
CREATE POLICY "Allow admin write access"
ON public.suppliers
FOR ALL
TO service_role
USING (true);

-- Re-run the function to update the updated_at column
-- This is just to ensure the trigger is still in place after any potential schema changes.
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = now();
   RETURN NEW;
END;
$$ language 'plpgsql';

-- Verify the trigger exists
DO $$
BEGIN
   IF NOT EXISTS (
      SELECT 1
      FROM pg_trigger
      WHERE tgname = 'on_public_suppliers_updated'
   ) THEN
      CREATE TRIGGER on_public_suppliers_updated
      BEFORE UPDATE ON public.suppliers
      FOR EACH ROW
      EXECUTE PROCEDURE public.update_updated_at_column();
   END IF;
END;
$$;