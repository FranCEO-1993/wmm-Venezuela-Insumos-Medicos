-- Add priority to missions table
ALTER TABLE public.missions
ADD COLUMN priority TEXT NOT NULL DEFAULT 'Standard';

-- Add a check constraint for allowed priority values
ALTER TABLE public.missions
ADD CONSTRAINT missions_priority_check CHECK (priority IN ('Standard', 'Urgent'));

-- Optional: Create an index if we plan to filter by priority frequently
CREATE INDEX idx_missions_priority ON public.missions(priority);

-- Re-enable RLS on the table if it was disabled
-- It's good practice to ensure RLS is enforced.
-- The following command is idempotent.
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
