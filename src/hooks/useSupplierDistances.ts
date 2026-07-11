"use client";

import { useMemo, useRef, useCallback, useEffect } from 'react';
import { calculateDistance } from '../lib/utils';
import type { Supplier, Coords } from '../lib/types';
import { useSuppliers, type FetchSuppliersParams } from './use-suppliers';

interface UseSupplierDistancesReturn {
  suppliers: (Supplier & { distance?: number })[];
  isLoading: boolean;
  error: Error | null;
  pagination?: SuppliersResponse['pagination'];
  refetch: () => void;
}

interface SuppliersResponse {
  data: Supplier[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  filters: Record<string, unknown>;
}

/**
 * Optimized supplier distance calculation with significant-location-change threshold
 * Only recalculates when location moves more than ~100m to prevent excessive recalculation
 * Returns suppliers sorted by proximity (nearest first)
 * 
 * Performance optimizations:
 * - Server-side distance filtering and sorting when location provided
 * - Memoized distance calculations per supplier
 * - Location hash-based cache invalidation (100m threshold)
 * - Persistent cache across renders using useRef
 * - Stable sort to maintain consistent ordering
 */
export function useSupplierDistances(location: Coords | null, options: Partial<FetchSuppliersParams> = {}): UseSupplierDistancesReturn {
  const apiParams = useMemo<FetchSuppliersParams>(() => ({
    ...options,
    ...(location ? { lat: location.lat, lng: location.lng, sort: 'distance' as const, radius: options.radius || 50 } : { sort: 'name' as const }),
  }), [location, options.radius, options.page, options.limit, options.search, options.chain, options.verified, options.hours, options.sort]);

  const { suppliers: allSuppliers, isLoading, error, pagination, refetch } = useSuppliers(apiParams);
  
  const prevLocationRef = useRef<Coords | null>(null);
  const cachedSuppliersRef = useRef<(Supplier & { distance?: number })[] | null>(null);
  const lastLocationHashRef = useRef<string>('');
  const distanceCacheRef = useRef<Map<string, number>>(new Map());

  // Cleanup old cache entries periodically (keep max 500 entries)
  useEffect(() => {
    if (distanceCacheRef.current.size > 500) {
      const entries = Array.from(distanceCacheRef.current.entries());
      distanceCacheRef.current = new Map(entries.slice(-400));
    }
  }, [allSuppliers.length]);

  const calculateDistances = useCallback((loc: Coords, suppliers: Supplier[]) => {
    return suppliers.map(s => {
      const cacheKey = `${loc.lat.toFixed(4)},${loc.lng.toFixed(4)}|${s.lat},${s.lng}`;
      let distance = distanceCacheRef.current.get(cacheKey);
      
      if (distance === undefined) {
        distance = calculateDistance(loc.lat, loc.lng, s.lat, s.lng);
        distanceCacheRef.current.set(cacheKey, distance);
      }
      
      return { ...s, distance };
    });
  }, []);

  const sortByDistance = useCallback((suppliers: (Supplier & { distance?: number })[]) => {
    // Stable sort to maintain consistent ordering for equal distances
    return [...suppliers].sort((a, b) => {
      const da = a.distance ?? Number.MAX_SAFE_INTEGER;
      const db = b.distance ?? Number.MAX_SAFE_INTEGER;
      if (da !== db) return da - db;
      return a.name.localeCompare(b.name);
    });
  }, []);

  const sortedSuppliers = useMemo(() => {
    if (!location || !allSuppliers.length) {
      return allSuppliers; // Return unsorted if no location
    }

    const locationHash = `${location.lat.toFixed(4)},${location.lng.toFixed(4)}`;

    // Check if location changed significantly (> ~100m)
    if (prevLocationRef.current && locationHash === lastLocationHashRef.current && cachedSuppliersRef.current) {
      return cachedSuppliersRef.current;
    }

    prevLocationRef.current = location;
    lastLocationHashRef.current = locationHash;

    const withDistances = calculateDistances(location, allSuppliers);
    const sorted = sortByDistance(withDistances);

    cachedSuppliersRef.current = sorted;
    return sorted;
  }, [location, allSuppliers, calculateDistances, sortByDistance]);

  return { suppliers: sortedSuppliers, isLoading, error, pagination, refetch };
}

/**
 * Hook to find the N nearest suppliers with phone numbers
 */
export function useNearestSuppliersWithPhone(location: Coords | null, count: number = 3) {
  const { suppliers: sortedSuppliers, isLoading, error } = useSupplierDistances(location);

  const nearest = useMemo(() => {
    if (!location || isLoading || error) return [];
    return sortedSuppliers.filter(s => s.phone).slice(0, count);
  }, [sortedSuppliers, count, location, isLoading, error]);

  return { suppliers: nearest, isLoading, error };
}

/**
 * Hook to get supplier options for combobox (value/label format)
 */
export function useSupplierOptions(location: Coords | null) {
  const { suppliers: sortedSuppliers, isLoading, error } = useSupplierDistances(location);

  const options = useMemo(() => {
    if (isLoading || error) return [];
    return sortedSuppliers.map(s => ({ value: s.name, label: s.name }))
  }, [sortedSuppliers, isLoading, error]);

  return { options, isLoading, error };
}
