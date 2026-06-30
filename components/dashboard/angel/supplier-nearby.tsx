'use client';

import { useMemo, useState } from 'react';
import { Phone, Navigation, MessageSquareText, MapPin, ChevronRight, Store, Crosshair } from 'lucide-react';
import { SORTED_SUPPLIERS_ALPHA } from '@/lib/suppliers';
import { calculateDistance, mapsDirectionsUrl, generateWaLink } from '@/lib/utils';
import type { Supplier } from '@/lib/types';

interface Coords { lat: number; lng: number; }

interface SupplierNearbyProps {
  location: Coords | null;
  onSelect: (supplierName: string) => void;
  destinationCoords?: Coords | null;
}

type SortMode = 'proximity' | 'destination';

export default function SupplierNearby({ location, onSelect, destinationCoords }: SupplierNearbyProps) {
  const [showAll, setShowAll] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('proximity');
  const modeLabel = sortMode === 'destination' ? 'Cerca del hospital' : 'Cerca de ti';

  const sortedByDistance = useMemo(() => {
    const ref = sortMode === 'destination' && destinationCoords ? destinationCoords : location;
    if (!ref) return [];
    return [...SORTED_SUPPLIERS_ALPHA]
      .map(s => ({
        ...s,
        distanceKm: calculateDistance(ref.lat, ref.lng, s.lat, s.lng),
      }))
      .filter(s => s.distanceKm > 0)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [location, destinationCoords, sortMode]);

  const displaySuppliers = showAll ? sortedByDistance : sortedByDistance.slice(0, 5);

  const canSortByDestination = Boolean(destinationCoords);
  const hasReference = sortMode === 'destination' ? Boolean(destinationCoords) : Boolean(location);
  if (!hasReference || sortedByDistance.length === 0) return null;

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
      </div>
      <div className="space-y-2">
        {displaySuppliers.map((s, i) => (
          <div
            key={s.name}
            className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm hover:border-teal-300 transition-colors"
          >
            <div className="flex items-start gap-3">
              <div className={`${i === 0 ? 'bg-teal-500 text-white' : i < 3 ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-500'} w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0`}>
                {i + 1}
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
}
