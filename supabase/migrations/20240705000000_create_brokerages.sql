CREATE TABLE public.brokerages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.brokerages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can see their own brokerage"
ON public.brokerages FOR SELECT
USING (auth.uid() IN (SELECT user_id FROM public.brokerage_users WHERE brokerage_id = id));

CREATE POLICY "Owners can insert brokerages"
ON public.brokerages FOR INSERT
WITH CHECK (auth.uid() IN (SELECT user_id FROM public.brokerage_users WHERE brokerage_id = id AND role = 'owner'));

CREATE POLICY "Owners can update their brokerage"
ON public.brokerages FOR UPDATE
USING (auth.uid() IN (SELECT user_id FROM public.brokerage_users WHERE brokerage_id = id AND role = 'owner'));
