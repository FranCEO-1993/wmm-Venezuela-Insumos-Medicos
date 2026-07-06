import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { getMissions } from '@/lib/services/mission-service';
import { supabase } from '@/lib/supabase/client';
import type { Mission, MissionLog } from '@/lib/types';

interface UseMissionsConfig {
  phone?: string;
}

interface UseMissionsReturn {
  missions: Mission[];
  updateMission: (id: string, updates: Partial<Mission>, feedback?: string) => Promise<void>;
  loading: boolean;
  error: Error | null;
}

function cloneMission(m: Mission): Mission {
  return {
    ...m,
    items: m.items.map(i => ({ ...i })),
    logs: m.logs?.map(l => ({ ...l })) ?? [],
  };
}

export function useMissions(config?: UseMissionsConfig): UseMissionsReturn {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    const fetchMissions = async () => {
      try {
        setLoading(true);
        const fetchedMissions = await getMissions(supabase);
        if (isMounted.current) {
          setMissions(fetchedMissions as Mission[]);
        }
      } catch (e) {
        if (isMounted.current) {
          setError(e as Error);
        }
        console.error(e);
      } finally {
        if (isMounted.current) {
          setLoading(false);
        }
      }
    };

    fetchMissions();
  }, []);

  const updateMission = useCallback(async (
    id: string,
    data: Partial<Mission>,
    feedback?: string,
  ) => {
    // NOTE: This only updates local state. A real implementation
    // would call a service to update the mission in the database.
    if (!isMounted.current) return;
    const logMsg = feedback || 'Actualización de misión';

    setMissions(prev => {
      const existing = prev.find(m => m.id === id);
      const now = new Date();
      const timeStr = now.toLocaleTimeString('es-VE', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const log: MissionLog = {
        time: timeStr,
        msg: logMsg,
        ts: now.toISOString(),
      };

      if (!existing) {
        // This path is for creating a new mission, e.g., via SOS quick-create
        const newMission = cloneMission({
          id,
          category: 'medica',
          extremeUrgency: false,
          priority: 'medium',
          hospital: '',
          address: '',
          contactName: '',
          phone: '',
          items: [],
          status: 'pending_verification',
          cost: null,
          angelName: null,
          logs: [log],
          ...data,
        } as Mission);
        return [...prev, newMission];
      }

      return prev.map(m => {
        if (m.id !== id) return m;
        return cloneMission({
          ...m,
          ...data,
          logs: [...(m.logs ?? []), log],
        });
      });
    });
  }, []);

  const result = useMemo<UseMissionsReturn>(
    () => ({ missions, updateMission, loading, error }),
    [missions, updateMission, loading, error],
  );

  return result;
}
