'use client';
import { useState, useEffect } from 'react';
import { MapPin, Clock, AlertTriangle, DollarSign, Send, CheckCircle, Truck, Phone, Camera, FileText, UploadCloud, ChevronRight, Siren, Map, Navigation } from 'lucide-react';
import Tooltip from '@/components/ui/Tooltip';
import WaButton from '@/components/ui/WaButton';
import { CATEGORIES } from '@/lib/constants';
import { calculateDistance, calculateETA } from '@/lib/utils';
import type { MissionStatus, ViewProps } from '@/lib/types';

interface Coords { lat: number; lng: number; }

export default function AngelView({ missions, updateMission, showToast }: ViewProps) {
  const activeMission = missions.find(m => (['active', 'pending_funds', 'funded', 'en_route'] as MissionStatus[]).includes(m.status));
  const [costInput, setCostInput] = useState('');
  const [zelleInput, setZelleInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [showAbortConfirm, setShowAbortConfirm] = useState(false);

  const [receiptUploaded, setReceiptUploaded] = useState(false);
  const [photoUploaded, setPhotoUploaded] = useState(false);

  const [location, setLocation] = useState<Coords | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);

  useEffect(() => {
    if ("geolocation" in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => { setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setGpsError(null); },
        () => setGpsError("GPS Desactivado"),
        { enableHighAccuracy: true }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  const handleRequestFunds = (id: string) => {
    if (!costInput || !zelleInput) return showToast('Llena el Monto y tu Zelle', 'error');
    updateMission(id, { status: 'pending_funds', cost: costInput, angelZelle: zelleInput, angelNotes: notesInput, adminFeedback: null }, `Cotización enviada: $${costInput}`);
    showToast('Cotización enviada a Miami');
  };

  const handleCompleteMission = (id: string) => {
    if (!receiptUploaded || !photoUploaded) return showToast('Debes subir la factura y la foto de entrega.', 'error');
    updateMission(id, { status: 'completed' }, 'Misión Completada y Auditada');
    showToast('¡GRACIAS! Misión Cerrada con Éxito');
  };

  const abortMission = (id: string) => {
      updateMission(id, { status: 'open', angelName: null, cost: null, adminFeedback: null }, 'Misión abortada por el Ángel');
      setShowAbortConfirm(false);
      showToast('Misión liberada para otro Ángel');
  };

  const startRoute = (id: string) => {
      const eta = location && activeMission?.lat && activeMission?.lng ? calculateETA(calculateDistance(location.lat, location.lng, activeMission.lat, activeMission.lng)) : 25;
      updateMission(id, { status: 'en_route', eta }, `En Ruta al destino (ETA: ${eta}m)`);
      showToast('Navegación iniciada');
  };

  if (activeMission) {
    const CatInfo = CATEGORIES[activeMission.category];
    const getStepStatus = (stepName: MissionStatus) => {
        const flow: MissionStatus[] = ['active', 'pending_funds', 'funded', 'en_route'];
        const currentIndex = flow.indexOf(activeMission.status);
        const stepIndex = flow.indexOf(stepName);
        if (stepIndex < currentIndex) return "bg-emerald-500 text-white"; 
        if (stepIndex === currentIndex) return "bg-amber-500 text-slate-900 font-bold ring-4 ring-amber-500/20"; 
        return "bg-slate-800 text-slate-500"; 
    };

    return (
      <div className="p-4 space-y-4 pb-20 animate-in slide-in-from-bottom flex flex-col h-full">
        <div className="flex justify-between items-center px-4 mb-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors ${getStepStatus('active')}`}>1</div>
            <div className={`flex-1 h-1 mx-2 rounded transition-colors ${['pending_funds', 'funded', 'en_route'].includes(activeMission.status) ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors ${getStepStatus('pending_funds')}`}>2</div>
            <div className={`flex-1 h-1 mx-2 rounded transition-colors ${['funded', 'en_route'].includes(activeMission.status) ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors ${getStepStatus('en_route')}`}>3</div>
        </div>
        <div className={`${activeMission.extremeUrgency ? 'bg-red-950/80 border-red-500 ring-1 ring-red-500/50' : CatInfo.bgLight + ' border ' + CatInfo.border} rounded-2xl p-5 text-center shrink-0`}>
          <h2 className="text-xl font-black text-white">{activeMission.hospital}</h2>
          <p className="text-xs text-slate-300 mt-1 flex items-center justify-center gap-1"><MapPin size={12}/> {activeMission.address}</p>
        </div>
        <div className="flex-1 overflow-y-auto space-y-4 scrollbar-hide">
            {activeMission.adminFeedback && (
                <div className="bg-red-500/10 border border-red-500 p-4 rounded-xl flex gap-3 animate-pulse">
                    <AlertTriangle className="text-red-500 shrink-0 mt-1"/>
                    <div><p className="text-[10px] font-bold uppercase text-red-500 tracking-widest mb-1">Miami Rechazó el Fondo</p><p className="text-sm text-red-200">{activeMission.adminFeedback}</p></div>
                </div>
            )}
            {activeMission.status === 'active' && (
            <div className="bg-slate-800 p-5 rounded-2xl border border-emerald-500/30 shadow-lg animate-in fade-in">
                <div className="mb-6 bg-slate-900 p-4 rounded-xl border border-slate-700">
                    <p className="text-[10px] text-slate-400 uppercase font-bold mb-2 tracking-widest flex items-center gap-1">Insumos Requeridos <Tooltip text="Trata de conseguir todo, pero si falta algo, anótalo en 'Notas Extras' abajo."/></p>
                    <ul className="text-sm font-mono text-slate-300 space-y-2">{activeMission.items.map((it, i) => (<li key={i} className="flex gap-2"><input type="checkbox" className="mt-1 rounded bg-slate-800 border-slate-600"/><span>{it}</span></li>))}</ul>
                </div>
                <div className="space-y-5">
                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase">1. Monto Exacto a Pagar (USD)</label>
                        <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-xl border border-slate-700 mt-1 focus-within:border-emerald-500 transition-colors"><DollarSign className="text-emerald-500 ml-2" /><input type="number" value={costInput} onChange={e => setCostInput(e.target.value)} placeholder="0.00" className="w-full bg-transparent p-2 text-white font-black text-2xl outline-none" /></div>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase">2. Zelle de Recepción</label>
                        <input type="text" value={zelleInput} onChange={e => setZelleInput(e.target.value)} placeholder="email@zelle.com o Teléfono" className="w-full bg-slate-900 p-4 rounded-xl border border-slate-700 mt-1 text-white text-base outline-none focus:border-blue-500" />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase flex items-center gap-1">3. Notas para Miami <span className="text-slate-600 font-normal normal-case">(Opcional)</span></label>
                        <input type="text" value={notesInput} onChange={e => setNotesInput(e.target.value)} placeholder="Ej: Faltó gasas, pero compré más suero..." className="w-full bg-slate-900 p-4 rounded-xl border border-slate-700 mt-1 text-white text-sm outline-none focus:border-blue-500" />
                    </div>
                </div>
                <button onClick={() => handleRequestFunds(activeMission.id)} disabled={!costInput || !zelleInput} className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-lg py-5 rounded-xl disabled:opacity-50 mt-6 shadow-[0_0_15px_rgba(16,185,129,0.2)] transition-all flex justify-center items-center gap-2"><Send size={20}/> ENVIAR COTIZACIÓN A MIAMI</button>
                {showAbortConfirm ? (<div className="mt-6 bg-red-950/50 border border-red-500 p-4 rounded-xl text-center"><p className="text-sm font-bold text-red-400 mb-3">¿Seguro que deseas abortar esta misión?</p><div className="flex gap-2"><button onClick={() => setShowAbortConfirm(false)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-lg text-sm font-bold transition-colors">No, seguiré</button><button onClick={() => abortMission(activeMission.id)} className="flex-1 bg-red-600 hover:bg-red-500 text-white py-3 rounded-lg font-bold text-sm shadow-lg transition-colors">Sí, Soltar</button></div></div>) : (<button onClick={() => setShowAbortConfirm(true)} className="w-full text-slate-500 hover:text-red-400 font-bold py-4 mt-2 text-sm transition-colors">Soltar Misión (Abortar)</button>)}
            </div>
            )}
            {activeMission.status === 'pending_funds' && (<div className="bg-amber-500/10 p-10 rounded-2xl text-center border border-amber-500/30 animate-in zoom-in-95"><Clock className="mx-auto text-amber-500 mb-6 animate-spin-slow" size={56} /><h3 className="text-3xl font-black text-amber-400 mb-3">Esperando Zelle</h3><p className="text-slate-300 text-lg">Miami está enviando <strong>${activeMission.cost}</strong> a <strong className="text-white">{activeMission.angelZelle}</strong>.<br/><br/>No te muevas de la caja.</p></div>)}
            {activeMission.status === 'funded' && (<div className="bg-slate-800 p-6 rounded-2xl border border-blue-500/50 text-center shadow-2xl animate-in zoom-in-95"><div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-[0_0_30px_rgba(16,185,129,0.5)]"><CheckCircle size={40} className="text-slate-950"/></div><h3 className="text-3xl font-black text-white mb-2">¡Zelle Confirmado!</h3><p className="text-slate-400 mb-8 text-lg">El fondo ha sido liberado por Admin. Realiza el pago en la tienda, pide tu factura y arranca.</p><button onClick={() => startRoute(activeMission.id)} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black text-xl py-6 rounded-2xl shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all flex justify-center items-center gap-3"><Truck size={28} /> INICIAR RUTA (GPS)</button></div>)}
            {activeMission.status === 'en_route' && (
            <div className="space-y-4 animate-in fade-in zoom-in duration-500">
                <div className="bg-slate-900 h-56 rounded-2xl border border-blue-500/50 relative overflow-hidden flex flex-col justify-between p-4 shadow-inner">
                    <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(#3b82f6 1.5px, transparent 1.5px)', backgroundSize: '24px 24px'}}></div>
                    <div className="relative z-10 text-center mt-8">
                        <div className="inline-flex items-center justify-center bg-blue-500 text-white rounded-full p-4 mb-4 shadow-[0_0_20px_rgba(37,99,235,0.5)] animate-bounce"><Navigation size={32} /></div>
                        <div className="bg-slate-900/95 backdrop-blur px-8 py-4 rounded-2xl inline-block border border-blue-500/30 shadow-2xl">
                        {location && activeMission.lat && activeMission.lng ? (
                            <>
                            <p className="text-5xl font-black text-white">{calculateETA(calculateDistance(location.lat, location.lng, activeMission.lat, activeMission.lng))} <span className="text-2xl">MIN</span></p>
                            <p className="text-xs text-blue-400 font-bold uppercase tracking-widest mt-2">ETA CALCULADO (TRÁFICO)</p>
                            </>
                        ) : (<p className="text-sm font-bold text-slate-400 p-2">Navegando... (Sin GPS)</p>)}
                        </div>
                    </div>
                </div>
                <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 shadow-lg">
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-3">Receptor Verificado</p>
                    <div className="flex justify-between items-center mb-4">
                        <div><p className="text-xl font-bold text-white">{activeMission.contactName}</p><p className="text-sm text-slate-400">{activeMission.contactRole}</p></div>
                    </div>
                    <div className="flex gap-2">
                        <a href={`tel:${activeMission.phone}`} className="flex-1 bg-slate-900 border border-slate-700 py-3 rounded-xl font-mono text-blue-400 flex justify-center items-center gap-2 hover:bg-slate-950 transition-colors"><Phone size={18}/> Llamar</a>
                        <WaButton phone={activeMission.phone} message={`WMM RESCATE: ¡Hola ${activeMission.contactName}! Soy el Ángel asignado. Ya compré los insumos y voy en camino al hospital. Llego en aprox ${activeMission.eta || 20} minutos.`} label="Avisar Ruta" className="flex-1 bg-emerald-900/30 border border-emerald-500/50 text-emerald-400 rounded-xl" />
                    </div>
                </div>
                <div className="bg-slate-900 p-5 rounded-2xl border border-slate-700 border-dashed">
                    <p className="text-xs text-slate-400 uppercase font-bold text-center mb-4 flex items-center justify-center gap-1">Auditoría Requerida <Tooltip text="Sube foto de la factura real y otra de ti entregando los insumos al doctor. GoFundMe lo exige."/></p>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <button onClick={() => setReceiptUploaded(!receiptUploaded)} className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${receiptUploaded ? 'bg-emerald-900/30 border-emerald-500 text-emerald-400' : 'bg-slate-800 border-slate-600 text-slate-400 hover:border-slate-400'}`}>{receiptUploaded ? <CheckCircle size={24}/> : <FileText size={24}/>}<span className="text-xs font-bold uppercase">{receiptUploaded ? 'Factura OK' : 'Foto Factura'}</span></button>
                        <button onClick={() => setPhotoUploaded(!photoUploaded)} className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${photoUploaded ? 'bg-emerald-900/30 border-emerald-500 text-emerald-400' : 'bg-slate-800 border-slate-600 text-slate-400 hover:border-slate-400'}`}>{photoUploaded ? <CheckCircle size={24}/> : <Camera size={24}/>}<span className="text-xs font-bold uppercase text-center leading-tight">{photoUploaded ? 'Entrega OK' : 'Foto Entrega'}</span></button>
                    </div>
                    <button onClick={() => handleCompleteMission(activeMission.id)} className={`w-full font-black text-lg py-5 rounded-xl flex justify-center items-center gap-2 transition-all ${receiptUploaded && photoUploaded ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}><UploadCloud size={24} /> FINALIZAR MISIÓN</button>
                </div>
            </div>
            )}
        </div>
      </div>
    );
  }

  const openMissions = missions.filter(m => m.status === 'open');

  return (
    <div className="p-4 space-y-5 pb-20">
      {!location && gpsError && (<div className="bg-slate-900 border border-slate-700 p-3 rounded-xl text-xs text-slate-400 flex justify-between items-center shadow-inner"><p className="flex items-center gap-2"><Map className="text-blue-400" size={16}/> {gpsError}</p><button onClick={() => setLocation({lat: 10.48, lng: -66.90})} className="bg-slate-800 border border-slate-600 px-3 py-1.5 rounded-lg text-white font-bold hover:bg-slate-700 transition-colors">Simular CCS</button></div>)}
      {openMissions.length === 0 ? (<div className="text-center text-slate-500 p-10 bg-slate-900 border border-slate-800 rounded-2xl border-dashed"><CheckCircle className="mx-auto mb-3 opacity-30" size={48}/><p>El mapa está despejado.</p></div>
      ) : (
        <div className="space-y-4">
          {openMissions.map(m => {
            const CatInfo = CATEGORIES[m.category];
            let distDisplay: string | null = null;
            if (location && m.lat != null && m.lng != null) distDisplay = `${calculateDistance(location.lat, location.lng, m.lat, m.lng).toFixed(1)} km`;
            return (
              <div key={m.id} className={`${m.extremeUrgency ? 'bg-red-950/40 border-red-500 ring-1 ring-red-500/50' : 'bg-slate-800 border-slate-700'} rounded-2xl p-5 border shadow-lg relative transition-all hover:scale-[1.01]`}>
                <div className="flex justify-between items-start mb-3">
                  <span className={`text-[10px] font-bold px-3 py-1.5 rounded-lg flex gap-1.5 uppercase tracking-widest ${CatInfo.bgLight} ${CatInfo.textColor}`}><CatInfo.icon size={14} /> {CatInfo.label.split('/')[0]}</span>
                  {distDisplay && <span className="text-[10px] bg-slate-900 text-blue-400 border border-blue-500/30 px-3 py-1.5 rounded-lg flex items-center gap-1 font-mono font-bold shadow-inner"><MapPin size={12}/> {distDisplay}</span>}
                </div>
                <h3 className={`text-xl font-bold mb-1 leading-tight ${m.extremeUrgency ? 'text-red-400' : 'text-white'}`}>{m.hospital}</h3>
                <p className="text-xs text-slate-400 mb-4">{m.address}</p>
                {m.extremeUrgency && <div className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded inline-flex items-center gap-1 mb-4 uppercase animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]"><Siren size={12}/> Prioridad Absoluta</div>}
                <button onClick={() => { updateMission(m.id, { status: 'active', angelName: 'Tú' }, 'Misión Tomada por un Ángel'); showToast('Misión Asignada a ti'); }} className={`w-full ${m.extremeUrgency ? 'bg-red-600 text-white hover:bg-red-500' : CatInfo.color + ' text-slate-950 hover:brightness-110'} font-black text-lg py-4 rounded-xl shadow-lg transition-all flex justify-center items-center gap-2`}>TOMAR MISIÓN <ChevronRight size={20}/></button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}