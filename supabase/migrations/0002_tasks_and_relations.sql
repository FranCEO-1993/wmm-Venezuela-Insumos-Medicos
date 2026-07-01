-- 0002_tasks_and_relations.sql

-- Define custom types for domains, work types, and statuses

create type public.task_context as enum ('CLIENT', 'WMM', 'ORG');
create type public.task_domain as enum ('ADS', 'CRM', 'CNT', 'DES', 'DEV', 'EML', 'SEO', 'AM', 'INT');
create type public.task_size as enum ('XS', 'S', 'M', 'L');

-- Domain-specific statuses
create type public.status_ads_seo as enum ('TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE');
create type public.status_crm_dev as enum ('TODO', 'IN_PROGRESS', 'INTERNAL_QA', 'CLIENT_REVIEW', 'DONE');
create type public.status_cnt_des as enum ('TODO', 'IN_PROGRESS', 'INTERNAL_FEEDBACK', 'REVISION', 'CLIENT_APPROVAL', 'DONE');
create type public.status_eml as enum ('TODO', 'IN_PROGRESS', 'QA', 'SCHEDULED', 'SENT');
create type public.status_am as enum ('TODO', 'IN_PROGRESS', 'WAITING_CLIENT', 'DONE');
create type public.status_int_strategy as enum ('TODO', 'IN_PROGRESS', 'DONE');

-- Junction table for many-to-many relationship between teams and domains
create table public.team_domain_map (
  team_id uuid not null references public.teams(id) on delete cascade,
  domain task_domain not null,
  is_primary boolean not null default false,
  primary key (team_id, domain)
);
alter table public.team_domain_map enable row level security;
create policy "Allow all users to read team domain map" on public.team_domain_map for select using (true);
create policy "Allow admins to manage team domain map" on public.team_domain_map for all using (
  (select auth.uid() in (select id from public.users where role = 'ADMIN'))
);

-- Tasks Table
-- The core unit of work. Belongs to an initiative and a client.
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  initiative_id uuid references public.initiatives(id) on delete set null,
  context task_context not null,
  title text not null,
  domain task_domain not null,
  work_type text not null, -- Using text to allow flexibility with domain.work_type format
  team_id uuid references public.teams(id),
  assignee_id uuid references public.users(id),
  status text not null default 'TODO',
  size task_size,
  est_hours numeric(4, 2),
  actual_hours numeric(4, 2),
  due_date timestamptz,
  blocked_by uuid references public.tasks(id) on delete set null,
  seq integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for performance
create index idx_tasks_client_id on public.tasks(client_id);
create index idx_tasks_initiative_id on public.tasks(initiative_id);
create index idx_tasks_assignee_id on public.tasks(assignee_id);
create index idx_tasks_team_id on public.tasks(team_id);
create index idx_tasks_domain on public.tasks(domain);
create index idx_tasks_status on public.tasks(status);

-- Row Level Security for Tasks
alter table public.tasks enable row level security;

create policy "Allow users to see tasks assigned to them or their team" on public.tasks for select using (
  (assignee_id = auth.uid()) or
  (team_id in (select team_id from public.users where id = auth.uid()))
);

create policy "Allow users to see tasks in their initiatives" on public.tasks for select using (
  (initiative_id in (select id from public.initiatives where am_owner_id = auth.uid()))
);

create policy "Allow admins to see all tasks" on public.tasks for select using (
  (select role from public.users where id = auth.uid()) = 'ADMIN'
);

create policy "Allow assigned user to update task" on public.tasks for update using (
  assignee_id = auth.uid()
) with check (
  assignee_id = auth.uid()
);

create policy "Allow AMs and Admins to manage tasks in their initiatives" on public.tasks for all using (
  (initiative_id in (select id from public.initiatives where am_owner_id = auth.uid())) or
  ((select role from public.users where id = auth.uid()) = 'ADMIN')
);


-- Trigger to update 'updated_at' timestamp
create trigger handle_updated_at before update on public.tasks
  for each row execute procedure extensions.moddatetime (updated_at);

-- NOTE: The logic to enforce status flow based on domain will be handled
-- either in the application layer or via a more complex trigger function,
-- which will be added in a subsequent migration if needed.
-- For now, status is a text field to allow flexibility.
