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

/**
 * Smart supplier matching for doctors (no location needed)
 * Ranks suppliers by: specialty match, 24h availability, chain reliability, verification status
 * Returns top N suppliers best suited for the given medicine items
 */
export function getSmartSuppliersForItems(
  items: string[],
  suppliers: any[],
  limit: number = 5
): any[] {
  if (!suppliers.length || !items.length) return [];

  // Keywords that map to medical specializations
  const specKeywords: Record<string, string[]> = {
    'oncológico': ['oncología', 'quimioterapia', 'oncofarm', 'oncofarma', 'lenalidomida', 'pomalidomida', 'rituximab', 'trastuzumab'],
    'pediátrico': ['pediátrico', 'neonatal', 'j.m. de los ríos', 'pediatría', 'fórmulas', 'suspensión', 'jarabe pediátrico'],
    'quirúrgico': ['quirúrgico', 'suturas', 'mallas', 'instrumental', 'quirófano', 'osteosíntesis'],
    'trauma': ['trauma', 'perez carreño', 'hemoderivados', 'trombolíticos', 'factor de coagulación'],
    'diabético': ['diabetes', 'insulina', 'glucosa', 'bomba', 'sensor', 'tiras reactivas', 'glp-1'],
    'endocrino': ['tiroides', 'hormonas', 'corticoides', 'crecimiento', 'anticonceptivos', 'osteoporosis'],
    'emergencia': ['emergencia', 'urgencia', '24 horas', '24h', 'adrenalina', 'atropina', 'amiodarona', 'bicarbonato'],
    'antibióticos': ['antibiótico', 'ampicilina', 'ceftriaxona', 'vancomicina', 'meropenem', 'piperacilina'],
    'hospitalaria': ['hospital', 'clínica', 'clinica', 'hospitalaria', 'interno'],
  };

  const scored = suppliers.map(supplier => {
    let score = 0;
    const reasons: string[] = [];
    const supplierText = `${supplier.name} ${supplier.address} ${supplier.chain || ''} ${supplier.notes || ''}`.toLowerCase();
    const itemsText = items.join(' ').toLowerCase();

    // Check each item for specialty matches
    items.forEach(item => {
      const itemLower = item.toLowerCase();
      Object.entries(specKeywords).forEach(([spec, keywords]) => {
        if (keywords.some(k => itemLower.includes(k)) && keywords.some(k => supplierText.includes(k))) {
          score += 20;
          reasons.push(`Especialista en ${spec}`);
        }
      });
    });

    // Bonus for 24h pharmacies (critical for emergencies)
    if (supplier.hours === '24h' || supplierText.includes('24h') || supplierText.includes('24 hora')) {
      score += 15;
      reasons.push('Disponible 24 horas');
    }

    // Bonus for verified suppliers
    if (supplier.is_verified) {
      score += 10;
      reasons.push('Verificado recientemente');
    }

    // Bonus for major chains (reliability)
    const majorChains = ['farmatodo', 'locatel', 'farmahorro', 'saas', 'farmapatria', 'oncofarma', 'oncovenezuela'];
    if (majorChains.some(c => supplierText.includes(c))) {
      score += 8;
      reasons.push('Cadena mayor confiable');
    }

    // Bonus for distributors (specialized stock)
    if (supplierText.includes('distribuidor') || supplierText.includes('mayorista')) {
      score += 5;
      reasons.push('Distribuidor mayorista');
    }

    // Bonus for hospital-located suppliers
    if (supplierText.includes('hospital') || supplierText.includes('clínica') || supplierText.includes('clinica')) {
      score += 12;
      reasons.push('Ubicado en hospital/clínica');
    }

    return { supplier, score, reasons };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(s => s.supplier);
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

/**
 * Check if a supplier is currently open based on their hours field.
 * - '24h' → always open
 * - 'business' → open Mon-Sat 8:00-18:00 in Venezuela time
 * - 'extended' → open Mon-Sat 7:00-22:00, Sun 8:00-18:00 in Venezuela time
 * - 'unknown' → assumed closed (no info)
 */
export function isSupplierOpenNow(hours: '24h' | 'business' | 'extended' | 'unknown' | null | undefined): boolean {
  if (hours === '24h') return true;
  if (hours === 'extended') {
    try {
      const now = new Date();
      const venezuelaOptions: Intl.DateTimeFormatOptions = {
        timeZone: 'America/Caracas',
        weekday: 'short',
        hour: '2-digit',
        hour12: false,
      };
      const formatter = new Intl.DateTimeFormat('es-VE', venezuelaOptions);
      const parts = formatter.formatToParts(now);
      const weekday = parts.find(p => p.type === 'weekday')?.value || '';
      const hour = parseInt(parts.find(p => p.type === 'hour')?.value || '0', 10);
      // Sunday: 8 AM - 6 PM
      if (weekday === 'dom') return hour >= 8 && hour < 18;
      // Mon-Sat: 7 AM - 10 PM
      return hour >= 7 && hour < 22;
    } catch {
      return true;
    }
  }
  if (hours !== 'business') return false;
  try {
    const now = new Date();
    const venezuelaOptions: Intl.DateTimeFormatOptions = {
      timeZone: 'America/Caracas',
      weekday: 'short',
      hour: '2-digit',
      hour12: false,
    };
    const formatter = new Intl.DateTimeFormat('es-VE', venezuelaOptions);
    // formatter returns like "lun, 14" — extract parts
    const parts = formatter.formatToParts(now);
    const weekday = parts.find(p => p.type === 'weekday')?.value || '';
    const hour = parseInt(parts.find(p => p.type === 'hour')?.value || '0', 10);
    // Closed on Sunday
    if (weekday === 'dom') return false;
    // Business hours: 8 AM - 6 PM
    return hour >= 8 && hour < 18;
  } catch {
    // Fallback: assume open during business hours
    return true;
  }
}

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

/**
 * Generate a WhatsApp deep link to check supplier availability for specific items
 * This is the key feature: one-tap stock check via WhatsApp
 */
export function generateSupplierAvailabilityLink(
  supplierPhone: string,
  items: string[],
  missionId?: string,
  angelName?: string
): string {
  const cleanPhone = supplierPhone.replace(/\D/g, '');
  
  // Build a concise, professional message for the supplier
  const itemList = items.map((item, i) => `${i + 1}. ${item}`).join('\n');
  const missionRef = missionId ? `\nRef. Misión: ${missionId.slice(0, 8).toUpperCase()}` : '';
  const angelRef = angelName ? `\nÁngel: ${angelName}` : '';
  
  const message = `Hola, soy un Ángel de WMM Rescate.${angelRef}${missionRef}

Necesito verificar disponibilidad y precio de:
${itemList}

¿Tienen stock? ¿Precio y tiempo de preparación?

Gracias.`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Generate a deep link for a quick WhatsApp "stock check" with pre-filled message
 * Supports multiple suppliers - returns array of (supplierName, url) pairs
 */
export function generateSupplierAvailabilityLinks(
  suppliers: { name: string; phone: string }[],
  items: string[],
  missionId?: string,
  angelName?: string
): { supplierName: string; url: string }[] {
  return suppliers
    .filter(s => s.phone)
    .map(s => ({
      supplierName: s.name,
      url: generateSupplierAvailabilityLink(s.phone, items, missionId, angelName)
    }));
}

// --- COORDENADAS ALEATORIAS ---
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

/**
 * Supplier Search Index — O(1) lookups by chain, specialization, and verified status
 * Built once at module load, used for fast filtering in AngelView and SupplierNearby
 */
interface SupplierIndex {
  byChain: Map<string, Supplier[]>;
  bySpecialization: Map<string, Supplier[]>;
  verifiedOnly: Supplier[];
  distributorsOnly: Supplier[];
  pharmacyChainsOnly: Supplier[];
  deliveryOnly: Supplier[];
  nearHospitals: Supplier[];
  all: Supplier[];
}

function buildSupplierIndex(suppliers: Supplier[]): SupplierIndex {
  const byChain = new Map<string, Supplier[]>();
  const bySpecialization = new Map<string, Supplier[]>();
  const verifiedOnly: Supplier[] = [];
  const distributorsOnly: Supplier[] = [];
  const pharmacyChainsOnly: Supplier[] = [];
  const deliveryOnly: Supplier[] = [];
  const nearHospitals: Supplier[] = [];

  // Specialization keywords for medical supply matching
  const specializationMap: Record<string, string[]> = {
    'oncológico': ['oncológica', 'oncologia', 'cancer', 'quimioterapia', 'razetti'],
    'quirúrgico': ['quirurgico', 'quirúrgico', 'suturas', 'bisturí', 'material quirúrgico'],
    'cardiología': ['cardiologia', 'cardiología', 'cardio', 'marcapasos', 'stent'],
    'radiología': ['radiologia', 'radiología', 'rayos x', 'tomografia', 'resonancia'],
    'pediátrico': ['pediatrico', 'pediátrico', 'niños', 'pediatria', 'j.m. rios'],
    'emergencia': ['emergencia', 'urgencias', 'trauma', 'adrenalina', 'atropina'],
    'hospitalaria': ['hospital', 'clínica', 'clinica', 'hospitalaria', 'interno'],
    '24h': ['24 horas', '24h', '24/7', 'farmahora'],
  };

  for (const s of suppliers) {
    // By chain
    const chain = s.chain || 'Independiente';
    if (!byChain.has(chain)) byChain.set(chain, []);
    byChain.get(chain)!.push(s);

    // Verified only
    if (s.is_verified) verifiedOnly.push(s);

    // Distributors
    if (chain.toLowerCase().includes('distribuidor') || chain.toLowerCase().includes('mayorista')) {
      distributorsOnly.push(s);
    }

    // Delivery services
    if (chain.toLowerCase().includes('delivery') || chain.toLowerCase().includes('envio') || chain.toLowerCase().includes('express')) {
      deliveryOnly.push(s);
    }

    // Pharmacy chains (not distributors, not delivery)
    if (!chain.toLowerCase().includes('distribuidor') && 
        !chain.toLowerCase().includes('mayorista') &&
        !chain.toLowerCase().includes('delivery') &&
        !chain.toLowerCase().includes('envio') &&
        !chain.toLowerCase().includes('express')) {
      pharmacyChainsOnly.push(s);
    }

    // Near hospitals (address contains hospital keywords)
    const addr = (s.address || '').toLowerCase();
    if (addr.includes('hospital') || addr.includes('emergencia') || addr.includes('clínica') || addr.includes('clinica')) {
      nearHospitals.push(s);
    }

    // Specializations based on chain/address/name
    const searchText = `${s.name} ${s.chain || ''} ${addr}`.toLowerCase();
    for (const [spec, keywords] of Object.entries(specializationMap)) {
      if (keywords.some(k => searchText.includes(k))) {
        if (!bySpecialization.has(spec)) bySpecialization.set(spec, []);
        bySpecialization.get(spec)!.push(s);
      }
    }
  }

  return {
    byChain,
    bySpecialization,
    verifiedOnly,
    distributorsOnly,
    pharmacyChainsOnly,
    deliveryOnly,
    nearHospitals,
    all: suppliers,
  };
}

/**
 * Lazy initialization — built on first import.
 * Uses a simple length+version check instead of computing giant hash strings.
 */
let supplierIndex: SupplierIndex | null = null;
let supplierIndexVersion = 0;
let lastSupplierLen = 0;
let lastSupplierRef: Supplier[] | null = null;

export function getSupplierIndex(suppliers: Supplier[] = []): SupplierIndex {
  // Rebuild if suppliers changed or index not initialized
  const changed = !supplierIndex || suppliers.length !== lastSupplierLen || suppliers !== lastSupplierRef;
  if (changed && suppliers.length > 0) {
    supplierIndex = buildSupplierIndex(suppliers);
    lastSupplierLen = suppliers.length;
    lastSupplierRef = suppliers;
    supplierIndexVersion++;
  }
  return supplierIndex!;
}

export function initializeSupplierIndex(suppliers: Supplier[]): SupplierIndex {
  supplierIndex = buildSupplierIndex(suppliers);
  lastSupplierLen = suppliers.length;
  lastSupplierRef = suppliers;
  supplierIndexVersion++;
  return supplierIndex;
}

export function getSupplierIndexVersion(): number {
  return supplierIndexVersion;
}

// Re-export types
export type { SupplierIndex };

/**
 * Smart Supplier Matching — ranks suppliers by distance AND likelihood of having mission items
 * Used when Angel claims a mission to show the best suppliers for that specific mission
 */
export interface SupplierMatchScore {
  supplier: Supplier;
  distanceKm: number;
  matchScore: number; // 0-100, higher = more likely to have the items
  matchedSpecializations: string[];
  reasons: string[];
}

/**
 * Extract medical keywords from mission items to determine what specializations are needed
 * Exported for use in ReceptorView Smart Supplier Suggestions
 */
export function extractMedicalKeywords(items: string[]): string[] {
  const keywords: string[] = [];
  const text = items.join(' ').toLowerCase();
  
  // Map common medical items to specializations
  const itemToSpec: Record<string, string[]> = {
    'oncológico': ['oncológic', 'oncologia', 'cancer', 'quimioterapia', 'razetti', 'cisplatino', 'doxorubicina', 'paclitaxel', 'gemcitabina', '5-fu', 'metotrexato'],
    'quirúrgico': ['sutura', 'bisturí', 'bisturi', 'gasas', 'guantes quirúrgicos', 'campo quirúrgico', 'material quirúrgico', 'clips', 'graadora'],
    'cardiología': ['marcapasos', 'stent', 'cateter', 'cardio', 'heparina', 'enalapril', 'captopril', 'furosemida', 'digoxina', 'amiodarona'],
    'radiología': ['contraste', 'yodado', 'gadolinio', 'rayos x', 'tomografia', 'resonancia', 'ecografia', 'placas'],
    'pediátrico': ['pediatrico', 'pediátrico', 'niños', 'pediatria', 'j.m. rios', 'jarabe', 'gotas', 'dosis pediatrica'],
    'emergencia': ['adrenalina', 'atropina', 'amiodarona', 'lidocaina', 'dopamina', 'norepinefrina', 'suero', 'fisiologica', 'ringer', 'lactato', 'trombolitico', 'estreptoquinasa'],
    'hospitalaria': ['hospital', 'clínica', 'clinica', 'interno', 'quirófano', 'uci', 'terapia intensiva'],
    'antibióticos': ['antibiotico', 'amoxicilina', 'ceftriaxona', 'cefotaxima', 'meropenem', 'vancomicina', 'piperacilina', 'tazobactam', 'azitromicina', 'ciprofloxacino'],
    'analgesia': ['morfina', 'fentanilo', 'ketorolaco', 'paracetamol', 'ibuprofeno', 'diclofenaco', 'tramadol', 'nalbufina'],
    'anestesia': ['propofol', 'sevoflurano', 'isoflurano', 'tioental', 'ketamina', 'midazolam', 'vecuronio', 'rocuronio', 'succinilcolina'],
    'insulina': ['insulina', 'glargina', 'aspart', 'lispro', 'NPH', 'regular', 'diabetes', 'glucosa'],
    'anticoagulantes': ['warfarina', 'enoxaparina', 'heparina', 'rivaroxaban', 'apixaban', 'dabigatran', 'acenocumarol'],
    'inmunosupresores': ['tacrolimus', 'ciclosporina', 'micofenolato', 'sirolimus', 'prednisona', 'metilprednisolona'],
  };

  for (const [spec, terms] of Object.entries(itemToSpec)) {
    if (terms.some(term => text.includes(term))) {
      keywords.push(spec);
    }
  }

  return keywords;
}

/**
 * Calculate match score between supplier and mission items
 * Returns 0-100 score based on specialization overlap and other factors
 */
function calculateSupplierMatchScore(supplier: Supplier, missionItems: string[], missionLat?: number, missionLng?: number): SupplierMatchScore {
  const keywords = extractMedicalKeywords(missionItems);
  const addr = (supplier.address || '').toLowerCase();
  const name = supplier.name.toLowerCase();
  const chain = (supplier.chain || '').toLowerCase();
  const searchText = `${name} ${chain} ${addr}`.toLowerCase();
  
  let matchScore = 0;
  const matchedSpecializations: string[] = [];
  const reasons: string[] = [];

  // Check specialization match
  for (const kw of keywords) {
    const specMap: Record<string, string[]> = {
      'oncológico': ['oncológica', 'oncologia', 'cancer', 'quimioterapia', 'razetti', 'oncológic'],
      'quirúrgico': ['quirurgico', 'quirúrgico', 'suturas', 'bisturí', 'material quirúrgico', 'quirurgica'],
      'cardiología': ['cardiologia', 'cardiología', 'cardio', 'marcapasos', 'stent', 'cardiovascular'],
      'radiología': ['radiologia', 'radiología', 'rayos x', 'tomografia', 'resonancia', 'imagenes'],
      'pediátrico': ['pediatrico', 'pediátrico', 'niños', 'pediatria', 'j.m. rios', 'infantil'],
      'emergencia': ['emergencia', 'urgencias', 'trauma', 'adrenalina', 'atropina', '24 horas', '24h'],
      'hospitalaria': ['hospital', 'clínica', 'clinica', 'hospitalaria', 'interno', 'quirófano'],
      'antibióticos': ['antibiotico', 'farmacia', 'farmacia'],
      'analgesia': ['farmacia', 'farmacia'],
      'anestesia': ['hospital', 'clínica', 'quirófano'],
      'insulina': ['farmacia', 'farmacia', 'diabetes'],
      'anticoagulantes': ['farmacia', 'farmacia'],
      'inmunosupresores': ['hospital', 'especialidad', 'farmacia'],
    };

    const specKeywords = specMap[kw] || [];
    if (specKeywords.some(k => searchText.includes(k))) {
      matchScore += 15;
      matchedSpecializations.push(kw);
      reasons.push(`Especialización en ${kw}`);
    }
  }

  // Bonus for being near hospitals
  if (addr.includes('hospital') || addr.includes('emergencia') || addr.includes('clínica') || addr.includes('clinica')) {
    matchScore += 10;
    reasons.push('Ubicado en hospital/clínica');
  }

  // Bonus for verified suppliers
  if (supplier.is_verified) {
    matchScore += 10;
    reasons.push('Verificado recientemente');
  }

  // Bonus for 24h pharmacies for emergency items
  if (keywords.includes('emergencia') && (searchText.includes('24 hora') || searchText.includes('24h') || searchText.includes('farmahora'))) {
    matchScore += 15;
    reasons.push('Farmacia 24h para emergencias');
  }

  // Bonus for distributors for specialized items
  if (chain.includes('distribuidor') || chain.includes('mayorista')) {
    if (keywords.some(k => ['oncológico', 'cardiología', 'radiología', 'quirúrgico', 'anestesia', 'inmunosupresores'].includes(k))) {
      matchScore += 10;
      reasons.push('Distribuidor mayorista para insumos especializados');
    }
  }

  // Bonus for major chains (Farmatodo, Locatel, Farmahorro, SAAS) - reliability
  const majorChains = ['farmatodo', 'locatel', 'farmahorro', 'saas', 'farmapatria'];
  if (majorChains.some(c => chain.includes(c))) {
    matchScore += 5;
    reasons.push('Cadena mayor con stock confiable');
  }

  // Cap score at 100
  matchScore = Math.min(100, matchScore);

  // Calculate distance if mission coordinates provided
  let distanceKm = 0;
  if (missionLat != null && missionLng != null && supplier.lat && supplier.lng) {
    distanceKm = calculateDistance(missionLat, missionLng, supplier.lat, supplier.lng);
  } else if (supplier.lat && supplier.lng) {
    // Default to distance from Plaza Venezuela
    distanceKm = calculateDistance(10.4979, -66.8532, supplier.lat, supplier.lng);
  }

  return {
    supplier,
    distanceKm,
    matchScore,
    matchedSpecializations,
    reasons,
  };
}

/**
 * Get smart-ranked suppliers for a mission
 * Combines distance and match score for optimal supplier selection
 */
export function getSmartSupplierMatches(
  missionItems: string[],
  angelLat: number,
  angelLng: number,
  missionLat?: number,
  missionLng?: number,
  suppliers: Supplier[] = [],
  limit: number = 10
): SupplierMatchScore[] {
  if (!suppliers.length) return [];

  const scored = suppliers.map(s => calculateSupplierMatchScore(s, missionItems, missionLat, missionLng));
  
  // Sort by composite score: 70% match score + 30% inverse distance (closer = better)
  // Normalize distance to 0-100 scale (0km = 100, 20km+ = 0)
  return scored
    .map(s => ({
      ...s,
      compositeScore: s.matchScore * 0.7 + Math.max(0, 100 - s.distanceKm * 5) * 0.3,
    }))
    .sort((a, b) => b.compositeScore - a.compositeScore)
    .slice(0, limit);
}

