import { SUPPLIERS } from '../suppliers';
import type { Supplier, SupplierWithDistance } from '../types';

/**
 * Calculates the distance between two geographical points in kilometers.
 * @param lat1 Latitude of the first point.
 * @param lng1 Longitude of the first point.
 * @param lat2 Latitude of the second point.
 * @param lng2 Longitude of the second point.
 * @returns The distance in kilometers.
 */
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Finds verified suppliers with a phone number within a given radius of a location.
 * @param lat The latitude of the center point.
 * @param lng The longitude of the center point.
 * @param radiusKm The search radius in kilometers (default: 15).
 * @param limit The maximum number of suppliers to return (default: 8).
 * @returns A sorted array of the nearest suppliers with their distances.
 */
export function getNearbySuppliers(
  lat: number,
  lng: number,
  radiusKm: number = 15,
  limit: number = 8
): SupplierWithDistance[] {
  if (!lat || !lng) {
    return [];
  }

  const nearbySuppliers = SUPPLIERS
    .filter(s => s.is_verified && s.phone && s.lat && s.lng)
    .map(s => {
      const distance = calculateDistance(lat, lng, s.lat!, s.lng!);
      return {
        ...s,
        distance,
        distanceKm: Math.round(distance * 10) / 10
      };
    })
    .filter(s => s.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);

  return nearbySuppliers as SupplierWithDistance[];
}
