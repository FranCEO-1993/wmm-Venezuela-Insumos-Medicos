'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { ShieldCheck, LogIn, KeyRound } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Tooltip, { InlineHelp } from '@/components/ui/Tooltip';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOtp({
      phone: `+58${phone}`, // Assuming Venezuelan country code
    });

    if (error) {
      setError(error.message);
    } else {
      setOtpSent(true);
    }
    setLoading(false);
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.auth.verifyOtp({
      phone: `+58${phone}`,
      token: otp,
      type: 'sms',
    });

    if (error) {
      setError(error.message);
    } else if (data.session) {
      // On successful login, the main app will handle redirection
      // based on profile status.
      router.push('/');
      router.refresh(); // Ensure server components re-evaluate
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-sm mx-auto bg-white p-8 rounded-3xl shadow-lg border border-slate-200">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center bg-teal-500 rounded-2xl p-4 mb-4">
            <ShieldCheck size={40} className="text-white"/>
          </div>
          <h1 className="text-3xl font-black text-slate-900">Acceso Seguro</h1>
          <p className="text-slate-500 mt-2 text-sm">Ingresa con tu número de WhatsApp para acceder. <Tooltip text="Tu número se usa solo para verificación y contacto. No compartimos tus datos." style="info"/></p>
        </div>

        {!otpSent ? (
          <form onSubmit={handlePhoneSubmit} className="space-y-4">
            <div>
              <label htmlFor="phone" className="text-sm font-bold text-slate-600">Tu Número de WhatsApp</label>
              <div className="relative mt-1">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500 font-mono">+58</div>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="4141234567"
                  required
                  className="w-full bg-white border border-slate-300 rounded-xl p-3 pl-12 font-mono text-lg text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors"
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold text-lg py-3 rounded-xl shadow-sm transition-all flex justify-center items-center gap-2 disabled:opacity-50">
              {loading ? <LogIn size={20} className="animate-pulse" /> : <LogIn size={20} />}
              {loading ? 'Enviando...' : 'Enviar Código SMS'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="space-y-4 animate-in fade-in">
            <p className="text-sm text-center text-slate-600">
              Enviamos un código de 6 dígitos a <strong className="font-mono">+58{phone}</strong>.
            </p>
            <div>
              <label htmlFor="otp" className="text-sm font-bold text-slate-600">Código de Verificación</label>
              <div className="relative mt-1">
                 <KeyRound className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400" size={18} />
                <input
                  id="otp"
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  maxLength={6}
                  required
                  className="w-full bg-white border border-slate-300 rounded-xl p-3 pl-10 text-center font-mono text-2xl tracking-[0.5em] text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors"
                />
              </div>
              <InlineHelp>Si no recibes el código, espera 1 minuto y verifica que el número sea correcto.</InlineHelp>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-lg py-3 rounded-xl shadow-sm transition-all flex justify-center items-center gap-2 disabled:opacity-50">
              {loading ? <ShieldCheck size={20} className="animate-pulse" /> : <ShieldCheck size={20} />}
              {loading ? 'Verificando...' : 'Verificar y Entrar'}
            </button>
            <button type="button" onClick={() => setOtpSent(false)} className="text-sm text-slate-500 hover:text-slate-800 w-full text-center mt-2">Usar otro número</button>
          </form>
        )}

        {error && <p className="text-red-500 text-sm text-center mt-4 bg-red-50 p-3 rounded-lg border border-red-200">{error}</p>}
      </div>
    </div>
  );
}