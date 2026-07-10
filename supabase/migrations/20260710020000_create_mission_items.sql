-- 20260710020000_create_mission_items.sql

-- Create the mission_items table
create table public.mission_items (
  id uuid primary key default gen_random_uuid(),
  mission_id text references public.missions(id) on delete cascade,
  name text not null,
  quantity int not null default 1,
  created_at timestamptz not null default now()
);

alter table public.mission_items enable row level security;

-- Policies for mission_items
create policy "Allow all users to read mission items" on public.mission_items for select using (true);
create policy "Allow all users to insert mission items" on public.mission_items for insert with check (true);
create policy "Allow all users to update mission items" on public.mission_items for update using (true) with check (true);

-- To maintain data consistency, we'll migrate the existing data from the `items` JSONB array in the `missions` table to the new `mission_items` table.
-- This is a one-time operation.
insert into public.mission_items (mission_id, name, quantity)
select
  id,
  (item->>0)::text as name,
  (item->>1)::int as quantity
from
  public.missions,
  jsonb_array_elements(items) as item;

-- Finally, we can drop the old `items` column from the `missions` table.
alter table public.missions drop column items;
