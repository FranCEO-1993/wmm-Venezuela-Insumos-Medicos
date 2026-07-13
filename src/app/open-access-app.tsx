'use client';
import { useState, useEffect, Suspense } from 'react';
import { LogOut, Activity } from 'lucide-react';
import RoleSelector from '@/components/views/RoleSelector';
import LoadingView from '@/components/views/LoadingView';
import AngelView from '@/components/views/AngelView';
import ReceptorView from '@/components/views/ReceptorView';
import AdminView from '@/components/views/AdminView';
import Toast from '@/components/ui/Toast';
import type { Role, ToastState, ToastType } from '@/lib/types';

/**
 * Open-access entry (no login). Pick a role, use the app. Identity is captured
 * lightly inside each view (name/phone) — accountability without a wall.
 * The phone-OTP auth gate lives in app/page.tsx behind NEXT_PUBLIC_REQUIRE_AUTH.
 */
export default function OpenAccessApp() {
  const [role, _setRole] = useState<Role>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem('wmm-role') as Role;
    if (storedRole) {
      _setRole(storedRole);
    }
  }, []);

  const setRole = (newRole: Role | null) => {
    if (newRole) {
      localStorage.setItem('wmm-role', newRole);
    } else {
      localStorage.removeItem('wmm-role');
    }
    _setRole(newRole);
  };

  const showToast = (message: string, type: ToastType = 'success') => setToast({ message, type });

  if (!role) {
    return (
      <>
        {toast && <Toast {...toast} onClose={() => setToast(null)} />}
        <RoleSelector setRole={setRole} />
      </>
    );
  }

  return (
    <div className="min-h-screen app-canvas text-slate-900 font-sans sm:p-4 flex justify-center items-center">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div className="w-full max-w-md bg-white min-h-screen sm:min-h-[850px] sm:h-[850px] shadow-xl shadow-slate-300/50 sm:rounded-3xl sm:border border-slate-200 relative flex flex-col overflow-hidden">
        <header className="bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80 p-4 border-b border-slate-200 flex justify-between items-center z-50 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="bg-teal-50 text-teal-600 rounded-xl p-2 ring-1 ring-teal-100"><Activity size={20} /></span>
            <div>
              <h1 className="text-lg font-black tracking-tight text-slate-900 leading-tight">WMM <span className="text-teal-600">RESCATE</span></h1>
              <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-[0.15em]">Perfil: {role}</p>
            </div>
          </div>
          <button onClick={() => setRole(null)} className="text-slate-400 hover:text-slate-700 p-2 rounded-full hover:bg-slate-100 transition-colors" aria-label="Cambiar perfil">
            <LogOut size={16} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide bg-slate-50 relative">
          <Suspense fallback={<LoadingView />}>
            {role === 'angel' && <AngelView showToast={showToast} />}
            {role === 'receptor' && <ReceptorView showToast={showToast} />}
            {role === 'admin' && <AdminView showToast={showToast} />}
          </Suspense>
        </div>
      </div>
    </div>
  );
}
