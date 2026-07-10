import { useState, useCallback, useRef, useEffect } from 'react';
import { getMissions, getMissionsForAngel } from '@/lib/services/mission-service';
import { supabase } from '@/lib/supabase/client';
import type { Mission, MissionLog, MissionStatus } from '@/lib/types';

interface UseMissionsConfig {
  initialStatus?: MissionStatus[];
  pageSize?: number;
  userRole?: 'admin' | 'angel' | 'doctor';
  userId?: string;
}

interface UseMissionsReturn {
  missions: Mission[];
  status: MissionStatus[];
  fetchMissions: (newStatus: MissionStatus[]) => Promise<void>;
  fetchMore: () => Promise<void>;
  updateMission: (id: string, updates: Partial<Mission>, feedback?: string) => Promise<void>;
  loading: boolean;
  hasMore: boolean;
  error: Error | null;
}

function cloneMission(m: Mission): Mission {
  return {
    ...m,
    items: m.items.map(i => ({ ...i })),
    logs: m.logs?.map(l => ({ ...l })) ?? [],
  };
}

export const DEFAULT_STATUS: MissionStatus[] = ['pending_verification', 'pending_funds', 'active'];
const DEFAULT_PAGE_SIZE = 20;

export function useMissions(config?: UseMissionsConfig): UseMissionsReturn {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<MissionStatus[]>(config?.initialStatus ?? DEFAULT_STATUS);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMounted = useRef(true);

  const pageSize = config?.pageSize ?? DEFAULT_PAGE_SIZE;
  const userRole = config?.userRole;
  const userId = config?.userId;

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const fetchMissions = useCallback(async (newStatus: MissionStatus[]) => {
    if (!isMounted.current) return;
    try {
      setLoading(true);
      setError(null);
      setStatus(newStatus);
      setPage(1);
      
      let fetchedMissions;
      if (userRole === 'angel' && userId) {
        fetchedMissions = await getMissionsForAngel(supabase, userId, newStatus, 1, pageSize);
      } else {
        fetchedMissions = await getMissions(supabase, newStatus, 1, pageSize);
      }

      if (isMounted.current) {
        setMissions(fetchedMissions as Mission[]);
        setHasMore(fetchedMissions.length === pageSize);
      }
    } catch (e) {
      if (isMounted.current) setError(e as Error);
      console.error(e);
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, [pageSize, userRole, userId]);

  const fetchMore = useCallback(async () => {
    if (loading || !hasMore || !isMounted.current) return;
    
    try {
      setLoading(true);
      const nextPage = page + 1;
      
      let fetchedMissions;
      if (userRole === 'angel' && userId) {
        fetchedMissions = await getMissionsForAngel(supabase, userId, status, nextPage, pageSize);
      } else {
        fetchedMissions = await getMissions(supabase, status, nextPage, pageSize);
      }

      if (isMounted.current) {
        setMissions(prev => [...prev, ...fetchedMissions as Mission[]]);
        setPage(nextPage);
        setHasMore(fetchedMissions.length === pageSize);
      }
    } catch (e) {
      if (isMounted.current) setError(e as Error);
      console.error(e);
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, [loading, hasMore, page, status, pageSize, userRole, userId]);

  useEffect(() => {
    // This effect should only run once to load initial data.
    // The fetchMissions function itself is now the source of truth for re-fetching.
    // We pass an empty array to the dependency array to ensure it only runs on mount.
  }, []);

  useEffect(() => {
    fetchMissions(status);
  }, [fetchMissions]);
  
  const updateMission = useCallback(async (
    id: string,
    data: Partial<Mission>,
    feedback?: string,
  ) => {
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

  return { 
    missions, 
    status,
    fetchMissions,
    fetchMore,
    updateMission, 
    loading, 
    hasMore,
    error 
  };
}
