import { FARMATODO_SUPPLIERS } from './famatodo';
import { LOCATEL_SUPPLIERS } from './locatel';
import { EPA_SUPPLIERS } from './epa';
import { FERRETOTAL_SUPPLIERS } from './ferretotal';
import { CENTRAL_MADEIRENSE_SUPPLIERS } from './central-madeirense';
import { EXCELSIOR_GAMA_SUPPLIERS } from './excelsior-gama';
import { FARMAHORRO_SUPPLIERS } from './farmahorro';
import { SAAS_SUPPLIERS } from './saas';
import { CARIBE_SUPPLIERS } from './caribe';
import { INSUMOS_MEDICOS_SUPPLIERS } from './insumos-medicos';
import { FARMACIAS_UNIDAS_SUPPLIERS } from './farmacias-unidas';
import { DROGUERIAS_NENA_SUPPLIERS } from './droguerias-nena';
import { INDEPENDIENTES_SUPPLIERS } from './independientes';
import { farmaciasNuevas } from './farmacias-nuevas';
import { LA_ESPERANZA_SUPPLIERS } from './la-esperanza';
import { SUMINISTROS_GASES_SUPPLIERS } from './suministros-gases';
import { ORTOPEDICOS_SUPPLIERS } from './ortopedicos';
import { LABORATORIOS_SUPPLIERS } from './laboratorios';
import { FARMAKET_SUPPLIERS } from './farmarket';
import { NUEVOS_VERIFICADOS_SUPPLIERS } from './nuevos-verificados';
import { CARACAS_VERIFICADOS_SUPPLIERS } from './caracas-verificados';
import { MARACAIBO_SUPPLIERS } from './maracaibo';
import { VALENCIA_SUPPLIERS } from './valencia';

export const ALL_SUPPLIERS = [
  ...FARMATODO_SUPPLIERS,
  ...LOCATEL_SUPPLIERS,
  ...EPA_SUPPLIERS,
  ...FERRETOTAL_SUPPLIERS,
  ...CENTRAL_MADEIRENSE_SUPPLIERS,
  ...EXCELSIOR_GAMA_SUPPLIERS,
  ...FARMAHORRO_SUPPLIERS,
  ...SAAS_SUPPLIERS,
  ...CARIBE_SUPPLIERS,
  ...INSUMOS_MEDICOS_SUPPLIERS,
  ...FARMACIAS_UNIDAS_SUPPLIERS,
  ...DROGUERIAS_NENA_SUPPLIERS,
  ...INDEPENDIENTES_SUPPLIERS,
  ...farmaciasNuevas,
  ...LA_ESPERANZA_SUPPLIERS,
  ...SUMINISTROS_GASES_SUPPLIERS,
  ...ORTOPEDICOS_SUPPLIERS,
  ...LABORATORIOS_SUPPLIERS,
  ...FARMAKET_SUPPLIERS,
  ...NUEVOS_VERIFICADOS_SUPPLIERS,
  ...CARACAS_VERIFICADOS_SUPPLIERS,
  ...MARACAIBO_SUPPLIERS,
  ...VALENCIA_SUPPLIERS,
];

/**
 * Returns suppliers filtered by chain name (partial match, case-insensitive).
 */
export function getSuppliersByCategory(chain: string) {
  if (!chain) return ALL_SUPPLIERS;
  return ALL_SUPPLIERS.filter((s) =>
    (s.chain || '').toLowerCase().includes(chain.toLowerCase()),
  );
}

/**
 * Quick-search across name, chain, address, and phone.
 */
export function searchSuppliers(query: string) {
  const q = query.toLowerCase();
  return ALL_SUPPLIERS.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      (s.chain || '').toLowerCase().includes(q) ||
      (s.address || '').toLowerCase().includes(q) ||
      (s.phone || '').toLowerCase().includes(q),
  );
}

/**
 * Returns all verified suppliers — the first line of contact for rescue medicine.
 */
export function getPrioritySuppliers() {
  return ALL_SUPPLIERS.filter((s) => s.is_verified);
}

/**
 * Counts verified vs. unverified suppliers for dashboard display.
 */
export function getSupplierStats() {
  const total = ALL_SUPPLIERS.length;
  const verified = ALL_SUPPLIERS.filter((s) => s.is_verified).length;
  return { total, verified, unverified: total - verified };
}

export {
  FARMATODO_SUPPLIERS,
  LOCATEL_SUPPLIERS,
  EPA_SUPPLIERS,
  FERRETOTAL_SUPPLIERS,
  CENTRAL_MADEIRENSE_SUPPLIERS,
  EXCELSIOR_GAMA_SUPPLIERS,
  FARMAHORRO_SUPPLIERS,
  SAAS_SUPPLIERS,
  CARIBE_SUPPLIERS,
  INSUMOS_MEDICOS_SUPPLIERS,
  FARMACIAS_UNIDAS_SUPPLIERS,
  DROGUERIAS_NENA_SUPPLIERS,
  INDEPENDIENTES_SUPPLIERS,
  farmaciasNuevas,
  LA_ESPERANZA_SUPPLIERS,
  SUMINISTROS_GASES_SUPPLIERS,
  ORTOPEDICOS_SUPPLIERS,
  LABORATORIOS_SUPPLIERS,
  FARMAKET_SUPPLIERS,
  NUEVOS_VERIFICADOS_SUPPLIERS,
  CARACAS_VERIFICADOS_SUPPLIERS,
  MARACAIBO_SUPPLIERS,
  VALENCIA_SUPPLIERS,
};