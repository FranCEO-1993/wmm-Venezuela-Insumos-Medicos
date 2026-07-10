-- Create the user_roles type
CREATE TYPE user_role AS ENUM ('owner', 'admin', 'broker', 'viewer');

-- Create the users table
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  brokerage_id UUID NOT NULL REFERENCES brokerages(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_users_brokerage_id ON users(brokerage_id);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can only see others in their own brokerage" ON users
  FOR SELECT
  USING (brokerage_id = (SELECT brokerage_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can insert into their own brokerage" ON users
  FOR INSERT
  WITH CHECK (brokerage_id = (SELECT brokerage_id FROM users WHERE id = auth.uid()));

-- Note: Update/Delete policies might need to be more restrictive based on roles.
-- For now, allow users to update their own record.
CREATE POLICY "Users can update their own info" ON users
  FOR UPDATE
  USING (id = auth.uid());
