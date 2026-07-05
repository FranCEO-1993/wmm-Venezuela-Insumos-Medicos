'use client';
import { useEffect, useState } from 'react';
import { getSupabaseBrowser } from '@/lib/supabase';
import type { Angel } from '@/lib/types';

const TABLE = 'angels';

/**
 * Fetches a list of available angels.
 */
export function useAngels() {
  const [angels, setAngels] = useState<Angel[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    if (!supabase) {
        setLoading(false);
        return;
    };

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from(TABLE)
        .select('*')
        .eq('is_available', true);

      if (!cancelled && !error && data) {
        setAngels(data as Angel[]);
      }
      
      if (!cancelled) {
        setLoading(false);
      }
    };

    load();
    
    // Optional: Subscribe to changes if needed in the future
    // For now, a simple load is sufficient for the "Quick Assign" feature.

    return () => {
      cancelled = true;
    };
  }, []);

  return { angels, loading };
}
