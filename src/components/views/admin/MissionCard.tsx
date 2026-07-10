'use client';
import React, { memo, useCallback, useState } from 'react';
import {
  ShieldAlert, CheckCircle, XCircle, User, Phone, Siren, Store, Copy,
  CheckSquare, MessageSquare, DollarSign, RotateCcw, ClipboardList, Users
} from 'lucide-react';
import Tooltip from '@/components/ui/Tooltip';
import WaButton from '@/components/ui/WaButton';
import ShareMission from '@/components/ui/ShareMission';
import MissionTimeline from '@/components/MissionTimeline';
import type { Mission } from '@/lib/types';
import { ReassignMissionDialog } from './ReassignMissionDialog'; // Import the new dialog
import { reRequestMission } from '@/lib/actions/mission-admin-actions';

// ... (PendingVerificationCard remains the same) ...

interface PendingFundsCardProps {
  mission: Mission;
  onApproveFunds: (id: string) => void;
  onRejectFunds: (id: string) => void;
  onCopy: (text: string) => void;
  onSuccess: (message: string) => void; // For success toast
}

export const PendingFundsCard = memo(function PendingFundsCard({
  mission: m,
  onApproveFunds,
  onRejectFunds,
  onCopy,
  onSuccess,
}: PendingFundsCardProps) {
  const [isReassignDialogOpen, setIsReassignDialogOpen] = useState(false);
  const handleApproveFunds = useCallback(() => onApproveFunds(m.id), [m.id, onApproveFunds]);
  const handleRejectFunds = useCallback(() => onRejectFunds(m.id), [m.id, onRejectFunds]);
  const handleCopyCost = useCallback(() => onCopy(m.cost ?? ''), [m.cost, onCopy]);
  const handleCopyZelle = useCallback(() => onCopy(m.angelZelle ?? ''), [m.angelZelle, onCopy]);

  return (
    <>
      <div className="bg-white border border-emerald-200 rounded-2xl p-5 shadow-sm">
        <div className="flex items-start justify-between mb-4 border-b border-slate-100 pb-4">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Ángel en caja</p>
            <div className="flex items-center gap-2">
              <p className="font-bold text-slate-900 flex items-center gap-1"><User size={14} className="text-emerald-500" /> {m.angelName}</p>
              <button
                onClick={() => setIsReassignDialogOpen(true)}
                className="p-1.5 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                title="Reasignar misión a otro Ángel"
              >
                <Users size={14} />
              </button>
            </div>
            {m.angel_phone && (
              <a href={`tel:${m.angel_phone}`} className="text-xs text-blue-600 font-bold flex items-center gap-1 mt-1 hover:underline">
                <Phone size={12} /> {m.angel_phone}
              </a>
            )}
            <p className="text-xs text-slate-500 mt-1">Destino: {m.hospital}</p>
          </div>
          <div className="flex items-start gap-3">
            <ShareMission mission={m} onCopy={() => onCopy('Resumen copiado')} />
            <div className="text-right">
              <p className="text-[10px] text-emerald-600 uppercase font-bold tracking-wider">Monto a Enviar</p>
              <div className="flex items-center justify-end gap-2 cursor-pointer hover:text-emerald-600 transition-colors" onClick={handleCopyCost}>
                <p className="text-4xl font-black text-slate-900">${m.cost}</p>
                <Copy size={16} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-all" />
              </div>
            </div>
          </div>
        </div>
        {/* ... (rest of the card remains the same) ... */}
      </div>
      <ReassignMissionDialog
        missionId={m.id}
        currentAngelName={m.angelName ?? 'N/A'}
        isOpen={isReassignDialogOpen}
        onOpenChange={setIsReassignDialogOpen}
        onSuccess={onSuccess}
      />
    </>
  );
});

// ── Completed Audit Card ──

interface CompletedCardProps {
  mission: Mission;
}

export const CompletedCard = memo(function CompletedCard({ mission: m }: CompletedCardProps) {
  const handleReRequest = async () => {
    try {
      await reRequestMission(m.id);
      // Maybe show a success toast here
    } catch (error) {
      console.error('Failed to re-request mission', error);
      // Maybe show an error toast here
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <div className="flex justify-between items-start">
        <h3 className="font-bold text-slate-900 mb-3">{m.hospital}</h3>
        <button
          onClick={handleReRequest}
          className="shrink-0 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-bold text-xs px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw size={14} /> Re-solicitar
        </button>
      </div>
      <MissionTimeline mission={m} />
    </div>
  );
});

// ── Rejected Card ──

interface RejectedCardProps {
  mission: Mission;
  onReopen: (id: string) => void;
}

export const RejectedCard = memo(function RejectedCard({ mission: m, onReopen }: RejectedCardProps) {
  const handleReopen = useCallback(() => onReopen(m.id), [m.id, onReopen]);

  return (
    <div className="bg-white border border-red-200 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4">
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-sm text-slate-900 truncate">{m.hospital}</h3>
        <p className="text-[10px] text-slate-500 truncate">{m.contactName}{m.contactRole ? ` • ${m.contactRole}` : ''}</p>
      </div>
      <button
        onClick={handleReopen}
        className="shrink-0 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 font-bold text-xs px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
      >
        <RotateCcw size={14} /> Re-abrir
      </button>
    </div>
  );
});
