'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { UserPlus, BriefcaseMedical, Ambulance } from 'lucide-react';
import type { user_role } from '@/lib/types';

interface NewUserFormProps {
  onProfileComplete: () => void;
}

export default function NewUserForm({ onProfileComplete }: NewUserFormProps) {
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<user_role | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) {
      setError('Debes seleccionar un rol.');
      return;
    }
    setLoading(true);
    setError(null);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError('No se pudo encontrar el usuario. Intenta iniciar sesión de nuevo.');
      setLoading(false);
      return;
    }

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ full_name: fullName, role: role })
      .eq('id', user.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      onProfileComplete();
    }
    setLoading(false);
  };
  
  const roleCardClass = (selected: boolean) => 
    `flex-1 p-6 rounded-2xl border-2 text-center cursor-pointer transition-all ${selected ? 'border-teal-500 bg-teal-50 shadow-md' : 'border-slate-300 bg-white hover:border-slate-400'}`;

  return (
    <div className="w-full max-w-lg mx-auto bg-white p-8 rounded-3xl shadow-lg border border-slate-200">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center bg-teal-500 rounded-2xl p-4 mb-4">
            <UserPlus size={40} className="text-white"/>
        </div>
        <h1 className="text-3xl font-black text-slate-900">Completa tu Perfil</h1>
        <p className="text-slate-500 mt-2">Casi listo. Solo necesitamos estos datos para verificar tu cuenta.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="fullName" className="text-sm font-bold text-slate-600">Tu Nombre Completo</label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            placeholder="Dra. Ana Pérez"
            className="w-full bg-white border border-slate-300 rounded-xl p-3 mt-1 text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors"
          />
        </div>
        
        <div>
            <p className="text-sm font-bold text-slate-600 mb-2">¿Cuál es tu rol?</p>
            <div className="flex gap-4">
                <div onClick={() => setRole('doctor')} className={roleCardClass(role === 'doctor')}>
                    <BriefcaseMedical size={32} className={`mx-auto mb-3 ${role === 'doctor' ? 'text-teal-600' : 'text-slate-500'}`} />
                    <p className={`font-bold ${role === 'doctor' ? 'text-teal-700' : 'text-slate-800'}`}>Soy Doctor / Receptor</p>
                </div>
                <div onClick={() => setRole('angel')} className={roleCardClass(role === 'angel')}>
                    <Ambulance size={32} className={`mx-auto mb-3 ${role === 'angel' ? 'text-teal-600' : 'text-slate-500'}`} />
                    <p className={`font-bold ${role === 'angel' ? 'text-teal-700' : 'text-slate-800'}`}>Soy Ángel Rescatista</p>
                </div>
            </div>
        </div>

        <button type="submit" disabled={loading || !role} className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold text-lg py-3 rounded-xl shadow-sm transition-all flex justify-center items-center gap-2 disabled:opacity-50">
          {loading ? 'Guardando...' : 'Guardar y Finalizar'}
        </button>
        {error && <p className="text-red-500 text-sm text-center mt-4">{error}</p>}
      </form>
    </div>
  );
}
