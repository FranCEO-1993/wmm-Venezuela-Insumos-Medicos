'use client';
import { useMemo, useState, useEffect, useRef, useCallback, memo } from 'react';
import { MapPin, Search, Store, X, MessageSquareText } from 'lucide-react';
import type { Mission, MissionStatus, ViewProps } from '@/lib/types';
import { SUPPLIERS } from '@/lib/suppliers';
import { usePersistedString } from '@/hooks/usePersistedState';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useTabBadge } from '@/hooks/useTabBadge';
import { useMissions } from '@/hooks/useMissions';
import { claimMission } from '@/lib/services/rpc-service';
import { calculateDistance, generateWaLink, generateSupplierAvailabilityLink, mapsDirectionsUrl, findNearestN, findNearest, isSupplierOpenNow } from '@/lib/utils';
import WaButton from '@/components/ui/WaButton';
import { OpenMissionCard, MissionHistoryCard } from '@/components/dashboard/angel/mission-cards';
import ActiveMissionWorkflow from '@/components/dashboard/angel/ActiveMissionWorkflow';
import { VirtualizedList } from '@/components/ui/VirtualizedList';

interface Coords { lat: number; lng: number; }

const tabClass = (active: boolean) =>
  'flex-1 py-3.5 text-sm font-bold transition-all border-b-2 ' + (active ? 'text-teal-600 border-teal-500' : 'text-slate-400 border-transparent hover:text-slate-600');

function MissionCardSkeleton() {
  return (
    <div className="bg-white border-slate-200 rounded-2xl p-5 border shadow-sm">
      <div className="flex justify-between items-start mb-3">
        <div className="h-6 w-24 bg-slate-100 rounded-lg"></div>
        <div className="h-6 w-20 bg-slate-100 rounded-lg"></div>
      </div>
      <div className="h-7 w-2/3 bg-slate-200 rounded mb-2"></div>
      <div className="h-4 w-full bg-slate-100 rounded mb-4"></div>
      <div className="flex gap-2">
        <div className="h-14 flex-1 bg-slate-200 rounded-xl"></div>
        <div className="h-14 w-28 bg-slate-100 rounded-xl"></div>
      </div>
    </div>
  );
}

