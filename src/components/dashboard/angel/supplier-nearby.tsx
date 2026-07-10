'use client';

import React, { useMemo, useState } from 'react';
import { Phone, Navigation, MessageSquareText, MapPin, ChevronRight, Store, Crosshair, Target, Clock, CheckCircle, Filter } from 'lucide-react';
import { calculateDistance, generateWaLink, mapsDirectionsUrl } from '@/lib/utils';
import type { Supplier, SupplierHours } from '@/lib/types';
import { SUPPLIERS } from '@/lib/suppliers';

interface Coords { lat: number; lng: number; }

interface SupplierNearbyProps {
  location: Coords | null;
  onSelect: (supplierName: string) => void;
  destinationCoords?: Coords | null;
  missionItems?: string[];
  missionCoords?: Coords | null;
}

type SortMode = 'proximity' | 'distance' | 'verified';

interface EnrichedSupplier extends Supplier {
  distanceKm: number;
}

// WhatsApp deep-link prefix for Venezuelan numbers
function cleanPhoneForWa(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const cleaned = phone.replace(/\D/g, '');
  // If starts with 58, it's already in international format
  if (cleaned.startsWith('58')) return cleaned;
  // If starts with 0, replace with 58
  if (cleaned.startsWith('0')) return '58' + cleaned.slice(1);
  // If it's just 10 digits (Venezuelan local), add 58
  if (cleaned.length === 10) return '58' + cleaned;
  // If 11 digits starting with 1, just return as-is (might be US)
  return cleaned;
}

function hoursLabel(hours: SupplierHours | undefined): string {
  if (hours === '24h') return '24h';
  if (hours === 'business') return 'Horario Comercial';
  return 'Horario no disponible';
}

function hoursBadgeColor(hours: SupplierHours | undefined): string {
  if (hours === '24h') return 'bg-green-100 text-green-700 border-green-200';
  if (hours === 'business') return 'bg-blue-50 text-blue-600 border-blue-200';
  return 'bg-slate-50 text-slate-400 border-slate-200';
}

const SORT_OPTIONS: { mode: SortMode; label: string; icon: typeof Target }[] = [
  { mode: 'proximity', label: 'Más Cercanos', icon: Target },
  { mode: 'distance', label: 'Mejor Ruta', icon: Navigation },
  { mode: 'verified', label: 'Verificados', icon: CheckCircle },
];

