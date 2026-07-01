'use client';
import { useState } from 'react';
import { Activity } from 'lucide-react';
import RoleSelector from '@/components/views/RoleSelector';
import AngelView from '@/components/views/AngelView';
import ReceptorView from '@/components/views/ReceptorView';
import AdminView from '@/components/views/AdminView';
import Toast from '@/components/ui/Toast';
import { useMissions } from '@/hooks/useMissions';
import type { Role, ToastState, ToastType } from '@/lib/types';

// Dev-only open-access shell to preview the Tierra Firme feed hydration with zero
// auth and zero env (fully in-memory demo mode). Reuses the otherwise-orphaned
// RoleSelector + role views. NOT the production entry — app/page.tsx is the auth
// gate. Do not ship /demo.
export default function DemoPage() {
  const [role, setRole] = useState<Role>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const { missions, updateMission } = useMissions();
  const showToast = (message: string, type: ToastType = 'success') => setToast({ message, type });

  if (!role) return <RoleSelector setRole={setRole} />;

  const props = { missions, updateMission, showToast };
  return (
    <div className="min-h-screen app-canvas text-slate-900 font-sans sm:p-4 flex justify-center items-center">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div className="w-full max-w-md bg-white min-h-screen sm:min-h-[850px] sm:h-[850px] shadow-xl shadow-slate-300/50 sm:rounded-3xl sm:border border-slate-200 relative flex flex-col overflow-hidden">
        <header className="bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80 p-4 border-b border-slate-200 flex justify-between items-center z-50 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="bg-teal-50 text-teal-600 rounded-xl p-2 ring-1 ring-teal-100"><Activity size={20} /></span>
            <div>
              <h1 className="text-lg font-black tracking-tight text-slate-900 leading-tight">
                WMM <span className="text-teal-600">RESCATE</span>{' '}
                <span className="text-[10px] font-bold text-amber-600 align-middle">DEMO</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-[0.15em]">Perfil: {role}</p>
            </div>
          </div>
          <button
            onClick={() => setRole(null)}
            className="text-xs font-bold text-slate-400 hover:text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            Cambiar rol
          </button>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide bg-slate-50 relative">
          {role === 'angel' && <AngelView {...props} />}
          {role === 'receptor' && <ReceptorView {...props} />}
          {role === 'admin' && <AdminView {...props} />}
        </div>
      </div>
    </div>
  );
}
