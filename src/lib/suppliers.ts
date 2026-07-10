import type { Supplier } from './types';

// Plausible coordinates for major areas in Caracas
const LAS_MERCEDES = { lat: 10.48, lng: -66.85 };
const SAMBIL = { lat: 10.50, lng: -66.85 };
const SAN_JOSE = { lat: 10.51, lng: -66.91 };
const CASANOVA = { lat: 10.49, lng: -66.87 };

export const SUPPLIERS: Supplier[] = [
  {
    name: 'Farmatodo Las Mercedes',
    chain: 'Farmatodo',
    address: 'Av. Principal de Las Mercedes, Caracas',
    phone: '+58-212-991- Farmatodo Las Mercedes',
    lat: LAS_MERCEDES.lat,
    lng: LAS_MERCEDES.lng,
    is_verified: true,
    last_verified_at: new Date().toISOString(),
    hours: '24h',
  },
  {
    name: 'Locatel Sambil',
    chain: 'Locatel',
    address: 'C.C. Sambil, Nivel Autopista, Local AC-C-19, Caracas',
    phone: '+58-212-267-7171',
    lat: SAMBIL.lat,
    lng: SAMBIL.lng,
    is_verified: true,
    last_verified_at: new Date().toISOString(),
    hours: 'business',
  },
  {
    name: 'Hospital Vargas',
    chain: 'Hospital',
    address: 'San José, Caracas',
    phone: '+58-212-482-5555',
    lat: SAN_JOSE.lat,
    lng: SAN_JOSE.lng,
    is_verified: true,
    last_verified_at: new Date().toISOString(),
    hours: '24h',
  },
  {
    name: 'Nena\'s Farmacia',
    chain: 'Independiente',
    address: 'Av. Casanova, entre calles Coromoto y San Antonio, Caracas',
    phone: '+58-212-762-3333',
    lat: CASANOVA.lat,
    lng: CASANOVA.lng,
    is_verified: true,
    last_verified_at: new Date().toISOString(),
    hours: 'business',
  },
  {
    name: 'Insumos Medicos G&G',
    chain: 'Independiente',
    address: 'Av. Urdaneta, Edificio Phelps, Piso 1, Oficina 101, Caracas',
    phone: '+58-212-564-1234',
    lat: 10.505,
    lng: -66.905,
    is_verified: true,
    last_verified_at: new Date().toISOString(),
    hours: 'business',
  },
  {
    name: 'Medicar Express',
    chain: 'Independiente',
    address: 'Av. Francisco de Miranda, Edificio Centro Seguros La Paz, PB, Local L-55, Caracas',
    phone: '+58-212-239-1122',
    lat: 10.495,
    lng: -66.835,
    is_verified: false,
    last_verified_at: null,
    hours: 'business',
  },
  {
    name: 'Farma Ahorro Chacao',
    chain: 'Independiente',
    address: 'Av. Mohedano, frente a la Plaza Bolívar de Chacao, Caracas',
    phone: '+58-212-266-4567',
    lat: 10.498,
    lng: -66.860,
    is_verified: true,
    last_verified_at: new Date().toISOString(),
    hours: 'business',
  },
  {
    name: 'Equipos Médicos La Candelaria',
    chain: 'Independiente',
    address: 'Esquina de Peligro a Puente República, Edif. San Pablo, Local 2, La Candelaria, Caracas',
    phone: '+58-212-578-9876',
    lat: 10.508,
    lng: -66.900,
    is_verified: true,
    last_verified_at: new Date().toISOString(),
    hours: 'business',
  },
  {
    name: 'Fundafarmacia La Castellana',
    chain: 'Independiente',
    address: 'Av. principal de La Castellana, con calle El Bosque, Edificio Multijardín, Nivel PB, Caracas',
    phone: '+58-212-263-5432',
    lat: 10.499,
    lng: -66.852,
    is_verified: true,
    last_verified_at: new Date().toISOString(),
    hours: 'business',
  },
  {
    name: 'BioMercado El Rosal',
    chain: 'Independiente',
    address: 'Av. Tamanaco, Centro Lido, Nivel Galería, Local G-1, El Rosal, Caracas',
    phone: '+58-212-952-8877',
    lat: 10.493,
    lng: -66.864,
    is_verified: false,
    last_verified_at: null,
    hours: 'business',
  }
];

export const SORTED_SUPPLIERS_ALPHA = [...SUPPLIERS].sort((a, b) => a.name.localeCompare(b.name));

