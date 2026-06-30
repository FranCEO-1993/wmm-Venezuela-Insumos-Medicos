'use client';
import { useState, useEffect, useMemo } from 'react';
import { MapPin, Clock, AlertTriangle, DollarSign, Send, CheckCircle, Truck, Phone, Navigation, Store, Siren, Map, FileText, UploadCloud, ChevronRight, Clipboard } from 'lucide-react';
import Tooltip, { InlineHelp, Callout } from '@/components/ui/Tooltip';
import WaButton from '@/components/ui/WaButton';
import ImageUploader from '@/components/ui/image-uploader';
import { claimMission } from '@/lib/services/rpc-service';
import { CATEGORIES } from '@/lib/constants';
import { SUPPLIERS, SORTED_SUPPLIERS_ALPHA } from '@/lib/suppliers';
import { calculateDistance, calculateETA, mapsDirectionsUrl, findNearestN } from '@/lib/utils';
import type { Mission, MissionStatus, ViewProps, Supplier } from '@/lib/types';
import { Combobox } from '@/components/ui/combobox';
import SupplierNearby from '@/components/dashboard/angel/supplier-nearby';

interface Coords { lat: number; lng: number; }
const ANGEL_NAME_KEY = 'wmm_angel_name';
const ANGEL_ZELLE_KEY = 'wmm_angel_zelle';

const inputClass =
  'w-full bg-white border border-slate-300 rounded-xl p-4 mt-1 text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors';

