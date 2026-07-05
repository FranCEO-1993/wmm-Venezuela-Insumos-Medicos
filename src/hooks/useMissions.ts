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
  const [loading, setLoading] = useState(true);
  const isMounted = useRef(true);
  const initDone = useRef(false);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Mark initial load complete on first render
  useEffect(() => {
    if (!initDone.current) {
      // Small delay to simulate data fetch, then hide loading skeleton once
      const timer = setTimeout(() => {
        if (isMounted.current) {
          initDone.current = true;
          setLoading(false);
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, []);

  const updateMission = useCallback(async (
    id: string,
    data: Partial<Mission>,
    logMsg: string,
  ) => {
    // Add a small async hop for state batching but DON'T set loading=true
    // This prevents the loading skeleton from flickering on every status update
    await new Promise(r => setTimeout(r, 80));

    if (!isMounted.current) return;

    setMissions(prev => {
      const existing = prev.find(m => m.id === id);
      if (!existing) {
        // If mission doesn't exist yet, create it using data (which must include id)
        const log: MissionLog = {
          time: new Date().toLocaleTimeString('es-VE', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }),
          msg: logMsg,
          ts: new Date().toISOString(),
        };
        return [
          ...prev,
          cloneMission({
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
          } as Mission),
        ];
      }

      return prev.map(m => {
        if (m.id !== id) return m;
        return cloneMission({
          ...m,
          ...data,
          logs: [
            ...(m.logs ?? []),
            {
              time: new Date().toLocaleTimeString('es-VE', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              }),
              msg: logMsg,
              ts: new Date().toISOString(),
            },
          ],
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
