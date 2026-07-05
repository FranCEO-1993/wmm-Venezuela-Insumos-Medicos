'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { verifyMission, rejectMission, quickAssignAngel } from '@/lib/actions/mission-admin-actions';
import { ShieldCheck, ShieldX, Zap } from 'lucide-react';

function SubmitButton({ action, text, icon, className }: { action: string, text: string, icon: React.ReactNode, className: string }) {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending} className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-colors disabled:opacity-50 ${className}`}>
      {pending ? 'Cargando...' : <> {icon} {text} </>}
    </button>
  );
}

export default function MissionActions({ missionId, currentStatus }: { missionId: string, currentStatus: string }) {
  const [verifyState, verifyAction] = useFormState(verifyMission.bind(null, missionId), { success: false, message: '' });
  const [rejectState, rejectAction] = useFormState(rejectMission.bind(null, missionId), { success: false, message: '' });
  const [assignState, assignAction] = useFormState(quickAssignAngel.bind(null, missionId), { success: false, message: '' });

  // You can use a toast or a simple message to show the result of the actions
  // For simplicity, we'll just rely on the revalidation to update the UI.

  return (
    <div className="flex flex-wrap gap-2 items-center">
      {currentStatus === 'pending_verification' && (
        <>
          <form action={verifyAction}>
            <SubmitButton action="verify" text="Verificar" icon={<ShieldCheck size={16} />} className="bg-emerald-500 hover:bg-emerald-600 text-white" />
          </form>
          <form action={rejectAction}>
            <SubmitButton action="reject" text="Rechazar" icon={<ShieldX size={16} />} className="bg-red-500 hover:bg-red-600 text-white" />
          </form>
        </>
      )}
      {currentStatus === 'open' && (
        <form action={assignAction}>
          <SubmitButton action="assign" text="Asignar Rápido" icon={<Zap size={14} />} className="bg-teal-500 hover:bg-teal-600 text-white" />
        </form>
      )}
    </div>
  );
}
