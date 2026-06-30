-- Base tables for Big Wave

-- Brokerages table
CREATE TABLE IF NOT EXISTS brokerages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE brokerages ENABLE ROW LEVEL SECURITY;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY, -- From Clerk
    brokerage_id UUID NOT NULL REFERENCES brokerages(id),
    first_name TEXT,
    last_name TEXT,
    email TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_users_brokerage_id ON users(brokerage_id);

-- Roles table
CREATE TABLE IF NOT EXISTS roles (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    brokerage_id UUID NOT NULL REFERENCES brokerages(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'broker', 'viewer')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, brokerage_id, role)
);
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_roles_user_id ON roles(user_id);
CREATE INDEX idx_roles_brokerage_id ON roles(brokerage_id);


-- RLS Policies for Brokerages
CREATE POLICY "Brokerage members can view their own brokerage"
ON brokerages FOR SELECT
USING (id IN (SELECT brokerage_id FROM users WHERE id = auth.uid()));

-- RLS Policies for Users
CREATE POLICY "Users can view other users in their own brokerage"
ON users FOR SELECT
USING (brokerage_id IN (SELECT brokerage_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can update their own profile"
ON users FOR UPDATE
USING (id = auth.uid());

-- RLS Policies for Roles
CREATE POLICY "Users can view roles within their own brokerage"
ON roles FOR SELECT
USING (brokerage_id IN (SELECT brokerage_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Admins can manage roles in their brokerage"
ON roles FOR ALL
USING (brokerage_id IN (SELECT brokerage_id FROM users WHERE id = auth.uid() AND EXISTS (SELECT 1 FROM roles WHERE user_id = auth.uid() AND role IN ('admin', 'owner'))))
WITH CHECK (brokerage_id IN (SELECT brokerage_id FROM users WHERE id = auth.uid() AND EXISTS (SELECT 1 FROM roles WHERE user_id = auth.uid() AND role IN ('admin', 'owner'))));