const SupplierCard = memo(({ supplier }: { supplier: typeof SUPPLIERS[0] }) => {
  const openNow = isSupplierOpenNow(supplier.hours);
  return (
  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
    <div className="flex items-center mb-2">
      <Store className="w-5 h-5 text-slate-500 mr-3" />
      <h3 className="font-bold text-slate-800">{supplier.name}</h3>
      {openNow ? (
        <span className="ml-auto flex items-center gap-1 text-[10px] bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
          Abierto
        </span>
      ) : (
        <span className="ml-auto text-[10px] bg-slate-100 text-slate-400 font-medium px-2 py-0.5 rounded-full">
          {supplier.hours === '24h' ? '24h' : supplier.hours === 'business' ? 'Horario comercial' : ''}
        </span>
      )}
    </div>
    <p className="text-sm text-slate-600 pl-8">{supplier.address}</p>
    {supplier.phone && (
      <p className="text-sm text-slate-600 pl-8 mt-1">{supplier.phone}</p>
    )}
    <div className="flex gap-2 mt-3 pl-8">
      {supplier.phone && (
        <WaButton
          phone={supplier.phone}
          message="Hola, ¿tienen disponibilidad de insumos médicos?"
          label="WhatsApp"
          className="flex-1 bg-green-50 border border-green-200 text-green-700 hover:bg-green-100 rounded-lg px-3 py-2 text-xs"
        />
      )}
      {supplier.lat && supplier.lng && (
        <a
          href={mapsDirectionsUrl(supplier.lat, supplier.lng)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 rounded-lg px-3 py-2 text-xs flex items-center justify-center gap-1.5 font-bold transition-all"
        >
          <MapPin size={14} /> Direcciones
        </a>
      )}
    </div>
  </div>
)});

export default function AngelView({ showToast }: ViewProps) {
  const { missions, updateMission, loading } = useMissions();
  const [tab, setTab] = useState<'open' | 'my_missions' | 'suppliers'>('open');
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [supplierSearch, setSupplierSearch] = useState('');

  const [rawLocation, setRawLocation] = useState<Coords | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [angelName, setAngelName] = usePersistedString('wmm_angel_name', '');
  const [angelPhone, setAngelPhone] = usePersistedString('wmm_angel_phone', '');
  const [zelleInput, setZelleInput] = usePersistedString('wmm_angel_zelle', '');

  const location = useDebouncedValue(rawLocation, 2000);
  const debouncedSupplierSearch = useDebouncedValue(supplierSearch, 300);

  const saveAngelName = (n: string) => setAngelName(n);
  const saveAngelPhone = (p: string) => setAngelPhone(p);
  const saveZelle = (z: string) => setZelleInput(z);

  useEffect(() => {
      if (!("geolocation" in navigator)) {
        setGpsError("GPS no soportado en este dispositivo");
        return;
      }

      // Use getCurrentPosition with periodic refresh instead of continuous
      // watchPosition to save battery and avoid wake locks on mobile.
      // Only fetch GPS when tab is visible and on 'open' tab (where distance sorting matters).
      let intervalId: ReturnType<typeof setInterval> | null = null;
      let isVisible = !document.hidden;

      const fetchPosition = () => {
        // Skip if tab is hidden (Page Visibility API)
        if (document.hidden) return;
      
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const newLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            setRawLocation(newLocation);
            setGpsError(null);
          },
          (err) => {
            if (err.code === 1) setGpsError("GPS: Permiso denegado");
            else if (err.code === 2) setGpsError("GPS: Posición no disponible");
            else if (err.code === 3) setGpsError("GPS: Timeout");
            else setGpsError("GPS Desactivado");
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 10000 }
        );
      };

      // Initial fetch
      fetchPosition();

      // Listen for visibility changes to pause/resume GPS polling
      const handleVisibilityChange = () => {
        isVisible = !document.hidden;
        if (isVisible) fetchPosition(); // Immediate fetch when tab becomes visible
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);

      // Refresh GPS every 60s ONLY when tab is visible and on 'open' tab
      // On other tabs, we don't need fresh GPS as frequently
      intervalId = setInterval(() => {
        if (!document.hidden && tab === 'open') {
          fetchPosition();
        }
      }, 60000);

      return () => {
        if (intervalId) clearInterval(intervalId);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }, [tab]); // Re-run when tab changes to adjust polling strategy

  const activeMission = useMemo(() => missions.find(m => (['angel_assigned', 'active', 'pending_funds', 'funded', 'en_route'] as MissionStatus[]).includes(m.status)), [missions]);

  const angelMissions = useMemo(() =>
    missions.filter(m => m.angelName === angelName && m.angelName)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
  [missions, angelName]);

  const priorityWeight = (p: string): number => {
    if (p === 'high') return 3;
    if (p === 'medium') return 2;
    return 1; // low
  };

  const [missionSearch, setMissionSearch] = useState('');
    const debouncedMissionSearch = useDebouncedValue(missionSearch, 300);

    const openMissions = useMemo(() => {
      const filtered = missions.filter(m => {
        if (m.status !== 'open') return false;
        if (!debouncedMissionSearch.trim()) return true;
        const q = debouncedMissionSearch.toLowerCase();
        return (
          (m.items.map(i => i.name).join(' ').toLowerCase().includes(q)) ||
                  (m.doctor?.full_name || '').toLowerCase().includes(q) ||
                  (m.hospital || '').toLowerCase().includes(q)
        );
      });

      return filtered.sort((a, b) => {
          if (a.extremeUrgency !== b.extremeUrgency) return a.extremeUrgency ? -1 : 1;
          const pwA = priorityWeight(a.priority);
          const pwB = priorityWeight(b.priority);
          if (pwA !== pwB) return pwB - pwA;
          if (location && a.lat != null && a.lng != null && b.lat != null && b.lng != null) {
            const distA = calculateDistance(location.lat, location.lng, a.lat, a.lng);
            const distB = calculateDistance(location.lat, location.lng, b.lat, b.lng);
            return distA - distB;
          }
          return 0;
        });
    }, [missions, location, debouncedMissionSearch]);

  // Pre-compute nearest verified suppliers once for all open missions (perf optimization)
  const nearestVerifiedSuppliers = useMemo(() => {
    if (!location) return [];
    return findNearestN(location.lat, location.lng, SUPPLIERS.filter(s => s.is_verified), 3);
  }, [location]);

  const filteredSuppliers = useMemo(() => {
      if (!debouncedSupplierSearch.trim()) return SUPPLIERS;
      const q = debouncedSupplierSearch.toLowerCase();
      return SUPPLIERS.filter(s =>
        s.name.toLowerCase().includes(q) ||
        (s.chain || '').toLowerCase().includes(q) ||
        (s.address || '').toLowerCase().includes(q) ||
        (s.phone || '').includes(q)
      );
    }, [debouncedSupplierSearch]);

  const initialMissionIdsRef = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (!initialMissionIdsRef.current && openMissions.length > 0) {
      initialMissionIdsRef.current = new Set(openMissions.map(m => m.id));
    }
  }, [openMissions]);

  useTabBadge(openMissions.length, 'angel');

  const handleTakeMission = useCallback(async (missionId: string) => {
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
  }, [loadingAction, angelName, angelPhone, updateMission, showToast]);

  if (loading && missions.length === 0) {
    return (
      <div className="p-4 space-y-4 animate-pulse">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="h-4 bg-slate-100 rounded w-1/3 mb-2"></div>
          <div className="h-6 bg-slate-100 rounded w-1/2"></div>
        </div>
        {[1,2,3].map(i => <MissionCardSkeleton key={i} />)}
        <p className="text-center text-xs text-slate-400">Cargando misiones...</p>
      </div>
    );
  }

  // *** UX IMPROVEMENT: If an angel has an active mission, show ONLY the workflow for it. ***
  if (activeMission) {
    return (
      <div className="p-4 space-y-4 pb-20 flex flex-col h-full">
         <ActiveMissionWorkflow
            mission={activeMission}
            angelName={angelName}
            angelPhone={angelPhone}
            zelle={zelleInput}
            location={location}
            updateMission={updateMission}
            showToast={showToast}
            saveZelle={saveZelle}
        />
      </div>
    );
  }

  // --- Default view: No active mission, show tabs ---
  return (
    <div className="h-full flex flex-col">
      <div className="shrink-0 p-4 pb-0 bg-white z-10">
        {!angelName && (
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl mb-4">
            <h3 className="text-sm font-bold text-blue-700 mb-2">¡Bienvenido, Ángel!</h3>
            <p className="text-xs text-blue-600 mb-3">Para tomar misiones, por favor dinos tu nombre. Se compartirá con los doctores.</p>
            <input type="text" placeholder="Tu Nombre y Apellido" onChange={e => saveAngelName(e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
          </div>
        )}
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-4">
          <MapPin size={16} className={location ? 'text-teal-500' : 'text-slate-400'} />
          <span>{location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Obteniendo GPS...'}</span>
          {gpsError && <span className="font-bold text-red-500 bg-red-100 px-2 py-1 rounded-md">{gpsError}</span>}
        </div>

        <div className="border-b border-slate-200">
          <nav className="-mb-px flex text-center" aria-label="Tabs">
            <button className={tabClass(tab === 'open')} onClick={() => setTab('open')}>Misiones Abiertas</button>
            <button className={tabClass(tab === 'my_missions')} onClick={() => setTab('my_missions')}>Mis Misiones</button>
            <button className={tabClass(tab === 'suppliers')} onClick={() => setTab('suppliers')}>Proveedores</button>
          </nav>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {tab === 'open' && (
                  <>
                    <div className="relative mb-3">
                      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={missionSearch}
                        onChange={e => setMissionSearch(e.target.value)}
                        placeholder="Buscar por título, doctor, hospital..."
                        className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors"
                      />
                      {missionSearch && (
                        <button onClick={() => setMissionSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5" aria-label="Limpiar búsqueda">
                          <X size={14} />
                        </button>
                      )}
                    </div>
                    {openMissions.length > 0 && location && (
                      <div className="mb-4 p-4 bg-teal-50 border border-teal-200 rounded-xl shadow-sm">
                        <h3 className="text-sm font-bold text-teal-700 mb-2">Misión Sugerida (Más Cercana y Urgente)</h3>
                        <OpenMissionCard
                          mission={openMissions[0]}
                  location={location}
                  smartMatches={nearestVerifiedSuppliers}
                  isNew={false}
                  loadingAction={loadingAction}
                  angelName={angelName}
                  handleTakeMission={handleTakeMission}
                  showToast={showToast}
                />
              </div>
            )}
            {openMissions.length === 0 && !loading && (
              <div className="pt-20 text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4"><Search className="text-slate-400" /></div>
                <h3 className="text-lg font-bold text-slate-700">No hay misiones disponibles</h3>
                <p className="text-sm text-slate-500">Vuelve a revisar más tarde. ¡Gracias por tu disposición!</p>
              </div>
            )}
            {openMissions.map((mission) => (
              <OpenMissionCard
                key={mission.id}
                mission={mission}
                location={location}
                smartMatches={nearestVerifiedSuppliers}
                isNew={initialMissionIdsRef.current ? !initialMissionIdsRef.current.has(mission.id) : false}
                loadingAction={loadingAction}
                angelName={angelName}
                handleTakeMission={handleTakeMission}
                showToast={showToast}
              />
            ))}
          </>
        )}

        {tab === 'my_missions' && (
          <>
            {angelMissions.length === 0 && (
               <div className="pt-20 text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4"><Search className="text-slate-400" /></div>
                <h3 className="text-lg font-bold text-slate-700">No tienes misiones</h3>
                <p className="text-sm text-slate-500">Toma una misión de la pestaña "Misiones Abiertas".</p>
              </div>
            )}
            {angelMissions.map(mission => <MissionHistoryCard key={mission.id} mission={mission} />)}
          </>
        )}

        {tab === 'suppliers' && (
          <>
            <div className="relative mb-3">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={supplierSearch}
                onChange={e => setSupplierSearch(e.target.value)}
                placeholder="Buscar farmacia, cadena, dirección..."
                className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors"
              />
              {supplierSearch && (
                <button onClick={() => setSupplierSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5" aria-label="Limpiar búsqueda">
                  <X size={14} />
                </button>
              )}
            </div>
            {/* Quick access: Nearest 24h Pharmacy */}
            {location && (
              <div className="mb-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <div className="bg-emerald-500 text-white rounded-lg p-2"><Store size={16} /></div>
                  <h4 className="text-sm font-bold text-emerald-700">Acceso rápido: Farmacia 24h más cercana</h4>
                </div>
                <p className="text-xs text-emerald-600 mb-2">La farmacia 24h verificada más cerca de tu ubicación GPS actual</p>
                <button
                  onClick={() => {
                    const pharmacies24h = SUPPLIERS.filter(s => s.is_verified && s.hours === '24h' && s.lat && s.lng && s.phone);
                    const nearest = findNearest(location.lat, location.lng, pharmacies24h);
                    if (nearest) {
                      const waLink = generateWaLink(nearest.point.phone!, `Hola, soy un Ángel de WMM Rescate. ¿Tienen stock de emergencia disponible 24h?`);
                      window.open(waLink, '_blank');
                    }
                  }}
                  className="w-full bg-emerald-500 text-white font-bold py-2 rounded-lg hover:bg-emerald-600 transition-colors flex items-center justify-center gap-2"
                >
                  <MessageSquareText size={16} /> WhatsApp Farmacia 24h más cercana
                </button>
              </div>
            )}
            {filteredSuppliers.length === 0 ? (
              <div className="pt-10 text-center">
                <Store className="mx-auto text-slate-300 mb-3" size={32} />
                <p className="text-sm text-slate-500 font-bold">Sin resultados</p>
                <p className="text-xs text-slate-400">No se encontraron proveedores con "{supplierSearch}"</p>
              </div>
            ) : (
              <>
                <p className="text-xs text-slate-400 mb-3">{filteredSuppliers.length} proveedores encontrados</p>
                <VirtualizedList
                  items={filteredSuppliers}
                  renderItem={(supplier) => <SupplierCard supplier={supplier} />}
                  itemHeight={140}
                  containerHeight={400}
                  itemKey={(supplier) => supplier.name}
                />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}