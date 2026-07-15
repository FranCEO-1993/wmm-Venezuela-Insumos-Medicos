"use client";

import React, { useMemo, useState } from 'react';
import { Phone, Navigation, MessageSquareText, MapPin, ChevronRight, Store, Crosshair, Target, Loader2, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { calculateDistance, mapsDirectionsUrl, generateWaLink, getSmartSupplierMatches, generateSupplierAvailabilityLinks, isSupplierOpenNow } from '../../../lib/utils';
import type { Supplier } from '../../../lib/types';
import { timeAgo } from '../../../lib/helpers';
import { useSupplierDistances } from '../../../hooks/useSupplierDistances';

interface Coords { lat: number; lng: number; }

interface SupplierNearbyProps {
  location: Coords | null;
  onSelect: (supplierName: string) => void;
  destinationCoords?: Coords | null;
  missionItems?: string[];
  missionCoords?: Coords | null;
}

type SortMode = 'proximity' | 'destination' | 'smart';

interface EnrichedSupplier extends Supplier {
  distanceKm: number;
  matchScore?: number;
  matchedSpecializations?: string[];
  reasons?: string[];
  rank?: number;
}

const SupplierSkeleton = () => (
  <div className="space-y-2">
    {[...Array(3)].map((_, i) => (
      <div key={i} className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm">
        <div className="flex items-start gap-3 animate-pulse">
          <div className="bg-slate-200 w-7 h-7 rounded-lg shrink-0"></div>
          <div className="flex-1 min-w-0 space-y-2">
            <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            <div className="h-3 bg-slate-200 rounded w-1/2"></div>
            <div className="h-5 bg-slate-200 rounded-full w-24"></div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

export default React.memo(function SupplierNearby({ location, onSelect, destinationCoords, missionItems, missionCoords }: SupplierNearbyProps) {
  const [showAll, setShowAll] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('proximity');
  const [openNowOnly, setOpenNowOnly] = useState(false);

  // Use the new hook to fetch suppliers and handle distances
  const { suppliers: allSuppliers, isLoading, error } = useSupplierDistances(location);

  const smartMatches = useMemo(() => {
    if (!missionItems?.length || !location || !missionCoords || !allSuppliers.length) return null;
    return getSmartSupplierMatches(missionItems, location.lat, location.lng, missionCoords.lat, missionCoords.lng, allSuppliers, 10);
  }, [missionItems, location, missionCoords, allSuppliers]);

  const sortedByDistance = useMemo((): EnrichedSupplier[] => {
    const ref = sortMode === 'destination' && destinationCoords ? destinationCoords : location;
    if (!ref || !allSuppliers.length) return [];

    if (sortMode === 'proximity') {
      return allSuppliers
        .filter(s => s.lat && s.lng && s.distance != null)
        .map(s => ({ ...s, distanceKm: s.distance! }))
        .filter(s => s.distanceKm > 0);
    }

    return [...allSuppliers]
      .map(s => ({
        ...s,
        distanceKm: calculateDistance(ref.lat, ref.lng, s.lat, s.lng),
      }))
      .filter(s => s.distanceKm > 0)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [allSuppliers, destinationCoords, sortMode, location]);

  const smartSuppliers = useMemo((): EnrichedSupplier[] => {
    if (!smartMatches) return [];
    return smartMatches.map((match, i) => ({
      ...match.supplier,
      distanceKm: match.distanceKm,
      matchScore: match.matchScore,
      matchedSpecializations: match.matchedSpecializations,
      reasons: match.reasons,
      rank: i + 1,
    }));
  }, [smartMatches]);

  const displaySuppliers = useMemo(() => {
    let candidates: EnrichedSupplier[];
    if (sortMode === 'smart' && smartSuppliers.length > 0) {
      candidates = showAll ? smartSuppliers : smartSuppliers.slice(0, 5);
    } else {
      candidates = showAll ? sortedByDistance : sortedByDistance.slice(0, 5);
    }
    // Apply open-now filter if toggled
    if (openNowOnly) {
      candidates = candidates.filter(s => isSupplierOpenNow(s.hours));
    }
    return candidates;
  }, [sortMode, smartSuppliers, sortedByDistance, showAll, openNowOnly]);

  // Generate availability check links — MUST come before any early return (Rules of Hooks)
  const availabilityLinks = useMemo(() => {
    if (!missionItems?.length) return [];
    const suppliersWithPhone = displaySuppliers.filter(s => s.phone);
    return generateSupplierAvailabilityLinks(
      suppliersWithPhone.map(s => ({ name: s.name, phone: s.phone! })),
      missionItems,
      '', // missionId - could be passed in props if needed
      ''  // angelName - could be passed in props if needed
    );
  }, [displaySuppliers, missionItems]);

  const canSortByDestination = Boolean(destinationCoords);
  const canSortBySmart = Boolean(smartMatches && smartMatches.length > 0);
  const hasReference = sortMode === 'destination' ? Boolean(destinationCoords) : sortMode === 'smart' ? Boolean(smartMatches) : Boolean(location);

  // Early returns AFTER all hooks
  if (isLoading) {
    return <SupplierSkeleton />;
  }

  if (error) {
    return <div className="text-red-500 text-sm p-4 bg-red-50 rounded-lg">Error: {error.message}</div>;
  }

  if (!hasReference || (sortMode !== 'smart' && sortedByDistance.length === 0) || (sortMode === 'smart' && smartSuppliers.length === 0)) return null;

  // One-tap stock check: blast nearest 3 open+verified suppliers via WhatsApp
  const openVerifiedCount = displaySuppliers.filter(
    s => s.phone && s.is_verified && isSupplierOpenNow(s.hours)
  ).slice(0, 3).length;

  const handleRapidStockCheck = () => {
    if (!missionItems?.length) return;
    const openVerified = displaySuppliers
      .filter(s => s.phone && s.is_verified && isSupplierOpenNow(s.hours))
      .slice(0, 3);
    if (openVerified.length === 0) return;
    const links = generateSupplierAvailabilityLinks(
      openVerified.map(s => ({ name: s.name, phone: s.phone! })),
      missionItems
    );
    links.forEach(l => window.open(l.url, '_blank'));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest flex items-center gap-1">
          <MapPin size={12} className="text-teal-500" /> {sortMode === 'destination' ? 'Cerca del hospital' : sortMode === 'smart' ? 'Mejor coincidencia' : 'Cerca de ti'}
        </p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setOpenNowOnly(!openNowOnly)}
            className={`text-[10px] font-bold px-2 py-1 rounded-lg transition-colors flex items-center gap-1 ${
              openNowOnly
                ? 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300'
                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
            }`}
            title={openNowOnly ? 'Mostrar todos los proveedores' : 'Mostrar solo proveedores abiertos ahora'}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${openNowOnly ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
            Abiertos
          </button>
          {canSortByDestination && (
            <button
              onClick={() => setSortMode(sortMode === 'proximity' ? 'destination' : 'proximity')}
              className={`text-[10px] font-bold px-2 py-1 rounded-lg transition-colors flex items-center gap-1 ${
                sortMode === 'destination'
                  ? 'bg-teal-100 text-teal-700'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              <Crosshair size={12} />
              {sortMode === 'destination' ? 'Cerca del hospital' : 'Cerca del destino'}
            </button>
          )}
          {canSortBySmart && (
            <button
              onClick={() => setSortMode(sortMode === 'smart' ? 'proximity' : 'smart')}
              className={`text-[10px] font-bold px-2 py-1 rounded-lg transition-colors flex items-center gap-1 ${
                sortMode === 'smart'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              <Target size={12} />
              {sortMode === 'smart' ? 'Mejor coincidencia' : 'Coincidencia'}
            </button>
          )}
        </div>
      </div>

      {/* One-tap rapid stock check button */}
      {location && missionItems && missionItems.length > 0 && openVerifiedCount > 0 && (
        <button
          onClick={handleRapidStockCheck}
          className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm"
        >
          <MessageSquareText size={14} /> Chequeo Rápido — WhatsApp a {openVerifiedCount} abiertas
        </button>
      )}

      <div className="space-y-2">
        {displaySuppliers.map((s, i) => {
          const availLink = availabilityLinks.find(l => l.supplierName === s.name);
          return (
            <div
              key={s.name}
              className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm hover:border-teal-300 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className={`${i === 0 ? 'bg-teal-500 text-white' : i < 3 ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-500'} w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0`}>
                  {s.rank !== undefined ? s.rank : i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900 truncate">{s.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {s.chain && <span className="text-teal-600 font-semibold">{s.chain}</span>}
                        {s.chain && s.address ? ' · ' : ''}
                        {s.address}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                        {s.is_verified ? (
                          <span className="text-[10px] bg-green-100 text-green-700 font-bold px-2 py-1 rounded-full">
                            <CheckCircle2 size={9} className="inline-block align-middle mr-0.5" />
                            Verificado hace {timeAgo(s.last_verified_at)}
                          </span>
                        ) : (
                          <span className="text-[10px] bg-yellow-100 text-yellow-700 font-bold px-2 py-1 rounded-full">
                            <AlertTriangle size={9} className="inline-block align-middle mr-0.5" />
                            No verificado
                          </span>
                        )}
                        {isSupplierOpenNow(s.hours) ? (
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-1 rounded-full">
                            <Clock size={9} className="inline-block align-middle mr-0.5" />
                            Abierto ahora
                          </span>
                        ) : s.hours === 'business' ? (
                          <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-1 rounded-full">
                            <Clock size={9} className="inline-block align-middle mr-0.5" />
                            Cerrado
                          </span>
                        ) : null}
                      </div>
                      {sortMode === 'smart' && s.matchScore !== undefined && (
                        <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                          <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] font-bold px-2 py-1 rounded-lg">
                            Score: {s.matchScore}
                          </span>
                          {s.matchedSpecializations?.length && s.matchedSpecializations.map((spec: string) => (
                            <span key={spec} className="bg-teal-50 border border-teal-200 text-teal-700 text-[9px] font-medium px-2 py-1 rounded-lg">
                              {spec}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-slate-500 font-mono shrink-0 ml-2 bg-slate-100 px-2 py-0.5 rounded-md">
                      {s.distanceKm.toFixed(1)} km
                    </span>
                  </div>
                  <div className="flex gap-1.5 mt-2 flex-wrap">
                    {s.phone && (
                      <>
                        <a
                          href={generateWaLink(s.phone, `Hola, soy un Ángel de WMM Rescate. ¿Tienen disponible el siguiente insumo?`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold px-2.5 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors"
                        >
                          <MessageSquareText size={12} /> WhatsApp
                        </a>
                        <a
                          href={`tel:${s.phone}`}
                          className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-bold px-2.5 py-1.5 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                          <Phone size={12} /> Llamar
                        </a>
                      </>
                    )}
                    <button
                      onClick={() => onSelect(s.name)}
                      className="inline-flex items-center gap-1 bg-teal-50 border border-teal-200 text-teal-700 text-[10px] font-bold px-2.5 py-1.5 rounded-lg hover:bg-teal-100 transition-colors"
                    >
                      <Store size={12} /> Usar
                    </button>
                    {s.lat && s.lng && (
                      <a
                        href={mapsDirectionsUrl(s.lat, s.lng)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200 text-slate-600 text-[10px] font-bold px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                      >
                        <Navigation size={12} /> Ruta
                      </a>
                    )}
                    {availLink && missionItems?.length && (
                      <a
                        href={availLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-violet-50 border border-violet-200 text-violet-700 text-[10px] font-bold px-2.5 py-1.5 rounded-lg hover:bg-violet-100 transition-colors"
                        title={`Verificar disponibilidad de ${missionItems.length} items en ${s.name}`}
                      >
                        <CheckCircle2 size={12} /> Verificar Stock
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {(sortMode === 'smart' ? smartSuppliers.length > 5 : sortedByDistance.length > 5) && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full text-xs text-slate-500 font-bold py-2 flex items-center justify-center gap-1 hover:text-slate-700 transition-colors"
        >
          {showAll ? 'Mostrar menos' : `Mostrar todos (${sortMode === 'smart' ? smartSuppliers.length : sortedByDistance.length})`}
          <ChevronRight size={14} className={showAll ? 'rotate-90' : ''} />
        </button>
      )}
    </div>
  );
});
