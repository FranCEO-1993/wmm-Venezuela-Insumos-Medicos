'use client';
import { useState } from 'react';
import { LogOut, Activity } from 'lucide-react';
import RoleSelector from '@/components/views/RoleSelector';
import AngelView from '@/components/views/AngelView';
import AdminView from '@/components/views/AdminView';
import ReceptorView from '@/components/views/ReceptorView';
import Toast from '@/components/ui/Toast';
import { useMissions } from '@/hooks/useMissions';
import type { Role, ToastState, ToastType } from '@/lib/types';

export default function Home() {
  const [role, setRole] = useState<Role>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const { missions, updateMission } = useMissions();

  const showToast = (message: string, type: ToastType = 'success') => {
    setToast({ message, type });
  };

  if (!role) {
    return (
      <>
        {toast && <Toast {...toast} onClose={() => setToast(null)} />}
        <RoleSelector setRole={setRole} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans sm:p-4 flex justify-center items-center">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div className="w-full max-w-md bg-slate-900 min-h-screen sm:min-h-[850px] sm:h-[850px] shadow-2xl sm:rounded-3xl sm:border border-slate-800 relative flex flex-col overflow-hidden">
        <header className="bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center z-50 shrink-0">
          <div className="flex items-center gap-2">
            <Activity className="text-red-500" size={24} />
            <div>
              <h1 className="text-xl font-black tracking-tight text-white leading-tight">WMM <span className="text-red-500">RESCATE</span></h1>
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">Perfil: {role}</p>
            </div>
          </div>
          <button onClick={() => setRole(null)} className="text-slate-400 hover:text-white p-2 rounded-full hover:bg-slate-800 transition-colors">
            <LogOut size={16} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide bg-slate-900 relative">
          {role === 'angel' && <AngelView missions={missions} updateMission={updateMission} showToast={showToast} />}
          {role === 'admin' && <AdminView missions={missions} updateMission={updateMission} showToast={showToast} />}
          {role === 'receptor' && <ReceptorView missions={missions} updateMission={updateMission} showToast={showToast} />}
        </div>
      </div>
    </div>
  );
}
