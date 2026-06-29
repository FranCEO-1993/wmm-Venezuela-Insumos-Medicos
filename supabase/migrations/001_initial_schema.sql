-- WMM Rescate — initial schema
-- Single table backing the missions feed. Column names are quoted camelCase
-- so they round-trip directly with the Mission interface used on the client
-- (the useMissions hook upserts/selects raw Mission objects, no field mapping).

create table if not exists public.missions (
  id              text primary key,
  category        text not null check (category in ('medica', 'damnificados', 'rescate')),
  "urgencyType"   text,
  "extremeUrgency" boolean not null default false,
  hospital        text not null,
  address         text not null,
  "contactName"   text not null,
  "contactRole"   text,
  phone           text not null,
  items           jsonb not null default '[]'::jsonb,
  status          text not null default 'pending_verification'
                    check (status in ('pending_verification','open','active','pending_funds','funded','en_route','completed','rejected')),
  cost            text,
  "angelName"     text,
  "angelZelle"    text,
  "angelNotes"    text,
  "adminFeedback" text,
  lat             double precision,
  lng             double precision,
  eta             integer,
  logs            jsonb not null default '[]'::jsonb,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists missions_status_idx on public.missions (status);
create index if not exists missions_created_at_idx on public.missions (created_at desc);

-- keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists missions_set_updated_at on public.missions;
create trigger missions_set_updated_at
  before update on public.missions
  for each row execute function public.set_updated_at();

-- Realtime
alter publication supabase_realtime add table public.missions;

-- RLS: always on.
-- NOTE: WMM Rescate currently has no auth layer (roles are chosen client-side
-- for the emergency-response demo), so the anon key needs read/insert/update.
-- Deletes are blocked. Before going to real production, add Supabase Auth and
-- tighten these policies to role-scoped access. See SECURITY.md.
alter table public.missions enable row level security;

drop policy if exists "missions_select_anon" on public.missions;
create policy "missions_select_anon" on public.missions
  for select using (true);

drop policy if exists "missions_insert_anon" on public.missions;
create policy "missions_insert_anon" on public.missions
  for insert with check (true);

drop policy if exists "missions_update_anon" on public.missions;
create policy "missions_update_anon" on public.missions
  for update using (true) with check (true);

-- Seed data (matches lib/constants.ts INITIAL_MISSIONS)
insert into public.missions (id, category, "urgencyType", "extremeUrgency", hospital, address, "contactName", phone, items, status, lat, lng, logs)
values
  ('m1', 'medica', 'critica_1h', true, 'Hospital Vargas', 'San José, Caracas', 'Dra. Alejandra Tálamo', '+584121234567',
   '["2x Muletas Talla S","10x Solución Dextro 5%"]'::jsonb, 'open', 10.5152, -66.9126,
   '[{"time":"08:30","msg":"Alerta Creada"},{"time":"08:35","msg":"Verificada por Admin"}]'::jsonb),
  ('m2', 'damnificados', 'hoy', false, 'Refugio Polideportivo', 'La Urbina', 'Carlos Méndez', '+584149876543',
   '["5x Carpas","100L Agua"]'::jsonb, 'pending_verification', 10.4855, -66.8202,
   '[{"time":"09:00","msg":"Alerta Creada"}]'::jsonb)
on conflict (id) do nothing;
