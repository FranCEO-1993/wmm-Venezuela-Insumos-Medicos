-- Mission proof photos: receipt + delivery image URLs, and a public Storage
-- bucket. Open-access (anon) to match the current no-auth model — policies are
-- unscoped (apply to all roles), so they keep working if/when auth lands.

-- 1. Columns on missions for the uploaded proof URLs
alter table public.missions add column if not exists receipt_url text;
alter table public.missions add column if not exists delivery_photo_url text;

-- 2. Public storage bucket for the photos
insert into storage.buckets (id, name, public)
values ('mission-proofs', 'mission-proofs', true)
on conflict (id) do nothing;

-- 3. Storage RLS — read + upload for everyone (idempotent)
drop policy if exists "mission_proofs_read" on storage.objects;
create policy "mission_proofs_read" on storage.objects
  for select using (bucket_id = 'mission-proofs');

drop policy if exists "mission_proofs_insert" on storage.objects;
create policy "mission_proofs_insert" on storage.objects
  for insert with check (bucket_id = 'mission-proofs');
