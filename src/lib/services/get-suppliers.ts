import { SUPPLIERS } from '../suppliers';
import type { Supplier } from '../types';

export function getSuppliers(): Supplier[] {
  return [...SUPPLIERS as Supplier[]].sort((a, b) => a.name.localeCompare(b.name));
}
