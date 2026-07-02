CREATE TYPE mission_priority AS ENUM ('low', 'medium', 'high');

ALTER TABLE public.missions
ADD COLUMN priority mission_priority DEFAULT 'medium';

-- Add RLS policies for the new column if needed, although it's likely covered by existing policies.
-- For now, we assume existing policies are sufficient.
