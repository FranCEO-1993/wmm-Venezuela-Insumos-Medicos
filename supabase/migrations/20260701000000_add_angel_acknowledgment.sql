ALTER TABLE public.missions
ADD COLUMN IF NOT EXISTS angel_assigned_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS angel_acknowledged_at TIMESTAMPTZ;

-- No new policy needed, existing policies for INSERT/UPDATE on 'missions' cover this.
