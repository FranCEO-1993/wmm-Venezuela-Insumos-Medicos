'use client';
import { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { MapPin, AlertTriangle, Search, Store } from 'lucide-react';
import type { Mission, MissionStatus, ViewProps } from '@/lib/types';
import { usePersistedString } from '@/hooks/usePersistedState';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useTabBadge } from '@/hooks/useTabBadge';
import { useMissions } from '@/hooks/useMissions';
import { claimMissionAction } from '@/lib/actions/angel-actions';
import { calculateDistance, getSmartSupplierMatches, type SupplierMatchScore } from '@/lib/utils';
import { OpenMissionCard, MissionHistoryCard } from '@/components/dashboard/angel/mission-cards';
import ActiveMissionWorkflow from '@/components/dashboard/angel/ActiveMissionWorkflow';
import SupplierNearby from '@/components/dashboard/angel/supplier-nearby';
import { SUPPLIERS } from '@/lib/suppliers';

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

import { supabase } from '@/lib/supabase/client';

export default function AngelView({ showToast }: ViewProps) {
  const [user, setUser] = useState<any>(null);
  const { missions, updateMission, loading } = useMissions({
    userRole: 'angel',
    userId: user?.id,
  });

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setUser(session.user);
      }
    };
    fetchUser();
  }, []);

  const [tab, setTab] = useState<'open' | 'my_missions' | 'suppliers'>('open');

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
    missions.filter(m => m.angelName === angelName && m.angelName)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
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

  // Smart supplier matches per open mission — computed AFTER openMissions is defined
  const smartMatchesByMission = useMemo(() => {
    if (!location) return {};
    const matches: Record<string, SupplierMatchScore[]> = {};
    openMissions.forEach(mission => {
      const missionItems = mission.items.map(i => i.name);
      const missionCoords = (mission.lat && mission.lng) ? { lat: mission.lat, lng: mission.lng } : undefined;
      matches[mission.id] = getSmartSupplierMatches(
        missionItems,
        location.lat,
        location.lng,
        missionCoords?.lat,
        missionCoords?.lng,
        SUPPLIERS,
        5
      );
    });
    return matches;
  }, [openMissions, location]);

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
      const result = await claimMissionAction({
        missionId,
        angelName: name,
        angelPhone: angelPhone || null,
      });

      if (result.success && result.data) {
        // Optimistic update for instant feedback
        updateMission(missionId, { 
          status: 'angel_assigned', 
          angelName: name, 
          angel_phone: angelPhone || null, 
          angel_assigned_at: new Date().toISOString() 
        }, `Misión Tomada por ${name}`);
        showToast('Misión Asignada a ti. Espera el acuse de recibo del Doctor.');
      } else {
        showToast(result.error || 'Misión ya fue tomada por otro Ángel', 'error');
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
                smartMatches={smartMatchesByMission[mission.id] || []}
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
                <p className="text-sm text-slate-500">Toma una misión de la pestaña 'Misiones Abiertas'.</p>
              </div>
            )}
            {angelMissions.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mb-4">
                {[
                  { label: 'Activas', count: angelMissions.filter(m => ['angel_assigned','active','pending_funds','funded','en_route'].includes(m.status)), color: 'text-blue-600 bg-blue-50' },
                  { label: 'Completadas', count: angelMissions.filter(m => m.status === 'completed' || m.status === 'delivery_confirmed'), color: 'text-emerald-600 bg-emerald-50' },
                  { label: 'Rechazadas', count: angelMissions.filter(m => m.status === 'rejected'), color: 'text-red-600 bg-red-50' },
                  { label: 'Total', count: angelMissions, color: 'text-slate-600 bg-slate-100' },
                ].map(s => (
                  <div key={s.label} className={`${s.color} rounded-xl text-center py-3`}>
                    <p className="text-xl font-black">{s.count.length}</p>
                    <p className="text-[10px] font-bold uppercase tracking-wider opacity-75">{s.label}</p>
                  </div>
                ))}
              </div>
            )}
            {angelMissions.map(mission => <MissionHistoryCard key={mission.id} mission={mission} />)}
          </>
        )}
        
        {tab === 'suppliers' && (
          <SupplierNearby
            location={location}
            onSelect={(name) => {
              showToast(`Proveedor seleccionado: ${name}`);
            }}
          />
        )}
      </div>
    </div>
  );
}
