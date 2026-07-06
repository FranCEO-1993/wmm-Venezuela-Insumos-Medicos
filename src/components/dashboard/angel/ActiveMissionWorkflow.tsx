'use client';

import type { Mission, ViewProps } from '@/lib/types';
import AwaitingAckPhase from './workflow/AwaitingAckPhase';
import PurchasePhase from './workflow/PurchasePhase';
import FundingPhase from './workflow/FundingPhase';
import RoutePhase from './workflow/RoutePhase';

interface ActiveMissionWorkflowProps extends ViewProps {
  mission: Mission;
  angelName: string;
  angelPhone: string;
  zelle: string;
  location: { lat: number; lng: number } | null;
  updateMission: (id: string, updates: Partial<Mission>, feedback?: string) => Promise<void>;
  saveZelle: (zelle: string) => void;
}

export default function ActiveMissionWorkflow({
  mission,
  angelName,
  angelPhone,
  zelle,
  location,
  updateMission,
  showToast,
  saveZelle,
}: ActiveMissionWorkflowProps) {

  const isAcknowledged = mission.angel_acknowledged_at != null;

  if (mission.status === 'angel_assigned' && !isAcknowledged) {
    return (
      <AwaitingAckPhase
        mission={mission}
        angelName={angelName}
        updateMission={updateMission}
        showToast={showToast}
      />
    );
  }

  if (mission.status === 'active' || (mission.status === 'angel_assigned' && isAcknowledged)) {
    return (
      <PurchasePhase
        mission={mission}
        angelName={angelName}
        zelle={zelle}
        location={location}
        updateMission={updateMission}
        showToast={showToast}
        saveZelle={saveZelle}
      />
    );
  }

  if (mission.status === 'pending_funds' || mission.status === 'funded') {
    return (
      <FundingPhase
        mission={mission}
        updateMission={updateMission}
        showToast={showToast}
        location={location}
      />
    );
  }

  if (mission.status === 'en_route' || mission.status === 'completed' || mission.status === 'delivery_confirmed') {
     return (
      <RoutePhase
        mission={mission}
        location={location}
        updateMission={updateMission}
        showToast={showToast}
      />
    );
  }

  return null;
}
