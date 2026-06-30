'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getSupabaseBrowser, isSupabaseConfigured } from '@/lib/supabase';
import { INITIAL_MISSIONS } from '@/lib/constants';
import { getTimestamp, getISOTimestamp } from '@/lib/utils';
import type { Mission } from '@/lib/types';

const TABLE = 'missions';

/**
 * Single source of truth for missions.
 * - If Supabase is configured: loads + subscribes to realtime changes and
 *   writes updates through to Postgres.
 * - Otherwise: runs fully in-memory, seeded with INITIAL_MISSIONS (demo mode).
 */
export function useMissions() {
  const [missions, setMissions] = useState<Mission[]>(INITIAL_MISSIONS);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const missionsRef = useRef<Mission[]>(missions);
  missionsRef.current = missions;
  // Columns that actually exist in the live `missions` table, learned from the
  // shape of a fetched row. Lets writes degrade gracefully when a migration
  // hasn't been applied yet (unknown columns are dropped instead of failing the
  // whole upsert). Null = unknown → send everything (original behavior).
  const liveColumnsRef = useRef<Set<string> | null>(null);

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
        if (data.length > 0) liveColumnsRef.current = new Set(Object.keys(data[0]));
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
      const logs = logMsg ? [...baseLogs, { time: getTimestamp(), ts: getISOTimestamp(), msg: logMsg }] : baseLogs;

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
        // Drop any field whose column isn't in the live table yet, so a pending
        // migration can never make the whole write fail. `id` is always kept.
        const cols = liveColumnsRef.current;
        const payload = cols
          ? Object.fromEntries(Object.entries(merged).filter(([k]) => k === 'id' || cols.has(k)))
          : merged;
        supabase
          .from(TABLE)
          .upsert(payload, { onConflict: 'id' })
          .then(({ error }) => {
            if (error) console.error('[useMissions] upsert failed:', error.message);
          });
      }
    },
    [],
  );

  return { missions, updateMission, loading };
}
