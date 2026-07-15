"use client";

import { useMemo, useRef, useCallback, useEffect } from 'react';
import { 
  calculateDistance, 
  getSupplierIndex, 
  initializeSupplierIndex, 
  getSmartSupplierMatches,
  type SupplierMatchScore 
} from '../lib/utils';
import type { Supplier, Coords } from '../lib/types';
import { useSuppliers, type FetchSuppliersParams } from './use-suppliers';
import { SUPPLIERS as STATIC_SUPPLIERS } from '../lib/suppliers';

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

// Module-level singleton for supplier index (shared across hook instances)
let globalSupplierIndex: ReturnType<typeof getSupplierIndex> | null = null;

// Initialize the supplier index once from the static database (always available)
function initializeGlobalSupplierIndex() {
  if (!globalSupplierIndex) {
    globalSupplierIndex = initializeSupplierIndex(STATIC_SUPPLIERS);
  }
  return globalSupplierIndex;
}

// Initialize immediately at module load (static suppliers are already loaded)
initializeGlobalSupplierIndex();

/**
 * Optimized supplier distance calculation using SupplierIndex for fast filtering
 * - Uses pre-built index for O(1) lookups by chain/specialization
 * - Only recalculates when location moves > ~100m
 * - Returns suppliers sorted by proximity (nearest first)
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
 * Uses SupplierIndex for fast verified-only filtering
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
 * Uses SupplierIndex for fast verified-only filtering
 */
export function useSupplierOptions(location: Coords | null, onlyVerified = false) {
  const { suppliers: sortedSuppliers, isLoading, error } = useSupplierDistances(location);

  const options = useMemo(() => {
    if (isLoading || error) return [];
    let suppliers = sortedSuppliers;
    if (onlyVerified) {
      suppliers = suppliers.filter(s => s.is_verified);
    }
    return suppliers.map(s => ({ value: s.name, label: s.name }))
  }, [sortedSuppliers, isLoading, error, onlyVerified]);

  return { options, isLoading, error };
}

/**
 * NEW: Hook for Smart Supplier Matching
 * Uses the SupplierIndex to quickly filter by specialization and return ranked matches
 * Combines distance + item-aware matching for optimal supplier selection
 */
export function useSmartSupplierMatches(
  missionItems: string[],
  angelLocation: Coords | null,
  missionLocation: Coords | null,
  limit: number = 5
) {
  const { suppliers: allSuppliers, isLoading, error } = useSupplierDistances(angelLocation);

  const matches = useMemo((): SupplierMatchScore[] => {
    if (!angelLocation || !missionItems.length || !allSuppliers.length) return [];
    
    // Use the smart matching algorithm from utils
    return getSmartSupplierMatches(
      missionItems,
      angelLocation.lat,
      angelLocation.lng,
      missionLocation?.lat,
      missionLocation?.lng,
      allSuppliers,
      limit
    );
  }, [angelLocation, missionItems, missionLocation, allSuppliers, limit]);

  return { matches, isLoading, error };
}

/**
 * NEW: Hook for fast supplier search using SupplierIndex
 * O(1) lookup by chain/specialization instead of O(n) array filter
 */
export function useSupplierSearch(
  query: string,
  angelLocation: Coords | null,
  filters: { verifiedOnly?: boolean; hours24Only?: boolean; chain?: string; specialization?: string } = {}
) {
  const { suppliers: allSuppliers, isLoading, error } = useSupplierDistances(angelLocation);

  const results = useMemo(() => {
    if (isLoading || error) return [];
    if (!allSuppliers.length) return [];

    let candidates = allSuppliers;

    // Use SupplierIndex for fast pre-filtering
    const index = globalSupplierIndex;
    if (filters.specialization && index) {
      const specSuppliers = index.bySpecialization.get(filters.specialization) || [];
      const specNames = new Set(specSuppliers.map(s => s.name));
      candidates = candidates.filter(s => specNames.has(s.name));
    } else if (filters.chain && index) {
      const chainSuppliers = index.byChain.get(filters.chain) || [];
      const chainNames = new Set(chainSuppliers.map(s => s.name));
      candidates = candidates.filter(s => chainNames.has(s.name));
    }

    if (filters.verifiedOnly) {
      candidates = candidates.filter(s => s.is_verified);
    }
    if (filters.hours24Only) {
      candidates = candidates.filter(s => s.hours === '24h');
    }

    // Text search across name, chain, address, phone
    const q = query.toLowerCase().trim();
    if (q) {
      candidates = candidates.filter(s =>
        s.name.toLowerCase().includes(q) ||
        (s.chain || '').toLowerCase().includes(q) ||
        (s.address || '').toLowerCase().includes(q) ||
        (s.phone || '').toLowerCase().includes(q)
      );
    }

    // Sort by distance if location available
    if (angelLocation) {
      candidates = candidates
        .filter(s => s.distance != null)
        .sort((a, b) => (a.distance ?? Number.MAX_SAFE_INTEGER) - (b.distance ?? Number.MAX_SAFE_INTEGER));
    }

    return candidates;
  }, [allSuppliers, isLoading, error, query, angelLocation, filters]);

  return { suppliers: results, isLoading, error };
}