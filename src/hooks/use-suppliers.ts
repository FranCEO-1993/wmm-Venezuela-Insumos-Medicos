"use client";

import { useState, useEffect } from 'react';
import type { Supplier } from '../lib/types';
import { fetchSuppliers } from '../lib/services/client/suppliers';

export function useSuppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function loadSuppliers() {
      try {
        setIsLoading(true);
        const data = await fetchSuppliers();
        setSuppliers(data);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('An unknown error occurred'));
      } finally {
        setIsLoading(false);
      }
    }

    loadSuppliers();
  }, []);

  return { suppliers, isLoading, error };
}
