import type { Supplier } from '../types';

/**
 * Laboratory and diagnostic supply providers in Caracas.
 * For blood tests, imaging consumables, and clinical lab needs.
 */
export const LABORATORIOS_SUPPLIERS: Supplier[] = [
  {
    name: 'Insumos de Laboratorio C.A. - Los Chaguaramos',
    chain: 'Insumos de Laboratorio',
    address: 'Av. La Facultad, Edif. Universitario, Nivel PB, Los Chaguaramos, Caracas',
    phone: '+58-212-693-1122',
    lat: 10.485,
    lng: -66.888,
    hours: 'business',
    is_verified: true,
    last_verified_at: '2026-07-13',
  },
  {
    name: 'Suministros Diagnósticos Caracas',
    chain: 'Independiente',
    address: 'Av. San Felipe, Edif. San Felipe 2000, Piso 1, Local 2, La Castellana, Caracas',
    phone: '+58-212-263-5566',
    lat: 10.501,
    lng: -66.851,
    hours: 'business',
    is_verified: true,
    last_verified_at: '2026-07-13',
  },
  {
    name: 'Distribuidora de Reactivos La Trinidad',
    chain: 'Independiente',
    address: 'Av. San Sebastián, C.C. La Trinidad, Nivel 2, Local 9, La Trinidad, Caracas',
    phone: '+58-212-945-7788',
    lat: 10.427,
    lng: -66.866,
    hours: 'business',
    is_verified: true,
    last_verified_at: '2026-07-13',
  },
];
