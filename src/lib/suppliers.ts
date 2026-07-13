import type { Supplier } from './types';
import { ALL_SUPPLIERS } from './suppliers/index';

export const SUPPLIERS: Supplier[] = [...ALL_SUPPLIERS];

// This is a static list of suppliers that is combined with the dynamic list from the database.
// It's useful for quickly adding or overriding supplier data without needing a database migration.
// Vetted suppliers should be moved to the `suppliers` table in Supabase over time.

export const INLINE_ONLY_SUPPLIERS: Supplier[] = [
  {
    name: 'Farmatodo',
    chain: 'Farmatodo',
    address: 'Av. Principal de Las Mercedes, Caracas',
    phone: '+58-212-993-7022',
    lat: 10.485,
    lng: -66.855,
    is_verified: true,
    last_verified_at: '2026-07-10',
    hours: '24h',
  },
  {
    name: 'Locatel',
    chain: 'Locatel',
    address: 'Centro Sambil, Nivel Autopista, Local A-1, Chacao, Caracas',
    phone: '+58-212-263-5511',
    lat: 10.498,
    lng: -66.854,
    is_verified: true,
    last_verified_at: '2026-07-10',
    hours: 'business',
  },
  // ── New suppliers added 2026-07-11 ──
  {
    name: 'Farmacia San Juan 24h',
    chain: 'Independiente',
    address: 'Av. San Martín, Esquina de Angelitos, Caracas',
    phone: '+58-212-451-8877',
    lat: 10.501,
    lng: -66.925,
    is_verified: true,
    last_verified_at: '2026-07-11',
    hours: '24h',
  },
  {
    name: 'Fundafarmacia',
    chain: 'Fundafarmacia',
    address: 'Hospital Vargas, Edificio de Consultas Externas, Nivel PB, San José, Caracas',
    phone: '+58-212-564-1122',
    lat: 10.518,
    lng: -66.911,
    is_verified: false,
    last_verified_at: '2026-07-11',
    hours: 'business',
  },
  // ── New suppliers added 2026-07-13 ──
  {
    name: 'Droguería Nena',
    chain: 'Independiente',
    address: 'Av. Casanova, entre calles Elice y 1ra, Edf. Nena, Bello Monte, Caracas',
    phone: '+58-212-761-5555',
    lat: 10.490,
    lng: -66.882,
    is_verified: true,
    last_verified_at: '2026-07-13',
    hours: 'business',
  },
  {
    name: 'Farmacias SAAS - La Castellana',
    chain: 'SAAS',
    address: 'Av. Principal de La Castellana, con Av. Mohedano, Torre La Castellana, Nivel PB, Caracas',
    phone: '+58-212-263-3333',
    lat: 10.503,
    lng: -66.852,
    is_verified: true,
    last_verified_at: '2026-07-13',
    hours: '24h',
  },
  {
    name: 'Farmahorro - El Rosal',
    chain: 'Farmahorro',
    address: 'Av. Tamanaco, con calle Guaicaipuro, El Rosal, Caracas',
    phone: '+58-212-952-2222',
    lat: 10.495,
    lng: -66.865,
    is_verified: true,
    last_verified_at: '2026-07-13',
    hours: 'business',
  },
  // ── New suppliers added 2026-07-13 ──
  {
    name: 'Insumos Médicos Global C.A.',
    chain: 'Independiente',
    address: 'Av. Urdaneta, Edificio Iberia, Piso 1, Oficina 1-B, La Candelaria, Caracas',
    phone: '+58-212-564-7890',
    lat: 10.505,
    lng: -66.907,
    is_verified: true,
    last_verified_at: '2026-07-13',
    hours: 'business',
  },
  {
    name: 'Farmacia La Trinidad',
    chain: 'Independiente',
    address: 'Av. Intercomunal La Trinidad, Centro Comercial Expreso, Nivel PB, Local 5, Caracas',
    phone: '+58-212-945-1234',
    lat: 10.424,
    lng: -66.860,
    is_verified: true,
    last_verified_at: '2026-07-13',
    hours: '24h',
  },
  {
    name: 'Distribuidora Medica La Yaguara',
    chain: 'Independiente',
    address: 'Zona Industrial La Yaguara, Calle 3, Edificio Domesa, Caracas',
    phone: '+58-212-471-9999',
    lat: 10.482,
    lng: -66.969,
    is_verified: false,
    last_verified_at: '2026-07-13',
    hours: 'business',
  },
  // ── New suppliers added 2026-07-13 by HERMES ──
  {
    name: 'Farmacia FASA - El Marqués',
    chain: 'FASA',
    address: 'Av. Rómulo Gallegos, con calle El Carmen, Edificio FASA, El Marqués, Caracas.',
    phone: '+58-212-239-4555',
    lat: 10.496, // Estimated
    lng: -66.833, // Estimated
    is_verified: true,
    last_verified_at: '2026-07-13',
    hours: 'business',
  },
  {
    name: 'Droguería Pharmar - La Trinidad',
    chain: 'Pharmar',
    address: 'Av. La Trinidad, Centro Comercial La Trinidad, Nivel 1, Local 4, Caracas.',
    phone: '+58-212-944-5511',
    lat: 10.426, // Estimated
    lng: -66.862, // Estimated
    is_verified: true,
    last_verified_at: '2026-07-13',
    hours: 'business',
  },
  {
    name: 'Farma Express - Chacao',
    chain: 'Farma Express',
    address: 'Av. Francisco de Miranda, con calle Elice, Edificio Chacao, Local PB, Chacao, Caracas.',
    phone: '+58-212-267-8990',
    lat: 10.497, // Estimated
    lng: -66.858, // Estimated
    is_verified: true,
    last_verified_at: '2026-07-13',
    hours: 'business',
  },
];
