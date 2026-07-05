'use client';
import { supabase } from '@/lib/supabase/client';
import { ShieldAlert, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AwaitingVerification() {
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md mx-auto bg-white p-10 rounded-3xl shadow-lg border border-slate-200 text-center">
            <div className="inline-flex items-center justify-center bg-amber-100 rounded-2xl p-4 mb-6">
                <ShieldAlert size={48} className="text-amber-500"/>
            </div>
            <h1 className="text-3xl font-black text-slate-900">Cuenta en Revisión</h1>
            <p className="text-slate-500 mt-3 mb-8">Gracias por registrarte. Un administrador de WMM está verificando tu perfil. Esto puede tomar hasta 24 horas.</p>
            <p className="bg-slate-100 p-4 rounded-xl border border-slate-200 text-sm text-slate-600">
                Recibirás una notificación por SMS o WhatsApp cuando tu cuenta sea aprobada.
            </p>
             <button onClick={handleLogout} className="w-full mt-8 bg-slate-200 hover:bg-slate-300 text-slate-600 font-bold py-3 rounded-xl transition-colors flex justify-center items-center gap-2">
                <LogOut size={16} /> Cerrar Sesión
            </button>
        </div>
    </div>
  );
}
