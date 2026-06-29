'use client';
import { useState } from 'react';
import { ShieldAlert, Siren, CheckCircle, ChevronRight, Activity } from 'lucide-react';
import Tooltip from '@/components/ui/Tooltip';
import { CATEGORIES } from '@/lib/constants';
import { getRandomCaracasCoords, getTimestamp } from '@/lib/utils';
import type { CategoryId, ViewProps } from '@/lib/types';

export default function ReceptorView({ missions, updateMission, showToast }: ViewProps) {
  const [tab, setTab] = useState<'new' | 'my_requests'>('new');
  const [step, setStep] = useState(1);
  const [cat, setCat] = useState<CategoryId | null>(null);
  const [formData, setFormData] = useState({ hospital: '', address: '', contactName: '', phone: '', items: '', extremeUrgency: false });

  const myMissions = missions.filter(m => m.phone === formData.phone || m.id === 'm2');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cat) return;
    const coords = getRandomCaracasCoords();
    const newId = 'm' + Date.now();

    updateMission(newId, {
      id: newId, category: cat, ...formData,
      items: formData.items.split(',').map(i => i.trim()),
      status: 'pending_verification',
      cost: null, angelName: null, lat: coords.lat, lng: coords.lng,
      logs: [],
    }, 'Solicitud Creada por Receptor');

    showToast('Alerta enviada a Central', 'success');
    setStep(3);
    setTimeout(() => {
      setTab('my_requests');
      setStep(1); setCat(null);
    }, 4000);
  };

  return (
    <div className="flex flex-col h-full">
        <div className="flex border-b border-slate-800 bg-slate-950 shrink-0">
            <button onClick={() => setTab('new')} className={`flex-1 py-4 text-sm font-bold transition-all ${tab === 'new' ? 'text-white border-b-2 border-red-500 bg-slate-900' : 'text-slate-500 hover:text-slate-300'}`}>Nuevo SOS</button>
            <button onClick={() => setTab('my_requests')} className={`flex-1 py-4 text-sm font-bold transition-all ${tab === 'my_requests' ? 'text-white border-b-2 border-red-500 bg-slate-900' : 'text-slate-500 hover:text-slate-300'}`}>
                Mis Alertas <span className="bg-slate-800 text-xs px-2 py-0.5 rounded-full ml-1">{myMissions.length}</span>
            </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 pb-10">
            {tab === 'new' && (
                <>
                {step === 1 && (
                    <div className="space-y-4 animate-in fade-in">
                    <h2 className="text-xl font-bold mb-6 text-center text-white">¿Qué tipo de emergencia tienes?</h2>
                    {Object.values(CATEGORIES).map(c => (
                        <button key={c.id} onClick={() => { setCat(c.id); setStep(2); }} className={`w-full ${c.bgLight} ${c.border} border-2 p-6 rounded-2xl flex items-center gap-5 hover:brightness-110 transition-all shadow-lg`}>
                        <div className={`${c.color} p-4 rounded-xl text-slate-950`}><c.icon size={32}/></div>
                        <div className="text-left"><h3 className={`text-xl font-bold ${c.textColor}`}>{c.label}</h3></div>
                        </button>
                    ))}
                    </div>
                )}

                {step === 2 && cat && (
                    <form onSubmit={handleSubmit} className="space-y-5 animate-in slide-in-from-right pb-10">
                    <div className="flex items-center gap-3 mb-2">
                        <button type="button" onClick={() => setStep(1)} className="bg-slate-800 p-2 rounded-lg text-slate-400 hover:text-white"><ChevronRight size={20} className="rotate-180"/></button>
                        <h2 className={`text-lg font-bold ${CATEGORIES[cat].textColor}`}>{CATEGORIES[cat].label}</h2>
                    </div>
                    <div className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.extremeUrgency ? 'bg-red-950/50 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'bg-slate-900 border-slate-700'} flex items-center gap-4`} onClick={() => setFormData({...formData, extremeUrgency: !formData.extremeUrgency})}>
                        <Siren size={24} className={formData.extremeUrgency ? 'text-red-500 animate-pulse' : 'text-slate-500'} />
                        <div className="flex-1">
                        <h3 className={`font-bold ${formData.extremeUrgency ? 'text-red-400' : 'text-slate-300'}`}>Situación Extrema</h3>
                        <p className="text-[10px] text-slate-500 leading-tight">Activar SOLO para riesgo inminente de vida.</p>
                        </div>
                        <div className={`w-6 h-6 rounded border-2 flex items-center justify-center shrink-0 ${formData.extremeUrgency ? 'bg-red-500 border-red-500' : 'border-slate-600'}`}>
                        {formData.extremeUrgency && <CheckCircle size={14} className="text-white"/>}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center">Insumos Exactos <Tooltip text="Sé muy específico. El Ángel buscará exactamente lo que escribas aquí." /></label>
                        <textarea required value={formData.items} onChange={e => setFormData({...formData, items: e.target.value})} rows={2} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-blue-500" placeholder="Ej: 5 Cajas de Ibuprofeno 400mg..."></textarea>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1"><label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center">Centro <Tooltip text="Hospital, Clínica o Refugio oficial." /></label><input required value={formData.hospital} onChange={e => setFormData({...formData, hospital: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white text-sm outline-none" placeholder="Hospital Clínico" /></div>
                        <div className="space-y-1"><label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Zona Exacta</label><input required value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white text-sm outline-none" placeholder="Ej: UCV, Caracas" /></div>
                    </div>
                    <div className="space-y-1"><label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center">Tu Nombre / Cargo <Tooltip text="Quien reciba debe coincidir con este nombre." /></label><input required value={formData.contactName} onChange={e => setFormData({...formData, contactName: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white text-sm outline-none" placeholder="Ej: Dra. Pérez - Guardia" /></div>
                    <div className="space-y-1"><label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center">WhatsApp de Contacto <Tooltip text="Admin te escribirá para verificar, y el Ángel te llamará al llegar." /></label><input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white text-lg font-mono outline-none focus:border-blue-500" placeholder="+58 414 1234567" /></div>
                    <button type="submit" className={`w-full ${CATEGORIES[cat].color} text-slate-950 font-black text-lg py-5 rounded-2xl mt-6 shadow-lg flex justify-center items-center gap-2`}>{formData.extremeUrgency && <Siren size={20} className="animate-pulse" />} SOLICITAR AYUDA</button>
                    </form>
                )}
                {step === 3 && (<div className="flex flex-col items-center justify-center h-full text-center animate-in zoom-in py-20"><ShieldAlert size={64} className="text-amber-500 mb-6" /><h2 className="text-2xl font-black mb-2 text-white">¡Alerta Recibida!</h2><p className="text-slate-300 mb-6">Tu SOS está en cuarentena de seguridad.</p><div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-sm text-slate-400 max-w-xs">Admin te escribirá al WhatsApp en breve para validar identidad. Luego, los Ángeles saldrán en ruta.</div></div>)}
                </>
            )}
            {tab === 'my_requests' && (
                <div className="space-y-4">
                    {myMissions.length === 0 ? (<div className="text-center p-10 bg-slate-900 border border-slate-800 rounded-2xl border-dashed"><Activity className="mx-auto mb-3 text-slate-600" size={32}/><p className="text-slate-500 text-sm">No tienes alertas activas con tu número de teléfono.</p></div>
                    ) : (myMissions.map(m => {
                            const isPending = m.status === 'pending_verification';
                            const isRejected = m.status === 'rejected';
                            const isEnRoute = m.status === 'en_route';
                            const isCompleted = m.status === 'completed';
                            return (
                                <div key={m.id} className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden shadow-lg">
                                    <div className={`p-4 border-b border-slate-700 ${isPending ? 'bg-amber-950/30' : isEnRoute ? 'bg-blue-950/40' : isCompleted ? 'bg-emerald-950/30' : isRejected ? 'bg-red-950/30' : 'bg-slate-800'}`}>
                                        <div className="flex justify-between items-start">
                                            <div><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Estado Actual</p><h3 className={`font-black text-lg ${isPending ? 'text-amber-400' : isEnRoute ? 'text-blue-400' : isCompleted ? 'text-emerald-400' : isRejected ? 'text-red-500' : 'text-white'}`}>{isPending ? 'En Revisión (Admin)' : isRejected ? 'Rechazada' : isEnRoute ? '¡ÁNGEL EN CAMINO!' : isCompleted ? 'Entregada' : 'Buscando Ángel...'}</h3></div>
                                            {isEnRoute && m.eta && (<div className="bg-blue-600 text-white px-3 py-1 rounded-lg text-center"><p className="text-xs font-bold uppercase">Llega en</p><p className="text-xl font-black">{m.eta}m</p></div>)}
                                        </div>
                                    </div>
                                    <div className="p-4"><p className="text-sm font-bold text-white mb-2">{m.hospital} • <span className="font-normal text-slate-400">{m.items.length} Insumos</span></p>
                                        <div className="mt-4 border-t border-slate-700 pt-4 space-y-3"><p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-2">Historial de la Misión</p>{m.logs && m.logs.map((log, i) => (<div key={i} className="flex gap-3 text-xs"><span className="text-slate-500 font-mono shrink-0">{log.time}</span><span className={`${i === m.logs.length-1 ? 'text-slate-200 font-bold' : 'text-slate-400'}`}>{log.msg}</span></div>))}</div>
                                    </div>
                                </div>
                            )}))}
                </div>
            )}
        </div>
    </div>
  );
}