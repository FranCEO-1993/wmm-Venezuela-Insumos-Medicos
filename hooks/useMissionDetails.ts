'use client';
import { useEffect, useState } from 'react';
import { getSupabaseBrowser } from '@/lib/supabase';
import type { Mission } from '@/lib/types';

const TABLE = 'missions';

/**
 * Fetches a single mission by its ID, including all details like logs.
 */
export function useMissionDetails(missionId: string | null) {
  const [mission, setMission] = useState<Mission | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!missionId) {
      setLoading(false);
      return;
    }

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
        .eq('id', missionId)
        .single();

      if (!cancelled && !error && data) {
        setMission(data as Mission);
      }
      
      if (!cancelled) {
        setLoading(false);
      }
    };

    load();

    const channel = supabase
      .channel(`mission-details-${missionId}`)
      .on<Mission>(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: TABLE, filter: `id=eq.${missionId}` },
        (payload) => {
          if (!cancelled) {
            setMission(payload.new as Mission);
          }
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [missionId]);

  return { mission, loading };
}