export default function SupplierNearby({ location, onSelect, destinationCoords, missionItems, missionCoords }: SupplierNearbyProps) {
  const [sortMode, setSortMode] = useState<SortMode>('proximity');
  const [searchQuery, setSearchQuery] = useState('');

  const targetCoords = destinationCoords || missionCoords || location;

  const enriched = useMemo<EnrichedSupplier[]>(() => {
    const refLat = targetCoords?.lat ?? 10.4979;
    const refLng = targetCoords?.lng ?? -66.8532;

    return SUPPLIERS
      .map(s => ({
        ...s,
        distanceKm: s.lat && s.lng ? calculateDistance(refLat, refLng, s.lat, s.lng) : 999,
      }))
      .filter(s => s.distanceKm < 30); // Only within 30km of Caracas
  }, [targetCoords]);

  const filtered = useMemo(() => {
    let result = [...enriched];

    // Apply search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(s =>
        s.name.toLowerCase().includes(q) ||
        (s.chain || '').toLowerCase().includes(q) ||
        (s.address || '').toLowerCase().includes(q)
      );
    }

    // Sort
    if (sortMode === 'proximity') {
      result.sort((a, b) => a.distanceKm - b.distanceKm);
    } else if (sortMode === 'distance') {
      // Prefer verified + 24h + near destination
      result.sort((a, b) => {
        const aScore = (a.is_verified ? 0 : 10) + (a.hours === '24h' ? 0 : 5) + a.distanceKm;
        const bScore = (b.is_verified ? 0 : 10) + (b.hours === '24h' ? 0 : 5) + b.distanceKm;
        return aScore - bScore;
      });
    } else if (sortMode === 'verified') {
      result = result.filter(s => s.is_verified);
      result.sort((a, b) => a.distanceKm - b.distanceKm);
    }

    return result.slice(0, 30); // Top 30
  }, [enriched, searchQuery, sortMode]);

  const waMessage = (supplier: EnrichedSupplier): string => {
    const distanceStr = `~${Math.round(supplier.distanceKm * 10) / 10}km`;
    return `Hola, soy un Ángel de WMM Rescate. ¿Tienen disponibles insumos médicos? (Distancia: ${distanceStr})`;
  };

  if (!enriched.length) {
    return (
      <div className="text-center py-10 text-slate-400 text-sm">
        <Store size={24} className="mx-auto mb-2 opacity-50" />
        No hay proveedores cargados.
      </div>
    );
  }

  const mainPhone = (s: EnrichedSupplier): string | null => {
    // Use the chain-level phone as fallback
    if (s.phone) return cleanPhoneForWa(s.phone);
    // For chains without specific phone, use a generic lookup
    const chainPhones: Record<string, string> = {
      'Farmatodo': '0800-3276286',
      'Locatel': '+582122727272',
      'Farmahorro': '0800-3276246',
      'SAAS': '+582122349876',
    };
    if (s.chain && chainPhones[s.chain]) return cleanPhoneForWa(chainPhones[s.chain]);
    return null;
  };

  return (
    <div className="space-y-3">
      {/* Search + Sort bar */}
      <div className="flex gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Buscar proveedor..."
          className="flex-1 bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
        />
        <div className="flex gap-1">
          {SORT_OPTIONS.map(opt => (
            <button
              key={opt.mode}
              onClick={() => setSortMode(opt.mode)}
              className={`p-2.5 rounded-xl border transition-colors ${
                sortMode === opt.mode
                  ? 'bg-teal-50 border-teal-200 text-teal-600'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'
              }`}
              title={opt.label}
            >
              <opt.icon size={16} />
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="space-y-3 divide-y divide-slate-100">
        {filtered.length === 0 && (
          <div className="text-center py-8 text-slate-400 text-sm">
            No se encontraron proveedores con &ldquo;{searchQuery}&rdquo;
          </div>
        )}
        {filtered.map((supplier) => (
          <div
            key={supplier.name}
            className="bg-white border border-slate-200 rounded-xl p-4 hover:border-teal-200 transition-colors"
          >
            <div className="flex items-start gap-3">
              {/* Icon */}
              <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
                supplier.hours === '24h' ? 'bg-green-50' : 'bg-slate-50'
              }`}>
                <Store size={18} className={supplier.hours === '24h' ? 'text-green-600' : 'text-slate-500'} />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 truncate">{supplier.name}</h3>
                  {supplier.is_verified && (
                    <CheckCircle size={14} className="shrink-0 text-emerald-500 mt-0.5" />
                  )}
                </div>
                <p className="text-xs text-slate-500 truncate mt-0.5">{supplier.address}</p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-[10px] font-bold bg-slate-50 text-slate-500 px-2 py-0.5 rounded border border-slate-200">
                    {supplier.chain || 'Independiente'}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${hoursBadgeColor(supplier.hours)}`}>
                    <Clock size={10} className="inline mr-0.5" />
                    {hoursLabel(supplier.hours)}
                  </span>
                  <span className="text-[10px] font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                    {supplier.distanceKm < 1
                      ? `${Math.round(supplier.distanceKm * 1000)}m`
                      : `${supplier.distanceKm.toFixed(1)}km`}
                  </span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
              <button
                onClick={() => onSelect(supplier.name)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors"
              >
                <Target size={14} /> Seleccionar
              </button>

              {mainPhone(supplier) && (
                <a
                  href={generateWaLink(mainPhone(supplier)!, waMessage(supplier))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-bold bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                >
                  <MessageSquareText size={14} /> WhatsApp
                </a>
              )}

              {supplier.lat && supplier.lng && (
                <a
                  href={mapsDirectionsUrl(supplier.lat, supplier.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <Navigation size={14} /> Ir
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
