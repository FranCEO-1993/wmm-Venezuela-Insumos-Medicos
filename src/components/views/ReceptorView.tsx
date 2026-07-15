'use client';
import { useState, useEffect, useMemo } from 'react';
import { ShieldAlert, Siren, CheckCircle, ChevronRight, Activity, MapPin, LocateFixed, Search, X, Zap, Store, Send, Building, Phone, MessageSquareText, Target, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import Tooltip, { InlineHelp, Callout } from '@/components/ui/Tooltip';
import WaButton from '@/components/ui/WaButton';
import { CATEGORIES } from '@/lib/constants';
import type { SelectedItem } from '@/lib/types';
import MedicinePicker from '@/components/dashboard/doctor/medicine-picker';
import { getRandomCaracasCoords, getTimestamp, generateWaLink, isSupplierOpenNow, findNearestN, calculateDistance, extractMedicalKeywords } from '@/lib/utils';
import type { CategoryId, ViewProps, Mission, mission_priority } from '@/lib/types';
import { usePersistedString } from '@/hooks/usePersistedState';
import ShareMission from '@/components/ui/ShareMission';
import { SORTED_HOSPITALS } from '@/lib/hospitals';
import { Combobox, ComboBoxOption } from '@/components/ui/combobox';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { missionRefId } from '@/lib/helpers';
import { QuickRequest } from '@/components/dashboard/doctor/QuickRequest';
import { getRecentQuickRequestItems } from '@/lib/actions/doctor-actions';
import { QUICK_SOS_ITEMS } from '@/lib/constants/quick-sos-items';
import { SUPPLIERS, getPrioritySuppliers, searchSuppliers } from '@/lib/suppliers';
import type { Supplier } from '@/lib/types';

const RECEPTOR_PHONE_KEY = 'wmm_receptor_phone';

const inputClass =
  'w-full bg-white border border-slate-300 rounded-xl p-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors';
const labelClass = 'text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center';

import { useMissions, DEFAULT_STATUS } from '@/hooks/useMissions';

export default function ReceptorView({ showToast }: ViewProps) {
  const [tab, setTab] = useState<'new' | 'my_requests'>('new');
  const [step, setStep] = useState(1);
  const [cat, setCat] = useState<CategoryId | null>(null);
  const [formData, setFormData] = useState({ hospital: '', address: '', contactName: '', phone: '', extremeUrgency: false });
  const debouncedFormData = useDebouncedValue(formData, 300);
  const [priority, setPriority] = useState<mission_priority>('medium');
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [geo, setGeo] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedPhone, setSavedPhone] = usePersistedString('wmm_receptor_phone', '');
  const [savedHospital, setSavedHospital] = usePersistedString('wmm_receptor_hospital', '');
  const [savedAddress, setSavedAddress] = usePersistedString('wmm_receptor_address', '');
  const [savedContactName, setSavedContactName] = usePersistedString('wmm_receptor_contact_name', '');
  const [initialized, setInitialized] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState<string>('todas');
  const [recentItems, setRecentItems] = useState<string[]>([]);

  // Seed form from saved data on mount — one-time
  useEffect(() => {
    if (savedPhone || savedHospital || savedAddress || savedContactName) {
      setFormData(prev => ({
        ...prev,
        phone: savedPhone || prev.phone,
        hospital: savedHospital || prev.hospital,
        address: savedAddress || prev.address,
      }));
    }
    setInitialized(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    async function fetchRecentItems() {
      const items = await getRecentQuickRequestItems();
      setRecentItems(items);
    }
    fetchRecentItems();
  }, []);

  // Persist hospital, address, contactName as they change (debounced to reduce writes)
    useEffect(() => {
      if (!initialized) return;
      if (debouncedFormData.hospital) setSavedHospital(debouncedFormData.hospital);
      if (debouncedFormData.address) setSavedAddress(debouncedFormData.address);
      if (debouncedFormData.contactName) setSavedContactName(debouncedFormData.contactName);
      if (debouncedFormData.phone) setSavedPhone(debouncedFormData.phone);
    }, [debouncedFormData, initialized]);

    // Smart Supplier Suggestions — computed once per render cycle when items/location change
    const smartSuppliers = useMemo(() => {
      if (selectedItems.length === 0 || (!geo && !formData.hospital)) return [];

      // Determine reference location for distance calculation
      let refLat: number = geo?.lat ?? 0;
      let refLng: number = geo?.lng ?? 0;
      if (!refLat && formData.hospital) {
        const hosp = SORTED_HOSPITALS.find(h => h.name.toLowerCase() === formData.hospital.toLowerCase());
        if (hosp) { refLat = hosp.lat; refLng = hosp.lng; }
      }
      if (!refLat) { refLat = 10.4979; refLng = -66.8532; } // Plaza Venezuela fallback

      // Extract keywords from selected items to match supplier specializations
      const keywords = extractMedicalKeywords(selectedItems.map(i => i.name));

      // Filter and rank suppliers
      const allSuppliers = SUPPLIERS;
      const candidates = allSuppliers.filter((s): s is Supplier & { lat: number; lng: number } => !!s.lat && !!s.lng);

      // Score each supplier
      const scored = candidates.map(s => {
        const distanceKm = calculateDistance(refLat, refLng, s.lat, s.lng);
        let matchScore = 0;
        const matchedSpecs: string[] = [];
        const reasons: string[] = [];

        const searchText = `${s.name} ${s.chain || ''} ${s.address || ''}`.toLowerCase();

        // Specialization matching
        for (const kw of keywords) {
          const specMap: Record<string, string[]> = {
            'oncológico': ['oncológica', 'oncologia', 'cancer', 'quimioterapia', 'razetti'],
            'quirúrgico': ['quirurgico', 'quirúrgico', 'suturas', 'bisturí', 'material quirúrgico'],
            'cardiología': ['cardiologia', 'cardiología', 'cardio', 'marcapasos', 'stent'],
            'radiología': ['radiologia', 'radiología', 'rayos x', 'tomografia', 'resonancia'],
            'pediátrico': ['pediatrico', 'pediátrico', 'niños', 'pediatria', 'j.m. rios'],
            'emergencia': ['emergencia', 'urgencias', 'trauma', 'adrenalina', 'atropina', '24 horas', '24h'],
            'hospitalaria': ['hospital', 'clínica', 'clinica', 'hospitalaria', 'interno'],
            'antibióticos': ['antibiotico', 'farmacia', 'farmacia'],
            'analgesia': ['farmacia', 'farmacia'],
            'anestesia': ['hospital', 'clínica', 'quirófano'],
            'insulina': ['farmacia', 'farmacia', 'diabetes'],
            'anticoagulantes': ['farmacia', 'farmacia'],
            'inmunosupresores': ['hospital', 'especialidad', 'farmacia'],
          };
          const specKeywords = specMap[kw] || [];
          if (specKeywords.some(k => searchText.includes(k))) {
            matchScore += 15;
            if (!matchedSpecs.includes(kw)) matchedSpecs.push(kw);
            reasons.push(`Especialización en ${kw}`);
          }
        }

        // Near hospital bonus
        const addr = (s.address || '').toLowerCase();
        if (addr.includes('hospital') || addr.includes('emergencia') || addr.includes('clínica') || addr.includes('clinica')) {
          matchScore += 10;
          reasons.push('Ubicado en hospital/clínica');
        }

        // Verified bonus
        if (s.is_verified) {
          matchScore += 10;
          reasons.push('Verificado recientemente');
        }

        // 24h bonus for emergency items
        if (keywords.includes('emergencia') && (searchText.includes('24 hora') || searchText.includes('24h') || searchText.includes('farmahora'))) {
          matchScore += 15;
          reasons.push('Farmacia 24h para emergencias');
        }

        // Major chain reliability bonus
        const majorChains = ['farmatodo', 'locatel', 'farmahorro', 'saas', 'farmapatria'];
        if (majorChains.some(c => (s.chain || '').toLowerCase().includes(c))) {
          matchScore += 5;
          reasons.push('Cadena mayor con stock confiable');
        }

        // Distributor bonus for specialized items
        const chain = (s.chain || '').toLowerCase();
        if ((chain.includes('distribuidor') || chain.includes('mayorista')) &&
            keywords.some(k => ['oncológico', 'cardiología', 'radiología', 'quirúrgico', 'anestesia', 'inmunosupresores'].includes(k))) {
          matchScore += 10;
          reasons.push('Distribuidor mayorista para insumos especializados');
        }

        matchScore = Math.min(100, matchScore);

        return { supplier: s, distanceKm, matchScore, matchedSpecs, reasons };
      });

      // Sort by composite score: 70% match + 30% proximity (inverse distance)
      const topSuppliers = scored
        .map(s => ({ ...s, compositeScore: s.matchScore * 0.7 + Math.max(0, 100 - s.distanceKm * 5) * 0.3 }))
        .sort((a, b) => b.compositeScore - a.compositeScore)
        .slice(0, 5);

      return topSuppliers;
    }, [selectedItems, geo, formData.hospital]);

    const trackedPhone = formData.phone || savedPhone;
  const { missions, updateMission, loading } = useMissions({ initialStatus: trackedPhone ? undefined : DEFAULT_STATUS });
  const myMissionsBase = useMemo(() => trackedPhone ? missions.filter(m => m.phone === trackedPhone) : [], [missions, trackedPhone]);

  const missionsByStatus = useMemo(() => {
    if (statusFilter === 'todas') return myMissionsBase;

    return myMissionsBase.filter(m => {
      if (statusFilter === 'abiertas') return ['open', 'pending_verification', 'angel_assigned'].includes(m.status);
      if (statusFilter === 'en_proceso') return ['active', 'pending_funds', 'funded', 'en_route'].includes(m.status);
      if (statusFilter === 'completadas') return ['completed', 'delivery_confirmed'].includes(m.status);
      if (statusFilter === 'rechazadas') return m.status === 'rejected';
      return true;
    });
  }, [myMissionsBase, statusFilter]);

  const myMissions = useMemo(() => {
    if (!debouncedSearchQuery.trim()) return missionsByStatus;

    const q = debouncedSearchQuery.toLowerCase();
    return missionsByStatus.filter(m =>
      m.hospital.toLowerCase().includes(q) ||
      m.contactName.toLowerCase().includes(q) ||
      m.phone.includes(q) ||
      (m.angelName || '').toLowerCase().includes(q) ||
      m.items.some(item => item.name.toLowerCase().includes(q))
    );
  }, [missionsByStatus, debouncedSearchQuery]);

  const hospitalOptions = useMemo<ComboBoxOption[]>(() =>
    SORTED_HOSPITALS.map(h => ({ value: h.name, label: h.name }))
  , []);

  const lastMission = useMemo<Mission | null>(() => {
    if (myMissionsBase.length === 0) return null;
    return myMissionsBase.reduce((latest, m) => (m.id > latest.id ? m : latest));
  }, [myMissionsBase]);

  const handleQuickFill = () => {
    if (!lastMission) return;
    setCat(lastMission.category as CategoryId);
    setSelectedItems(lastMission.items.map(i => ({...i, id: i.id.toString() })));
    setFormData({
      hospital: lastMission.hospital,
      address: lastMission.address,
      contactName: lastMission.contactName,
      phone: lastMission.phone,
      extremeUrgency: lastMission.extremeUrgency,
    });
    setPriority(lastMission.priority || 'medium');
    setStep(2);
    showToast('Formulario rellenado desde tu última solicitud');
  };


  const handleQuickSos = async (sos: typeof QUICK_SOS_ITEMS[number]) => {
    if (submitting) return;

    let phone = formData.phone || savedPhone || '';
    let hospital = formData.hospital || '';
    if (!phone) {
      const input = prompt('Número de WhatsApp para contacto:');
      if (!input) { showToast('Necesitamos tu WhatsApp para procesar el SOS.', 'error'); return; }
      phone = input;
      setSavedPhone(phone);
    }
    if (!hospital) {
      const input = prompt('Nombre del hospital o centro:');
      if (!input) { showToast('Indica el hospital para enviar el SOS.', 'error'); return; }
      hospital = input;
    }

    setSubmitting(true);
    const coords = geo ?? getRandomCaracasCoords();
    const newId = 'm' + Date.now();
    try {
      await updateMission(newId, {
        id: newId,
        category: sos.category,
        items: sos.items.map((item, index) => {
          const parts = item.split(/[xX]\s*/);
          const name = parts.length > 1 ? parts[1].trim() : item;
          const qty = parts.length > 1 ? parseInt(parts[0]) || 1 : 1;
          return {
            id: `${newId}-${index}`,
            name,
            quantity: qty,
          };
        }),
        status: 'pending_verification',
        extremeUrgency: sos.urgency,
        priority: sos.urgency ? 'high' : 'medium',
        hospital,
        address: formData.address || hospital,
        contactName: formData.contactName || 'Urgente',
        phone,
        cost: null, angelName: null,
        lat: coords.lat, lng: coords.lng,
        logs: [{ time: getTimestamp(), msg: `SOS Rápido: ${sos.name}` }],
      }, `SOS Rápido: ${sos.name}`);
      showToast(`Solicitud urgente enviada: ${sos.name}`, 'success');
      setTab('my_requests');
    } finally {
      setSubmitting(false);
    }
  };

  const captureLocation = () => {
    if (!('geolocation' in navigator)) return showToast('GPS no disponible en este equipo', 'error');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setGeo({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocating(false); showToast('Ubicación capturada'); },
      (err) => {
        setLocating(false);
        if (err.code === 1) showToast('Permiso de GPS denegado. Actívalo manualmente.', 'error');
        else if (err.code === 2) showToast('Señal GPS no disponible. Escribe la dirección.', 'error');
        else showToast('No pudimos leer tu GPS. Escribe la zona.', 'error');
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!cat) return;
    if (selectedItems.length === 0) return showToast('Debes seleccionar al menos un insumo.', 'error');

    setSubmitting(true);

    const coords = geo ?? getRandomCaracasCoords();
    const newId = 'm' + Date.now();

    setSavedPhone(formData.phone);

    const itemsForMission = selectedItems.map(item => ({
      id: String(item.id),
      name: item.name,
      quantity: item.quantity,
    }));
    try {
      await updateMission(newId, {
        id: newId, category: cat, ...formData,
        priority: priority,
        items: itemsForMission,
        status: 'pending_verification',
        cost: null, angelName: null, lat: coords.lat, lng: coords.lng,
        logs: [],
      }, 'Solicitud Creada por Receptor');

      showToast('Alerta enviada a Central', 'success');
      setStep(3);
      setTab('my_requests');
      setStep(1); setCat(null); setGeo(null); setSelectedItems([]);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditResend = (mission: Mission) => {
    setCat(mission.category as CategoryId);
    setSelectedItems(mission.items.map(i => ({...i, id: i.id.toString() })));
    setFormData({
      hospital: mission.hospital,
      address: mission.address,
      contactName: mission.contactName,
      phone: mission.phone,
      extremeUrgency: mission.extremeUrgency,
    });
    setPriority(mission.priority || 'medium');
    setStep(2);
    setTab('new');
    showToast('Cargamos tu solicitud anterior. Ajusta lo necesario y envía.');
  };

  const handleReRequest = async (mission: Mission) => {
    if (submitting) return;
    setSubmitting(true);
    const newId = 'm' + Date.now();
    try {
      await updateMission(newId, {
        ...mission,
        id: newId,
        status: 'pending_verification',
        logs: [],
      }, `Re-solicitud creada desde misión #${mission.id.slice(-4)}`);
      showToast('Nueva alerta enviada para verificación', 'success');
    } finally {
      setSubmitting(false);
    }
  };

  const tabClass = (active: boolean) =>
    `flex-1 py-3.5 text-sm font-bold transition-all border-b-2 ${active ? 'text-teal-600 border-teal-500' : 'text-slate-400 border-transparent hover:text-slate-600'}`;

  return (
    <div className="flex flex-col h-full">
      <div className="flex border-b border-slate-200 bg-white shrink-0">
        <button onClick={() => setTab('new')} className={tabClass(tab === 'new')}>
          Nuevo SOS
        </button>
        <button onClick={() => setTab('my_requests')} className={tabClass(tab === 'my_requests')}>
          Mis Alertas <span className="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full ml-1">{myMissions.length}</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 pb-10">
        {tab === 'new' && (
          <>
            {step === 1 && (
              <div>
                <div className="space-y-3 animate-in fade-in">
                  <QuickRequest
                  recentItems={recentItems}
                  onRecentItemClick={(itemName) => {
                    setCat('medica');
                    setStep(2);
                    // Add the item to selectedItems after the picker loads
                    setTimeout(() => {
                      setSelectedItems(prev => [...prev, {
                        id: Date.now().toString(),
                        name: itemName,
                        quantity: 1
                      }]);
                    }, 100);
                    showToast(`Agregado: ${itemName}`);
                  }}
                />
                  <div className="relative flex items-center gap-3 py-2">
                    <div className="flex-1 h-px bg-slate-200" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">O</span>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>
                  <h2 className="text-lg font-bold mb-2 text-center text-slate-900">Crear un pedido completo</h2>
                  <InlineHelp>Elige la categoría que mejor describa lo que necesitas.</InlineHelp>
                </div>
                <div className="bg-red-50 border border-red-200 p-4 rounded-2xl mt-4">
                  <h3 className="text-xs font-bold text-red-600 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                    <Zap size={14} /> SOS Urgente — 1 Toque
                  </h3>
                  <div className="grid grid-cols-1 gap-2">
                    {QUICK_SOS_ITEMS.map((sos) => (
                      <button
                        key={sos.name}
                        type="button"
                        disabled={submitting}
                        onClick={() => handleQuickSos(sos)}
                        className="text-left bg-white border border-red-200 text-red-700 font-bold p-3.5 rounded-xl hover:bg-red-600 hover:text-white hover:border-red-600 transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group"
                      >
                        <span className={`${sos.urgency ? 'bg-red-100 group-hover:bg-red-500' : 'bg-amber-50 group-hover:bg-amber-500'} p-2 rounded-lg transition-colors`}>
                          <Siren size={18} className={sos.urgency ? 'text-red-600 group-hover:text-white' : 'text-amber-600 group-hover:text-white'} />
                        </span>
                        <span className="flex-1">
                          <span className="block text-sm font-black">{sos.name}</span>
                          <span className={`text-xs ${sos.urgency ? 'text-red-500 group-hover:text-red-200' : 'text-amber-600'}`}>
                            {sos.urgency ? '⚠ Prioridad absoluta' : 'Prioridad normal'}
                          </span>
                        </span>
                        <span className="text-xs bg-slate-100 group-hover:bg-red-700 px-2 py-1 rounded font-mono transition-colors">
                          Enviar
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative flex items-center gap-3 py-2 mt-4">
                  <div className="flex-1 h-px bg-slate-200" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">O crea un pedido completo</span>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>

                {Object.values(CATEGORIES).map(c => (
                  <button
                    key={c.id}
                    onClick={() => { setCat(c.id); setStep(2); }}
                    className={`group w-full ${c.bgLight} ${c.border} border p-5 rounded-2xl flex items-center gap-4 hover:shadow-md transition-all mt-2`}
                  >
                    <span className={`${c.color} p-3.5 rounded-xl text-white shrink-0`}><c.icon size={28}/></span>
                    <span className="text-left flex-1"><span className={`block text-lg font-bold ${c.textColor}`}>{c.label}</span></span>
                    <ChevronRight size={20} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                ))}
              </div>
            )}

            {step === 2 && cat && (
              <form onSubmit={handleSubmit} className="space-y-5 animate-in slide-in-from-right pb-10">
                <div className="flex items-center gap-3 mb-2">
                  <button type="button" onClick={() => setStep(1)} className="bg-slate-100 p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors"><ChevronRight size={20} className="rotate-180"/></button>
                  <h2 className="text-lg font-bold flex-1"><span className={CATEGORIES[cat].textColor}>{CATEGORIES[cat].label}</span></h2>
                  {lastMission && (
                    <button type="button" onClick={handleQuickFill} className="text-[10px] bg-teal-50 border border-teal-200 text-teal-700 font-bold px-3 py-1.5 rounded-lg hover:bg-teal-100 transition-colors whitespace-nowrap flex items-center gap-1">
                      Rellenar última <Tooltip text="Carga los datos de tu solicitud anterior como punto de partida." style="help"/>
                    </button>
                  )}
                </div>
                <div className={`p-4 rounded-xl border cursor-pointer transition-all ${formData.extremeUrgency ? 'bg-red-50 border-red-300 ring-2 ring-red-500/15' : 'bg-white border-slate-200 hover:border-slate-300'} flex items-center gap-4`} onClick={() => setFormData({...formData, extremeUrgency: !formData.extremeUrgency})}>
                  <Siren size={24} className={formData.extremeUrgency ? 'text-red-500 animate-pulse' : 'text-slate-400'} />
                  <div className="flex-1">
                    <h3 className={`font-bold ${formData.extremeUrgency ? 'text-red-600' : 'text-slate-700'}`}>Situación Extrema <Tooltip text="Activar SOLO si hay riesgo inminente de vida. Los Ángeles priorizarán tu misión por encima de todas." style="warning"/></h3>
                    <p className="text-[11px] text-slate-500 leading-tight">Activar SOLO para riesgo inminente de vida.</p>
                  </div>
                  <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 ${formData.extremeUrgency ? 'bg-red-500 border-red-500' : 'border-slate-300'}`}>
                    {formData.extremeUrgency && <CheckCircle size={14} className="text-white"/>}
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Prioridad de la Misión <Tooltip text="Indica la urgencia relativa. 'Alta' atrae más atención de los ángeles." style="info" /></label>
                  <div className="grid grid-cols-3 gap-1 mt-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
                      {(['low', 'medium', 'high'] as mission_priority[]).map(p => (
                          <button
                              key={p}
                              type="button"
                              onClick={() => setPriority(p)}
                              className={`py-2.5 text-sm font-bold rounded-lg transition-all ${
                                  priority === p
                                      ? 'bg-white shadow text-teal-600'
                                      : 'text-slate-500 hover:bg-white/50'
                              }`}
                          >
                              {p === 'low' ? 'Baja' : p === 'medium' ? 'Normal' : 'Alta'}
                          </button>
                      ))}
                  </div>
                </div>
                <MedicinePicker selectedItems={selectedItems} onSelectionChange={setSelectedItems} />

                                {/* Smart Supplier Suggestions — shown when items selected and location available */}
                                {(selectedItems.length > 0 && (geo || formData.hospital)) && (
                                  <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 mb-4">
                                    <div className="flex items-center gap-2 mb-3">
                                      <div className="bg-teal-500 text-white rounded-lg p-2"><Target size={18} /></div>
                                      <h3 className="text-sm font-bold text-teal-700">Proveedores Sugeridos para tus Insumos</h3>
                                    </div>
                                    <p className="text-xs text-teal-600 mb-3">
                                      Basado en tus {selectedItems.length} insumo(s) y {geo ? 'tu ubicación GPS' : 'el hospital seleccionado'}.
                                      {selectedItems.some(i => i.name.toLowerCase().includes('oncol') || i.name.toLowerCase().includes('quimioter')) && (
                                        <span className="font-bold">⚠ Insumos oncológicos detectados — se priorizan distribuidores especializados.</span>
                                      )}
                                    </p>
                                    <div className="space-y-2 max-h-48 overflow-y-auto">
                                      {smartSuppliers.length === 0 ? (
                                        <p className="text-xs text-teal-500 text-center py-2">No hay proveedores coincidentes cerca</p>
                                      ) : (
                                        smartSuppliers.map((s, i) => (
                                          <div key={s.supplier.name} className="bg-white border border-teal-100 rounded-lg p-3 flex items-start gap-2">
                                            <span className="bg-teal-500 text-white w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</span>
                                            <div className="flex-1 min-w-0">
                                              <p className="text-sm font-bold text-slate-900 truncate">{s.supplier.name}</p>
                                              <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                                                {s.supplier.chain && <span className="text-teal-600 font-semibold">{s.supplier.chain}</span>}
                                                {s.supplier.chain && s.supplier.address ? ' · ' : ''}
                                                {s.supplier.address}
                                              </p>
                                              <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                                                {s.supplier.is_verified && (
                                                  <span className="text-[10px] bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full">
                                                    <CheckCircle2 size={9} className="inline-block align-middle mr-0.5" /> Verificado
                                                  </span>
                                                )}
                                                {isSupplierOpenNow(s.supplier.hours) ? (
                                                  <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full">
                                                    <Clock size={9} className="inline-block align-middle mr-0.5" /> Abierto
                                                  </span>
                                                ) : s.supplier.hours === 'business' ? (
                                                  <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full">
                                                    <Clock size={9} className="inline-block align-middle mr-0.5" /> Cerrado
                                                  </span>
                                                ) : null}
                                                {s.matchScore > 0 && (
                                                  <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] font-bold px-2 py-1 rounded-lg">
                                                    Score: {s.matchScore}
                                                  </span>
                                                )}
                                                {s.matchedSpecs?.length && s.matchedSpecs.map((spec: string) => (
                                                  <span key={spec} className="bg-teal-50 border border-teal-200 text-teal-700 text-[9px] font-medium px-2 py-1 rounded-lg">
                                                    {spec}
                                                  </span>
                                                ))}
                                              </div>
                                              {s.reasons.length > 0 && (
                                                <p className="text-[10px] text-teal-600 mt-1">{s.reasons.join(' · ')}</p>
                                              )}
                                            </div>
                                            <div className="flex flex-col items-end gap-1 shrink-0">
                                              <span className="text-[11px] font-bold text-slate-500 font-mono bg-slate-100 px-2 py-0.5 rounded-md">
                                                {s.distanceKm.toFixed(1)} km
                                              </span>
                                              {s.supplier.phone && (
                                                <a
                                                  href={generateWaLink(s.supplier.phone, `Hola, soy un Ángel de WMM Rescate. ¿Tienen disponible: ${selectedItems.map(it => it.name).join(', ')}?`)}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="text-[10px] bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold px-2 py-1 rounded-lg hover:bg-emerald-100 transition-colors"
                                                >
                                                  <MessageSquareText size={10} className="inline-block align-middle mr-0.5" /> WhatsApp
                                                </a>
                                              )}
                                            </div>
                                          </div>
                                        ))
                                      )}
                                    </div>
                                  </div>
                                )}

                                <div>
                  <label className={`${labelClass} mb-2`}>
                    <Building size={12} className="mr-1" /> Centro de Salud <Tooltip text="Elige rápido de la lista o escribe manually." style="info" />
                  </label>
                  <Combobox
                    options={hospitalOptions}
                    value={formData.hospital}
                    onChange={(value) => {
                      const selectedHospital = SORTED_HOSPITALS.find(h => h.name.toLowerCase() === value.toLowerCase());
                      if (selectedHospital) {
                        setFormData(prev => ({ ...prev, hospital: selectedHospital.name, address: selectedHospital.address }));
                        if (!geo) setGeo({ lat: selectedHospital.lat, lng: selectedHospital.lng });
                      } else {
                        setFormData(prev => ({ ...prev, hospital: value, address: '' }));
                      }
                    }}
                    placeholder="Selecciona un hospital..."
                    searchPlaceholder="Buscar hospital..."
                    emptyPlaceholder="Hospital no encontrado."
                  />
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    <div className="space-y-1.5">
                      <label className={labelClass}>Centro <Tooltip text="Hospital, Clínica o Refugio oficial donde se necesitan los insumos." style="info" /></label>
                      <input required value={formData.hospital} onChange={e => setFormData({...formData, hospital: e.target.value})} className={`${inputClass} text-sm`} placeholder="Hospital Clínico" />
                      <InlineHelp>Nombre completo del centro de salud.</InlineHelp>
                    </div>
                    <div className="space-y-1.5">
                      <label className={labelClass}>Zona / Parroquia <Tooltip text="Ej: San Bernardino, La Candelaria, El Paraíso. Ayuda al Ángel a ubicarte." style="info" /></label>
                      <input required value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className={`${inputClass} text-sm`} placeholder="Ej: UCV, Caracas" />
                      <InlineHelp>Especifica la zona o punto de referencia.</InlineHelp>
                    </div>
                  </div>
                </div>
                <button type="button" onClick={captureLocation} disabled={locating} className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-bold transition-colors ${geo ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-teal-50 border-teal-200 text-teal-700 hover:bg-teal-100'} disabled:opacity-60`}>
                  {geo ? <MapPin size={16} /> : <LocateFixed size={16} className={locating ? 'animate-pulse' : ''} />}
                  {locating ? 'Obteniendo ubicación…' : geo ? 'Ubicación GPS capturada ✓' : 'Usar mi ubicación (GPS)'}
                </button>
                <InlineHelp>Tu ubicación exacta ayuda al Ángel a llegar más rápido. Si el GPS falla, usaremos una ubicación aproximada en Caracas.</InlineHelp>
                <div className="space-y-1.5"><label className={labelClass}>Tu Nombre / Cargo <Tooltip text="Nombre de quien recibe los insumos. Debe coincidir con la persona que firmará la entrega." style="info" /></label><input required value={formData.contactName} onChange={e => setFormData({...formData, contactName: e.target.value})} className={`${inputClass} text-sm`} placeholder="Ej: Dra. Pérez - Guardia" /></div>
                <div className="space-y-1.5"><label className={labelClass}>WhatsApp de Contacto <Tooltip text="Admin te verificará por este número y el Ángel te contactará cuando esté en ruta." style="info" /></label><input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className={`${inputClass} text-lg font-mono`} placeholder="+58 414 1234567" /><InlineHelp>Usa tu número de WhatsApp real para que podamos contactarte.</InlineHelp></div>
                <button type="submit" disabled={submitting} className={`w-full ${CATEGORIES[cat].color} text-white font-black text-lg py-4 rounded-2xl mt-4 shadow-sm hover:shadow-md hover:brightness-105 transition-all flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed`}>{formData.extremeUrgency && <Siren size={20} className="animate-pulse" />} {submitting ? 'Enviando...' : 'SOLICITAR AYUDA'}</button>
              </form>
            )}
            {step === 3 && (
              <div className="flex flex-col items-center justify-center h-full text-center animate-in zoom-in py-20">
                <span className="bg-amber-50 text-amber-500 rounded-2xl p-5 ring-1 ring-amber-100 mb-6"><ShieldAlert size={48} /></span>
                <h2 className="text-2xl font-black mb-2 text-slate-900">¡Alerta Recibida!</h2>
                <p className="text-slate-500 mb-6">Tu SOS está en revisión de seguridad.</p>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm text-slate-600 max-w-xs">
                  <p className="font-semibold text-slate-700 mb-1">¿Qué sigue?</p>
                  <p>1. Admin te escribirá al WhatsApp para validar tu identidad. <Tooltip text="Revisa tu WhatsApp en los próximos minutos. Si no respondes, la alerta podría rechazarse." style="help"/></p>
                  <p className="mt-2">2. Un Ángel aceptará la misión y saldrá a comprar los insumos.</p>
                  <p className="mt-2">3. Recibirás una notificación cuando el Ángel esté en ruta.</p>
                </div>
              </div>
            )}
          </>
        )}
        {tab === 'my_requests' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 items-center">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Buscar hospital, contacto, insumos..."
                  className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                    aria-label="Limpiar búsqueda"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-sm text-slate-700 font-medium outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors whitespace-nowrap"
              >
                <option value="todas">Todas</option>
                <option value="abiertas">Abiertas</option>
                <option value="en_proceso">En Proceso</option>
                <option value="completadas">Completadas</option>
                <option value="rechazadas">Rechazadas</option>
              </select>
            </div>
            {loading ? (
              <div className="text-center py-20">
                <Activity className="mx-auto text-teal-500 animate-spin" size={32} />
                <p className="mt-4 text-slate-500">Cargando tus alertas...</p>
              </div>
            ) : myMissions.length === 0 ? (
              <div className="pt-20 text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4"><Search className="text-slate-400" /></div>
                <h3 className="text-lg font-bold text-slate-700">No tienes alertas</h3>
                <p className="text-sm text-slate-500">Crea una nueva alerta en la pestaña "Nuevo SOS".</p>
              </div>
            ) : (
              <div className="space-y-4">
                {myMissions.map(mission => {
                  const isCompleted = ['completed', 'delivery_confirmed'].includes(mission.status);
                  const isRejected = mission.status === 'rejected';
                  const isConfirmed = mission.status === 'delivery_confirmed';
                  const isActive = ['active', 'pending_funds', 'funded', 'en_route'].includes(mission.status);
                  const isPending = ['pending_verification', 'angel_assigned'].includes(mission.status);

                  return (
                    <div key={mission.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-slate-300 transition-colors">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                              isCompleted ? 'bg-emerald-100 text-emerald-700' :
                              isRejected ? 'bg-red-100 text-red-700' :
                              isActive ? 'bg-blue-100 text-blue-700' :
                              isPending ? 'bg-amber-100 text-amber-700' :
                              'bg-slate-100 text-slate-600'
                            }`}>
                              {isCompleted ? 'Completada' :
                              isRejected ? 'Rechazada' :
                              isActive ? 'En Proceso' :
                              isPending ? 'En Verificación' :
                              'Abierta'}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">#{mission.id.slice(-4)}</span>
                            <span className="text-[10px] text-slate-400">{mission.category}</span>
                            {mission.extremeUrgency && (
                              <span className="text-[10px] bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded-full animate-pulse flex items-center gap-0.5">
                                <Zap size={8} /> EXTREMA
                              </span>
                            )}
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              mission.priority === 'high' ? 'bg-red-100 text-red-600' :
                              mission.priority === 'medium' ? 'bg-amber-100 text-amber-600' :
                              'bg-slate-100 text-slate-500'
                            }`}>
                              {mission.priority === 'high' ? 'Alta' : mission.priority === 'medium' ? 'Normal' : 'Baja'}
                            </span>
                          </div>
                          <h3 className="font-bold text-slate-900 mb-1 truncate">{mission.hospital}</h3>
                          <p className="text-sm text-slate-600 truncate">{mission.address}</p>
                          <p className="text-xs text-slate-500 mt-1">{mission.contactName} · {mission.phone}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono shrink-0">{missionRefId(mission.id)}</span>
                      </div>

                      <ul className="text-sm text-slate-700 space-y-1.5 mb-3">
                        {mission.items.map((it) => (
                          <li key={it.id} className="flex gap-2 items-center">
                            <span className="bg-slate-100 px-2 py-0.5 rounded text-xs font-mono text-slate-600">{it.quantity}x</span>
                            <span>{it.name}</span>
                          </li>
                        ))}
                      </ul>

                      {isPending && (
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-center">
                          <p className="text-sm text-amber-700 font-semibold">En revisión de seguridad</p>
                          <p className="text-xs text-amber-600 mt-1">Un administrador te contactará por WhatsApp para validar tu identidad.</p>
                        </div>
                      )}

                      {isActive && (
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="bg-blue-500 text-white rounded-lg p-2"><Activity size={16} /></div>
                            <h4 className="text-sm font-bold text-blue-700">Ángel en misión</h4>
                          </div>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-blue-600 font-bold">{mission.angelName || 'Asignado...'}</p>
                              <p className="text-xs text-blue-500">Ángel asignado</p>
                            </div>
                            <div>
                              <p className="text-blue-600 font-bold">${mission.cost || '—'}</p>
                              <p className="text-xs text-blue-500">Costo estimado</p>
                            </div>
                          </div>
                          {mission.angel_phone && (
                            <div className="flex gap-2 mt-3">
                              <a
                                href={`tel:${mission.angel_phone.replace(/\D/g, '')}`}
                                className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold bg-blue-500 text-white rounded-xl py-2 hover:bg-blue-600 transition-colors"
                              >
                                <Phone size={14} /> Llamar
                              </a>
                              <a
                                href={`https://wa.me/${mission.angel_phone.replace(/\D/g, '')}?text=${encodeURIComponent('Hola, soy el receptor de la misión. ¿Cómo vamos?')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold bg-green-500 text-white rounded-xl py-2 hover:bg-green-600 transition-colors"
                              >
                                <MessageSquareText size={14} /> WhatsApp
                              </a>
                            </div>
                          )}
                        </div>
                      )}

                      {isCompleted && (
                        <div className="mt-4 flex gap-2">
                          {!isConfirmed && (
                            <button
                              onClick={async () => {
                                await updateMission(mission.id, { status: 'delivery_confirmed' }, 'Entrega confirmada por receptor');
                                showToast('¡Gracias por confirmar!', 'success');
                              }}
                              className="flex-1 bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                            >
                              <CheckCircle size={16} /> Confirmar Entrega
                            </button>
                          )}
                          <button onClick={() => handleEditResend(mission)} disabled={submitting} className="flex-1 text-sm text-teal-600 font-bold flex items-center justify-center gap-1 bg-teal-50 border border-teal-200 rounded-xl py-2.5 hover:bg-teal-100 transition-colors disabled:opacity-50">
                          <Send size={14}/> Re-solicitar
                          </button>
                        </div>
                      )}

                      {isRejected && (
                        <div className="mt-4 w-full">
                          <Callout variant="warning">
                            <>
                              <p className="font-bold mb-1">Razón del Rechazo</p>
                              {mission.admin_notes || mission.adminFeedback || 'El administrador no dejó una nota.'}
                            </>
                          </Callout>
                          <div className="flex gap-2 mt-2">
                            <button onClick={() => handleEditResend(mission)} className="flex-1 text-sm text-teal-600 font-bold flex items-center justify-center gap-1 bg-teal-50 border border-teal-200 rounded-xl py-2.5 hover:bg-teal-100 transition-colors"><Send size={14}/> Corregir y Reenviar</button>
                            <button onClick={() => handleReRequest(mission)} disabled={submitting} className="flex-1 text-sm text-emerald-600 font-bold flex items-center justify-center gap-1 bg-emerald-50 border border-emerald-200 rounded-xl py-2.5 hover:bg-emerald-100 transition-colors disabled:opacity-50">
                              <Send size={14}/> Re-enviar igual
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}