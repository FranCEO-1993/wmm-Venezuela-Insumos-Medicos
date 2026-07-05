/**
 * Curated list of Caracas hospitals and medical centers.
 * Used in ReceptorView for quick-fill of the SOS form.
 * Coordinates are approximate — useful for routing, not navigation.
 */
export interface HospitalEntry {
  name: string;
  alias?: string[];
  address: string;
  lat: number;
  lng: number;
  /** True if this is a major public hospital (high traffic) */
  public?: boolean;
}

export const HOSPITALS: HospitalEntry[] = [
  // === Public Hospitals (high volume, frequent SOS) ===
  {
    name: 'Hospital Vargas de Caracas',
    alias: ['Vargas', 'Hospital Vargas'],
    address: 'Calle Real de Carballo, San José, Caracas',
    lat: 10.5152, lng: -66.9126, public: true,
  },
  {
    name: 'Hospital Universitario de Caracas',
    alias: ['HUC', 'Hospital de la UCV', 'UCV'],
    address: 'Av. Universidad, Ciudad Universitaria, Los Chaguaramos, Caracas',
    lat: 10.488, lng: -66.887, public: true,
  },
  {
    name: 'Hospital Dr. Miguel Pérez Carreño',
    alias: ['Pérez Carreño', 'IVSS El Paraíso'],
    address: 'Av. Páez, El Paraíso, Caracas',
    lat: 10.492, lng: -66.932, public: true,
  },
  {
    name: 'Hospital Dr. Domingo Luciani',
    alias: ['Luciani', 'El Llanito'],
    address: 'Av. Principal de El Llanito, Petare, Caracas',
    lat: 10.473, lng: -66.810, public: true,
  },
  {
    name: 'Maternidad Concepción Palacios',
    alias: ['Maternidad', 'Concepción Palacios'],
    address: 'Av. San Martín, Esq. Los Molinos, San José, Caracas',
    lat: 10.506, lng: -66.920, public: true,
  },
  {
    name: 'Hospital Oncológico Luis Razetti',
    alias: ['Razetti', 'Oncológico', 'Luis Razetti'],
    address: 'Av. Neverí, Los Chaguaramos, Caracas',
    lat: 10.487, lng: -66.890, public: true,
  },
  {
    name: 'Hospital de Niños J.M. de los Ríos',
    alias: ['Niños', 'J.M. de los Ríos', 'Hospital de Niños'],
    address: 'Av. Vollmer, San Bernardino, Caracas',
    lat: 10.509, lng: -66.896, public: true,
  },
  {
    name: 'Hospital Dr. Jesús Yerena',
    alias: ['Yerena', 'Lídice'],
    address: 'Av. Intercomunal El Valle, Lídice, Caracas',
    lat: 10.468, lng: -66.915, public: true,
  },
  {
    name: 'Hospital Periférico de Coche',
    alias: ['Coche', 'Periférico de Coche'],
    address: 'Av. Intercomunal de Coche, Parroquia Coche, Caracas',
    lat: 10.476, lng: -66.907, public: true,
  },
  {
    name: 'Hospital Dr. Leopoldo Manrique Terrero',
    alias: ['Manrique Terrero', 'Los Magallanes'],
    address: 'Av. Sucre, Los Magallanes de Catia, Caracas',
    lat: 10.513, lng: -66.947, public: true,
  },
  {
    name: 'Hospital Dr. José Gregorio Hernández',
    alias: ['José Gregorio', 'Magallanes'],
    address: 'Los Magallanes de Catia, Caracas',
    lat: 10.512, lng: -66.947, public: true,
  },
  {
    name: 'Hospital Dr. Simón Bolívar',
    alias: ['Simón Bolívar', 'Hospital del Este'],
    address: 'Av. Rómulo Gallegos, Santa Eduvigis, Caracas',
    lat: 10.491, lng: -66.826, public: true,
  },
  // === Private / Specialty Clinics ===
  {
    name: 'Clínica Santa Sofía',
    address: 'Av. Principal de La Castellana, Caracas',
    lat: 10.498, lng: -66.854,
  },
  {
    name: 'Clínica El Ávila',
    address: 'Av. San Juan Bosco, Altamira, Caracas',
    lat: 10.500, lng: -66.849,
  },
  {
    name: 'Centro Médico Docente La Trinidad',
    alias: ['La Trinidad', 'CMDLT'],
    address: 'Av. San Sebastián, La Trinidad, Caracas',
    lat: 10.428, lng: -66.865,
  },
  {
    name: 'Clínica Metropolitana',
    alias: ['Metro'],
    address: 'Av. Luis Roche, Altamira, Caracas',
    lat: 10.500, lng: -66.858,
  },
  {
    name: 'Clínica Las Mercedes',
    address: 'Av. Principal de Las Mercedes, Caracas',
    lat: 10.481, lng: -66.860,
  },
  {
    name: 'Policlínica Méndez Gimón',
    address: 'Av. Nueva Granada, Sabana Grande, Caracas',
    lat: 10.493, lng: -66.875,
  },
  {
    name: 'Clínica Razetti',
    address: 'Av. Las Palmas, Los Chaguaramos, Caracas',
    lat: 10.486, lng: -66.889,
  },
  {
    name: 'Hospital San Juan de Dios',
    address: 'Calle Sur, La Candelaria, Caracas',
    lat: 10.504, lng: -66.914,
  },
  {
    name: 'Centro Clínico Profesional Caracas',
    address: 'Av. Las Acacias, La Candelaria, Caracas',
    lat: 10.490, lng: -66.906,
  },
  {
    name: 'Clínica Caracas',
    address: 'Av. Páez, El Paraíso, Caracas',
    lat: 10.493, lng: -66.936,
  },
];

/** Sorted copy for display */
export const SORTED_HOSPITALS = [...HOSPITALS].sort((a, b) => {
  // Public hospitals first
  if (a.public && !b.public) return -1;
  if (!a.public && b.public) return 1;
  return a.name.localeCompare(b.name);
});
