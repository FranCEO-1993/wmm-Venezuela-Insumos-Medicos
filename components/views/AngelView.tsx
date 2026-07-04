'use client';
import { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { MapPin, Clock, AlertTriangle, DollarSign, Send, CheckCircle, Truck, Phone, Navigation, Store, Siren, Map, FileText, UploadCloud, ChevronRight, Clipboard, Activity, PartyPopper, MessageSquareText, ListTodo, Search } from 'lucide-react';
import Tooltip, { InlineHelp, Callout } from '@/components/ui/Tooltip';
import WaButton from '@/components/ui/WaButton';
import ImageUploader from '@/components/ui/image-uploader';
import { claimMission } from '@/lib/services/rpc-service';
import { CATEGORIES } from '@/lib/constants';
import { SUPPLIERS, SORTED_SUPPLIERS_ALPHA } from '@/lib/suppliers';
import { calculateDistance, calculateETA, mapsDirectionsUrl, findNearestN, generateWaLink, getSmartSupplierMatches, getSupplierIndex, type SupplierMatchScore } from '@/lib/utils';
import type { Mission, MissionStatus, ViewProps, Supplier } from '@/lib/types';
import { Combobox } from '@/components/ui/combobox';
import SupplierNearby from '@/components/dashboard/angel/supplier-nearby';
import { usePersistedString } from '@/hooks/usePersistedState';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useTabBadge } from '@/hooks/useTabBadge';
import ShareMission from '@/components/ui/ShareMission';

interface Coords { lat: number; lng: number; }
const ANGEL_NAME_KEY = 'wmm_angel_name';
const ANGEL_PHONE_KEY = 'wmm_angel_phone';
const ANGEL_ZELLE_KEY = 'wmm_angel_zelle';

const inputClass =
  'w-full bg-white border border-slate-300 rounded-xl p-4 mt-1 text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors';

const tabClass = (active: boolean) =>
  'flex-1 py-3.5 text-sm font-bold transition-all border-b-2 ' + (active ? 'text-teal-600 border-teal-500' : 'text-slate-400 border-transparent hover:text-slate-600');

/**
 * Optimized supplier distance calculation with significant-location-change threshold
 * Only recalculates when location moves more than ~100m to prevent excessive recalculation
 */
function useSupplierDistances(location: Coords | null): Supplier[] {
  const prevLocationRef = useRef<Coords | null>(null);
  
  return useMemo(() => {
    if (!location) return SORTED_SUPPLIERS_ALPHA;
    
    // Only recalculate if location changed significantly (> ~100m)
    const prev = prevLocationRef.current;
    if (prev) {
      const dist = calculateDistance(prev.lat, prev.lng, location.lat, location.lng);
      if (dist < 0.1) { // Less than 100m - use cached result
        return SORTED_SUPPLIERS_ALPHA.map(s => ({
          ...s,
          distance: calculateDistance(prev.lat, prev.lng, s.lat, s.lng)
        })).sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
      }
    }
    
    prevLocationRef.current = location;
    
    // Calculate distances once and return enriched suppliers
    const withDistances = SUPPLIERS.map(s => ({
      ...s,
      distance: calculateDistance(location.lat, location.lng, s.lat, s.lng)
    }));
    
    return withDistances.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  }, [location]);
}

