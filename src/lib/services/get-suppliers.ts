import { SUPPLIERS } from '../suppliers';
import type { Supplier } from '../types';

export function getSuppliers(): Supplier[] {
  return [...SUPPLIERS].sort((a, b) => a.name.localeCompare(b.name));
}
