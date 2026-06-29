'use client';
import { Activity, AlertTriangle, ShieldAlert, DollarSign, type LucideIcon } from 'lucide-react';
import type { Role } from '@/lib/types';

interface RoleCardProps {
  icon: LucideIcon;
  color: string;
  title: string;
  desc: string;
  onClick: () => void;
}

function RoleCard({ icon: Icon, color, title, desc, onClick }: RoleCardProps) {
  return (
    <button onClick={onClick} className={`w-full bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-4 hover:border-${color}-500/50 hover:bg-slate-800 transition-all text-left`}>
      <div className={`bg-${color}-500/20 p-4 rounded-full text-${color}-400`}><Icon size={24} /></div>
      <div>
        <h2 className="text-xl font-bold text-white">{title}</h2>
        <p className="text-xs text-slate-400">{desc}</p>
      </div>
    </button>
  );
}

export default function RoleSelector({ setRole }: { setRole: (role: Role) => void }) {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-100">
      <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-4">
        <Activity className="text-red-500 mx-auto mb-4" size={56} />
        <h1 className="text-4xl font-black tracking-tight mb-2">WMM <span className="text-red-500">RESCATE</span></h1>
        <p className="text-slate-400 max-w-sm mx-auto text-sm">Logística Directa de Emergencia</p>
      </div>
      <div className="w-full max-w-md space-y-4">
        <RoleCard icon={AlertTriangle} color="blue" title="🏥 Soy Receptor" desc="Pide ayuda y haz seguimiento a tu SOS." onClick={() => setRole('receptor')} />
        <RoleCard icon={ShieldAlert} color="amber" title="👼 Soy un Ángel" desc="Atiende alertas, compra y entrega." onClick={() => setRole('angel')} />
        <RoleCard icon={DollarSign} color="emerald" title="👑 Soy Administrador" desc="Controla verificación y fondeo Zelle." onClick={() => setRole('admin')} />
      </div>
    </div>
  );
}
