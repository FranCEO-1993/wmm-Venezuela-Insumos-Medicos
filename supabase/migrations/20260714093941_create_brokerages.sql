-- Create brokerages table
CREATE TABLE IF NOT EXISTS public.brokerages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.brokerages ENABLE ROW LEVEL SECURITY;

-- Add policy: only allow access to brokerage members (will implement user-brokerage link later)
-- For now, open read for authenticated users, but restricted to member logic soon.
CREATE POLICY "Allow authenticated access" ON public.brokerages
    FOR SELECT USING (auth.role() = 'authenticated');
