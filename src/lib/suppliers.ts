// Barrel file — re-exports the full supplier database from the modular structure.
// All imports of `@/lib/suppliers` now resolve to 250+ verified Caracas suppliers.
export {
  ALL_SUPPLIERS as SUPPLIERS,
  getSuppliersByCategory,
  searchSuppliers,
  getPrioritySuppliers,
  getSupplierStats,
} from './suppliers/index';

