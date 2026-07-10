-- 20260710020100_create_suppliers.sql

-- Create the suppliers table
create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  chain text,
  address text,
  phone text,
  lat double precision,
  lng double precision,
  is_verified boolean not null default false,
  last_verified_at timestamptz,
  hours text,
  created_at timestamptz not null default now()
);

alter table public.suppliers enable row level security;

-- Policies for suppliers
create policy "Allow all users to read suppliers" on public.suppliers for select using (true);
create policy "Allow admins to manage suppliers" on public.suppliers for all using ( (select auth.uid() in (select id from public.users where role = 'ADMIN')) );

-- Seed the suppliers table with the data from the static file
insert into public.suppliers (name, chain, address, phone, lat, lng, is_verified, last_verified_at, hours)
values
  ('Farmatodo Las Mercedes', 'Farmatodo', 'Av. Principal de Las Mercedes, Caracas', '+58-212-991- Farmatodo Las Mercedes', 10.48, -66.85, true, now(), '24h'),
  ('Locatel Sambil', 'Locatel', 'C.C. Sambil, Nivel Autopista, Local AC-C-19, Caracas', '+58-212-267-7171', 10.50, -66.85, true, now(), 'business'),
  ('Hospital Vargas', 'Hospital', 'San José, Caracas', '+58-212-482-5555', 10.51, -66.91, true, now(), '24h'),
  ('Nena''s Farmacia', 'Independiente', 'Av. Casanova, entre calles Coromoto y San Antonio, Caracas', '+58-212-762-3333', 10.49, -66.87, true, now(), 'business'),
  ('Insumos Medicos G&G', 'Independiente', 'Av. Urdaneta, Edificio Phelps, Piso 1, Oficina 101, Caracas', '+58-212-564-1234', 10.505, -66.905, true, now(), 'business'),
  ('Medicar Express', 'Independiente', 'Av. Francisco de Miranda, Edificio Centro Seguros La Paz, PB, Local L-55, Caracas', '+58-212-239-1122', 10.495, -66.835, false, null, 'business'),
  ('Farma Ahorro Chacao', 'Independiente', 'Av. Mohedano, frente a la Plaza Bolívar de Chacao, Caracas', '+58-212-266-4567', 10.498, -66.860, true, now(), 'business'),
  ('Equipos Médicos La Candelaria', 'Independiente', 'Esquina de Peligro a Puente República, Edif. San Pablo, Local 2, La Candelaria, Caracas', '+58-212-578-9876', 10.508, -66.900, true, now(), 'business'),
  ('Fundafarmacia La Castellana', 'Independiente', 'Av. principal de La Castellana, con calle El Bosque, Edificio Multijardín, Nivel PB, Caracas', '+58-212-263-5432', 10.499, -66.852, true, now(), 'business'),
  ('BioMercado El Rosal', 'Independiente', 'Av. Tamanaco, Centro Lido, Nivel Galería, Local G-1, El Rosal, Caracas', '+58-212-952-8877', 10.493, -66.864, false, null, 'business'),
  ('Droguería Nena', 'Independiente', 'Av. Andrés Bello, Edificio Las Fundaciones, PB, Local 4, Caracas', '+58-212-576-1122', 10.502, -66.89, true, now(), 'business'),
  ('Farmacia San Charbel', 'Independiente', 'Av. San Martín, esquina de Angelitos, Edificio San Charbel, PB, Caracas', '+58-212-451-9876', 10.499, -66.925, true, now(), 'business'),
  ('Suministros Médicos Horizonte', 'Independiente', 'Av. Rómulo Gallegos, Edificio Horizon, Piso 2, Oficina 2-A, Caracas', '+58-212-234-5678', 10.491, -66.821, false, null, 'business'),
  ('Farmacias SAAS - La Trinidad', 'SAAS', 'Centro Comercial Expreso La Trinidad, Nivel 1, Local 12, Caracas', '+58-212-945-5566', 10.43, -66.83, true, now(), 'business'),
  ('Botiqueria Santa Monica', 'Botiqueria', 'Av. Arturo Michelena, C.C. Santa Mónica, Nivel PB, Local 1, Caracas', '+58-212-693-4455', 10.47, -66.9, true, now(), 'business'),
  ('Farmatodo El Paraíso', 'Farmatodo', 'Av. Páez, C.C. Multiplazas Paraíso, Nivel Avenida, Local A-1, Caracas', '+58-212-451-1122', 10.48, -66.93, true, now(), '24h'),
  ('Locatel Prados del Este', 'Locatel', 'Av. Principal de Prados del Este, C.C. Prados del Este, Nivel PB, Caracas', '+58-212-979-3344', 10.45, -66.86, true, now(), 'business'),
  ('FarmaGuayanita', 'Independiente', 'Av. Sucre, Catia, frente al Parque del Oeste, Caracas', '+58-212-870-5566', 10.51, -66.94, false, null, 'business'),
  ('Droguería A+ La Candelaria', 'Droguería A+', 'Av. Urdaneta, Edificio El Caribe, Local 1, La Candelaria, Caracas', '+58-212-577-1234', 10.507, -66.901, true, now(), 'business'),
  ('Badan Centro-Norte', 'Badan', 'Av. Panteón, San Bernardino, a 200mts del Hospital de Clínicas Caracas, Caracas', '+58-212-555-8899', 10.513, -66.904, true, now(), 'business'),
  ('Farmaplus Altamira', 'Farmaplus', 'Avenida Luis Roche, con 1ra transversal, Altamira, Caracas', '+58-212-285-1234', 10.499, -66.851, true, now(), 'business'),
  ('Droguería Fénix', 'Independiente', 'Av. Libertador, Edificio Libertador, PB, Local 2, La Campiña, Caracas', '+58-212-731-5678', 10.497, -66.884, true, now(), 'business'),
  ('Clínica Ávila', 'Hospital', 'Av. San Juan Bosco y 6ta Transversal, Altamira, Caracas', '+58-212-276-1111', 10.501, -66.848, true, now(), '24h');
