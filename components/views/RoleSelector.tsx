'use client';
import { Activity, AlertTriangle, ShieldAlert, DollarSign, type LucideIcon } from 'lucide-react';
import type { Role } from '@/lib/types';

interface RoleCardProps {
  icon: LucideIcon;
  iconWrap: string;
  hoverRing: string;
  title: string;
  desc: string;
  onClick: () => void;
}

function RoleCard({ icon: Icon, iconWrap, hoverRing, title, desc, onClick }: RoleCardProps) {
  return (
    <button
      onClick={onClick}
      className={`group w-full bg-white border border-slate-200 p-5 rounded-2xl flex items-center gap-4 text-left shadow-sm hover:shadow-md transition-all ${hoverRing}`}
    >
      <span className={`shrink-0 p-3.5 rounded-xl ${iconWrap}`}><Icon size={24} /></span>
      <div className="min-w-0">
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-500 leading-snug">{desc}</p>
      </div>
    </button>
  );
}

export default function RoleSelector({ setRole }: { setRole: (role: Role) => void }) {
  return (
    <div className="min-h-screen app-canvas flex flex-col items-center justify-center p-6 text-slate-900">
      <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-4">
        <span className="inline-flex bg-teal-50 text-teal-600 rounded-2xl p-4 ring-1 ring-teal-100 mb-4">
          <Activity size={40} />
        </span>
        <h1 className="text-3xl font-black tracking-tight mb-2 text-slate-900">WMM <span className="text-teal-600">RESCATE</span></h1>
        <p className="text-slate-500 max-w-sm mx-auto text-sm">Logística directa de emergencia · Venezuela</p>
      </div>
      <div className="w-full max-w-md space-y-3">
        <RoleCard
          icon={AlertTriangle}
          iconWrap="bg-blue-50 text-blue-600 ring-1 ring-blue-100"
          hoverRing="hover:border-blue-300"
          title="🏥 Soy Receptor"
          desc="Pide ayuda y haz seguimiento a tu SOS."
          onClick={() => setRole('receptor')}
        />
        <RoleCard
          icon={ShieldAlert}
          iconWrap="bg-amber-50 text-amber-600 ring-1 ring-amber-100"
          hoverRing="hover:border-amber-300"
          title="👼 Soy un Ángel"
          desc="Atiende alertas, compra y entrega."
          onClick={() => setRole('angel')}
        />
        <RoleCard
          icon={DollarSign}
          iconWrap="bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100"
          hoverRing="hover:border-emerald-300"
          title="👑 Soy Administrador"
          desc="Controla verificación y fondeo Zelle."
          onClick={() => setRole('admin')}
        />
      </div>
      <p className="text-[11px] text-slate-400 mt-10 text-center max-w-xs">
        Plataforma de coordinación de insumos médicos y de rescate.
      </p>
    </div>
  );
}
