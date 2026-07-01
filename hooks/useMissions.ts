'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getSupabaseBrowser, isSupabaseConfigured } from '@/lib/supabase';
import { NEEDS_MISSIONS } from '@/lib/needs';
import { getTimestamp } from '@/lib/utils';
import type { Mission } from '@/lib/types';

const TABLE = 'missions';

/**
 * Single source of truth for missions.
 * - If Supabase is configured: loads + subscribes to realtime changes and
 *   writes updates through to Postgres (the feed seed is replaced on load).
 * - Otherwise: runs fully in-memory, seeded from the Tierra Firme needs feed
 *   (lib/needs.ts → NEEDS_MISSIONS) so the Ángel sees real, verified demand.
 *
 * ponytail: NEEDS_MISSIONS is a read-only snapshot seed. In Supabase mode the DB
 * is source of truth and overwrites it on load — persisting a feed need into the
 * DB (so it survives + is claimable across devices) is a follow-up (insert-on-
 * first-claim), out of scope for read-only hydration.
 */
export function useMissions() {
  const [missions, setMissions] = useState<Mission[]>(NEEDS_MISSIONS);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const missionsRef = useRef<Mission[]>(missions);
  missionsRef.current = missions;

  // Initial load + realtime subscription (Supabase mode only).
  useEffect(() => {
    const supabase = getSupabaseBrowser();
    if (!supabase) return;

    let cancelled = false;

    const load = async () => {
      const { data, error } = await supabase
        .from(TABLE)
        .select('*')
        .order('created_at', { ascending: false });
      if (!cancelled && !error && data) {
        setMissions(data as Mission[]);
      }
      if (!cancelled) setLoading(false);
    };
    load();

    const channel = supabase
      .channel('missions-changes')
      .on<Mission>(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLE },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setMissions((prev) => [payload.new, ...prev]);
          }
          if (payload.eventType === 'UPDATE') {
            setMissions((prev) =>
              prev.map((m) => (m.id === payload.new.id ? payload.new : m))
            );
          }
          if (payload.eventType === 'DELETE') {
            setMissions((prev) =>
              prev.filter((m) => m.id !== (payload.old as Mission).id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, []);

  const updateMission = useCallback(
    (id: string, newData: Partial<Mission>, logMsg: string | null = null) => {
      const current = missionsRef.current;
      const existing = current.find((m) => m.id === id);
      const baseLogs = existing?.logs ?? newData.logs ?? [];
      const logs = logMsg ? [...baseLogs, { time: getTimestamp(), msg: logMsg }] : baseLogs;

      // Optimistic local update (upsert).
      setMissions((prev) => {
        if (prev.some((m) => m.id === id)) {
          return prev.map((m) => (m.id === id ? { ...m, ...newData, logs } : m));
        }
        return [{ ...(newData as Mission), id, logs }, ...prev];
      });

      // Write-through to Supabase when configured.
      // NOTE: supabase-js query builders are lazy — they only execute when
      // awaited / `.then()`-ed. Attaching .then() is what actually sends it.
      const supabase = getSupabaseBrowser();
      if (supabase) {
        const merged = existing ? { ...existing, ...newData, logs } : { ...(newData as Mission), id, logs };
        supabase
          .from(TABLE)
          .upsert(merged, { onConflict: 'id' })
          .then(({ error }) => {
            if (error) console.error('[useMissions] upsert failed:', error.message);
          });
      }
    },
    [],
  );

  return { missions, updateMission, loading };
}
