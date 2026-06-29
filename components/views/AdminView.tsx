'use client';
import { ShieldAlert, DollarSign, CheckCircle, CheckSquare, XCircle, Siren, User, MessageSquare, Copy } from 'lucide-react';
import WaButton from '@/components/ui/WaButton';
import type { ViewProps } from '@/lib/types';

export default function AdminView({ missions, updateMission, showToast }: ViewProps) {
  const pendingVerification = missions.filter(m => m.status === 'pending_verification');
  const pendingFunds = missions.filter(m => m.status === 'pending_funds');

  const approveSOS = (id: string) => { updateMission(id, { status: 'open' }, 'Verificada y Publicada por Admin'); showToast('Misión publicada en el mapa'); };
  const rejectSOS = (id: string) => { updateMission(id, { status: 'rejected' }, 'Rechazada por Admin'); showToast('Misión rechazada y archivada', 'error'); };

  const approveFunds = (id: string) => { updateMission(id, { status: 'funded', adminFeedback: null }, 'Zelle Enviado'); showToast('Zelle confirmado al Ángel'); };
  const rejectFunds = (id: string) => { updateMission(id, { status: 'active', adminFeedback: 'Monto irregular o falta info.' }, 'Fondos Rechazados (Corrección Necesaria)'); showToast('Rechazo enviado al Ángel', 'error'); };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copiado al portapapeles');
  };

  return (
    <div className="p-4 space-y-8 pb-20">
      <div>
        <h2 className="text-md font-bold text-amber-400 mb-4 flex items-center gap-2"><ShieldAlert size={20}/> SOS por Verificar ({pendingVerification.length})</h2>
        {pendingVerification.length === 0 ? (
          <p className="text-sm text-slate-500 text-center p-6 bg-slate-900 border border-slate-800 border-dashed rounded-xl">Bandeja de SOS limpia.</p>
        ) : (
          <div className="space-y-4">
            {pendingVerification.map(m => (
              <div key={m.id} className={`p-5 rounded-xl border ${m.extremeUrgency ? 'bg-red-950/30 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.1)]' : 'bg-slate-800 border-slate-700 shadow-lg'}`}>
                {m.extremeUrgency && <div className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded inline-flex gap-1 mb-3 uppercase"><Siren size={12}/> Riesgo Vital Reportado</div>}
                <h3 className="font-bold text-lg text-white">{m.hospital}</h3>
                <p className="text-xs text-slate-400 mb-3">{m.contactName} • {m.contactRole}</p>
                <div className="bg-slate-900 p-3 rounded-lg text-xs text-slate-300 font-mono mb-4 border border-slate-700">
                    <p className="text-slate-500 mb-1">Insumos:</p>
                    {m.items.join(', ')}
                </div>
                <div className="mb-4">
                    <WaButton 
                        phone={m.phone} 
                        message={`WMM RESCATE:\n\nHola ${m.contactName}, recibimos tu SOS para ${m.hospital}. Te escribimos para validar tu requerimiento antes de enviar al equipo...`}
                        label="Validar vía WhatsApp"
                        className="w-full bg-slate-900 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-900/30 py-3 rounded-xl text-sm"
                    />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => approveSOS(m.id)} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl text-sm flex justify-center items-center gap-2 shadow-lg transition-colors"><CheckCircle size={18} /> APROBAR SOS</button>
                  <button onClick={() => rejectSOS(m.id)} className="px-4 bg-slate-900 border border-slate-700 hover:bg-red-900/50 hover:border-red-500/50 text-slate-400 hover:text-red-400 font-bold rounded-xl transition-all" title="Rechazar SOS"><XCircle size={20} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="h-px w-full bg-slate-800"></div>

      <div>
        <h2 className="text-md font-bold text-emerald-400 mb-4 flex items-center gap-2"><DollarSign size={20}/> Zelles por Despachar ({pendingFunds.length})</h2>
        {pendingFunds.length === 0 ? (
          <p className="text-sm text-slate-500 text-center p-6 bg-slate-900 border border-slate-800 border-dashed rounded-xl">No hay cotizaciones pendientes.</p>
        ) : (
          <div className="space-y-4">
            {pendingFunds.map(m => (
              <div key={m.id} className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-5 shadow-lg">
                <div className="flex justify-between items-start mb-4 border-b border-emerald-500/20 pb-4">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Ángel en caja</p>
                    <p className="font-bold text-white flex items-center gap-1"><User size={14} className="text-emerald-500"/> {m.angelName}</p>
                    <p className="text-xs text-slate-500 mt-1">Destino: {m.hospital}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-emerald-500 uppercase font-bold tracking-wider">Monto a Enviar</p>
                    <div className="flex items-center justify-end gap-2 group cursor-pointer" onClick={() => copyToClipboard(m.cost ?? '')}><p className="text-4xl font-black text-white group-hover:text-emerald-400 transition-colors">${m.cost}</p><Copy size={16} className="text-slate-600 group-hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition-all"/></div>
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-700 p-4 rounded-xl mb-4">
                  <p className="text-[10px] text-slate-400 uppercase font-bold mb-2">Enviar Zelle a:</p>
                  <div className="flex items-center justify-between bg-slate-950 p-3 rounded-lg border border-slate-800 cursor-pointer hover:border-emerald-500/50 transition-colors" onClick={() => copyToClipboard(m.angelZelle ?? '')}><span className="font-mono text-emerald-400 text-base font-bold truncate">{m.angelZelle}</span><Copy size={18} className="text-slate-500"/></div>
                  {m.angelNotes && (<div className="mt-4 border-t border-slate-800 pt-3"><p className="text-[10px] text-amber-500 uppercase font-bold mb-1 flex items-center gap-1"><MessageSquare size={12}/> Notas del Ángel</p><p className="text-sm text-slate-300 italic bg-amber-950/20 p-2 rounded border border-amber-500/20">"{m.angelNotes}"</p></div>)}
                </div>
                <div className="flex gap-2">
                    <button onClick={() => approveFunds(m.id)} className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-4 rounded-xl flex justify-center items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.2)] transition-all"><CheckSquare size={20} /> CONFIRMAR ZELLE</button>
                    <button onClick={() => rejectFunds(m.id)} className="px-4 bg-slate-900 border border-slate-700 hover:bg-red-900/50 hover:border-red-500/50 text-slate-400 hover:text-red-400 font-bold rounded-xl transition-colors" title="Rechazar Monto"><XCircle size={20} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}