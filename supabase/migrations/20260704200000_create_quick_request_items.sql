-- supabase/migrations/20260704200000_create_quick_request_items.sql

create table public.quick_request_items (
  id serial primary key,
  medicine_id int not null,
  medicine_name text not null,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.quick_request_items enable row level security;

create policy "Allow public read access" on public.quick_request_items for select using (true);
create policy "Allow admins to manage quick request items" on public.quick_request_items for all using ( (select auth.uid() in (select id from public.users where role = 'ADMIN')) );

create trigger on_public_quick_request_items_updated
  before update on public.quick_request_items
  for each row execute procedure public.update_updated_at_column();
