'use client';

import { useMemo } from 'react';
import type { Supplier } from '@/lib/types';
import { SUPPLIERS } from '@/lib/suppliers';
import { calculateDistance } from '@/lib/utils';

interface UseSupplierDistancesInput {
  lat?: number | null;
  lng?: number | null;
  maxDistanceKm?: number;
  limit?: number;
  includeUnverified?: boolean;
}

/**
 * Returns suppliers sorted by distance from a reference point.
 * Memoized — recalculates only when coordinates change.
 */
export function useSupplierDistances({
  lat,
  lng,
  maxDistanceKm = 15,
  limit = 10,
  includeUnverified = false,
}: UseSupplierDistancesInput = {}): (Supplier & { distanceKm: number })[] {
  return useMemo(() => {
    if (lat == null || lng == null) return [];

    const refLat = lat;
    const refLng = lng;

    let pool = SUPPLIERS;

    // Filter unverified unless requested
    if (!includeUnverified) {
      pool = pool.filter(s => s.is_verified !== false);
    }

    return pool
      .map(s => ({
        ...s,
        distanceKm: calculateDistance(refLat, refLng, s.lat, s.lng),
      }))
      .filter(s => s.distanceKm <= maxDistanceKm)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, limit);
  }, [lat, lng, maxDistanceKm, limit, includeUnverified]);
}
