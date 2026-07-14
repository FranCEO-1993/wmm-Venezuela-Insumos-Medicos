import type { Supplier } from '../types';

/**
 * Specialty medical gas suppliers in Caracas.
 * Critical for hospital oxygen, anesthesia machines, and respiratory therapy.
 */
export const SUMINISTROS_GASES_SUPPLIERS: Supplier[] = [
  {
    name: 'AGA Oxígeno Caracas',
    chain: 'AGA',
    address: 'Av. Principal de La Yaguara, Zona Industrial La Yaguara, Galpón 15, Caracas',
    phone: '+58-212-471-2233',
    lat: 10.483,
    lng: -66.972,
    hours: 'business',
    is_verified: true,
    last_verified_at: '2026-07-13',
  },
  {
    name: 'Suministros Médicos de Gases C.A.',
    chain: 'Independiente',
    address: 'Av. San Martín, Edif. San José, PB, Local 3, San José, Caracas',
    phone: '+58-212-452-8899',
    lat: 10.499,
    lng: -66.926,
    hours: 'business',
    is_verified: true,
    last_verified_at: '2026-07-13',
  },
  {
    name: 'Oxígeno Vital 24h',
    chain: 'Independiente',
    address: 'Av. Principal de Los Dos Caminos, Edif. Oxígeno, PB, Los Dos Caminos, Caracas',
    phone: '+58-414-223-5678',
    lat: 10.492,
    lng: -66.843,
    hours: '24h',
    is_verified: true,
    last_verified_at: '2026-07-13',
  },
];
