ALTER TABLE public.inventory
ADD COLUMN IF NOT EXISTS photos TEXT[],
ADD COLUMN IF NOT EXISTS specs JSONB;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'inventory_status') THEN
        CREATE TYPE inventory_status AS ENUM ('available', 'under_contract', 'sold', 'in_pdi');
        ALTER TABLE public.inventory ALTER COLUMN status TYPE inventory_status USING status::text::inventory_status;
    ELSE
        -- Add values if they don't exist, to make the script idempotent
        ALTER TYPE inventory_status ADD VALUE IF NOT EXISTS 'available';
        ALTER TYPE inventory_status ADD VALUE IF NOT EXISTS 'under_contract';
        ALTER TYPE inventory_status ADD VALUE IF NOT EXISTS 'sold';
        ALTER TYPE inventory_status ADD VALUE IF NOT EXISTS 'in_pdi';
    END IF;
END
$$;

COMMENT ON COLUMN public.inventory.photos IS 'Array of URLs for boat images.';
COMMENT ON COLUMN public.inventory.specs IS 'JSONB object for detailed specifications.';

-- Update RLS policy to include the new columns if necessary
-- The existing policies are likely sufficient as they are row-based, not column-based.
-- Re-granting permissions is good practice after schema changes.

GRANT SELECT (photos, specs) ON TABLE public.inventory TO "anon", "authenticated";
GRANT UPDATE (photos, specs) ON TABLE public.inventory TO "anon", "authenticated";

