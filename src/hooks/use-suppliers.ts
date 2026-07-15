"use client";

import { useState, useEffect, useCallback } from 'react';
import type { Supplier } from '../lib/types';
import { fetchSuppliers, type FetchSuppliersParams, type SuppliersResponse } from '../lib/services/client/suppliers';

export function useSuppliers(params: FetchSuppliersParams = {}) {
  const [response, setResponse] = useState<SuppliersResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadSuppliers = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await fetchSuppliers(params);
      setResponse(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('An unknown error occurred'));
    } finally {
      setIsLoading(false);
    }
  }, [params.page, params.limit, params.search, params.chain, params.verified, params.hours, params.lat, params.lng, params.radius, params.sort]);

  useEffect(() => {
    loadSuppliers();
  }, [loadSuppliers]);

  return { 
    suppliers: response?.data || [], 
    pagination: response?.pagination,
    stats: response?.stats,
    filters: response?.filters,
    isLoading, 
    error,
    refetch: loadSuppliers,
  };
}

// Re-export types for convenience
export type { FetchSuppliersParams, SuppliersResponse };
