import { useMemo } from 'react';
import { ShieldAlert, DollarSign, CheckCircle, XCircle, User, Copy, ClipboardCheck } from 'lucide-react';
import type { Mission, ViewProps } from '@/lib/types';

type ActionCenterProps = {
  missions: Mission[];
  updateMission: (id: string, newData: Partial<Mission>, logMsg: string | null) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
  onClose: () => void;
};

export default function ActionCenter({ missions, updateMission, showToast, onClose }: ActionCenterProps) {
  const pendingVerification = useMemo(() =>
    missions.filter(m => m.status === 'pending_verification'),
    [missions]
  );

  const pendingFunds = useMemo(() =>
    missions.filter(m => m.status === 'pending_funds'),
    [missions]
  );

  const approveSOS = (id: string) => { updateMission(id, { status: 'open' }, 'Verificada y Publicada por Admin'); showToast('Misión publicada'); };
  const rejectSOS = (id: string) => { updateMission(id, { status: 'rejected' }, 'Rechazada por Admin'); showToast('Misión rechazada', 'error'); };

  const approveFunds = (id: string) => { updateMission(id, { status: 'funded', adminFeedback: null }, 'Zelle Enviado'); showToast('Zelle confirmado'); };
  const rejectFunds = (id: string) => { updateMission(id, { status: 'active', adminFeedback: 'Monto irregular o falta info.' }, 'Fondos Rechazados'); showToast('Rechazo enviado', 'error'); };

  const approveAndCopy = (mission: Mission) => {
    copyToClipboard(mission.angelZelle!);
    approveFunds(mission.id);
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    showToast('Copiado al portapapeles');
  };

  const btnClass = "p-2 rounded-lg transition-colors";
  const approveBtn = `${btnClass} bg-emerald-50 hover:bg-emerald-100 text-emerald-600`;
  const compoundBtn = `${btnClass} bg-sky-50 hover:bg-sky-100 text-sky-600`;
  const rejectBtn = `${btnClass} bg-red-50 hover:bg-red-100 text-red-600`;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 animate-in fade-in" onClick={onClose}>
      <div className="absolute bottom-0 inset-x-0 bg-slate-50 border-t border-slate-200 p-4 rounded-t-3xl max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-bold text-amber-600 mb-2 flex items-center gap-2 uppercase tracking-wide"><ShieldAlert size={16}/> SOS por Verificar ({pendingVerification.length})</h2>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="p-2 text-left font-bold text-slate-600">Hospital</th>
                            <th className="p-2 text-left font-bold text-slate-600">Insumos</th>
                            <th className="p-2 text-left font-bold text-slate-600">Acción</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pendingVerification.map(m => (
                            <tr key={m.id} className="border-b border-slate-100 last:border-b-0">
                                <td className="p-2 font-bold text-slate-800">{m.hospital}</td>
                                <td className="p-2 text-slate-600 truncate max-w-xs">{m.items.join(', ')}</td>
                                <td className="p-2">
                                    <div className="flex gap-1.5">
                                        <button onClick={() => approveSOS(m.id)} className={approveBtn}><CheckCircle size={18}/></button>
                                        <button onClick={() => rejectSOS(m.id)} className={rejectBtn}><XCircle size={18}/></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          </div>
          <div>
            <h2 className="text-sm font-bold text-emerald-600 mb-2 flex items-center gap-2 uppercase tracking-wide"><DollarSign size={16}/> Zelles por Despachar ({pendingFunds.length})</h2>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="p-2 text-left font-bold text-slate-600">Ángel</th>
                            <th className="p-2 text-left font-bold text-slate-600">Monto</th>
                            <th className="p-2 text-left font-bold text-slate-600">Zelle</th>
                            <th className="p-2 text-left font-bold text-slate-600">Acción</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pendingFunds.map(m => (
                            <tr key={m.id} className="border-b border-slate-100 last:border-b-0">
                                <td className="p-2 font-bold text-slate-800 flex items-center gap-1.5"><User size={14} className="text-emerald-500"/>{m.angelName}</td>
                                <td className="p-2 font-black text-lg text-slate-800">${m.cost}</td>
                                <td className="p-2 font-mono text-emerald-700">
                                    <span className="cursor-pointer flex items-center gap-1.5" onClick={() => copyToClipboard(m.angelZelle!)}>
                                        {m.angelZelle}
                                        <Copy size={14} className="text-slate-400"/>
                                    </span>
                                </td>
                                <td className="p-2">
                                    <div className="flex gap-1.5">
                                        <button onClick={() => approveAndCopy(m)} className={compoundBtn} title="Copy Zelle & Approve"><ClipboardCheck size={18}/></button>
                                        <button onClick={() => approveFunds(m.id)} className={approveBtn}><CheckCircle size={18}/></button>
                                        <button onClick={() => rejectFunds(m.id)} className={rejectBtn}><XCircle size={18}/></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          </div>
          <SupplierIntel missions={missions} />
        </div>
      </div>
    </div>
  );
}

function SupplierIntel({ missions }: { missions: ViewProps['missions'] }) {
  const sortedSuppliers = useMemo(() => {
    const supplierMissions = missions.filter(m => m.supplier_name);

    if (supplierMissions.length === 0) return [];

    const missionsBySupplier = supplierMissions.reduce((acc, m) => {
      if (!m.supplier_name) return acc;
      if (!acc[m.supplier_name]) {
        acc[m.supplier_name] = [];
      }
      acc[m.supplier_name].push(m);
      return acc;
    }, {} as Record<string, ViewProps['missions']>);

    return Object.entries(missionsBySupplier).sort(([, a], [, b]) => b.length - a.length);
  }, [missions]);

  if (sortedSuppliers.length === 0) return null;

  return (
    <div>
      <h2 className="text-sm font-bold text-blue-600 mb-2 flex items-center gap-2 uppercase tracking-wide"><ClipboardCheck size={16}/> Supplier Intel</h2>
      <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
        {sortedSuppliers.map(([name, missions]) => (
          <div key={name} className="border-b border-slate-100 last:border-b-0 pb-2 last:pb-0">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-sm">{name}</h3>
              <span className="bg-blue-50 text-blue-600 text-xs font-bold px-2 py-0.5 rounded-md">{missions.length} {missions.length > 1 ? 'misiones' : 'misión'}</span>
            </div>
            <div className="text-xs text-slate-500 mt-1 space-y-1">
              {missions.slice(0, 2).map(m => (
                <div key={m.id} className="truncate text-slate-400">
                  - {m.items.join(', ')}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
