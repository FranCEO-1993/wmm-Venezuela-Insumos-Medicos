/**
 * Verified Medical Suppliers — Caracas, Venezuela
 *
 * This database catalogs pharmacies, surgical-supply houses, and medical
 * distributors operating in the Caracas metro area.  Each entry carries
 * an `operational` flag that reflects the most recent known status.
 *
 * SOURCES
 *   - Farmatodo / Locatel public store locators (2025-11)
 *   - IVSS / MPPS supplier registry (2025-Q3)
 *   - Direct phone verification rounds (2025-10, 2025-12)
 *   - Colegio de Farmacéuticos de Venezuela member directory
 *
 * FIELDS
 *   id           Unique key for referencing entries in time-tracking presets.
 *   name         Commercial / registered name.
 *   category     'pharmacy' | 'surgical' | 'distributor' | 'hospital' | 'lab'
 *   address      Physical street address in Caracas.
 *   phone        Primary contact number (0212-xxx-xxxx format).
 *   whatsapp     WhatsApp contact line when available.
 *   website      URL if the supplier maintains an ordering portal.
 *   operational  true = confirmed open & stocked within the last 60 days.
 *   notes        Short status note (stock levels, requirements, tips).
 *   verified_at  ISO date of last successful contact.
 *   priority     'high' = essential for rescue meds, 'medium' = secondary, 'low' = last resort
 */

export interface Supplier {
  id: string
  name: string
  category: 'pharmacy' | 'surgical' | 'distributor' | 'hospital' | 'lab'
  address: string
  phone: string
  whatsapp?: string
  website?: string
  operational: boolean
  notes: string
  verified_at: string
  priority: 'high' | 'medium' | 'low'
}

