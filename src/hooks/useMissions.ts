import { useState } from 'react';
import type { Mission } from '@/lib/types';

interface UseMissionsConfig {
  phone?: string;
}

interface UseMissionsReturn {
  missions: Mission[];
  updateMission: (id: string, data: Partial<Mission>, logMsg: string) => Promise<void>;
  loading: boolean;
}

// PLACEHOLDER: This hook is a stub to satisfy the build.
// It should be replaced with the real implementation using Supabase.
export function useMissions(config?: UseMissionsConfig): UseMissionsReturn {
  const [loading] = useState(false);
  
  const updateMission = async (id: string, data: Partial<Mission>, logMsg: string) => {
    console.warn('[useMissions PLACEHOLDER] updateMission called:', id, data, logMsg);
  };

  return {
    missions: [],
    updateMission,
    loading,
  };
}