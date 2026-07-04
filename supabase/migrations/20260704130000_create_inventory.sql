-- supabase/migrations/YYYYMMDDHHMMSS_create_inventory.sql

create type public.inventory_status as enum (
    'available',
    'under_contract',
    'sold',
    'in_pdi'
);

create table public.inventory (
    id uuid primary key default gen_random_uuid(),
    brokerage_id uuid not null references public.brokerages(id),
    make text not null,
    model text not null,
    "year" integer not null,
    length_ft integer not null,
    price_cents integer not null,
    status public.inventory_status not null default 'available',
    photos jsonb,
    specs jsonb,
    created_at timestamp with time zone default now() not null,
    updated_at timestamp with time zone default now() not null
);

-- Enable RLS
alter table public.inventory enable row level security;

-- Policies
create policy "Users can view inventory in their brokerage"
on public.inventory for select
using (auth.jwt()->>'brokerage_id' = brokerage_id::text);

create policy "Users can insert inventory for their brokerage"
on public.inventory for insert
with check (auth.jwt()->>'brokerage_id' = brokerage_id::text);

create policy "Users can update inventory in their brokerage"
on public.inventory for update
using (auth.jwt()->>'brokerage_id' = brokerage_id::text);

-- Indexes
create index ix_inventory_brokerage_id on public.inventory(brokerage_id);
create index ix_inventory_status on public.inventory(status);
