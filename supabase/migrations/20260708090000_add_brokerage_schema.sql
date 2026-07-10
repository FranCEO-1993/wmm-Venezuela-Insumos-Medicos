-- =============================================================================
-- Big Wave - Migration 003: Brokerage Schema
-- =============================================================================
-- Creates the foundational tables for multi-tenancy.
--
-- Tables:
--   - brokerages: The top-level entity for data isolation.
--   - brokerage_users: Links users (from the profiles table) to brokerages
--     with a specific role, enabling role-based access control within a tenancy.
--
-- RLS:
--   - All policies will be scoped to the user's brokerage memberships.
-- =============================================================================

-- ── 1. Types ──────────────────────────────────────────────────────────────────

CREATE TYPE public.brokerage_user_role AS ENUM (
  'owner',
  'admin',
  'broker',
  'viewer'
);

-- ── 2. Table: brokerages ──────────────────────────────────────────────────────

CREATE TABLE public.brokerages (
  id            uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name          text NOT NULL,
  logo_url      text,
  primary_color text,
  country_code  text, -- ISO 3166-1 alpha-2
  created_at    timestamptz DEFAULT now() NOT NULL,
  updated_at    timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.brokerages ENABLE ROW LEVEL SECURITY;

-- ── 3. Table: brokerage_users ─────────────────────────────────────────────────
-- Junction table to link profiles to brokerages with a role.

CREATE TABLE public.brokerage_users (
  id            uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  brokerage_id  uuid NOT NULL REFERENCES public.brokerages(id) ON DELETE CASCADE,
  profile_id    uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role          public.brokerage_user_role NOT NULL,
  created_at    timestamptz DEFAULT now() NOT NULL,
  updated_at    timestamptz DEFAULT now() NOT NULL,

  CONSTRAINT brokerage_users_unique_profile_brokerage UNIQUE (profile_id, brokerage_id)
);

ALTER TABLE public.brokerage_users ENABLE ROW LEVEL SECURITY;

-- ── 4. Helper Functions for RLS ───────────────────────────────────────────────

-- Get the current user's profile_id
CREATE OR REPLACE FUNCTION public.current_user_profile_id()
RETURNS uuid
LANGUAGE sql STABLE
AS $$
  SELECT id FROM public.profiles WHERE auth_user_id = auth.uid() LIMIT 1;
$$;

-- Get the brokerages the current user is a member of
CREATE OR REPLACE FUNCTION public.current_user_brokerage_ids()
RETURNS TABLE(id uuid)
LANGUAGE sql STABLE
AS $$
  SELECT brokerage_id FROM public.brokerage_users WHERE profile_id = public.current_user_profile_id();
$$;


-- ── 5. RLS Policies ───────────────────────────────────────────────────────────

-- Policy: brokerage_users
-- Users can see their own membership records.
-- Owners/Admins can see all memberships within their brokerage.
CREATE POLICY "Users can view own memberships"
  ON public.brokerage_users FOR SELECT
  USING (profile_id = public.current_user_profile_id());

CREATE POLICY "Admins can view all memberships in their brokerage"
  ON public.brokerage_users FOR SELECT
  USING (
    brokerage_id IN (
      SELECT bu.brokerage_id
      FROM public.brokerage_users bu
      WHERE bu.profile_id = public.current_user_profile_id()
      AND (bu.role = 'owner' OR bu.role = 'admin')
    )
  );

-- Policy: brokerages
-- Users can see the brokerages they are a member of.
CREATE POLICY "Users can view their own brokerages"
  ON public.brokerages FOR SELECT
  USING (id IN (SELECT public.current_user_brokerage_ids()));


-- Policy: profiles
-- Allow users to see profiles of other users within the same brokerage.
CREATE POLICY "Users can view profiles in their brokerage"
    ON public.profiles FOR SELECT
    USING (
      id IN (
        SELECT profile_id from public.brokerage_users where brokerage_id IN (SELECT public.current_user_brokerage_ids())
      )
    );


-- ── 6. Indexes ────────────────────────────────────────────────────────────────

CREATE INDEX idx_brokerage_users_brokerage_id ON public.brokerage_users(brokerage_id);
CREATE INDEX idx_brokerage_users_profile_id ON public.brokerage_users(profile_id);


-- ── 7. Triggers for updated_at ────────────────────────────────────────────────

CREATE TRIGGER trg_brokerages_updated_at
  BEFORE UPDATE ON public.brokerages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_brokerage_users_updated_at
  BEFORE UPDATE ON public.brokerage_users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