export default function AngelView({ missions, updateMission, showToast, loading }: ViewProps) {
  const [tab, setTab] = useState<'open' | 'my_missions'>('open');
  // Angel can only have ONE active mission at a time (prevents overcommitment)
  const activeMission = useMemo(() => missions.find(m => (['angel_assigned', 'active', 'pending_funds', 'funded', 'en_route'] as MissionStatus[]).includes(m.status)), [missions]);
  
  // Check if the doctor has acknowledged the angel assignment
  const isAcknowledged = activeMission?.angel_acknowledged_at != null;
  const [costInput, setCostInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [showAbortConfirm, setShowAbortConfirm] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [deliveryPhotoUrl, setDeliveryPhotoUrl] = useState<string | null>(null);

  const [rawLocation, setRawLocation] = useState<Coords | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [angelName, setAngelName] = usePersistedString('wmm_angel_name', '');
  const [angelPhone, setAngelPhone] = usePersistedString('wmm_angel_phone', '');
  const [zelleInput, setZelleInput] = usePersistedString('wmm_angel_zelle', '');

  // Debounce GPS updates to 2 seconds to prevent excessive re-renders
  const location = useDebouncedValue(rawLocation, 2000);

  const saveAngelName = (n: string) => {
    setAngelName(n);
  };

  const saveAngelPhone = (p: string) => {
    setAngelPhone(p);
  };

  const saveZelle = (z: string) => {
    setZelleInput(z);
  };

  // GPS watcher — mount once with debounced updates
  useEffect(() => {
    if ("geolocation" in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => { 
          const newLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setRawLocation(newLocation); 
          setGpsError(null);
        },
        (err) => {
          // More specific GPS error messages
          if (err.code === 1) setGpsError("GPS: Permiso denegado");
          else if (err.code === 2) setGpsError("GPS: Posición no disponible");
          else if (err.code === 3) setGpsError("GPS: Timeout");
          else setGpsError("GPS Desactivado");
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    } else {
      setGpsError("GPS no soportado en este dispositivo");
    }
  }, []);

  const angelMissions = useMemo(() => 
    missions.filter(m => m.angelName === angelName && m.angelName),
  [missions, angelName]);

  // Priority weight for proper high > medium > low sorting
  const priorityWeight = (p: string): number => {
    if (p === 'high') return 3;
    if (p === 'medium') return 2;
    return 1; // low
  };

  // Triage order for open missions
  const openMissions = useMemo(() => {
    return missions
      .filter(m => m.status === 'open')
      .sort((a, b) => {
        if (a.extremeUrgency !== b.extremeUrgency) return a.extremeUrgency ? -1 : 1;
        const pwA = priorityWeight(a.priority);
        const pwB = priorityWeight(b.priority);
        if (pwA !== pwB) return pwB - pwA; // descending
        if (location && a.lat != null && a.lng != null && b.lat != null && b.lng != null) {
          return calculateDistance(location.lat, location.lng, a.lat, a.lng) - calculateDistance(location.lat, location.lng, b.lat, b.lng);
        }
        return 0;
      });
  }, [missions, location]);

  // NEW: Track new missions arriving after initial load (realtime-aware)
  const initialMissionIdsRef = useRef<Set<string> | null>(null);

  // After first meaningful data, freeze the set of "already seen" IDs
  // Any mission appearing later (via realtime insert) gets a "NUEVA" badge
  useEffect(() => {
    if (!initialMissionIdsRef.current && openMissions.length > 0) {
      initialMissionIdsRef.current = new Set(openMissions.map(m => m.id));
    }
  }, [openMissions]);

  // Memoized smart supplier matches per mission (fixes: useMemo inside .map() was a hooks violation)
  const smartMatchesByMission = useMemo((): Record<string, SupplierMatchScore[]> => {
    const map: Record<string, SupplierMatchScore[]> = {};
    if (!location) return map;
    for (const m of openMissions) {
      if (m.lat != null && m.lng != null) {
        map[m.id] = getSmartSupplierMatches(m.items, location.lat, location.lng, m.lat, m.lng, SUPPLIERS, 3);
      }
    }
    return map;
  }, [location, openMissions]);
  useTabBadge(openMissions.length, 'angel');

  // Suppliers sorted by proximity (optimized: uses dedicated hook to prevent recalculation)
  const sortedSuppliers = useSupplierDistances(location);

  // Memoized: suppliers-with-phone sorted by nearest to angel location
  const suppliersWithPhoneNearest3 = useMemo(() => {
    if (!location) return [];
    return findNearestN(location.lat, location.lng, SUPPLIERS.filter(s => s.phone), 3);
  }, [location]);

  const handleRequestFunds = async (id: string) => {
    if (loadingAction) return;
    if (!costInput || !zelleInput) return showToast('Llena el Monto y tu Zelle', 'error');
    if (!selectedSupplier) return showToast('Selecciona la farmacia donde estás comprando', 'error');
    setLoadingAction(id);
    try {
      const supplier = SUPPLIERS.find(s => s.name === selectedSupplier);
      await updateMission(id, { 
        status: 'pending_funds', 
        cost: costInput, 
        angelZelle: zelleInput, 
        angelNotes: notesInput, 
        adminFeedback: null,
        supplier_id: supplier?.name,
        supplier_name: selectedSupplier,
      }, `Cotización enviada: $${costInput} desde ${selectedSupplier}`);
      showToast('Cotización enviada a Miami');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleCompleteMission = async (id: string) => {
    if (loadingAction) return;
    if (!receiptUrl || !deliveryPhotoUrl) return showToast('Debes subir la factura y la foto de entrega.', 'error');
    setLoadingAction(id);
    try {
      await updateMission(id, { status: 'completed', receipt_url: receiptUrl, delivery_photo_url: deliveryPhotoUrl }, 'Misión Completada y Auditada');
    } catch {
      showToast('Error al completar la misión. Intenta de nuevo.', 'error');
      setLoadingAction(null);
    }
  };

  const abortMission = (id: string) => {
      updateMission(id, { status: 'open', angelName: null, cost: null, adminFeedback: null }, 'Misión abortada por el Ángel');
      setShowAbortConfirm(false);
      showToast('Misión liberada para otro Ángel');
  };

  const startRoute = async (id: string) => {
      if (loadingAction) return;
      setLoadingAction(id);
      const eta = location && activeMission?.lat && activeMission?.lng ? calculateETA(calculateDistance(location.lat, location.lng, activeMission.lat, activeMission.lng)) : 25;
      try {
        await updateMission(id, { status: 'en_route', eta }, `En Ruta al destino (ETA: ${eta}m)`);
        showToast('Navegación iniciada');
      } finally {
        setLoadingAction(null);
      }
  };

  // If an active mission exists, show the mission workflow (original code preserved)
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
        {/* Original mission workflow unchanged */}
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
          <div className="flex items-center justify-center gap-2 mt-1">
            <p className="text-xs text-slate-500 flex items-center gap-1"><MapPin size={12}/> {activeMission.address}</p>
            <ShareMission mission={activeMission} onCopy={() => showToast('Resumen copiado')} />
          </div>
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
            {activeMission.status === 'angel_assigned' && !isAcknowledged && (
                <div className="bg-amber-50 p-8 rounded-2xl text-center border border-amber-200 animate-in zoom-in-95">
                    <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Clock className="text-amber-600 animate-pulse" size={32} />
                    </div>
                    <h3 className="text-xl font-black text-amber-700 mb-2">Esperando confirmación del Doctor</h3>
                    <p className="text-sm text-amber-600 leading-relaxed">
                        El doctor debe confirmar que vio tu asignación antes de que puedas continuar. 
                        Esto asegura que ambos estén coordinados.
                    </p>
                    <div className="mt-6 pt-6 border-t border-amber-200">
                        <WaButton 
                            phone={activeMission.phone} 
                            message={`¡Hola ${activeMission.contactName}! Soy ${angelName}, el Ángel asignado a tu misión en ${activeMission.hospital}. ¿Ya viste la notificación? Necesito tu confirmación para comenzar la compra.`}
                            label="Contactar al Doctor"
                            className="bg-amber-600 hover:bg-amber-500 text-white rounded-xl"
                        />
                    </div>
                </div>
            )}
            {(activeMission.status === 'active' || (activeMission.status === 'angel_assigned' && isAcknowledged)) && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm animate-in fade-in">
                <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <p className="text-[10px] text-slate-400 uppercase font-bold mb-2 tracking-widest flex items-center gap-1">Insumos Requeridos <Tooltip text="Trata de conseguir todo, pero si falta algo, anótalo en 'Notas Extras' abajo."/></p>
                    <ul className="text-sm text-slate-700 space-y-2">{activeMission.items.map((it, i) => (<li key={i} className="flex gap-2"><input type="checkbox" className="mt-1 rounded border-slate-300 text-teal-600 focus:ring-teal-500"/><span>{it}</span></li>))}</ul>
                </div>
                <div className="space-y-5">
                    <SupplierNearby
                      location={location}
                      onSelect={setSelectedSupplier}
                      destinationCoords={activeMission.lat != null && activeMission.lng != null ? { lat: activeMission.lat, lng: activeMission.lng } : null}
                    />
                    {location && activeMission.items.length > 0 && !selectedSupplier && (
                      <div className="mt-3 p-4 bg-teal-50 border border-teal-200 rounded-xl animate-in fade-in">
                        <p className="text-xs text-teal-700 font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
                          <MessageSquareText size={12} /> Cotización Rápida (WhatsApp)
                        </p>
                        <div className="space-y-2">
                          {suppliersWithPhoneNearest3.map(({ point: supplier, distanceKm }) => (
                            <button
                              key={supplier.name}
                              onClick={() => {
                                const message = `Hola, soy un Ángel de WMM Rescate. Necesito cotizar los siguientes insumos:\n${activeMission.items.map(it => `- ${it}`).join('\n')}\n¿Me pueden confirmar disponibilidad y precio?`;
                                window.open(generateWaLink(supplier.phone!, message), '_blank', 'noopener,noreferrer');
                                showToast(`Abriendo WhatsApp con ${supplier.name}`);
                              }}
                              className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 px-4 rounded-xl shadow-sm transition-all flex justify-between items-center gap-2"
                            >
                              <span>{supplier.name}</span>
                              <span className="text-teal-100 text-xs font-mono bg-teal-700/50 px-2 py-0.5 rounded">{distanceKm.toFixed(1)} km</span>
                            </button>
                          ))}
                        </div>
                        <p className="text-[10px] text-teal-600 mt-2 text-center">Contacta las farmacias más cercanas para cotizar antes de moverte.</p>
                      </div>
                    )}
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
                        {selectedSupplier && (() => {
                          const supplier = SUPPLIERS.find(s => s.name === selectedSupplier);
                          return supplier?.phone && (
                            <a
                              href={generateWaLink(supplier.phone, `Hola, soy un Ángel de WMM Rescate. Necesito cotizar los siguientes insumos:\n${activeMission.items.map(it => `- ${it}`).join('\n')}\n¿Me pueden confirmar disponibilidad y precio?`)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold px-3 py-2 rounded-lg hover:bg-emerald-100 transition-colors"
                            >
                              <MessageSquareText size={12} /> Enviar lista por WhatsApp
                            </a>
                          );
                        })()}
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
                <button onClick={() => handleRequestFunds(activeMission.id)} disabled={!costInput || !zelleInput || loadingAction === activeMission.id} className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-black text-lg py-4 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed mt-6 shadow-sm transition-all flex justify-center items-center gap-2"><Send size={20}/> {loadingAction === activeMission.id ? 'Enviando...' : 'ENVIAR COTIZACIÓN A MIAMI'}</button>
                {showAbortConfirm ? (<div className="mt-6 bg-red-50 border border-red-300 p-4 rounded-xl text-center"><p className="text-sm font-bold text-red-600 mb-3">¿Seguro que deseas abortar esta misión?</p><div className="flex gap-2"><button onClick={() => setShowAbortConfirm(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-lg text-sm font-bold transition-colors">No, seguiré</button><button onClick={() => abortMission(activeMission.id)} className="flex-1 bg-red-600 hover:bg-red-500 text-white py-3 rounded-lg font-bold text-sm shadow-sm transition-colors">Sí, Soltar</button></div></div>) : (<button onClick={() => setShowAbortConfirm(true)} className="w-full text-slate-400 hover:text-red-500 font-bold py-4 mt-2 text-sm transition-colors">Soltar Misión (Abortar)</button>)}
            </div>
            )}
            {activeMission.status === 'pending_funds' && (<div className="bg-amber-50 p-10 rounded-2xl text-center border border-amber-200 animate-in zoom-in-95"><Clock className="mx-auto text-amber-500 mb-6 animate-spin-slow" size={56} /><h3 className="text-3xl font-black text-amber-600 mb-3">Esperando Zelle</h3><p className="text-slate-600 text-lg">Miami está enviando <strong className="text-slate-900">${activeMission.cost}</strong> a <strong className="text-slate-900">{activeMission.angelZelle}</strong>.<br/><br/>No te muevas de la caja.</p></div>)}
            {activeMission.status === 'funded' && (<div className="bg-white p-6 rounded-2xl border border-blue-200 text-center shadow-sm animate-in zoom-in-95"><div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-500/30"><CheckCircle size={40} className="text-white"/></div><h3 className="text-3xl font-black text-slate-900 mb-2">¡Zelle Confirmado!</h3><p className="text-slate-500 mb-8 text-lg">El fondo ha sido liberado por Admin. Realiza el pago en la tienda, pide tu factura y arranca.</p><button onClick={() => startRoute(activeMission.id)} disabled={loadingAction === activeMission.id} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black text-xl py-5 rounded-2xl shadow-sm transition-all flex justify-center items-center gap-3 disabled:opacity-50"><Truck size={28} /> {loadingAction === activeMission.id ? 'Iniciando...' : 'INICIAR RUTA (GPS)'}</button></div>)}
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
                    <button onClick={() => handleCompleteMission(activeMission.id)} disabled={!receiptUrl || !deliveryPhotoUrl || loadingAction === activeMission.id} className={`w-full font-black text-lg py-4 rounded-xl flex justify-center items-center gap-2 transition-all ${receiptUrl && deliveryPhotoUrl ? 'bg-emerald-500 text-white shadow-sm' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}><UploadCloud size={24} /> {loadingAction === activeMission.id ? 'Finalizando...' : 'FINALIZAR MISIÓN'}</button>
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
    if (loadingAction) return;
    setLoadingAction(missionId);
    const name = angelName || 'Ángel Anónimo';
    try {
      const success = await claimMission(missionId, name);
      if (success) {
        updateMission(missionId, { status: 'angel_assigned', angelName: name, angel_phone: angelPhone || null, angel_assigned_at: new Date().toISOString() }, `Misión Tomada por ${name}`);
        showToast('Misión Asignada a ti. Espera el acuse de recibo del Doctor.');
      } else {
        showToast('Misión ya fue tomada por otro Ángel', 'error');
      }
    } catch (error) {
      console.error("Error taking mission:", error);
      showToast('Error al tomar la misión. Revisa la consola.', 'error');
    }
    setLoadingAction(null);
  };

  const handleConfirmDelivery = (mission: Mission) => {
    updateMission(mission.id, { status: 'delivery_confirmed' }, 'Receptor confirmó la entrega');
    showToast('¡Entrega confirmada! Misión completada 🎉');
  };

  // Loading skeleton for initial data load
  if (loading) {
    return (
      <div className="p-4 space-y-4 animate-pulse">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="h-4 bg-slate-100 rounded w-1/3 mb-2"></div>
          <div className="h-6 bg-slate-100 rounded w-1/2"></div>
        </div>
        {[1,2,3].map(i => (
          <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="h-4 bg-slate-100 rounded w-1/4"></div>
            <div className="h-6 bg-slate-100 rounded w-2/3"></div>
            <div className="h-3 bg-slate-100 rounded w-1/2"></div>
          </div>
        ))}
        <p className="text-center text-xs text-slate-400">Cargando misiones...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex border-b border-slate-200 bg-white shrink-0">
        <button onClick={() => setTab('open')} className={tabClass(tab === 'open')}>
          Abiertas
          {(() => {
            const newCount = initialMissionIdsRef.current
              ? openMissions.filter(m => !initialMissionIdsRef.current!.has(m.id)).length
              : 0;
            const total = openMissions.length;
            return (
              <>
                {total > 0 && <span className="bg-teal-100 text-teal-600 text-xs px-2 py-0.5 rounded-full ml-1.5">{total}</span>}
                {newCount > 0 && <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full ml-1 animate-pulse">{newCount}</span>}
              </>
            );
          })()}
        </button>
        <button onClick={() => setTab('my_missions')} className={tabClass(tab === 'my_missions')}>
          Mis Misiones
          <span className="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full ml-1.5">{angelMissions.length}</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-10">
        {/* NAME INPUT - always visible */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm mb-4 divide-y divide-slate-100">
          <div className="pb-2">
            <label className="text-[10px] text-slate-400 uppercase font-bold tracking-widest flex items-center">Tu nombre (Ángel) <Tooltip text="Así te identificarán los doctores y Admin. No necesitas registrarte, solo tu nombre." style="help"/></label>
            <input value={angelName} onChange={e => saveAngelName(e.target.value)} placeholder="Ej: Pedro G." className="w-full bg-transparent text-slate-900 font-bold outline-none mt-0.5 placeholder:text-slate-300 placeholder:font-normal" />
          </div>
          <div className="pt-2">
            <label className="text-[10px] text-slate-400 uppercase font-bold tracking-widest flex items-center">Tu WhatsApp <Tooltip text="El doctor podrá llamarte cuando vayas en camino. Recomendado." style="help"/></label>
            <input value={angelPhone} onChange={e => saveAngelPhone(e.target.value)} type="tel" placeholder="+58 414 1234567" className="w-full bg-transparent text-slate-900 font-bold font-mono outline-none mt-0.5 placeholder:text-slate-300 placeholder:font-normal" />
          </div>
        </div>
        {!location && gpsError && (
          <div className="bg-amber-50 border border-amber-300 p-3 rounded-xl text-xs shadow-sm mb-4">
            <div className="flex items-start gap-2 mb-2">
              <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={16}/>
              <div className="flex-1">
                <p className="font-bold text-amber-900 mb-1">{gpsError}</p>
                <p className="text-amber-700">
                  Tu ubicación ayuda a mostrar las farmacias más cercanas. Puedes activar el GPS en la configuración de tu navegador.
                </p>
              </div>
            </div>
            <button onClick={() => setRawLocation({lat: 10.48, lng: -66.90})} className="w-full bg-amber-600 hover:bg-amber-500 text-white px-3 py-2 rounded-lg font-bold transition-colors">
              Usar ubicación de Caracas (Simulación)
            </button>
          </div>
        )}
        {location && (
          <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-xs text-emerald-700 flex items-center gap-2 shadow-sm mb-4">
            <MapPin className="text-emerald-600 shrink-0" size={16}/>
            <p className="font-semibold">GPS Activo — Mostrando farmacias cercanas</p>
          </div>
        )}

        {tab === 'open' && (
          <>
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
                  
                  // Smart supplier matches for this mission (computed once per mission batch above)
                  const smartMatches = smartMatchesByMission[m.id] ?? [];
                  
                  return (
                    <div key={m.id} className={`${m.extremeUrgency ? 'bg-red-50 border-red-300 ring-1 ring-red-500/15' : 'bg-white border-slate-200'} rounded-2xl p-5 border shadow-sm relative transition-all hover:shadow-md`}>
                      <div className="flex justify-between items-start mb-3">
                        <span className={`text-[10px] font-bold px-3 py-1.5 rounded-lg flex gap-1.5 uppercase tracking-widest items-center ${CatInfo.bgLight} ${CatInfo.textColor}`}><CatInfo.icon size={14} /> {CatInfo.label.split('/')[0]}</span>
                        <div className="flex items-center gap-1.5">
                          {initialMissionIdsRef.current && !initialMissionIdsRef.current.has(m.id) && (
                            <span className="text-[9px] bg-teal-500 text-white font-black px-2 py-1 rounded-md animate-pulse shadow-sm">NUEVA</span>
                          )}
                          {distDisplay && <span className="text-[10px] bg-blue-50 text-blue-600 border border-blue-200 px-3 py-1.5 rounded-lg flex items-center gap-1 font-mono font-bold"><MapPin size={12}/> {distDisplay}</span>}
                        </div>
                      </div>
                      <h3 className={`text-xl font-bold mb-1 leading-tight ${m.extremeUrgency ? 'text-red-600' : 'text-slate-900'}`}>{m.hospital}</h3>
                      <p className="text-xs text-slate-500 mb-4">{m.address}</p>
                      {m.extremeUrgency && <div className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded inline-flex items-center gap-1 mb-4 uppercase animate-pulse shadow-sm"><Siren size={12}/> Prioridad Absoluta</div>}
                      {location && smartMatches.length > 0 && (
                        <div className="mb-3 p-3 bg-teal-50 border border-teal-200 rounded-xl animate-in fade-in">
                          <p className="text-[10px] text-teal-700 font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
                            <MessageSquareText size={12} /> Mejores farmacias para estos insumos
                          </p>
                          <div className="space-y-1.5">
                            {smartMatches.map((match, i) => (
                              <button
                                key={match.supplier.name}
                                onClick={() => {
                                  const message = `Hola, soy un Ángel de WMM Rescate. Necesito cotizar los siguientes insumos:\\n${m.items.map(it => `- ${it}`).join('\\n')}\\n¿Me pueden confirmar disponibilidad y precio?`;
                                  window.open(generateWaLink(match.supplier.phone!, message), '_blank', 'noopener,noreferrer');
                                  showToast(`Abriendo WhatsApp con ${match.supplier.name}`);
                                }}
                                className="w-full bg-white border border-teal-200 text-slate-800 text-[11px] font-bold px-3 py-2 rounded-lg hover:bg-teal-50 transition-all flex justify-between items-center gap-2"
                              >
                                <div className="flex items-center gap-2">
                                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold ${i === 0 ? 'bg-teal-500' : i === 1 ? 'bg-blue-500' : 'bg-slate-400'}`}>
                                    {i + 1}
                                  </span>
                                  <span className="truncate">{match.supplier.name}</span>
                                  {match.matchedSpecializations.length > 0 && (
                                    <span className="text-[8px] bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded font-mono">
                                      {match.matchedSpecializations.join(', ')}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-teal-600 text-[10px] font-mono bg-teal-50 px-2 py-0.5 rounded">{match.distanceKm.toFixed(1)} km</span>
                                  <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-mono">{match.matchScore}%</span>
                                </div>
                              </button>
                            ))}
                          </div>
                          <p className="text-[9px] text-teal-600 mt-2 text-center">Ordenadas por: coincidencia de insumos + distancia + verificación</p>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <button onClick={() => handleTakeMission(m.id)} disabled={loadingAction === m.id} className={`flex-1 ${m.extremeUrgency ? 'bg-red-600 hover:bg-red-500' : CatInfo.color + ' hover:brightness-105'} text-white font-black text-lg py-4 rounded-xl shadow-sm transition-all flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed`}>{loadingAction === m.id ? 'Cargando...' : 'TOMAR MISIÓN'} <ChevronRight size={20}/></button>
                        <div className="flex gap-1">
                          <ShareMission mission={m} onCopy={() => showToast('Resumen copiado')} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {tab === 'my_missions' && (
          <div className="space-y-4">
            {angelMissions.length === 0 ? (
              <div className="text-center p-10 bg-white border border-slate-200 rounded-2xl border-dashed space-y-2">
                <Activity className="mx-auto text-slate-300" size={32}/>
                <p className="text-slate-500 font-bold">Sin misiones asignadas</p>
                <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">Las misiones que tomes aparecerán aquí para que les des seguimiento.</p>
              </div>
            ) : (
              angelMissions.map(m => {
                const CatInfo = CATEGORIES[m.category];
                const isPendingFunds = m.status === 'pending_funds';
                const isFunded = m.status === 'funded';
                const isEnRoute = m.status === 'en_route';
                const isCompleted = m.status === 'completed' || m.status === 'delivery_confirmed';
                const isActive = m.status === 'active';
                const isConfirmed = m.status === 'delivery_confirmed';

                return (
                  <div key={m.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className={`p-4 border-b border-slate-100 ${isEnRoute ? 'bg-blue-50' : isCompleted || isConfirmed ? 'bg-emerald-50' : isPendingFunds ? 'bg-amber-50' : isFunded ? 'bg-sky-50' : isActive ? 'bg-teal-50' : 'bg-slate-50'}`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Estado</p>
                          <h3 className={`font-black text-lg ${isEnRoute ? 'text-blue-600' : isCompleted ? 'text-emerald-600' : isConfirmed ? 'text-blue-700' : isPendingFunds ? 'text-amber-600' : isFunded ? 'text-sky-600' : isActive ? 'text-teal-600' : 'text-slate-700'}`}>
                            {isActive ? 'En Compra' : isPendingFunds ? 'Esperando Zelle' : isFunded ? 'Zelle Recibido' : isEnRoute ? 'En Camino' : isCompleted ? 'Entregada' : isConfirmed ? '✓ Confirmada' : m.status}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${CatInfo.bgLight} ${CatInfo.textColor}`}>{CatInfo.label.split('/')[0]}</span>
                          {m.cost && <span className="text-base font-black text-emerald-600">${m.cost}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="text-sm font-bold text-slate-900 mb-2">{m.hospital} • <span className="font-normal text-slate-500">{m.address}</span></p>
                      <p className="text-xs text-slate-500 mb-3">{m.items.join(', ')}</p>

                      {/* Celebration for delivery_confirmed */}
                      {isConfirmed && (
                        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-4 text-center mb-3 animate-in zoom-in">
                          <PartyPopper size={28} className="mx-auto text-emerald-500 mb-2" />
                          <p className="text-sm font-bold text-emerald-700">¡Misión Completada!</p>
                          <p className="text-xs text-emerald-600">El receptor confirmó la recepción. Gracias por tu servicio. 🙌</p>
                        </div>
                      )}

                      {isCompleted && !isConfirmed && (
                        <div className="mb-3 pt-3 border-t border-slate-100">
                          <p className="text-xs text-slate-400 mb-2">¿El receptor ya recibió todo?</p>
                          <button
                            onClick={() => handleConfirmDelivery(m)}
                            className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-2.5 rounded-xl transition-all text-sm flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle size={16}/> Confirmar Recepción
                          </button>
                        </div>
                      )}

                      <div className="border-t border-slate-100 pt-3 space-y-2">
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Historial</p>
                        {m.logs && m.logs.slice(-3).map((log, i) => (
                          <div key={i} className="flex gap-3 text-xs">
                            <span className="text-slate-400 font-mono shrink-0">{log.time}</span>
                            <span className={i === Math.min(m.logs.length - 1, 2) ? 'text-slate-800 font-bold' : 'text-slate-500'}>{log.msg}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
