CREATE TABLE public.angels (
  id uuid NOT NULL DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) UNIQUE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  is_available BOOLEAN DEFAULT true
);

ALTER TABLE public.angels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to see available angels"
ON public.angels
FOR SELECT
TO authenticated
USING (is_available = true);

CREATE POLICY "Allow users to see their own angel profile"
ON public.angels
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Allow users to update their own angel profile"
ON public.angels
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Add some seed data for angels
INSERT INTO public.angels (user_id, name, phone, is_available)
VALUES
    ((SELECT id FROM auth.users WHERE email = 'angel1@wmm.dev'), 'Angelica', '+15551112222', true),
    ((SELECT id FROM auth.users WHERE email = 'angel2@wmm.dev'), 'Gabriel', '+15553334444', true),
    ((SELECT id FROM auth.users WHERE email = 'angel3@wmm.dev'), 'Michael', '+15555556666', false);

-- Update missions table to link to angels
ALTER TABLE public.missions
ADD COLUMN assigned_to_angel_id uuid REFERENCES public.angels(id);

CREATE INDEX missions_assigned_to_angel_id_idx ON public.missions(assigned_to_angel_id);
