'use client';
import React, { memo, useMemo, useState } from 'react';
import { MapPin, Siren, ChevronRight, CheckCircle, Activity, PartyPopper,
  MessageSquareText, Clipboard, Store, Target, Zap, AlertTriangle } from 'lucide-react';
import Tooltip from '@/components/ui/Tooltip';
import ShareMission from '@/components/ui/ShareMission';
import { CATEGORIES } from '@/lib/constants';
import { calculateDistance, cn, getSmartSupplierMatches, type SupplierMatchScore, findNearestN, generateWaLink } from '@/lib/utils';
import { missionRefId } from '@/lib/helpers';
import { SUPPLIERS } from '@/lib/suppliers';
import type { Mission, MissionStatus } from '@/lib/types';
import type { Supplier } from '@/lib/types';
import WaButton from '@/components/ui/WaButton';

// ── Open Mission Card (missions an Angel can take) ──

interface OpenMissionCardProps {
  mission: Mission;
  location: { lat: number; lng: number } | null;
  smartMatches: { point: Supplier; distanceKm: number }[];
  isNew: boolean;
  loadingAction: string | null;
  angelName: string;
  handleTakeMission: (id: string) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export const OpenMissionCard = memo(function OpenMissionCard({
  mission: m,
  location,
  smartMatches,
  isNew,
  loadingAction,
  angelName,
  handleTakeMission,
  showToast,
}: OpenMissionCardProps) {
  const CatInfo = CATEGORIES[m.category];
  let distDisplay: string | null = null;
  if (location && m.lat != null && m.lng != null) {
    distDisplay = `${calculateDistance(location.lat, location.lng, m.lat, m.lng).toFixed(1)} km`;
  }

  // Extract item names for smart matching
  const missionItemNames = m.items.map(item => item.name);

  // Compute smart supplier matches based on mission items + angel location
  // Uses the imported SUPPLIERS database with intelligent matching
  const smartSupplierMatches = React.useMemo(() => {
    if (!location) return [];
    return getSmartSupplierMatches(
          missionItemNames,
          location.lat,
          location.lng,
          m.lat ?? undefined,
          m.lng ?? undefined,
          SUPPLIERS as Supplier[]
        );
  }, [location, missionItemNames, m.lat, m.lng]);

  // Combine parent-provided smartMatches (nearest verified) with our smart matches
  // Priority: smart matches (item-aware) first, then nearest verified
  const combinedMatches = React.useMemo(() => {
    const seen = new Set<string>();
    const matches: { point: Supplier; distanceKm: number; matchScore?: number; reasons?: string[] }[] = [];
    
    // Add smart matches first (they have matchScore and reasons)
    for (const sm of smartSupplierMatches) {
      if (!seen.has(sm.supplier.name)) {
        seen.add(sm.supplier.name);
        matches.push({
          point: sm.supplier,
          distanceKm: sm.distanceKm,
          matchScore: sm.matchScore,
          reasons: sm.reasons
        });
      }
    }
    
    // Add nearest verified from parent (fallback)
    for (const match of smartMatches) {
      if (!seen.has(match.point.name)) {
        seen.add(match.point.name);
        matches.push({ point: match.point, distanceKm: match.distanceKm });
      }
    }
    
    return matches.slice(0, 5); // Top 5 total
  }, [smartMatches, smartSupplierMatches]);

  // Smart Supplier Match preview - shows top 3 when angel has location
  // This is the key UX feature: preview best suppliers before claiming
  const showSmartPreview = location && smartSupplierMatches.length > 0;

  return (
    <div
      key={m.id}
      className={cn(
        'rounded-2xl p-5 border shadow-sm relative transition-all hover:shadow-md',
        m.extremeUrgency
          ? 'bg-red-50 border-red-300 ring-1 ring-red-500/15'
          : 'bg-white border-slate-200'
      )}
    >
      <p className="text-[9px] text-slate-400 font-mono tracking-wider mb-1">{missionRefId(m.id)}</p>
      <div className="flex justify-between items-start mb-3">
        <span
          className={`text-[10px] font-bold px-3 py-1.5 rounded-lg flex gap-1.5 uppercase tracking-widest items-center ${CatInfo.bgLight} ${CatInfo.textColor}`}
        >
          <CatInfo.icon size={14} /> {CatInfo.label.split('/')[0]}
        </span>
        <div className="flex items-center gap-1.5">
          {isNew && (
            <span className="text-[9px] bg-teal-500 text-white font-black px-2 py-1 rounded-md animate-pulse shadow-sm">
              NUEVA
            </span>
          )}
          {distDisplay && (
            <span className="text-[10px] bg-blue-50 text-blue-600 border border-blue-200 px-3 py-1.5 rounded-lg flex items-center gap-1 font-mono font-bold">
              <MapPin size={12} /> {distDisplay}
            </span>
          )}
        </div>
      </div>
      <h3
        className={cn(
          'text-xl font-bold mb-1 leading-tight',
          m.extremeUrgency ? 'text-red-600' : 'text-slate-900'
        )}
      >
        {m.hospital}
      </h3>
      <p className="text-xs text-slate-500 mb-4">{m.address}</p>
      {m.extremeUrgency && (
        <div className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded inline-flex items-center gap-1 mb-4 uppercase animate-pulse shadow-sm">
          <Siren size={12} /> Prioridad Absoluta
        </div>
      )}

      {/* Smart Supplier Match Preview - KEY UX FEATURE */}
      {/* Shows top 3 suppliers matched to mission items BEFORE angel claims the mission */}
      {showSmartPreview && (
        <div className="mb-4 p-4 bg-violet-50 border border-violet-200 rounded-xl shadow-sm" role="region" aria-label="Proveedores inteligentes sugeridos para esta misión">
          <div className="flex items-center gap-2 mb-3">
            <div className="bg-violet-500 text-white rounded-lg p-2"><Target size={16} /></div>
            <h4 className="text-sm font-bold text-violet-700">Coincidencia Inteligente — Top 3 para esta misión</h4>
          </div>
          <p className="text-xs text-violet-600 mb-3">Basado en especialización médica, distancia y verificación. Un toque = WhatsApp listo.</p>
          <div className="grid grid-cols-1 gap-2">
            {smartSupplierMatches.slice(0, 3).map((match, i) => {
              const supplier = match.supplier;
              const waLink = supplier.phone ? generateWaLink(
                supplier.phone,
                `Hola, soy un Ángel de WMM Rescate. ¿Tienen disponibilidad de: ${missionItemNames.join(', ')}?`
              ) : null;
              return (
                <a
                  key={supplier.name}
                  href={waLink || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={waLink 
                    ? "flex items-center gap-3 bg-white border border-violet-200 rounded-lg p-3 hover:border-violet-300 hover:bg-violet-50 transition-colors" 
                    : "opacity-50 pointer-events-none"}
                  aria-label={waLink ? `WhatsApp a ${supplier.name}` : `Sin teléfono: ${supplier.name}`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0 ${
                    i === 0 ? 'bg-violet-500' : i === 1 ? 'bg-blue-500' : 'bg-teal-500'
                  }`}>
                    #{i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{supplier.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{supplier.address}</p>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      {supplier.is_verified && (
                        <span className="text-[9px] bg-emerald-100 text-emerald-700 font-bold px-1.5 py-0.5 rounded">Verificado</span>
                      )}
                      <span className="text-[9px] bg-slate-100 text-slate-600 font-bold px-1.5 py-0.5 rounded">
                        {match.distanceKm.toFixed(1)} km
                                              </span>
                                              <span className="text-[9px] bg-violet-100 text-violet-700 font-bold px-1.5 py-0.5 rounded">
                                                Score: {match.matchScore}%
                                              </span>
                                              {match.matchedSpecializations?.length && (
                                                <span className="text-[9px] bg-blue-50 text-blue-700 font-bold px-1.5 py-0.5 rounded">
                                                  {match.matchedSpecializations[0]}
                                                </span>
                                              )}
                                            </div>
                                          </div>
                                          {waLink && (
                                            <div className="flex items-center justify-center">
                                              <MessageSquareText size={20} className="text-green-500" />
                                            </div>
                                          )}
                                        </a>
                                      );})}
                                  </div>
                                </div>
                              )}

                              {/* Fallback: nearest verified suppliers (original behavior) */}
                              {!showSmartPreview && combinedMatches.length > 0 && (
                                <div className="mb-4">
                                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-2 flex items-center gap-1">
                                    <Store size={12} /> Proveedores sugeridos
                                    {combinedMatches.some(m => m.matchScore !== undefined) && (
                                      <span className="text-[9px] bg-violet-100 text-violet-700 px-1.5 py-0.5 rounded">IA</span>
                                    )}
                                  </p>
                                  <div className="space-y-1.5">
                                    {combinedMatches.slice(0, 3).map((match) => (
                                      <div key={match.point.name} className="flex items-center justify-between bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
                                        <div className="min-w-0 flex-1">
                                          <p className="text-xs font-bold text-teal-800 truncate">{match.point.name}</p>
                                          <p className="text-[10px] text-teal-600">{match.distanceKm.toFixed(1)} km</p>
                                          {match.matchScore !== undefined && (
                                            <div className="flex items-center gap-1 mt-1">
                                              <span className="text-[9px] bg-violet-100 text-violet-700 px-1.5 py-0.5 rounded font-bold">
                                                Match: {match.matchScore}%
                                              </span>
                                              {match.reasons && match.reasons.length > 0 && (
                                                                          <Tooltip text={match.reasons.join('; ')} style="help" />
                                                                        )}
                                            </div>
                                          )}
                                        </div>
                                        {match.point.phone && (
                                          <WaButton
                                            phone={match.point.phone}
                                            message={`Hola, soy un Ángel de WMM Rescate. ¿Tienen disponibilidad de: ${missionItemNames.join(', ')}?`}
                                            label="Contactar"
                                            className="bg-green-500 border border-green-600 text-white hover:bg-green-600 rounded-lg px-2.5 py-1 text-[10px] gap-1 shrink-0 ml-2"
                                          />
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* HIGH-IMPACT FEATURE: Quick Stock Check - One tap to WhatsApp top 3 suppliers */}
                              {showSmartPreview && smartSupplierMatches.length > 0 && (
                                <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                                  <p className="text-xs font-bold text-emerald-700 mb-2 flex items-center gap-1">
                                    <Zap size={12} /> Verificación Rápida de Stock
                                  </p>
                                  <p className="text-[10px] text-emerald-600 mb-2">Abre WhatsApp pre-llenado a los 3 mejores proveedores para esta misión</p>
                                  <div className="flex gap-2 flex-wrap">
                                    {smartSupplierMatches.slice(0, 3).map((match, i) => {
                                      const supplier = match.supplier;
                                      if (!supplier.phone) return null;
                                      const waLink = generateWaLink(
                                        supplier.phone,
                                        `Hola, soy un Ángel de WMM Rescate. Misión: ${m.hospital}. ¿Tienen disponibilidad de: ${missionItemNames.join(', ')}?`
                                      );
                                      return (
                                        <a
                                          key={supplier.name}
                                          href={waLink}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="flex-1 min-w-[120px] bg-emerald-500 text-white text-[10px] font-bold py-2 px-3 rounded-lg text-center hover:bg-emerald-600 transition-colors flex items-center justify-center gap-1"
                                        >
                                          <MessageSquareText size={12} /> #{i + 1} {supplier.name.split(' ')[0]}
                                        </a>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                              <div className="flex gap-2">
        <button
          onClick={() => handleTakeMission(m.id)}
          disabled={!angelName || loadingAction === m.id}
          className={cn(
            'group flex-1 text-white font-black text-lg py-4 rounded-xl shadow-sm transition-all flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed',
            m.extremeUrgency
              ? 'bg-red-600 hover:bg-red-500'
              : CatInfo.color + ' hover:brightness-105'
          )}
        >
          {loadingAction === m.id ? 'Cargando...' : 'RECLAMAR MISIÓN'}
          <ChevronRight
            size={20}
            className="group-hover:translate-x-0.5 transition-transform"
          />
        </button>
      </div>
      {!angelName && (
        <p className="text-center text-[10px] text-red-500 font-bold mt-2 animate-pulse">
          Escribe tu nombre de Ángel arriba para poder tomar misiones.
        </p>
      )}
    </div>
  );
});

// ── Mission History Card (missions an Angel has taken) ──

interface MissionHistoryCardProps {
  mission: Mission;
}

const statusConfig: Record<MissionStatus, { text: string; icon: React.ElementType; color: string }> = {
  angel_assigned: { text: 'Asignada a ti', icon: Activity, color: 'text-amber-600 bg-amber-50 border-amber-200' },
  active: { text: 'Confirmada por Doctor', icon: CheckCircle, color: 'text-sky-600 bg-sky-50 border-sky-200' },
  pending_funds: { text: 'Pendiente de Fondos', icon: Clipboard, color: 'text-slate-600 bg-slate-100 border-slate-200' },
  funded: { text: 'Fondos Recibidos', icon: Clipboard, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  en_route: { text: 'En Camino', icon: Siren, color: 'text-fuchsia-600 bg-fuchsia-50 border-fuchsia-200' },
  delivery_confirmed: { text: 'Entregada', icon: PartyPopper, color: 'text-violet-600 bg-violet-50 border-violet-200' },
  completed: { text: 'Completada', icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  open: { text: 'Abierta', icon: Activity, color: 'text-slate-600 bg-slate-100 border-slate-200' },
  pending_verification: { text: 'Verificando', icon: Activity, color: 'text-slate-600 bg-slate-100 border-slate-200' },
  rejected: { text: 'Rechazada', icon: MessageSquareText, color: 'text-red-600 bg-red-50 border-red-200' },
};

export const MissionHistoryCard = memo(function MissionHistoryCard({ mission: m }: MissionHistoryCardProps) {
  const CatInfo = CATEGORIES[m.category];
  const StatusInfo = statusConfig[m.status] || statusConfig.open;
  const StatusIcon = StatusInfo.icon;
  
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
      <p className="text-[9px] text-slate-400 font-mono tracking-wider mb-1">{missionRefId(m.id)}</p>
      <div className="flex justify-between items-start mb-3">
        <span className={cn('text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-2 border', StatusInfo.color)}>
          <StatusIcon size={14} />
          {StatusInfo.text}
        </span>
        <span className={`text-[10px] font-bold px-3 py-1.5 rounded-lg flex gap-1.5 uppercase tracking-widest items-center ${CatInfo.bgLight} ${CatInfo.textColor}`}>
          <CatInfo.icon size={14} /> {CatInfo.label.split('/')[0]}
        </span>
      </div>
      <h3 className="font-bold text-slate-800">{m.hospital}</h3>
      <p className="text-xs text-slate-500">{m.address}</p>
      <div className="mt-3 pt-3 border-t border-slate-100">
        <ul className="text-sm text-slate-700 space-y-1">
          {m.items.map(item => (
            <li key={item.id} className="flex justify-between">
              <span>{item.name}</span>
              <span className="font-bold">{item.quantity}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
});

