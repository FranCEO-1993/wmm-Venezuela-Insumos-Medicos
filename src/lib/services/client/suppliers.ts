// This service is intended for client-side use.
import type { Supplier } from '../../types';

const fetchSuppliers = async (): Promise<Supplier[]> => {
  const response = await fetch('/api/suppliers');
  if (!response.ok) {
    // This could be enhanced with a custom error class.
    throw new Error('Network response was not ok');
  }
  return response.json();
};

export { fetchSuppliers };
