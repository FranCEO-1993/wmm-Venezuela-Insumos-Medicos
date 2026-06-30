// --- FUNCIONES MATEMÁTICAS Y DE TIEMPO ---
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function calculateETA(distanceKm: number): number {
  // More realistic ETA: 3.5 mins per KM average in Caracas traffic + 5 min base.
  return Math.max(5, Math.round(5 + (distanceKm * 3.5)));
}

export function getTimestamp(): string {
  // Venezuela uses 24-hour time.
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'America/Caracas',
  };
  try {
    return new Intl.DateTimeFormat('es-VE', options).format(now);
  } catch (e) {
    // Fallback for environments without full Intl support
    return `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
  }
}

/** Full ISO 8601 timestamp — sortable across days, the basis for the audit trail. */
export function getISOTimestamp(): string {
  return new Date().toISOString();
}

/** Render an ISO (or legacy "HH:MM") timestamp as Venezuela-local "DD/MM HH:MM". */
export function formatLogTime(value: string): string {
  // Legacy logs stored just "HH:MM" — show as-is.
  if (!value.includes('T') && !value.includes('-')) return value;
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  try {
    return new Intl.DateTimeFormat('es-VE', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
      hour12: false, timeZone: 'America/Caracas',
    }).format(d);
  } catch {
    return value;
  }
}

// --- GENERADORES DE WHATSAPP (DEEP LINKS) ---
export const generateWaLink = (phone: string, text: string): string => {
  const cleanPhone = phone.replace(/\D/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
};

// --- NAVEGACIÓN (DEEP LINK A MAPS) ---
export const mapsDirectionsUrl = (lat: number, lng: number): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;

// --- PROVEEDOR MÁS CERCANO ---
import type { Supplier } from './types';


/** Returns the nearest point from a list to (lat,lng), with distance in km. */
export function findNearest<T extends Supplier>(lat: number, lng: number, points: T[]): { point: T; distanceKm: number } | null {
  if (!points.length || !lat || !lng) return null;
  
  let best: T | null = null;
  let bestDist = Infinity;

  for (const p of points) {
    if (p.lat && p.lng) {
        const d = calculateDistance(lat, lng, p.lat, p.lng);
        if (d < bestDist) {
            best = p;
            bestDist = d;
        }
    }
  }

  if (!best) return null;
  return { point: best, distanceKm: bestDist };
}

/** Returns the N nearest points from a list to (lat,lng), with distance in km. */
export function findNearestN<T extends Supplier>(lat: number, lng: number, points: T[], n: number): { point: T; distanceKm: number }[] {
  if (!points.length || !lat || !lng) return [];

  const withDist = points
    .filter(p => p.lat && p.lng)
    .map(p => ({
      point: p,
      distanceKm: calculateDistance(lat, lng, p.lat, p.lng)
    }));
  
  return withDist.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, n);
}


// --- COORDENADAS ALEATORIAS ---
// Used as a fallback if GPS fails, centers on Plaza Venezuela.
const CARACAS_CENTER = { lat: 10.4979, lng: -66.8532 };
const RANDOM_RADIUS_DEG = 0.08; // Approx 8-9km radius

export function getRandomCaracasCoords(): { lat: number; lng: number } {
  const u = Math.random();
  const v = Math.random();
  const w = RANDOM_RADIUS_DEG * Math.sqrt(u);
  const t = 2 * Math.PI * v;
  const x = w * Math.cos(t);
  const y = w * Math.sin(t);

  // Adjust for Earth's curvature
  const new_x = x / Math.cos(CARACAS_CENTER.lat * Math.PI / 180);

  return {
    lat: CARACAS_CENTER.lat + y,
    lng: CARACAS_CENTER.lng + new_x,
  };
}

import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
 
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

