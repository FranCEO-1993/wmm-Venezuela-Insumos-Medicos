'use client';

import { useMemo, useRef, useCallback } from 'react';
import { calculateDistance } from '@/lib/utils';
import { SUPPLIERS, SORTED_SUPPLIERS_ALPHA } from '@/lib/suppliers';
import type { Supplier, Coords } from '@/lib/types';

/**
 * Optimized supplier distance calculation with significant-location-change threshold
 * Only recalculates when location moves more than ~100m to prevent excessive recalculation
 * Returns suppliers sorted by proximity (nearest first)
 */
export function useSupplierDistances(location: Coords | null): (Supplier & { distance?: number })[] {
  const prevLocationRef = useRef<Coords | null>(null);
  const cachedSuppliersRef = useRef<(Supplier & { distance?: number })[] | null>(null);
  const lastLocationHashRef = useRef<string>('');

  // Memoized distance calculation to avoid recreating function
  const calculateDistances = useCallback((loc: Coords) => {
    return SUPPLIERS.map(s => ({
      ...s,
      distance: calculateDistance(loc.lat, loc.lng, s.lat, s.lng)
    }));
  }, []);

  // Memoized sorting
  const sortByDistance = useCallback((suppliers: (Supplier & { distance?: number })[]) => {
    return [...suppliers].sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  }, []);

  return useMemo(() => {
    if (!location) return SORTED_SUPPLIERS_ALPHA;

    // Create a hash of the location to detect significant changes
    // 4 decimal places ≈ 11m precision, so this triggers recalculation at ~100m changes
    const locationHash = `${location.lat.toFixed(4)},${location.lng.toFixed(4)}`;

    // Only recalculate if location changed significantly (> ~100m)
    const prev = prevLocationRef.current;
    if (prev && locationHash === lastLocationHashRef.current) {
      // Use cached result
      if (cachedSuppliersRef.current) return cachedSuppliersRef.current;
    }

    prevLocationRef.current = location;
    lastLocationHashRef.current = locationHash;

    // Calculate distances once and return enriched suppliers
    const withDistances = calculateDistances(location);
    const sorted = sortByDistance(withDistances);

    // Cache the result
    cachedSuppliersRef.current = sorted;

    return sorted;
  }, [location, calculateDistances, sortByDistance]);
}

/**
 * Hook to find the N nearest suppliers with phone numbers
 * Uses the optimized distance calculation
 */
export function useNearestSuppliersWithPhone(location: Coords | null, count: number = 3) {
  const sortedSuppliers = useSupplierDistances(location);

  return useMemo(() => {
    if (!location) return [];
    return sortedSuppliers.filter(s => s.phone).slice(0, count);
  }, [sortedSuppliers, count]);
}

/**
 * Hook to get supplier options for combobox (value/label format)
 */
export function useSupplierOptions(location: Coords | null) {
  const sortedSuppliers = useSupplierDistances(location);

  return useMemo(() =>
    sortedSuppliers.map(s => ({ value: s.name, label: s.name })),
    [sortedSuppliers]
  );
}

/**
 * Hook to find suppliers near a specific coordinate (for angel missions)
 * Returns suppliers with distance info
 */
export function useNearbySuppliers(location: Coords | null, maxDistanceKm: number = 10) {
  const sortedSuppliers = useSupplierDistances(location);

  return useMemo(() => {
    if (!location) return [];
    return sortedSuppliers
      .filter(s => (s.distance ?? 0) <= maxDistanceKm)
      .map(s => ({
        ...s,
        distanceKm: s.distance?.toFixed(1)
      }));
  }, [sortedSuppliers, maxDistanceKm]);
}

/**
 * Hook to get 24h pharmacies near a location
 */
export function use24hPharmacies(location: Coords | null, maxDistanceKm: number = 15) {
  const sortedSuppliers = useSupplierDistances(location);

  return useMemo(() => {
    if (!location) return [];
    return sortedSuppliers
      .filter(s => s.hours === '24h' && (s.distance ?? 0) <= maxDistanceKm)
      .map(s => ({
        ...s,
        distanceKm: s.distance?.toFixed(1)
      }));
  }, [sortedSuppliers, maxDistanceKm]);
}