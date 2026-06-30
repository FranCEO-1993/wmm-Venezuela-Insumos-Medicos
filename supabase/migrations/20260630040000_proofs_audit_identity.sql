-- WMM Rescate — consolidated proof / audit / identity migration.
-- Idempotent: brings the live `missions` table fully in sync with what the app
-- writes, whether the DB has only 001 applied or already has 0005–0010. Adds the
-- proof/identity columns, allows the `delivery_confirmed` status, and (re)creates
-- the public `mission-proofs` storage bucket. Open-access (anon) policies.

-- Columns the app writes (idempotent — no-op if a prior migration added them)
alter table public.missions add column if not exists priority text not null default 'Standard';
alter table public.missions add column if not exists receipt_url text;
alter table public.missions add column if not exists delivery_photo_url text;
alter table public.missions add column if not exists supplier_id text;
alter table public.missions add column if not exists supplier_name text;

-- Proof / identity (new this migration)
alter table public.missions add column if not exists angel_phone text;            -- who delivered (contact)
alter table public.missions add column if not exists funds_sent_at timestamptz;    -- when admin dispatched Zelle
alter table public.missions add column if not exists zelle_proof_url text;         -- optional Zelle screenshot
alter table public.missions add column if not exists delivery_confirmed_at timestamptz; -- when receptor confirmed receipt

-- Allow the delivery_confirmed status (001's CHECK didn't include it)
alter table public.missions drop constraint if exists missions_status_check;
alter table public.missions add constraint missions_status_check
  check (status in (
    'pending_verification','open','active','pending_funds','funded',
    'en_route','completed','delivery_confirmed','rejected'
  ));

-- Storage bucket for receipt / delivery / Zelle proof photos (idempotent)
insert into storage.buckets (id, name, public)
values ('mission-proofs', 'mission-proofs', true)
on conflict (id) do nothing;

drop policy if exists "mission_proofs_read" on storage.objects;
create policy "mission_proofs_read" on storage.objects
  for select using (bucket_id = 'mission-proofs');

drop policy if exists "mission_proofs_insert" on storage.objects;
create policy "mission_proofs_insert" on storage.objects
  for insert with check (bucket_id = 'mission-proofs');
