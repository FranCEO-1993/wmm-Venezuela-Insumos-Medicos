import { SUPPLIERS } from './suppliers';
import type { Supplier } from './types';

// Haversine formula to calculate distance between two lat/lng points
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance;
}

interface Destination {
  lat: number;
  lng: number;
}

export function getAlternateSuppliers(
  currentSupplierName: string,
  destination: Destination,
  count: number = 2
): Supplier[] {
  const alternateSuppliers = SUPPLIERS.filter(
    (supplier) => supplier.is_verified && supplier.name !== currentSupplierName
  );

  const suppliersWithDistance = alternateSuppliers.map((supplier) => ({
    ...supplier,
    distance: calculateDistance(destination.lat, destination.lng, supplier.lat, supplier.lng),
  }));

  suppliersWithDistance.sort((a, b) => a.distance - b.distance);

  return suppliersWithDistance.slice(0, count);
}
