import React, { useState, useEffect, useRef } from 'react';
import { 
  AlertTriangle, MapPin, CheckCircle, Clock, 
  ShieldAlert, User, LogOut, ChevronRight, 
  DollarSign, Camera, CheckSquare, Activity,
  HeartPulse, Tent, Wrench, Flame, Siren, Navigation, 
  Truck, Phone, Info, Copy, XCircle, MessageSquare,
  UploadCloud, FileText, Send
} from 'lucide-react';

// --- FUNCIONES MATEMÁTICAS Y DE TIEMPO ---
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; 
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))); 
}

function calculateETA(distanceKm) {
  return Math.max(1, Math.round((distanceKm * 1.3) / 25 * 60)); 
}

function getRandomCaracasCoords() {
  return { lat: 10.4806 + (Math.random() - 0.5) * 0.1, lng: -66.9036 + (Math.random() - 0.5) * 0.1 };
}

function getTimestamp() {
  const now = new Date();
  return `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
}

// --- GENERADORES DE WHATSAPP (DEEP LINKS) ---
// Abre el WhatsApp del usuario local con un mensaje pre-llenado. ¡Súper útil en crisis sin gastar en APIs!
const generateWaLink = (phone, text) => {
  const cleanPhone = phone.replace(/\D/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
};

const WaButton = ({ phone, message, label, icon: Icon = Send, className }) => (
  <a href={generateWaLink(phone, message)} target="_blank" rel="noopener noreferrer" className={`flex items-center justify-center gap-2 font-bold transition-all ${className}`}>
    <Icon size={16} /> {label}
  </a>
);

// --- COMPONENTES UI REUTILIZABLES ---
const Tooltip = ({ text }) => (
  <div className="group relative inline-block ml-2">
    <Info size={14} className="text-slate-500 hover:text-blue-400 cursor-help transition-colors" />
    <div className="opacity-0 w-56 bg-slate-800 text-slate-200 text-[10px] text-center rounded-lg py-2 px-3 absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 pointer-events-none group-hover:opacity-100 transition-opacity shadow-xl border border-slate-600">
      {text}
      <svg className="absolute text-slate-800 h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255"><polygon className="fill-current" points="0,0 127.5,127.5 255,0"/></svg>
    </div>
  </div>
);

// Notificaciones flotantes in-app
const Toast = ({ message, type, onClose }) => {
  useEffect(() => { const timer = setTimeout(onClose, 4000); return () => clearTimeout(timer); }, [onClose]);
  const colors = type === 'success' ? 'bg-emerald-500 border-emerald-400 text-slate-950' : type === 'error' ? 'bg-red-600 border-red-500 text-white' : 'bg-blue-500 border-blue-400 text-white';
  return (
    <div className={`fixed top-20 left-1/2 -translate-x-1/2 z-[100] px-4 py-3 rounded-xl border shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 ${colors}`}>
      {type === 'success' ? <CheckCircle size={20}/> : <AlertTriangle size={20}/>}
      <p className="font-bold text-sm">{message}</p>
    </div>
  );
};

// --- CONFIGURACIÓN DE CATEGORÍAS ---
const CATEGORIES = {
  medica: { id: 'medica', label: 'Médica / Hospitales', icon: HeartPulse, color: 'bg-red-500', textColor: 'text-red-400', bgLight: 'bg-red-950/40', border: 'border-red-500/30' },
  damnificados: { id: 'damnificados', label: 'Refugios / Damnificados', icon: Tent, color: 'bg-blue-500', textColor: 'text-blue-400', bgLight: 'bg-blue-950/40', border: 'border-blue-500/30' },
  rescate: { id: 'rescate', label: 'Rescate / Operativa', icon: Wrench, color: 'bg-amber-500', textColor: 'text-amber-400', bgLight: 'bg-amber-950/40', border: 'border-amber-500/30' }
};

// --- ESTADO INICIAL ---
const INITIAL_MISSIONS = [
  {
    id: 'm1', category: 'medica', urgencyType: 'critica_1h', extremeUrgency: true,
    hospital: 'Hospital Vargas', address: 'San José, Caracas', contactName: 'Dra. Alejandra Tálamo',
    phone: '+584121234567', items: ['2x Muletas Talla S', '10x Solución Dextro 5%'],
    status: 'open', cost: null, angelName: null, angelZelle: null, angelNotes: null, adminFeedback: null,
    lat: 10.5152, lng: -66.9126, logs: [{ time: '08:30', msg: 'Alerta Creada' }, { time: '08:35', msg: 'Verificada por Admin' }] 
  },
  {
    id: 'm2', category: 'damnificados', urgencyType: 'hoy', extremeUrgency: false,
    hospital: 'Refugio Polideportivo', address: 'La Urbina', contactName: 'Carlos Méndez',
    phone: '+584149876543', items: ['5x Carpas', '100L Agua'],
    status: 'pending_verification', cost: null, angelName: null,
    lat: 10.4855, lng: -66.8202, logs: [{ time: getTimestamp(), msg: 'Alerta Creada' }]
  }
];

// ==========================================
// APP ROOT
// ==========================================
export default function App() {
  const [role, setRole] = useState(null);
  const [missions, setMissions] = useState(INITIAL_MISSIONS);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => setToast({ message, type });

  // Utilidad para cambiar estado y agregar logs
  const updateMission = (id, newData, logMsg = null) => {
    setMissions(missions.map(m => {
      if (m.id === id) {
        const updatedLogs = logMsg ? [...m.logs, { time: getTimestamp(), msg: logMsg }] : m.logs;
        return { ...m, ...newData, logs: updatedLogs };
      }
      return m;
    }));
  };

  if (!role) return (
    <>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <RoleSelector setRole={setRole} />
    </>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans sm:p-4 flex justify-center items-center">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      
      <div className="w-full max-w-md bg-slate-900 min-h-screen sm:min-h-[850px] sm:h-[850px] shadow-2xl sm:rounded-3xl sm:border border-slate-800 relative flex flex-col overflow-hidden">
        
        <header className="bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center z-50 shrink-0">
          <div className="flex items-center gap-2">
            <Activity className="text-red-500" size={24} />
            <div>
              <h1 className="text-xl font-black tracking-tight text-white leading-tight">WMM <span className="text-red-500">RESCATE</span></h1>
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">Perfil: {role}</p>
            </div>
          </div>
          <button onClick={() => setRole(null)} className="text-slate-400 hover:text-white p-2 rounded-full hover:bg-slate-800 transition-colors">
            <LogOut size={16} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide bg-slate-900 relative">
          {role === 'angel' && <AngelView missions={missions} updateMission={updateMission} showToast={showToast} />}
          {role === 'admin' && <AdminView missions={missions} updateMission={updateMission} showToast={showToast} />}
          {role === 'receptor' && <ReceptorView missions={missions} updateMission={updateMission} showToast={showToast} />}
        </div>
      </div>
    </div>
  );
}

function RoleSelector({ setRole }) {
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

function RoleCard({ icon: Icon, color, title, desc, onClick }) {
  return (
    <button onClick={onClick} className={`w-full bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-4 hover:border-${color}-500/50 hover:bg-slate-800 transition-all text-left`}>
      <div className={`bg-${color}-500/20 p-4 rounded-full text-${color}-400`}><Icon size={24} /></div>
      <div><h2 className="text-xl font-bold text-white">{title}</h2><p className="text-xs text-slate-400">{desc}</p></div>
    </button>
  );
}

// ==========================================
// VISTA: RECEPTOR (CREAR SOS Y SEGUIMIENTO)
// ==========================================
function ReceptorView({ missions, updateMission, showToast }) {
  const [tab, setTab] = useState('new'); // 'new' o 'my_requests'
  const [step, setStep] = useState(1);
  const [cat, setCat] = useState(null);
  const [formData, setFormData] = useState({ hospital: '', address: '', contactName: '', phone: '', items: '', extremeUrgency: false });

  // Simulamos que el usuario logueado reconoce sus misiones por su número de teléfono. (En producción se usa UserID)
  const myMissions = missions.filter(m => m.phone === formData.phone || m.id === 'm2'); // Incluimos m2 fijo para el demo

  const handleSubmit = (e) => {
    e.preventDefault();
    const coords = getRandomCaracasCoords();
    const newId = 'm' + Date.now();
    
    // Add directly to main state via parent
    updateMission(newId, {
      id: newId, category: cat, ...formData,
      items: formData.items.split(',').map(i => i.trim()),
      status: 'pending_verification',
      cost: null, angelName: null, lat: coords.lat, lng: coords.lng,
      logs: [{ time: getTimestamp(), msg: 'Solicitud Creada por Receptor' }]
    });

    // We manually push to the array here just to simulate immediate creation for the current session state.
    // In a real app with Supabase, this updates automatically via Realtime.
    missions.unshift({
        id: newId, category: cat, ...formData, items: formData.items.split(',').map(i => i.trim()), status: 'pending_verification', logs: [{ time: getTimestamp(), msg: 'Creada' }]
    });

    showToast('Alerta enviada a Central', 'success');
    setStep(3); 
    setTimeout(() => { 
      setTab('my_requests');
      setStep(1); setCat(null); 
    }, 4000);
  };

  return (
    <div className="flex flex-col h-full">
        {/* Tabs de Receptor */}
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

                {step === 2 && (
                    <form onSubmit={handleSubmit} className="space-y-5 animate-in slide-in-from-right pb-10">
                    <div className="flex items-center gap-3 mb-2">
                        <button type="button" onClick={() => setStep(1)} className="bg-slate-800 p-2 rounded-lg text-slate-400 hover:text-white"><ChevronRight size={20} className="rotate-180"/></button>
                        <h2 className={`text-lg font-bold ${CATEGORIES[cat].textColor}`}>{CATEGORIES[cat].label}</h2>
                    </div>

                    {/* RIESGO VITAL TOGLE CON PROTECCIÓN */}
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
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center">
                        Insumos Exactos <Tooltip text="Sé muy específico. El Ángel buscará exactamente lo que escribas aquí." />
                        </label>
                        <textarea required value={formData.items} onChange={e => setFormData({...formData, items: e.target.value})} rows="2" className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-blue-500" placeholder="Ej: 5 Cajas de Ibuprofeno 400mg..."></textarea>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center">Centro <Tooltip text="Hospital, Clínica o Refugio oficial." /></label>
                        <input required value={formData.hospital} onChange={e => setFormData({...formData, hospital: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white text-sm outline-none" placeholder="Hospital Clínico" />
                        </div>
                        <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Zona Exacta</label>
                        <input required value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white text-sm outline-none" placeholder="Ej: UCV, Caracas" />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center">
                        Tu Nombre / Cargo <Tooltip text="Quien reciba debe coincidir con este nombre." />
                        </label>
                        <input required value={formData.contactName} onChange={e => setFormData({...formData, contactName: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white text-sm outline-none" placeholder="Ej: Dra. Pérez - Guardia" />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center">
                        WhatsApp de Contacto <Tooltip text="Admin te escribirá para verificar, y el Ángel te llamará al llegar." />
                        </label>
                        <input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white text-lg font-mono outline-none focus:border-blue-500" placeholder="+58 414 1234567" />
                    </div>

                    <button type="submit" className={`w-full ${CATEGORIES[cat].color} text-slate-950 font-black text-lg py-5 rounded-2xl mt-6 shadow-lg flex justify-center items-center gap-2`}>
                        {formData.extremeUrgency && <Siren size={20} className="animate-pulse" />} SOLICITAR AYUDA
                    </button>
                    </form>
                )}

                {step === 3 && (
                    <div className="flex flex-col items-center justify-center h-full text-center animate-in zoom-in py-20">
                    <ShieldAlert size={64} className="text-amber-500 mb-6" />
                    <h2 className="text-2xl font-black mb-2 text-white">¡Alerta Recibida!</h2>
                    <p className="text-slate-300 mb-6">Tu SOS está en cuarentena de seguridad.</p>
                    <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-sm text-slate-400 max-w-xs">
                        Admin te escribirá al WhatsApp en breve para validar identidad. Luego, los Ángeles saldrán en ruta.
                    </div>
                    </div>
                )}
                </>
            )}

            {/* TAB: MIS SOLICITUDES (TRACKING) */}
            {tab === 'my_requests' && (
                <div className="space-y-4">
                    {myMissions.length === 0 ? (
                        <div className="text-center p-10 bg-slate-900 border border-slate-800 rounded-2xl border-dashed">
                            <Activity className="mx-auto mb-3 text-slate-600" size={32}/>
                            <p className="text-slate-500 text-sm">No tienes alertas activas con tu número de teléfono.</p>
                        </div>
                    ) : (
                        myMissions.map(m => {
                            // Definir UI según status
                            const isPending = m.status === 'pending_verification';
                            const isRejected = m.status === 'rejected';
                            const isEnRoute = m.status === 'en_route';
                            const isCompleted = m.status === 'completed';
                            
                            return (
                                <div key={m.id} className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden shadow-lg">
                                    <div className={`p-4 border-b border-slate-700 ${isPending ? 'bg-amber-950/30' : isEnRoute ? 'bg-blue-950/40' : isCompleted ? 'bg-emerald-950/30' : isRejected ? 'bg-red-950/30' : 'bg-slate-800'}`}>
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Estado Actual</p>
                                                <h3 className={`font-black text-lg ${isPending ? 'text-amber-400' : isEnRoute ? 'text-blue-400' : isCompleted ? 'text-emerald-400' : isRejected ? 'text-red-500' : 'text-white'}`}>
                                                    {isPending ? 'En Revisión (Admin)' : isRejected ? 'Rechazada' : isEnRoute ? '¡ÁNGEL EN CAMINO!' : isCompleted ? 'Entregada' : 'Buscando Ángel...'}
                                                </h3>
                                            </div>
                                            {isEnRoute && m.eta && (
                                                <div className="bg-blue-600 text-white px-3 py-1 rounded-lg text-center">
                                                    <p className="text-xs font-bold uppercase">Llega en</p>
                                                    <p className="text-xl font-black">{m.eta}m</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="p-4">
                                        <p className="text-sm font-bold text-white mb-2">{m.hospital} • <span className="font-normal text-slate-400">{m.items.length} Insumos</span></p>
                                        
                                        {/* Logs Timeline */}
                                        <div className="mt-4 border-t border-slate-700 pt-4 space-y-3">
                                            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-2">Historial de la Misión</p>
                                            {m.logs && m.logs.map((log, i) => (
                                                <div key={i} className="flex gap-3 text-xs">
                                                    <span className="text-slate-500 font-mono shrink-0">{log.time}</span>
                                                    <span className={`${i === m.logs.length-1 ? 'text-slate-200 font-bold' : 'text-slate-400'}`}>{log.msg}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>
            )}
        </div>
    </div>
  );
}

// ==========================================
// VISTA: ADMIN (APROBAR SOS, FONDOS Y WHATSAPP)
// ==========================================
function AdminView({ missions, updateMission, showToast }) {
  const pendingVerification = missions.filter(m => m.status === 'pending_verification');
  const pendingFunds = missions.filter(m => m.status === 'pending_funds');
  
  const approveSOS = (id) => { updateMission(id, { status: 'open' }, 'Verificada y Publicada por Admin'); showToast('Misión publicada en el mapa'); };
  const rejectSOS = (id) => { updateMission(id, { status: 'rejected' }, 'Rechazada por Admin'); showToast('Misión rechazada y archivada', 'error'); };
  
  const approveFunds = (id) => { updateMission(id, { status: 'funded', adminFeedback: null }, 'Zelle Enviado'); showToast('Zelle confirmado al Ángel'); };
  const rejectFunds = (id) => { updateMission(id, { status: 'active', adminFeedback: 'Monto irregular o falta info.' }, 'Fondos Rechazados (Corrección Necesaria)'); showToast('Rechazo enviado al Ángel', 'error'); };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showToast('Copiado al portapapeles');
  };

  return (
    <div className="p-4 space-y-8 pb-20">
      
      {/* 1. SOS POR VERIFICAR */}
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
                
                {/* Comunicación Admin -> Receptor */}
                <div className="mb-4">
                    <WaButton 
                        phone={m.phone} 
                        message={`WMM RESCATE:\n\nHola ${m.contactName}, recibimos tu SOS para ${m.hospital}. Te escribimos para validar tu requerimiento antes de enviar al equipo...`}
                        label="Validar vía WhatsApp"
                        className="w-full bg-slate-900 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-900/30 py-3 rounded-xl text-sm"
                    />
                </div>
                
                <div className="flex gap-2">
                  <button onClick={() => approveSOS(m.id)} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl text-sm flex justify-center items-center gap-2 shadow-lg transition-colors">
                    <CheckCircle size={18} /> APROBAR SOS
                  </button>
                  <button onClick={() => rejectSOS(m.id)} className="px-4 bg-slate-900 border border-slate-700 hover:bg-red-900/50 hover:border-red-500/50 text-slate-400 hover:text-red-400 font-bold rounded-xl transition-all" title="Rechazar SOS">
                    <XCircle size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="h-px w-full bg-slate-800"></div>

      {/* 2. ZELLES PENDIENTES */}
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
                    <div className="flex items-center justify-end gap-2 group cursor-pointer" onClick={() => copyToClipboard(m.cost)}>
                        <p className="text-4xl font-black text-white group-hover:text-emerald-400 transition-colors">${m.cost}</p>
                        <Copy size={16} className="text-slate-600 group-hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition-all"/>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-700 p-4 rounded-xl mb-4">
                  <p className="text-[10px] text-slate-400 uppercase font-bold mb-2">Enviar Zelle a:</p>
                  <div className="flex items-center justify-between bg-slate-950 p-3 rounded-lg border border-slate-800 cursor-pointer hover:border-emerald-500/50 transition-colors" onClick={() => copyToClipboard(m.angelZelle)}>
                    <span className="font-mono text-emerald-400 text-base font-bold truncate">{m.angelZelle}</span>
                    <Copy size={18} className="text-slate-500"/>
                  </div>
                  
                  {m.angelNotes && (
                    <div className="mt-4 border-t border-slate-800 pt-3">
                       <p className="text-[10px] text-amber-500 uppercase font-bold mb-1 flex items-center gap-1"><MessageSquare size={12}/> Notas del Ángel</p>
                       <p className="text-sm text-slate-300 italic bg-amber-950/20 p-2 rounded border border-amber-500/20">"{m.angelNotes}"</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                    <button onClick={() => approveFunds(m.id)} className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-4 rounded-xl flex justify-center items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.2)] transition-all">
                        <CheckSquare size={20} /> CONFIRMAR ZELLE
                    </button>
                    <button onClick={() => rejectFunds(m.id)} className="px-4 bg-slate-900 border border-slate-700 hover:bg-red-900/50 hover:border-red-500/50 text-slate-400 hover:text-red-400 font-bold rounded-xl transition-colors" title="Rechazar Monto">
                        <XCircle size={20} />
                    </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// VISTA: ÁNGEL (STEPPER + GPS + FACTURA UPLOAD)
// ==========================================
function AngelView({ missions, updateMission, showToast }) {
  const activeMission = missions.find(m => ['active', 'pending_funds', 'funded', 'en_route'].includes(m.status));
  const [costInput, setCostInput] = useState('');
  const [zelleInput, setZelleInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [showAbortConfirm, setShowAbortConfirm] = useState(false);
  
  // Fake File Upload State (Para Cierre de Misión)
  const [receiptUploaded, setReceiptUploaded] = useState(false);
  const [photoUploaded, setPhotoUploaded] = useState(false);
  
  // GPS
  const [location, setLocation] = useState(null);
  const [gpsError, setGpsError] = useState(null);

  useEffect(() => {
    if ("geolocation" in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => { setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setGpsError(null); },
        (err) => setGpsError("GPS Desactivado"),
        { enableHighAccuracy: true }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  const handleRequestFunds = (id) => {
    if (!costInput || !zelleInput) return showToast('Llena el Monto y tu Zelle', 'error');
    updateMission(id, { status: 'pending_funds', cost: costInput, angelZelle: zelleInput, angelNotes: notesInput, adminFeedback: null }, `Cotización enviada: $${costInput}`);
    showToast('Cotización enviada a Miami');
  };

  const handleCompleteMission = (id) => {
    if (!receiptUploaded || !photoUploaded) return showToast('Debes subir la factura y la foto de entrega.', 'error');
    updateMission(id, { status: 'completed' }, 'Misión Completada y Auditada');
    showToast('¡GRACIAS! Misión Cerrada con Éxito');
  };

  const abortMission = (id) => {
      updateMission(id, { status: 'open', angelName: null, cost: null, adminFeedback: null }, 'Misión abortada por el Ángel');
      setShowAbortConfirm(false);
      showToast('Misión liberada para otro Ángel');
  };

  const startRoute = (id) => {
      const eta = location && activeMission.lat ? calculateETA(calculateDistance(location.lat, location.lng, activeMission.lat, activeMission.lng)) : 25;
      updateMission(id, { status: 'en_route', eta }, `En Ruta al destino (ETA: ${eta}m)`);
      showToast('Navegación iniciada');
  };

  // --- MODO: MISIÓN ACTIVA ---
  if (activeMission) {
    const CatInfo = CATEGORIES[activeMission.category];
    const getStepStatus = (stepName) => {
        const flow = ['active', 'pending_funds', 'funded', 'en_route'];
        const currentIndex = flow.indexOf(activeMission.status);
        const stepIndex = flow.indexOf(stepName);
        if (stepIndex < currentIndex) return "bg-emerald-500 text-white"; 
        if (stepIndex === currentIndex) return "bg-amber-500 text-slate-900 font-bold ring-4 ring-amber-500/20"; 
        return "bg-slate-800 text-slate-500"; 
    };

    return (
      <div className="p-4 space-y-4 pb-20 animate-in slide-in-from-bottom flex flex-col h-full">
        
        {/* STEPPER */}
        <div className="flex justify-between items-center px-4 mb-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors ${getStepStatus('active')}`}>1</div>
            <div className={`flex-1 h-1 mx-2 rounded transition-colors ${['pending_funds', 'funded', 'en_route'].includes(activeMission.status) ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors ${getStepStatus('pending_funds')}`}>2</div>
            <div className={`flex-1 h-1 mx-2 rounded transition-colors ${['funded', 'en_route'].includes(activeMission.status) ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors ${getStepStatus('en_route')}`}>3</div>
        </div>

        {/* Cabecera Misión */}
        <div className={`${activeMission.extremeUrgency ? 'bg-red-950/80 border-red-500 ring-1 ring-red-500/50' : CatInfo.bgLight + ' border ' + CatInfo.border} rounded-2xl p-5 text-center shrink-0`}>
          <h2 className="text-xl font-black text-white">{activeMission.hospital}</h2>
          <p className="text-xs text-slate-300 mt-1 flex items-center justify-center gap-1"><MapPin size={12}/> {activeMission.address}</p>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 scrollbar-hide">
            
            {activeMission.adminFeedback && (
                <div className="bg-red-500/10 border border-red-500 p-4 rounded-xl flex gap-3 animate-pulse">
                    <AlertTriangle className="text-red-500 shrink-0 mt-1"/>
                    <div>
                        <p className="text-[10px] font-bold uppercase text-red-500 tracking-widest mb-1">Miami Rechazó el Fondo</p>
                        <p className="text-sm text-red-200">{activeMission.adminFeedback}</p>
                    </div>
                </div>
            )}

            {/* FASE 1: COTIZAR Y PEDIR FONDOS */}
            {activeMission.status === 'active' && (
            <div className="bg-slate-800 p-5 rounded-2xl border border-emerald-500/30 shadow-lg animate-in fade-in">
                <div className="mb-6 bg-slate-900 p-4 rounded-xl border border-slate-700">
                    <p className="text-[10px] text-slate-400 uppercase font-bold mb-2 tracking-widest flex items-center gap-1">Insumos Requeridos <Tooltip text="Trata de conseguir todo, pero si falta algo, anótalo en 'Notas Extras' abajo."/></p>
                    <ul className="text-sm font-mono text-slate-300 space-y-2">
                        {activeMission.items.map((it, i) => (
                            <li key={i} className="flex gap-2">
                                <input type="checkbox" className="mt-1 rounded bg-slate-800 border-slate-600"/>
                                <span>{it}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="space-y-5">
                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase">1. Monto Exacto a Pagar (USD)</label>
                        <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-xl border border-slate-700 mt-1 focus-within:border-emerald-500 transition-colors">
                            <DollarSign className="text-emerald-500 ml-2" />
                            <input type="number" value={costInput} onChange={e => setCostInput(e.target.value)} placeholder="0.00" className="w-full bg-transparent p-2 text-white font-black text-2xl outline-none" />
                        </div>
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

                <button onClick={() => handleRequestFunds(activeMission.id)} disabled={!costInput || !zelleInput} className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-lg py-5 rounded-xl disabled:opacity-50 mt-6 shadow-[0_0_15px_rgba(16,185,129,0.2)] transition-all flex justify-center items-center gap-2">
                  <Send size={20}/> ENVIAR COTIZACIÓN A MIAMI
                </button>

                {showAbortConfirm ? (
                    <div className="mt-6 bg-red-950/50 border border-red-500 p-4 rounded-xl text-center">
                        <p className="text-sm font-bold text-red-400 mb-3">¿Seguro que deseas abortar esta misión?</p>
                        <div className="flex gap-2">
                            <button onClick={() => setShowAbortConfirm(false)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-lg text-sm font-bold transition-colors">No, seguiré</button>
                            <button onClick={() => abortMission(activeMission.id)} className="flex-1 bg-red-600 hover:bg-red-500 text-white py-3 rounded-lg font-bold text-sm shadow-lg transition-colors">Sí, Soltar</button>
                        </div>
                    </div>
                ) : (
                    <button onClick={() => setShowAbortConfirm(true)} className="w-full text-slate-500 hover:text-red-400 font-bold py-4 mt-2 text-sm transition-colors">
                      Soltar Misión (Abortar)
                    </button>
                )}
            </div>
            )}

            {/* FASE 2: ESPERANDO ZELLE */}
            {activeMission.status === 'pending_funds' && (
            <div className="bg-amber-500/10 p-10 rounded-2xl text-center border border-amber-500/30 animate-in zoom-in-95">
                <Clock className="mx-auto text-amber-500 mb-6 animate-spin-slow" size={56} />
                <h3 className="text-3xl font-black text-amber-400 mb-3">Esperando Zelle</h3>
                <p className="text-slate-300 text-lg">Miami está enviando <strong>${activeMission.cost}</strong> a <strong className="text-white">{activeMission.angelZelle}</strong>.<br/><br/>No te muevas de la caja.</p>
            </div>
            )}

            {/* FASE 3: ZELLE RECIBIDO */}
            {activeMission.status === 'funded' && (
            <div className="bg-slate-800 p-6 rounded-2xl border border-blue-500/50 text-center shadow-2xl animate-in zoom-in-95">
                <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-[0_0_30px_rgba(16,185,129,0.5)]"><CheckCircle size={40} className="text-slate-950"/></div>
                <h3 className="text-3xl font-black text-white mb-2">¡Zelle Confirmado!</h3>
                <p className="text-slate-400 mb-8 text-lg">El fondo ha sido liberado por Admin. Realiza el pago en la tienda, pide tu factura y arranca.</p>
                <button onClick={() => startRoute(activeMission.id)} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black text-xl py-6 rounded-2xl shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all flex justify-center items-center gap-3">
                    <Truck size={28} /> INICIAR RUTA (GPS)
                </button>
            </div>
            )}

            {/* FASE 4: DOORDASH TRACKING & CIERRE AUDITADO */}
            {activeMission.status === 'en_route' && (
            <div className="space-y-4 animate-in fade-in zoom-in duration-500">
                <div className="bg-slate-900 h-56 rounded-2xl border border-blue-500/50 relative overflow-hidden flex flex-col justify-between p-4 shadow-inner">
                    <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(#3b82f6 1.5px, transparent 1.5px)', backgroundSize: '24px 24px'}}></div>
                    <div className="relative z-10 text-center mt-8">
                        <div className="inline-flex items-center justify-center bg-blue-500 text-white rounded-full p-4 mb-4 shadow-[0_0_20px_rgba(37,99,235,0.5)] animate-bounce">
                            <Navigation size={32} />
                        </div>
                        <div className="bg-slate-900/95 backdrop-blur px-8 py-4 rounded-2xl inline-block border border-blue-500/30 shadow-2xl">
                        {location && activeMission.lat ? (
                            <>
                            <p className="text-5xl font-black text-white">{calculateETA(calculateDistance(location.lat, location.lng, activeMission.lat, activeMission.lng))} <span className="text-2xl">MIN</span></p>
                            <p className="text-xs text-blue-400 font-bold uppercase tracking-widest mt-2">ETA CALCULADO (TRÁFICO)</p>
                            </>
                        ) : (
                            <p className="text-sm font-bold text-slate-400 p-2">Navegando... (Sin GPS)</p>
                        )}
                        </div>
                    </div>
                </div>

                {/* Comunicación Automática con Receptor */}
                <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 shadow-lg">
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-3">Receptor Verificado</p>
                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <p className="text-xl font-bold text-white">{activeMission.contactName}</p>
                            <p className="text-sm text-slate-400">{activeMission.contactRole}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <a href={`tel:${activeMission.phone}`} className="flex-1 bg-slate-900 border border-slate-700 py-3 rounded-xl font-mono text-blue-400 flex justify-center items-center gap-2 hover:bg-slate-950 transition-colors">
                            <Phone size={18}/> Llamar
                        </a>
                        <WaButton 
                            phone={activeMission.phone} 
                            message={`WMM RESCATE: ¡Hola ${activeMission.contactName}! Soy el Ángel asignado. Ya compré los insumos y voy en camino al hospital. Llego en aprox ${activeMission.eta || 20} minutos.`}
                            label="Avisar Ruta"
                            className="flex-1 bg-emerald-900/30 border border-emerald-500/50 text-emerald-400 rounded-xl"
                        />
                    </div>
                </div>

                {/* AUDITORÍA: SUBIR FOTOS */}
                <div className="bg-slate-900 p-5 rounded-2xl border border-slate-700 border-dashed">
                    <p className="text-xs text-slate-400 uppercase font-bold text-center mb-4 flex items-center justify-center gap-1">Auditoría Requerida <Tooltip text="Sube foto de la factura real y otra de ti entregando los insumos al doctor. GoFundMe lo exige."/></p>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <button onClick={() => setReceiptUploaded(!receiptUploaded)} className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${receiptUploaded ? 'bg-emerald-900/30 border-emerald-500 text-emerald-400' : 'bg-slate-800 border-slate-600 text-slate-400 hover:border-slate-400'}`}>
                            {receiptUploaded ? <CheckCircle size={24}/> : <FileText size={24}/>}
                            <span className="text-xs font-bold uppercase">{receiptUploaded ? 'Factura OK' : 'Foto Factura'}</span>
                        </button>
                        <button onClick={() => setPhotoUploaded(!photoUploaded)} className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${photoUploaded ? 'bg-emerald-900/30 border-emerald-500 text-emerald-400' : 'bg-slate-800 border-slate-600 text-slate-400 hover:border-slate-400'}`}>
                            {photoUploaded ? <CheckCircle size={24}/> : <Camera size={24}/>}
                            <span className="text-xs font-bold uppercase text-center leading-tight">{photoUploaded ? 'Entrega OK' : 'Foto Entrega'}</span>
                        </button>
                    </div>

                    <button onClick={() => handleCompleteMission(activeMission.id)} className={`w-full font-black text-lg py-5 rounded-xl flex justify-center items-center gap-2 transition-all ${receiptUploaded && photoUploaded ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}>
                        <UploadCloud size={24} /> FINALIZAR MISIÓN
                    </button>
                </div>
            </div>
            )}
        </div>
      </div>
    );
  }

  // --- MODO: FEED GENERAL ---
  const openMissions = missions.filter(m => m.status === 'open');

  return (
    <div className="p-4 space-y-5 pb-20">
      {!location && (
        <div className="bg-slate-900 border border-slate-700 p-3 rounded-xl text-xs text-slate-400 flex justify-between items-center shadow-inner">
          <p className="flex items-center gap-2"><Map className="text-blue-400" size={16}/> GPS Apagado</p>
          <button onClick={() => setLocation({lat: 10.48, lng: -66.90})} className="bg-slate-800 border border-slate-600 px-3 py-1.5 rounded-lg text-white font-bold hover:bg-slate-700 transition-colors">Simular CCS</button>
        </div>
      )}

      {openMissions.length === 0 ? (
        <div className="text-center text-slate-500 p-10 bg-slate-900 border border-slate-800 rounded-2xl border-dashed">
            <CheckCircle className="mx-auto mb-3 opacity-30" size={48}/>
            <p>El mapa está despejado.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {openMissions.map(m => {
            const CatInfo = CATEGORIES[m.category];
            let distDisplay = null;
            if (location && m.lat) distDisplay = `${calculateDistance(location.lat, location.lng, m.lat, m.lng).toFixed(1)} km`;

            return (
              <div key={m.id} className={`${m.extremeUrgency ? 'bg-red-950/40 border-red-500 ring-1 ring-red-500/50' : 'bg-slate-800 border-slate-700'} rounded-2xl p-5 border shadow-lg relative transition-all hover:scale-[1.01]`}>
                <div className="flex justify-between items-start mb-3">
                  <span className={`text-[10px] font-bold px-3 py-1.5 rounded-lg flex gap-1.5 uppercase tracking-widest ${CatInfo.bgLight} ${CatInfo.textColor}`}>
                    <CatInfo.icon size={14} /> {CatInfo.label.split('/')[0]}
                  </span>
                  {distDisplay && <span className="text-[10px] bg-slate-900 text-blue-400 border border-blue-500/30 px-3 py-1.5 rounded-lg flex items-center gap-1 font-mono font-bold shadow-inner"><MapPin size={12}/> {distDisplay}</span>}
                </div>
                
                <h3 className={`text-xl font-bold mb-1 leading-tight ${m.extremeUrgency ? 'text-red-400' : 'text-white'}`}>{m.hospital}</h3>
                <p className="text-xs text-slate-400 mb-4">{m.address}</p>
                
                {m.extremeUrgency && <div className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded inline-flex items-center gap-1 mb-4 uppercase animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]"><Siren size={12}/> Prioridad Absoluta</div>}
                
                <button onClick={() => { updateMission(m.id, { status: 'active', angelName: 'Tú' }, 'Misión Tomada por un Ángel'); showToast('Misión Asignada a ti'); }} className={`w-full ${m.extremeUrgency ? 'bg-red-600 text-white hover:bg-red-500' : CatInfo.color + ' text-slate-950 hover:brightness-110'} font-black text-lg py-4 rounded-xl shadow-lg transition-all flex justify-center items-center gap-2`}>
                  TOMAR MISIÓN <ChevronRight size={20}/>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}