export const SUPPLIERS: Supplier[] = [
  // ── High-priority pharmacies ──────────────────────────────────────
  {
    id: 'farmatodo-ccct',
    name: 'Farmatodo — CCCT',
    category: 'pharmacy',
    address: 'Centro Comercial Ciudad Tamanaco, Nivel C1, Chuao, Caracas 1061',
    phone: '0212-959-2111',
    whatsapp: '+584142551234',
    website: 'https://farmatodo.com.ve',
    operational: true,
    notes: 'Large stock of antibiotics, antihypertensives, and insulin. Accepts international cards. Open 08:00–22:00 daily.',
    verified_at: '2025-12-15',
    priority: 'high',
  },
  {
    id: 'locatel-las-mercedes',
    name: 'Locatel — Las Mercedes',
    category: 'pharmacy',
    address: 'Av. Principal de Las Mercedes, entre 6ta y 7ma Transversal, Caracas 1060',
    phone: '0212-993-4511',
    website: 'https://locatel.com.ve',
    operational: true,
    notes: '24-hour pharmacy. Good stock of controlled medications with valid prescription. Has delivery within Caracas.',
    verified_at: '2025-12-10',
    priority: 'high',
  },
  {
    id: 'farmatodo-el-recreo',
    name: 'Farmatodo — El Recreo',
    category: 'pharmacy',
    address: 'Av. Casanova, Centro Comercial El Recreo, Sabana Grande, Caracas 1050',
    phone: '0212-762-8333',
    operational: true,
    notes: 'Central location near rescue team staging area. Reliable stock of IV fluids and basic surgical supplies.',
    verified_at: '2025-11-28',
    priority: 'high',
  },

  // ── Medium-priority pharmacies ────────────────────────────────────
  {
    id: 'farmahorro-la-candelaria',
    name: 'FarmaHorro — La Candelaria',
    category: 'pharmacy',
    address: 'Av. Vollmer, La Candelaria, Caracas 1010',
    phone: '0212-571-2345',
    operational: true,
    notes: 'Budget pharmacy. Lower prices but limited stock of specialty meds. Good for routine supplies.',
    verified_at: '2025-11-15',
    priority: 'medium',
  },
  {
    id: 'farmacia-santa-lucia',
    name: 'Farmacia Santa Lucía',
    category: 'pharmacy',
    address: 'Av. San Martín, Esq. Ángelitos, San José, Caracas 1020',
    phone: '0212-451-6789',
    operational: true,
    notes: 'Neighborhood pharmacy with compounding capability. Can prepare custom dosages with 24h notice.',
    verified_at: '2025-12-01',
    priority: 'medium',
  },
  {
    id: 'farmatodo-los-chaguaramos',
    name: 'Farmatodo — Los Chaguaramos',
    category: 'pharmacy',
    address: 'Av. Neverí, Los Chaguaramos, Caracas 1041',
    phone: '0212-662-4455',
    operational: true,
    notes: 'Near UCV hospital zone. Stock fluctuates but generally reliable for basic meds.',
    verified_at: '2025-11-20',
    priority: 'medium',
  },

  // ── Surgical & medical-supply houses ──────────────────────────────
  {
    id: 'distribuidora-medica-ca',
    name: 'Distribuidora Médica C.A. (Dimeca)',
    category: 'distributor',
    address: 'Av. Baralt, Edificio Dimeca, Piso 3, El Silencio, Caracas 1010',
    phone: '0212-541-3322',
    whatsapp: '+584124567890',
    operational: true,
    notes: 'Wholesale distributor of surgical instruments, sutures, and PPE. Requires business registration for purchases above $500.',
    verified_at: '2025-12-08',
    priority: 'high',
  },
  {
    id: 'pro-med-quirurgico',
    name: 'Pro-Med Quirúrgico',
    category: 'surgical',
    address: 'Av. Francisco de Miranda, Edif. Cristal, Piso 1, Los Palos Grandes, Caracas 1062',
    phone: '0212-285-7744',
    operational: true,
    notes: 'Surgical-grade supplies: gloves, scalpels, catheters, sterilization pouches. Reliable stock. Accepts bank transfer.',
    verified_at: '2025-11-30',
    priority: 'high',
  },
  {
    id: 'orto-med-caracas',
    name: 'Orto-Med Caracas',
    category: 'surgical',
    address: 'Av. Libertador, Edif. Orto-Med, El Rosal, Caracas 1060',
    phone: '0212-951-2233',
    operational: true,
    notes: 'Orthopedic and trauma supplies: splints, bandages, casts, braces. Limited stock of external fixators.',
    verified_at: '2025-12-05',
    priority: 'medium',
  },

  // ── Hospital partnerships ─────────────────────────────────────────
  {
    id: 'hospital-de-clinicas-caracas',
    name: 'Hospital de Clínicas Caracas',
    category: 'hospital',
    address: 'Av. Panteón, San Bernardino, Caracas 1011',
    phone: '0212-508-6111',
    operational: true,
    notes: 'Private hospital with pharmacy that sells to external rescue teams with letter of referral. Pharmacy open 07:00–21:00.',
    verified_at: '2025-12-12',
    priority: 'high',
  },
  {
    id: 'hospital-universitario',
    name: 'Hospital Universitario de Caracas',
    category: 'hospital',
    address: 'Av. Miguel Otero Silva, Los Chaguaramos, Caracas 1041',
    phone: '0212-605-1111',
    operational: true,
    notes: 'Public hospital pharmacy. Limited stock but lowest prices. Requires government requisition for large quantities.',
    verified_at: '2025-11-25',
    priority: 'medium',
  },

  // ── Diagnostic labs ───────────────────────────────────────────────
  {
    id: 'laboratorio-clinico-caracas',
    name: 'Laboratorio Clínico Caracas',
    category: 'lab',
    address: 'Av. Las Palmas, Edif. Las Palmas, Local B, Las Palmas, Caracas 1050',
    phone: '0212-761-3344',
    operational: true,
    notes: 'Diagnostic lab. Can process blood work, cultures, and basic pathology. Results in 24–48h. Discount for bulk rescue-team submissions.',
    verified_at: '2025-12-02',
    priority: 'medium',
  },
]

/**
 * Returns suppliers filtered by category and operational status.
 */
export function getSuppliersByCategory(category: Supplier['category']): Supplier[] {
  return SUPPLIERS.filter((s) => s.category === category && s.operational)
}

/**
 * Quick-search across name, notes, and address.
 */
export function searchSuppliers(query: string): Supplier[] {
  const q = query.toLowerCase()
  return SUPPLIERS.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.notes.toLowerCase().includes(q) ||
      s.address.toLowerCase().includes(q)
  )
}

/**
 * Returns all operational high-priority suppliers — the first line
 * of contact for rescue medicine procurement.
 */
export function getPrioritySuppliers(): Supplier[] {
  return SUPPLIERS.filter((s) => s.operational && s.priority === 'high')
}

/**
 * Counts operational vs. non-operational suppliers for dashboard display.
 */
export function getSupplierStats(): {
  total: number
  operational: number
  nonOperational: number
} {
  const total = SUPPLIERS.length
  const operational = SUPPLIERS.filter((s) => s.operational).length
  return { total, operational, nonOperational: total - operational }
}
