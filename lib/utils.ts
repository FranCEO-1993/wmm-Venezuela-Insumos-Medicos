// --- FUNCIONES MATEMÁTICAS Y DE TIEMPO ---
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function calculateETA(distanceKm: number): number {
  return Math.max(1, Math.round((distanceKm * 1.3) / 25 * 60));
}

export function getRandomCaracasCoords(): { lat: number; lng: number } {
  return { lat: 10.4806 + (Math.random() - 0.5) * 0.1, lng: -66.9036 + (Math.random() - 0.5) * 0.1 };
}

export function getTimestamp(): string {
  const now = new Date();
  return `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
}

// --- GENERADORES DE WHATSAPP (DEEP LINKS) ---
export const generateWaLink = (phone: string, text: string): string => {
  const cleanPhone = phone.replace(/\D/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
};

// --- NAVEGACIÓN (DEEP LINK A MAPS) ---
// Universal Google Maps directions link. On a phone it opens the native
// Google/Apple Maps app with turn-by-turn; on desktop it opens the browser.
// Zero cost, no API key, no SDK.
export const mapsDirectionsUrl = (lat: number, lng: number): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;

// --- PROVEEDOR MÁS CERCANO ---
export interface GeoPoint { name: string; chain?: string; address?: string; lat: number; lng: number; }

/** Returns the nearest point from a list to (lat,lng), with distance in km. */
export function findNearest<T extends GeoPoint>(lat: number, lng: number, points: T[]): { point: T; distanceKm: number } | null {
  if (!points.length) return null;
  let best = points[0];
  let bestDist = calculateDistance(lat, lng, best.lat, best.lng);
  for (const p of points.slice(1)) {
    const d = calculateDistance(lat, lng, p.lat, p.lng);
    if (d < bestDist) { best = p; bestDist = d; }
  }
  return { point: best, distanceKm: bestDist };
}
