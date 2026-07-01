'use server';

import { CATEGORY_ITEMS } from '@/lib/categories';

export interface Medicine {
  id: number;
  nombre_generico: string;
  nombre_comercial: string | null;
  categoria: string;
  presentacion: string | null;
}

export type GroupedMedicines = Record<string, Medicine[]>;

/** Built-in catalog from lib/categories.ts — works with no DB table. */
function localCatalog(): GroupedMedicines {
  const grouped: GroupedMedicines = {};
  CATEGORY_ITEMS.forEach((cat, ci) => {
    grouped[cat.name] = cat.items.map((item, ii) => ({
      id: ci * 1000 + ii,
      nombre_generico: item,
      nombre_comercial: null,
      categoria: cat.name,
      presentacion: null,
    }));
  });
  return grouped;
}

/**
 * Returns the medicine catalog grouped by category. Uses the `medicamentos`
 * Supabase table when it exists; otherwise falls back to the built-in local
 * catalog so the doctor's picker always works (offline-friendly too).
 */
export async function getGroupedMedicines(): Promise<GroupedMedicines> {
  // No Supabase env → skip the DB entirely (and avoid evaluating the eager
  // client, which throws when unconfigured). The local catalog is the fallback.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return localCatalog();
  }
  try {
    const { supabase } = await import('@/lib/supabase/client');
    const { data, error } = await supabase
      .from('medicamentos')
      .select('*')
      .order('categoria, nombre_generico');

    if (error || !data || data.length === 0) return localCatalog();

    const grouped: GroupedMedicines = {};
    for (const med of data as Medicine[]) {
      (grouped[med.categoria] ||= []).push(med);
    }
    return grouped;
  } catch {
    return localCatalog();
  }
}
