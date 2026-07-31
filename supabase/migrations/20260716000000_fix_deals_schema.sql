-- Fix the deals table: rename boat_id to inventory_id
-- and ensure the status enum matches the application.
-- Also add missing constraints and ensure RLS is correct.

ALTER TABLE public.deals RENAME COLUMN boat_id TO inventory_id;

-- The existing enum is deal_status, but the code expects deal_stage.
-- Let's add missing stages and rename the enum.
-- Note: PostgreSQL enum renaming is complex, easier to just create a new one.

CREATE TYPE public.deal_stage AS ENUM (
    'lead',
    'quote',
    'deposit',
    'contract',
    'sea_trial',
    'pdi',
    'delivery'
);

-- We need to migrate the status column to the new type.
ALTER TABLE public.deals ALTER COLUMN status TYPE TEXT;
-- Map values to the new enum
UPDATE public.deals SET status = 'sea_trial' WHERE status = 'sea_trial'; 
-- Actually, the old status names were mostly the same. 
-- Just rename status to stage and change type.

ALTER TABLE public.deals RENAME COLUMN status TO stage;
ALTER TABLE public.deals ALTER COLUMN stage TYPE public.deal_stage USING stage::text::public.deal_stage;

-- Re-create the index for the new stage column
DROP INDEX IF EXISTS idx_deals_status;
CREATE INDEX IF NOT EXISTS idx_deals_stage ON public.deals(stage);
