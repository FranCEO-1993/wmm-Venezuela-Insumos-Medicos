'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { verifyMission, rejectMission, highlightMission } from '@/lib/actions/mission-admin-actions';
import { ShieldCheck, ShieldX, Star } from 'lucide-react';

function SubmitButton({ action }: { action: 'verify' | 'reject' }) {
  const { pending } = useFormStatus();

  const content = {
    verify: {
      text: 'Verificar',
      icon: <ShieldCheck size={16} />,
      className: 'bg-emerald-500 hover:bg-emerald-600 text-white',
    },
    reject: {
      text: 'Rechazar',
      icon: <ShieldX size={16} />,
      className: 'bg-red-500 hover:bg-red-600 text-white',
    },
  };

  const { text, icon, className } = content[action];

  return (
    <button type="submit" disabled={pending} className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-colors disabled:opacity-50 ${className}`}>
      {pending ? 'Cargando...' : <> {icon} {text} </>}
    </button>
  );
}

export default function MissionActions({ missionId, currentStatus }: { missionId: string, currentStatus: string }) {
  const [verifyState, verifyAction] = useFormState(verifyMission.bind(null, missionId), { success: false, message: '' });
  const [rejectState, rejectAction] = useFormState(rejectMission.bind(null, missionId), { success: false, message: '' });

  const highlightAction = async (formData: FormData) => {
    const angelName = formData.get('angelName') as string;
    if (angelName) {
      await highlightMission(missionId, angelName);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 items-center">
      {currentStatus === 'pending_verification' && (
        <>
          <form action={verifyAction}>
            <SubmitButton action="verify" />
          </form>
          <form action={rejectAction}>
            <SubmitButton action="reject" />
          </form>
        </>
      )}
      {currentStatus === 'open' && (
        <form action={highlightAction} className="flex gap-2 items-center">
          <input name="angelName" type="text" placeholder="Nombre del Ángel" className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/20" />
          <button type="submit" className="flex items-center gap-1 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 rounded-lg px-3 py-2 text-sm font-bold transition-colors">
            <Star size={14} /> Destacar
          </button>
        </form>
      )}
    </div>
  );
}
