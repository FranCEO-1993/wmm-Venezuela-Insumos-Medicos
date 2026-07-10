-- Align the deals table with the BROKERAGE_OS_BLUEPRINT

-- Step 1: Rename the enum type from deal_status to deal_stage
ALTER TYPE public.deal_status RENAME TO deal_stage;

-- Step 2: In a single transaction, remove "archived" and update columns.
-- Supabase/Postgres does not allow removing an enum value directly if it is in use.
-- A common workaround involves creating a new type and swapping it.

-- Create a new temporary enum with the correct values from the blueprint
CREATE TYPE public.deal_stage_new AS ENUM (
    'lead',
    'quote',
    'deposit',
    'contract',
    'sea_trial',
    'pdi',
    'delivery'
);

-- Alter the table to use the new enum type, casting existing values.
-- We assume no deals are in the old "archived" state that needs mapping.
ALTER TABLE public.deals
    ALTER COLUMN status TYPE public.deal_stage_new
    USING (status::text::public.deal_stage_new);

-- Drop the old enum
DROP TYPE public.deal_stage;

-- Rename the new enum to the final name
ALTER TYPE public.deal_stage_new RENAME TO deal_stage;


-- Step 3: Rename columns to match the blueprint
ALTER TABLE public.deals
    RENAME COLUMN status TO stage;

-- Rename boat_id to inventory_id
-- First, drop the old index if it exists
DROP INDEX IF EXISTS idx_deals_boat_id;
-- Rename the column
ALTER TABLE public.deals
    RENAME COLUMN boat_id TO inventory_id;
-- Add a new index for the renamed column
CREATE INDEX IF NOT EXISTS idx_deals_inventory_id ON public.deals(inventory_id);
-- Update the comment on the column
COMMENT ON COLUMN public.deals.inventory_id IS 'References the inventory item (boat) being sold.';


-- Rename buyer_contact_id to contact_id
ALTER TABLE public.deals
    RENAME COLUMN buyer_contact_id TO contact_id;
COMMENT ON COLUMN public.deals.contact_id IS 'References the contact buying the boat.';


-- Rename price_cents to value_cents
ALTER TABLE public.deals
    RENAME COLUMN price_cents TO value_cents;
COMMENT ON COLUMN public.deals.value_cents IS 'Agreed deal value in cents.';


-- Step 4: Correct the foreign key reference for inventory_id
-- The original migration referenced public.boats, but it should be public.inventory.
-- Drop the old constraint if it exists. The name might vary, so we find it first.
DO $$
DECLARE
    constraint_name text;
BEGIN
    SELECT conname
    INTO constraint_name
    FROM pg_constraint
    WHERE conrelid = 'public.deals'::regclass
      AND confrelid = 'public.boats'::regclass;

    IF constraint_name IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public.deals DROP CONSTRAINT ' || quote_ident(constraint_name);
    END IF;
END;
$$;

-- Add the correct foreign key constraint to public.inventory
ALTER TABLE public.deals
    ADD CONSTRAINT fk_deals_inventory_id
    FOREIGN KEY (inventory_id)
    REFERENCES public.inventory(id)
    ON DELETE SET NULL;

-- Also add a FK for contact_id which was missing
ALTER TABLE public.deals
    ADD CONSTRAINT fk_deals_contact_id
    FOREIGN KEY (contact_id)
    REFERENCES public.contacts(id)
    ON DELETE SET NULL;
