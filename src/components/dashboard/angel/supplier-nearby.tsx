'use client';

import React, { useMemo, useState } from 'react';
import { Phone, Navigation, MessageSquareText, MapPin, ChevronRight, Store, Crosshair, Target } from 'lucide-react';
import { SORTED_SUPPLIERS_ALPHA } from '@/lib/suppliers';
import { calculateDistance, mapsDirectionsUrl, generateWaLink, getSmartSupplierMatches, type SupplierMatchScore } from '@/lib/utils';
import type { Supplier } from '@/lib/types';

import { timeAgo } from '@/lib/helpers';

interface Coords { lat: number; lng: number; }

interface SupplierNearbyProps {
  location: Coords | null;
  onSelect: (supplierName: string) => void;
  destinationCoords?: Coords | null;
  missionItems?: string[];
  missionCoords?: Coords | null;
  /** Pre-sorted suppliers by angel proximity (avoids redundant distance calc) */
  cachedSortedSuppliers?: (Supplier & { distance?: number })[];
}

type SortMode = 'proximity' | 'destination' | 'smart';

interface EnrichedSupplier extends Supplier {
  distanceKm: number;
  matchScore?: number;
  matchedSpecializations?: string[];
  reasons?: string[];
  rank?: number;
}

export default React.memo(function SupplierNearby({ location, onSelect, destinationCoords, missionItems, missionCoords, cachedSortedSuppliers }: SupplierNearbyProps) {
  const [showAll, setShowAll] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('proximity');
  
  const smartMatches = useMemo(() => {
    if (!missionItems?.length || !location || !missionCoords) return null;
    return getSmartSupplierMatches(missionItems, location.lat, location.lng, missionCoords.lat, missionCoords.lng, SORTED_SUPPLIERS_ALPHA, 10);
  }, [missionItems, location, missionCoords]);

  const modeLabel = sortMode === 'destination' ? 'Cerca del hospital' : sortMode === 'smart' ? 'Mejor coincidencia' : 'Cerca de ti';

  const sortedByDistance = useMemo((): EnrichedSupplier[] => {
    // Use cached pre-sorted suppliers if provided (avoids redundant calculateDistance)
    if (cachedSortedSuppliers && sortMode === 'proximity') {
      return cachedSortedSuppliers
        .filter(s => s.lat && s.lng && s.distance != null)
        .map(s => ({ ...s, distanceKm: s.distance! }))
        .filter(s => s.distanceKm > 0)
        .sort((a, b) => a.distanceKm - b.distanceKm);
    }
    const ref = sortMode === 'destination' && destinationCoords ? destinationCoords : location;
    if (!ref) return [];
    return [...SORTED_SUPPLIERS_ALPHA]
      .map(s => ({
        ...s,
        distanceKm: calculateDistance(ref.lat, ref.lng, s.lat, s.lng),
      }))
      .filter(s => s.distanceKm > 0)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [location, destinationCoords, sortMode, cachedSortedSuppliers]);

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
    if (sortMode === 'smart' && smartSuppliers.length > 0) {
      return showAll ? smartSuppliers : smartSuppliers.slice(0, 5);
    }
    return showAll ? sortedByDistance : sortedByDistance.slice(0, 5);
  }, [sortMode, smartSuppliers, sortedByDistance, showAll]);

  const canSortByDestination = Boolean(destinationCoords);
  const canSortBySmart = Boolean(smartMatches && smartMatches.length > 0);
  const hasReference = sortMode === 'destination' ? Boolean(destinationCoords) : sortMode === 'smart' ? Boolean(smartMatches) : Boolean(location);
  if (!hasReference || (sortMode !== 'smart' && sortedByDistance.length === 0) || (sortMode === 'smart' && smartSuppliers.length === 0)) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest flex items-center gap-1">
          <MapPin size={12} className="text-teal-500" /> {modeLabel}
        </p>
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
            onClick={() => setSortMode(sortMode === 'proximity' ? 'smart' : 'proximity')}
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
      <div className="space-y-2">
        {displaySuppliers.map((s, i) => (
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
                    <div className="mt-1.5">
                      {s.is_verified ? (
                        <span className="text-[10px] bg-green-100 text-green-700 font-bold px-2 py-1 rounded-full">
                          Verificado hace {timeAgo(s.last_verified_at)}
                        </span>
                      ) : (
                        <span className="text-[10px] bg-yellow-100 text-yellow-700 font-bold px-2 py-1 rounded-full">
                          No verificado
                        </span>
                      )}
                    </div>
                    {sortMode === 'smart' && s.matchScore !== undefined && (
                      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                        <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] font-bold px-2 py-1 rounded-lg">
                          Score: {s.matchScore}
                        </span>
                        {s.matchedSpecializations?.length && (
                          <>
                            {s.matchedSpecializations.map((spec: string) => (
                              <span key={spec} className="bg-teal-50 border border-teal-200 text-teal-700 text-[9px] font-medium px-2 py-1 rounded-lg">
                                {spec}
                              </span>
                            ))}
                          </>
                        )}
                      </div>
                    )}
                    {sortMode === 'smart' && s.reasons?.length && (
                      <p className="text-[9px] text-slate-500 mt-1 leading-tight">
                        {s.reasons.map((r: string, idx: number) => (
                          <span key={idx} className="flex items-center gap-1">
                            <Target size={8} className="text-teal-500" /> {r}
                          </span>
                        ))}
                      </p>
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
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {sortedByDistance.length > 5 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full text-xs text-slate-500 font-bold py-2 flex items-center justify-center gap-1 hover:text-slate-700 transition-colors"
        >
          {showAll ? 'Mostrar menos' : `Mostrar todos (${sortedByDistance.length})`}
          <ChevronRight size={14} className={showAll ? 'rotate-90' : ''} />
        </button>
      )}
    </div>
  );
})
