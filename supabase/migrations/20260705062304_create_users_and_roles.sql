-- Create the user_role type
CREATE TYPE user_role AS ENUM ('owner', 'admin', 'broker', 'viewer');

-- Create a table for public profiles
CREATE TABLE users (
  id UUID NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  brokerage_id UUID NOT NULL REFERENCES public.brokerages(id) ON DELETE CASCADE,
  role user_role NOT NULL,
  first_name TEXT,
  last_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Set up Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view profiles in their own brokerage"
ON users
FOR SELECT
USING (EXISTS (
  SELECT 1
  FROM users
  WHERE users.id = auth.uid() AND users.brokerage_id = brokerage_id
));

CREATE POLICY "Users can insert their own profile"
ON users
FOR INSERT
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
ON users
FOR UPDATE
USING (auth.uid() = id);
