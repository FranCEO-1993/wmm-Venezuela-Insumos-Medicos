-- 0009_add_mission_creator.sql

-- 1. Add created_by column to track the mission creator
alter table public.missions
  add column created_by uuid references auth.users(id) default auth.uid();

-- 2. Add a simple text column to store the role of the creator
alter table public.missions
  add column created_by_role text;

-- 3. Ensure RLS is enabled on the missions table
alter table public.missions enable row level security;

-- 4. Drop existing policies if they exist, to replace them with more specific ones
-- Note: It's often better to be explicit about dropping old policies during a migration
-- to avoid conflicts. We assume a permissive "allow all" might have been used in dev.
drop policy if exists "Authenticated users can read all missions" on public.missions;
drop policy if exists "Enable all access for authenticated users" on public.missions;
drop policy if exists "Enable read access for all users" on public.missions;


-- 5. Add new RLS policies for missions
create policy "Admins can perform all actions"
  on public.missions for all
  using ( is_admin(auth.uid()) )
  with check ( is_admin(auth.uid()) );

create policy "Authenticated users can create missions"
  on public.missions for insert
  with check ( auth.role() = 'authenticated' );

create policy "Users can view their own missions"
  on public.missions for select
  using ( auth.uid() = created_by );

create policy "Angels can view open missions"
  on public.missions for select
  using ( get_my_claim('user_role')::text = 'angel' AND status = 'open' );
  
create policy "Users can update their own missions (in limited statuses)"
  on public.missions for update
  using (
    auth.uid() = created_by AND
    status in ('pending_verification', 'rejected')
  )
  with check (
    auth.uid() = created_by AND
    status in ('pending_verification', 'rejected')
  );

create policy "Angels can update missions they are assigned to"
  on public.missions for update
  using (
    get_my_claim('user_role')::text = 'angel' AND
    angel_id = auth.uid()
  );
