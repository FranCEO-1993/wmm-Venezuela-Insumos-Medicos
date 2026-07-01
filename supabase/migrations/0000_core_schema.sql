-- 0000_core_schema.sql

-- Create custom types for enums to enforce data integrity

create type public.client_lifecycle_stage as enum (
  'PRE_ONBOARDING',
  'ONBOARDING',
  'ACTIVE',
  'EXPANSION',
  'OFFBOARDING',
  'PAUSED'
);

create type public.user_role as enum (
  'ADMIN',
  'MEMBER'
);

-- 1. Teams Table
-- Stores the different teams within the organization.
create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  lead_id uuid, -- Can be FK to users table later
  color text, -- For UI theming
  created_at timestamptz not null default now()
);
alter table public.teams enable row level security;
create policy "Allow all users to read teams" on public.teams for select using (true);
create policy "Allow admins to manage teams" on public.teams for all using ( (select auth.uid() in (select id from public.users where role = 'ADMIN')) );


-- 2. Users Table
-- Using a simple users table for now. Can be extended with profiles.
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  email text,
  team_id uuid references public.teams(id),
  role user_role not null default 'MEMBER',
  created_at timestamptz not null default now()
);
alter table public.users enable row level security;
create policy "Allow users to read their own data" on public.users for select using ( auth.uid() = id );
create policy "Allow users to read team member data" on public.users for select using (
  team_id in (select team_id from public.users where id = auth.uid())
);
create policy "Allow admins to manage users" on public.users for all using ( (select auth.uid() in (select id from public.users where role = 'ADMIN')) );


-- Add foreign key constraint from teams to users for the lead_id
alter table public.teams add constraint fk_lead_id foreign key (lead_id) references public.users(id);


-- 3. Clients Table
-- Represents the clients of WMM. WMM itself can be a client.
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  code text unique, -- Short code like 'ASH', 'RDS', 'WMM'
  name text not null,
  contract_type text, -- e.g. RETAINER, PROJECT, HYBRID
  lifecycle_stage client_lifecycle_stage not null default 'PRE_ONBOARDING',
  stage_started_at timestamptz not null default now(),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.clients enable row level security;
create policy "Allow all users to read clients" on public.clients for select using (true);
create policy "Allow admins or AMs to manage clients" on public.clients for all using (
  (select auth.uid() in (select id from public.users where role = 'ADMIN')) OR
  (select auth.uid() in (select assignee_id from tasks where tasks.client_id = id and tasks.domain = 'AM'))
);
