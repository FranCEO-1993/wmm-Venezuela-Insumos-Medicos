// Read-only hydration from the Tierra Firme backend.
// `needs.json` is a vendored snapshot of tierra-firme's public needs feed
// (site/needs.json: {date, resumen, necesidades[]}). We map each verified
// necesidad → an `open` Mission so the Ángel feed shows real demand.
//
// This is the READ side only. Claim/funds/proof/admin writes stay on WMM's
// existing two-mode data layer (hooks/useMissions.ts) — the backend has no
// write endpoints. Re-snapshot by copying site/needs.json over lib/needs.json.
import type { CategoryId, Mission } from './types';
import needsData from './needs.json';

interface Necesidad {
  zona: string;
  lugar: string;
  items: string[];
  urgencia?: string;
  reportes?: number;
  estado?: string;
}

// Rough per-zone coordinates so the Ángel's distance + nearest-pharmacy still
// work (the feed carries no lat/lng). ponytail: static lookup, not a geocoder —
// add zones here as the feed grows; unknown zones fall back to Caracas center.
const CARACAS_CENTER = { lat: 10.4806, lng: -66.9036 };
const ZONE_COORDS: Record<string, { lat: number; lng: number }> = {
  Caracas: CARACAS_CENTER,
  'La Guaira': { lat: 10.6, lng: -66.9333 },
  'La Sabana / Higuerote': { lat: 10.5297, lng: -66.1023 },
  'UCV (rescate)': { lat: 10.4899, lng: -66.8916 },
  'Parque del Este': { lat: 10.4977, lng: -66.8383 },
};

/** Infer a WMM category from the free-text zona/lugar/items. Default: medica. */
function categoryFor(n: Necesidad): CategoryId {
  const hay = `${n.zona} ${n.lugar} ${n.items.join(' ')}`.toLowerCase();
  if (/rescat|martillo|escombro|obrero|transporte|cami[oó]n|hidr[aá]ulico/.test(hay)) return 'rescate';
  if (/refugio|damnific|comida|agua|higiene|carpa|toldo|desinfect/.test(hay)) return 'damnificados';
  return 'medica'; // hospitals / insumos médicos
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function necesidadToMission(n: Necesidad): Mission {
  const coords = ZONE_COORDS[n.zona] ?? CARACAS_CENTER;
  const alta = (n.urgencia || 'media') === 'alta';
  return {
    id: `tf-${slug(n.zona)}-${slug(n.lugar)}`,
    category: categoryFor(n),
    extremeUrgency: alta,
    priority: alta ? 'Urgent' : 'Standard',
    hospital: n.lugar,
    address: n.zona,
    // The feed carries no contact for the destination (privacy — see ADR 0006).
    // The coordinator connects Ángel ↔ destino out of band.
    contactName: 'Coordinación (Tierra Firme)',
    phone: '',
    items: n.items,
    status: 'open',
    cost: null,
    angelName: null,
    lat: coords.lat,
    lng: coords.lng,
    logs: [{ time: '', msg: `Necesidad verificada · ${n.reportes ?? 1} reporte(s)` }],
  };
}

/** Open missions hydrated from the Tierra Firme feed (only `vigente` needs). */
export const NEEDS_MISSIONS: Mission[] = (needsData.necesidades as Necesidad[])
  .filter((n) => (n.estado || 'vigente') === 'vigente')
  .map(necesidadToMission);

// ponytail: cheap self-check tied to the repo's only gate (`npm run build`, which
// runs this server-side). Server-only so it never ships to the browser bundle. No
// test framework — fails the build loudly if the mapping regresses (id collision,
// bad category, empty/misstatused mission).
if (typeof window === 'undefined') {
  const ids = NEEDS_MISSIONS.map((m) => m.id);
  if (new Set(ids).size !== ids.length) throw new Error('[needs] duplicate mission ids from feed');
  if (!NEEDS_MISSIONS.every((m) => ['medica', 'damnificados', 'rescate'].includes(m.category)))
    throw new Error('[needs] invalid category from feed');
  if (!NEEDS_MISSIONS.every((m) => m.status === 'open' && m.items.length > 0))
    throw new Error('[needs] empty or mis-statused mission from feed');
}
