import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { INITIAL_MISSIONS } from '@/lib/constants';
import type { Mission, MissionLog } from '@/lib/types';

interface UseMissionsConfig {
  phone?: string;
}

interface UseMissionsReturn {
  missions: Mission[];
  updateMission: (id: string, data: Partial<Mission>, logMsg: string) => Promise<void>;
  loading: boolean;
}

/**
 * Deep-clone a mission to prevent accidental mutation of state/constants.
 */
function cloneMission(m: Mission): Mission {
  return {
    ...m,
    items: m.items.map(i => ({ ...i })),
    logs: m.logs?.map(l => ({ ...l })) ?? [],
  };
}

/**
 * Stable initial missions — cloned once to avoid mutating the const array.
 */
const INITIAL_STATE: Mission[] = INITIAL_MISSIONS.map(cloneMission);

export function useMissions(config?: UseMissionsConfig): UseMissionsReturn {
  const [missions, setMissions] = useState<Mission[]>(INITIAL_STATE);
  const [loading, setLoading] = useState(false);
  const isMounted = useRef(true);
  const initDone = useRef(false);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Mark initial load complete on first render — no artificial delay
  useEffect(() => {
    if (!initDone.current) {
      initDone.current = true;
      // Next tick to allow React to render once with loading=true (for skeleton)
      setLoading(false);
    }
  }, []);

  const updateMission = useCallback(async (
    id: string,
    data: Partial<Mission>,
    logMsg: string,
  ) => {
    // No artificial delay — state batching handles it
    if (!isMounted.current) return;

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
        // Create new mission if it doesn't exist (for SOS quick-create)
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

  // Memoize result to keep reference stable for consumers
  const result = useMemo<UseMissionsReturn>(
    () => ({ missions, updateMission, loading }),
    [missions, updateMission, loading],
  );

  return result;
}
