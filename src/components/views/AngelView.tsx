'use client';
import { useMemo, useState, useEffect, useRef } from 'react';
import { MapPin, AlertTriangle, Search } from 'lucide-react';
import type { Mission, MissionStatus, ViewProps } from '@/lib/types';
import { usePersistedString } from '@/hooks/usePersistedState';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useTabBadge } from '@/hooks/useTabBadge';
import { useMissions } from '@/hooks/useMissions';
import { claimMission } from '@/lib/services/rpc-service';
import { calculateDistance } from '@/lib/utils';
import { OpenMissionCard } from '@/components/dashboard/angel/mission-cards';
import ActiveMissionWorkflow from '@/components/dashboard/angel/ActiveMissionWorkflow';

interface Coords { lat: number; lng: number; }

const tabClass = (active: boolean) =>
  'flex-1 py-3.5 text-sm font-bold transition-all border-b-2 ' + (active ? 'text-teal-600 border-teal-500' : 'text-slate-400 border-transparent hover:text-slate-600');

export default function AngelView({ showToast }: ViewProps) {
  const { missions, updateMission, loading } = useMissions();
  const [tab, setTab] = useState<'open' | 'my_missions'>('open');
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  const [rawLocation, setRawLocation] = useState<Coords | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [angelName, setAngelName] = usePersistedString('wmm_angel_name', '');
  const [angelPhone, setAngelPhone] = usePersistedString('wmm_angel_phone', '');
  const [zelleInput, setZelleInput] = usePersistedString('wmm_angel_zelle', '');

  const location = useDebouncedValue(rawLocation, 2000);

  const saveAngelName = (n: string) => setAngelName(n);
  const saveAngelPhone = (p: string) => setAngelPhone(p);
  const saveZelle = (z: string) => setZelleInput(z);

  useEffect(() => {
    if ("geolocation" in navigator) {
      const watchId = navigator.geolocation.watchPosition(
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
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    } else {
      setGpsError("GPS no soportado en este dispositivo");
    }
  }, []);

  const activeMission = useMemo(() => missions.find(m => (['angel_assigned', 'active', 'pending_funds', 'funded', 'en_route'] as MissionStatus[]).includes(m.status)), [missions]);

  const angelMissions = useMemo(() => 
    missions.filter(m => m.angelName === angelName && m.angelName),
  [missions, angelName]);

  const priorityWeight = (p: string): number => {
    if (p === 'high') return 3;
    if (p === 'medium') return 2;
    return 1; // low
  };

  const openMissions = useMemo(() => {
    return missions
      .filter(m => m.status === 'open')
      .sort((a, b) => {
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
  }, [missions, location]);

  const initialMissionIdsRef = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (!initialMissionIdsRef.current && openMissions.length > 0) {
      initialMissionIdsRef.current = new Set(openMissions.map(m => m.id));
    }
  }, [openMissions]);

  useTabBadge(openMissions.length, 'angel');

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
  
  if (loading && !activeMission) {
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

  // --- Default view: No active mission, show open missions ---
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
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <MapPin size={16} className={location ? 'text-teal-500' : 'text-slate-400'} />
          <span>{location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Obteniendo GPS...'}</span>
          {gpsError && <span className="font-bold text-red-500 bg-red-100 px-2 py-1 rounded-md">{gpsError}</span>}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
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
                      smartMatches={[]}
                      isNew={initialMissionIdsRef.current ? !initialMissionIdsRef.current.has(mission.id) : false}
                      loadingAction={loadingAction}
                      angelName={angelName}
                      handleTakeMission={handleTakeMission}
                      showToast={showToast}
                    />
        ))}
      </div>
    </div>
  );
}