-- 0001_initiatives.sql

-- Create custom types for enums to enforce data integrity

create type public.initiative_type as enum (
  'CAMPAIGN',
  'RETAINER',
  'BUILD',
  'ONBOARDING',
  'ONEOFF',
  'INTERNAL'
);

create type public.initiative_status as enum (
  'PLANNING',
  'ACTIVE',
  'BLOCKED',
  'DELIVERED',
  'ARCHIVED'
);


-- Initiatives Table
-- Represents a client outcome or internal project with a defined end state.
-- It's the container that gives context to tasks.
create table public.initiatives (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  title text not null,
  type initiative_type not null,
  client_lifecycle public.client_lifecycle_stage, -- Denormalized from client for historical context
  am_owner_id uuid references public.users(id),
  due_date timestamptz,
  status initiative_status not null default 'PLANNING',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for performance
create index idx_initiatives_client_id on public.initiatives(client_id);
create index idx_initiatives_am_owner_id on public.initiatives(am_owner_id);
create index idx_initiatives_status on public.initiatives(status);


-- Row Level Security
alter table public.initiatives enable row level security;

create policy "Allow users to see initiatives for their projects" on public.initiatives for select using (
  (client_id in (select client_id from tasks where assignee_id = auth.uid())) or
  (am_owner_id = auth.uid()) or
  ((select role from public.users where id = auth.uid()) = 'ADMIN')
);

create policy "Allow AMs and Admins to manage initiatives" on public.initiatives for all using (
  (am_owner_id = auth.uid()) or
  ((select role from public.users where id = auth.uid()) = 'ADMIN')
);

-- Trigger to update 'updated_at' timestamp
create extension if not exists moddatetime schema extensions;
create trigger handle_updated_at before update on public.initiatives
  for each row execute procedure extensions.moddatetime (updated_at);