export default function AngelView({ missions, updateMission, showToast }: ViewProps) {
  const activeMission = useMemo(() => missions.find(m => (['active', 'pending_funds', 'funded', 'en_route'] as MissionStatus[]).includes(m.status)), [missions]);
  const [costInput, setCostInput] = useState('');
  const [zelleInput, setZelleInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [showAbortConfirm, setShowAbortConfirm] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [deliveryPhotoUrl, setDeliveryPhotoUrl] = useState<string | null>(null);

  const [location, setLocation] = useState<Coords | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [angelName, setAngelName] = useState('');

  // Triage order: extreme-urgency first, then nearest (when GPS is known).
  const openMissions = useMemo(() => {
    return missions
      .filter(m => m.status === 'open')
      .sort((a, b) => {
        if (a.extremeUrgency !== b.extremeUrgency) return a.extremeUrgency ? -1 : 1;
        if (a.priority !== b.priority) return a.priority === 'Urgent' ? -1 : 1;
        if (location && a.lat != null && a.lng != null && b.lat != null && b.lng != null) {
          return calculateDistance(location.lat, location.lng, a.lat, a.lng) - calculateDistance(location.lat, location.lng, b.lat, b.lng);
        }
        return 0;
      });
  }, [missions, location]);

  // Suppliers sorted by proximity when GPS is available, otherwise alphabetically
  const sortedSuppliers = useMemo(() => {
    if (location) {
      return [...SUPPLIERS].sort((a, b) => {
        return calculateDistance(location.lat, location.lng, a.lat, a.lng) - calculateDistance(location.lat, location.lng, b.lat, b.lng);
      });
    }
    return SORTED_SUPPLIERS_ALPHA;
  }, [location]);


  useEffect(() => {
    const name = typeof window !== 'undefined' ? localStorage.getItem(ANGEL_NAME_KEY) : null;
    const zelle = typeof window !== 'undefined' ? localStorage.getItem(ANGEL_ZELLE_KEY) : null;
    if (name) setAngelName(name);
    if (zelle) setZelleInput(zelle);
  }, []);

  const saveAngelName = (n: string) => {
    setAngelName(n);
    if (typeof window !== 'undefined') localStorage.setItem(ANGEL_NAME_KEY, n);
  };

  const saveZelle = (z: string) => {
    setZelleInput(z);
    if (typeof window !== 'undefined') localStorage.setItem(ANGEL_ZELLE_KEY, z);
  };

  // GPS watcher — mount once on component mount, not per activeMission render.
  // Avoids clearing / re-registering the OS-level GPS watcher on every mission update.
  useEffect(() => {
    if ("geolocation" in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => { 
          const newLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setLocation(newLocation); 
          setGpsError(null);
        },
        () => setGpsError("GPS Desactivado"),
        { enableHighAccuracy: true }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  const handleRequestFunds = async (id: string) => {
    if (loading) return;
    if (!costInput || !zelleInput) return showToast('Llena el Monto y tu Zelle', 'error');
    if (!selectedSupplier) return showToast('Selecciona la farmacia donde estás comprando', 'error');
    setLoading(id);
    try {
      const supplier = SUPPLIERS.find(s => s.name === selectedSupplier);
      await updateMission(id, { 
        status: 'pending_funds', 
        cost: costInput, 
        angelZelle: zelleInput, 
        angelNotes: notesInput, 
        adminFeedback: null,
        supplier_id: supplier?.name, // Using name as ID for simplicity
        supplier_name: selectedSupplier,
      }, `Cotización enviada: $${costInput} desde ${selectedSupplier}`);
      showToast('Cotización enviada a Miami');
    } finally {
      setLoading(null);
    }
  };

  const handleCompleteMission = async (id: string) => {
    if (loading) return;
    if (!receiptUrl || !deliveryPhotoUrl) return showToast('Debes subir la factura y la foto de entrega.', 'error');
    setLoading(id);
    try {
      await updateMission(id, { status: 'completed', receipt_url: receiptUrl, delivery_photo_url: deliveryPhotoUrl }, 'Misión Completada y Auditada');
    } catch {
      showToast('Error al completar la misión. Intenta de nuevo.', 'error');
      setLoading(null);
    }
  };

  const abortMission = (id: string) => {
      updateMission(id, { status: 'open', angelName: null, cost: null, adminFeedback: null }, 'Misión abortada por el Ángel');
      setShowAbortConfirm(false);
      showToast('Misión liberada para otro Ángel');
  };

  const startRoute = async (id: string) => {
      if (loading) return;
      setLoading(id);
      const eta = location && activeMission?.lat && activeMission?.lng ? calculateETA(calculateDistance(location.lat, location.lng, activeMission.lat, activeMission.lng)) : 25;
      try {
        await updateMission(id, { status: 'en_route', eta }, `En Ruta al destino (ETA: ${eta}m)`);
        showToast('Navegación iniciada');
      } finally {
        setLoading(null);
      }
  };

  if (activeMission) {
    const CatInfo = CATEGORIES[activeMission.category];
    const getStepStatus = (stepName: MissionStatus) => {
        const flow: MissionStatus[] = ['active', 'pending_funds', 'funded', 'en_route'];
        const currentIndex = flow.indexOf(activeMission.status);
        const stepIndex = flow.indexOf(stepName);
        if (stepIndex < currentIndex) return "bg-emerald-500 text-white";
        if (stepIndex === currentIndex) return "bg-teal-500 text-white font-bold ring-4 ring-teal-500/20";
        return "bg-slate-200 text-slate-400";
    };

    return (
      <div className="p-4 space-y-4 pb-20 animate-in slide-in-from-bottom flex flex-col h-full">
        <div className="flex justify-between items-center px-4 mb-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors ${getStepStatus('active')}`}>1</div>
            <div className={`flex-1 h-1 mx-2 rounded transition-colors ${['pending_funds', 'funded', 'en_route'].includes(activeMission.status) ? 'bg-emerald-500' : 'bg-slate-200'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors ${getStepStatus('pending_funds')}`}>2</div>
            <div className={`flex-1 h-1 mx-2 rounded transition-colors ${['funded', 'en_route'].includes(activeMission.status) ? 'bg-emerald-500' : 'bg-slate-200'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors ${getStepStatus('en_route')}`}>3</div>
        </div>
        <div className="px-4 -mt-1 mb-2 flex justify-between text-[9px] text-slate-400 uppercase tracking-wider">
            <span>Compra <Tooltip text="Ve a la farmacia, comprueba los precios y pasa la cotización a Admin." style="help"/></span>
            <span>Fondos <Tooltip text="Admin revisa tu cotización y envía el Zelle para que pagues." style="help"/></span>
            <span>Ruta <Tooltip text="Confirma el pago, recibe el Zelle e inicia el viaje al hospital." style="help"/></span>
        </div>
        <div className={`${activeMission.extremeUrgency ? 'bg-red-50 border-red-300 ring-1 ring-red-500/15' : CatInfo.bgLight + ' ' + CatInfo.border} border rounded-2xl p-5 text-center shrink-0`}>
          <h2 className={`text-xl font-black ${activeMission.extremeUrgency ? 'text-red-700' : 'text-slate-900'}`}>{activeMission.hospital}</h2>
          <p className="text-xs text-slate-500 mt-1 flex items-center justify-center gap-1"><MapPin size={12}/> {activeMission.address}</p>
          {activeMission.lat != null && activeMission.lng != null && (
            <a href={mapsDirectionsUrl(activeMission.lat, activeMission.lng)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 bg-white border border-slate-200 text-blue-600 text-xs font-bold px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors shadow-sm">
              <Navigation size={14} /> Cómo llegar al destino
            </a>
          )}
        </div>
        <div className="flex-1 overflow-y-auto space-y-4 scrollbar-hide">
            {activeMission.adminFeedback && (
                <div className="bg-red-50 border border-red-300 p-4 rounded-xl flex gap-3">
                    <AlertTriangle className="text-red-500 shrink-0 mt-1"/>
                    <div><p className="text-[10px] font-bold uppercase text-red-600 tracking-widest mb-1">Miami Rechazó el Fondo</p><p className="text-sm text-red-700">{activeMission.adminFeedback}</p></div>
                </div>
            )}
            {activeMission.status === 'active' && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm animate-in fade-in">
                <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <p className="text-[10px] text-slate-400 uppercase font-bold mb-2 tracking-widest flex items-center gap-1">Insumos Requeridos <Tooltip text="Trata de conseguir todo, pero si falta algo, anótalo en 'Notas Extras' abajo."/></p>
                    <ul className="text-sm text-slate-700 space-y-2">{activeMission.items.map((it, i) => (<li key={i} className="flex gap-2"><input type="checkbox" className="mt-1 rounded border-slate-300 text-teal-600 focus:ring-teal-500"/><span>{it}</span></li>))}</ul>
                </div>
                <div className="space-y-5">
                    <SupplierNearby location={location} onSelect={setSelectedSupplier} />
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase">1. Farmacia donde Compras <Tooltip text="Elige la farmacia donde harás la compra. Si no aparece, escribe 'Otra' y menciónala en las notas." style="help"/></label>
                        <Combobox
                            options={sortedSuppliers.map(s => ({ value: s.name, label: s.name }))}
                            value={selectedSupplier}
                            onChange={setSelectedSupplier}
                            placeholder="Selecciona una farmacia..."
                            searchPlaceholder="Buscar farmacia..."
                            emptyText="No se encontró la farmacia."
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase">2. Monto Exacto a Pagar (USD) <Tooltip text="El monto exacto en dólares que te cobran en la farmacia. Redondea al entero más cercano." style="help"/></label>
                        <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-300 mt-1 focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/20 transition-colors"><DollarSign className="text-emerald-500 ml-2" /><input type="number" value={costInput} onChange={e => setCostInput(e.target.value)} placeholder="0.00" className="w-full bg-transparent p-2 text-slate-900 font-black text-2xl outline-none placeholder:text-slate-300" /></div>
                        <InlineHelp>Admin verificará este monto. Debe coincidir con la factura.</InlineHelp>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">3. Zelle de Recepción <Tooltip text="El email o número de teléfono asociado a tu cuenta Zelle en USA. Allí recibirás los fondos." style="help"/></label>
                        <input type="text" value={zelleInput} onChange={e => saveZelle(e.target.value)} placeholder="email@zelle.com o Teléfono" className={`${inputClass} text-base`} />
                        <InlineHelp>Se guarda automáticamente para futuras misiones.</InlineHelp>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">4. Notas para Miami <span className="text-slate-400 font-normal normal-case">(Opcional)</span> <Tooltip text="Ej: 'Faltó gasas, compré suero en su lugar' o 'Farmatodo no tenía, fui a Locatel'." style="help"/></label>
                        <input type="text" value={notesInput} onChange={e => setNotesInput(e.target.value)} placeholder="Ej: Faltó gasas, pero compré más suero..." className={`${inputClass} text-sm`} />
                    </div>
                </div>
                <button onClick={() => handleRequestFunds(activeMission.id)} disabled={!costInput || !zelleInput || loading === activeMission.id} className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-black text-lg py-4 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed mt-6 shadow-sm transition-all flex justify-center items-center gap-2"><Send size={20}/> {loading === activeMission.id ? 'Enviando...' : 'ENVIAR COTIZACIÓN A MIAMI'}</button>
                {showAbortConfirm ? (<div className="mt-6 bg-red-50 border border-red-300 p-4 rounded-xl text-center"><p className="text-sm font-bold text-red-600 mb-3">¿Seguro que deseas abortar esta misión?</p><div className="flex gap-2"><button onClick={() => setShowAbortConfirm(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-lg text-sm font-bold transition-colors">No, seguiré</button><button onClick={() => abortMission(activeMission.id)} className="flex-1 bg-red-600 hover:bg-red-500 text-white py-3 rounded-lg font-bold text-sm shadow-sm transition-colors">Sí, Soltar</button></div></div>) : (<button onClick={() => setShowAbortConfirm(true)} className="w-full text-slate-400 hover:text-red-500 font-bold py-4 mt-2 text-sm transition-colors">Soltar Misión (Abortar)</button>)}
            </div>
            )}
            {activeMission.status === 'pending_funds' && (<div className="bg-amber-50 p-10 rounded-2xl text-center border border-amber-200 animate-in zoom-in-95"><Clock className="mx-auto text-amber-500 mb-6 animate-spin-slow" size={56} /><h3 className="text-3xl font-black text-amber-600 mb-3">Esperando Zelle</h3><p className="text-slate-600 text-lg">Miami está enviando <strong className="text-slate-900">${activeMission.cost}</strong> a <strong className="text-slate-900">{activeMission.angelZelle}</strong>.<br/><br/>No te muevas de la caja.</p></div>)}
            {activeMission.status === 'funded' && (<div className="bg-white p-6 rounded-2xl border border-blue-200 text-center shadow-sm animate-in zoom-in-95"><div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-500/30"><CheckCircle size={40} className="text-white"/></div><h3 className="text-3xl font-black text-slate-900 mb-2">¡Zelle Confirmado!</h3><p className="text-slate-500 mb-8 text-lg">El fondo ha sido liberado por Admin. Realiza el pago en la tienda, pide tu factura y arranca.</p><button onClick={() => startRoute(activeMission.id)} disabled={loading === activeMission.id} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black text-xl py-5 rounded-2xl shadow-sm transition-all flex justify-center items-center gap-3 disabled:opacity-50"><Truck size={28} /> {loading === activeMission.id ? 'Iniciando...' : 'INICIAR RUTA (GPS)'}</button></div>)}
            {activeMission.status === 'en_route' && (
            <div className="space-y-4 animate-in fade-in zoom-in duration-500">
                <div className="bg-slate-100 h-56 rounded-2xl border border-blue-200 relative overflow-hidden flex flex-col justify-between p-4">
                    <div className="absolute inset-0 opacity-20" style={{backgroundImage: 'radial-gradient(#93c5fd 1.5px, transparent 1.5px)', backgroundSize: '24px 24px'}}></div>
                    <div className="relative z-10 text-center mt-8">
                        <div className="inline-flex items-center justify-center bg-blue-500 text-white rounded-full p-4 mb-4 shadow-lg shadow-blue-500/30 animate-bounce"><Navigation size={32} /></div>
                        <div className="bg-white/95 backdrop-blur px-8 py-4 rounded-2xl inline-block border border-blue-200 shadow-md">
                        {location && activeMission.lat && activeMission.lng ? (
                            <>
                            <p className="text-5xl font-black text-slate-900">{calculateETA(calculateDistance(location.lat, location.lng, activeMission.lat, activeMission.lng))} <span className="text-2xl text-slate-400">MIN</span></p>
                            <p className="text-xs text-blue-600 font-bold uppercase tracking-widest mt-2">ETA CALCULADO (TRÁFICO)</p>
                            </>
                        ) : (<p className="text-sm font-bold text-slate-500 p-2">Navegando... (Sin GPS)</p>)}
                        </div>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-3">Receptor Verificado</p>
                    <div className="flex justify-between items-center mb-4">
                        <div><p className="text-xl font-bold text-slate-900">{activeMission.contactName}</p><p className="text-sm text-slate-500">{activeMission.contactRole}</p></div>
                    </div>
                    <div className="flex gap-2">
                        <a href={`tel:${activeMission.phone}`} className="flex-1 bg-slate-50 border border-slate-200 py-3 rounded-xl font-mono text-blue-600 flex justify-center items-center gap-2 hover:bg-slate-100 transition-colors"><Phone size={18}/> Llamar</a>
                        <WaButton phone={activeMission.phone} message={`WMM RESCATE: ¡Hola ${activeMission.contactName}! Soy el Ángel asignado. Ya compré los insumos y voy en camino al hospital. Llego en aprox ${activeMission.eta || 20} minutos.`} label="Avisar Ruta" className="flex-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl" />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-300 border-dashed">
                    <p className="text-xs text-slate-500 uppercase font-bold text-center mb-4 flex items-center justify-center gap-1">Auditoría Requerida <Tooltip text="Sube foto de la factura real y otra de ti entregando los insumos al doctor. GoFundMe lo exige."/></p>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <ImageUploader missionId={activeMission.id} proofType="receipt" label="Foto Factura" onUploadSuccess={(url) => setReceiptUrl(url)} />
                        <ImageUploader missionId={activeMission.id} proofType="delivery" label="Foto Entrega" onUploadSuccess={(url) => setDeliveryPhotoUrl(url)} />
                    </div>
                    <button onClick={() => handleCompleteMission(activeMission.id)} disabled={!receiptUrl || !deliveryPhotoUrl || loading === activeMission.id} className={`w-full font-black text-lg py-4 rounded-xl flex justify-center items-center gap-2 transition-all ${receiptUrl && deliveryPhotoUrl ? 'bg-emerald-500 text-white shadow-sm' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}><UploadCloud size={24} /> {loading === activeMission.id ? 'Finalizando...' : 'FINALIZAR MISIÓN'}</button>
                </div>
            </div>
            )}
        </div>
      </div>
    );
  }


  const handleCopyDetails = (mission: Mission) => {
    const details = `**MISIÓN WMM RESCATE**
Hospital: ${mission.hospital}
Dirección: ${mission.address}
Contacto: ${mission.contactName}
Teléfono: ${mission.phone}
Insumos: 
- ${mission.items.join('\n- ')}`;
    navigator.clipboard.writeText(details);
    showToast('Detalles de la misión copiados');
  };

  const handleTakeMission = async (missionId: string) => {
    if (loading) return;
    setLoading(missionId);
    const name = angelName || 'Ángel Anónimo';
    try {
      const success = await claimMission(missionId, name);
      if (success) {
        updateMission(missionId, { status: 'active', angelName: name }, `Misión Tomada por ${name}`);
        showToast('Misión Asignada a ti');
      } else {
        showToast('Misión ya fue tomada por otro Ángel', 'error');
        // The useMissions hook will automatically remove the mission from the list 
        // as its status is no longer 'open'.
      }
    } catch (error) {
      console.error("Error taking mission:", error);
      showToast('Error al tomar la misión. Revisa la consola.', 'error');
    }
    setLoading(null);
  };

  return (
    <div className="p-4 space-y-4 pb-20">
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm">
        <label className="text-[10px] text-slate-400 uppercase font-bold tracking-widest flex items-center">Tu nombre (Ángel) <Tooltip text="Así te identificarán los doctores y Admin. No necesitas registrarte, solo tu nombre." style="help"/></label>
        <input value={angelName} onChange={e => saveAngelName(e.target.value)} placeholder="Ej: Pedro G." className="w-full bg-transparent text-slate-900 font-bold outline-none mt-0.5 placeholder:text-slate-300 placeholder:font-normal" />
      </div>
      {!location && gpsError && (<div className="bg-white border border-slate-200 p-3 rounded-xl text-xs text-slate-500 flex justify-between items-center shadow-sm"><p className="flex items-center gap-2"><Map className="text-blue-500" size={16}/> {gpsError}</p><button onClick={() => setLocation({lat: 10.48, lng: -66.90})} className="bg-slate-100 border border-slate-300 px-3 py-1.5 rounded-lg text-slate-700 font-bold hover:bg-slate-200 transition-colors">Simular CCS</button></div>)}
      {openMissions.length === 0 ? (
        <div className="text-center p-10 bg-white border border-slate-200 rounded-2xl border-dashed space-y-2">
          <CheckCircle className="mx-auto text-slate-300" size={48}/>
          <p className="text-slate-500 font-bold text-lg">No hay misiones activas</p>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">Cuando un doctor solicite insumos, aparecerán aquí ordenadas por urgencia y distancia. <Tooltip text="Mantén tu GPS activo para ver las más cercanas primero." style="help"/></p>
        </div>
      ) : (
        <div className="space-y-4">
          {openMissions.map(m => {
            const CatInfo = CATEGORIES[m.category];
            let distDisplay: string | null = null;
            if (location && m.lat != null && m.lng != null) distDisplay = `${calculateDistance(location.lat, location.lng, m.lat, m.lng).toFixed(1)} km`;
            return (
              <div key={m.id} className={`${m.extremeUrgency ? 'bg-red-50 border-red-300 ring-1 ring-red-500/15' : 'bg-white border-slate-200'} rounded-2xl p-5 border shadow-sm relative transition-all hover:shadow-md`}>
                <div className="flex justify-between items-start mb-3">
                  <span className={`text-[10px] font-bold px-3 py-1.5 rounded-lg flex gap-1.5 uppercase tracking-widest items-center ${CatInfo.bgLight} ${CatInfo.textColor}`}><CatInfo.icon size={14} /> {CatInfo.label.split('/')[0]}</span>
                  {distDisplay && <span className="text-[10px] bg-blue-50 text-blue-600 border border-blue-200 px-3 py-1.5 rounded-lg flex items-center gap-1 font-mono font-bold"><MapPin size={12}/> {distDisplay}</span>}
                </div>
                <h3 className={`text-xl font-bold mb-1 leading-tight ${m.extremeUrgency ? 'text-red-600' : 'text-slate-900'}`}>{m.hospital}</h3>
                <p className="text-xs text-slate-500 mb-4">{m.address}</p>
                {m.extremeUrgency && <div className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded inline-flex items-center gap-1 mb-4 uppercase animate-pulse shadow-sm"><Siren size={12}/> Prioridad Absoluta</div>}
                <div className="flex gap-2">
                  <button onClick={() => handleTakeMission(m.id)} disabled={loading === m.id} className={`flex-1 ${m.extremeUrgency ? 'bg-red-600 hover:bg-red-500' : CatInfo.color + ' hover:brightness-105'} text-white font-black text-lg py-4 rounded-xl shadow-sm transition-all flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed`}>{loading === m.id ? 'Cargando...' : 'TOMAR MISIÓN'} <ChevronRight size={20}/></button>
                  <button onClick={() => handleCopyDetails(m)} className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-4 rounded-xl shadow-sm transition-colors flex justify-center items-center"><Clipboard size={20}/></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}