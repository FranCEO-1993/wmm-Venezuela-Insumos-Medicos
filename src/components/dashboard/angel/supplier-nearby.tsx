'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { Phone, Navigation, MessageSquareText, MapPin, ChevronRight, Store, Crosshair, Target, Clock, CheckCircle, Filter, Search, Zap, Truck, ShieldCheck, X, AlertTriangle } from 'lucide-react';
import { calculateDistance, generateWaLink, mapsDirectionsUrl, getSmartSupplierMatches } from '@/lib/utils';
import type { Supplier, SupplierHours, Coords } from '@/lib/types';
import { useSuppliers } from '@/hooks/useSuppliers';

interface SupplierNearbyProps {
  location: Coords | null;
  onSelect: (supplierName: string) => void;
  destinationCoords?: Coords | null;
  missionItems?: string[];
  missionCoords?: Coords | null;
}

type SortMode = 'smart' | 'proximity' | 'distance' | 'verified';

interface EnrichedSupplier extends Supplier {
  distanceKm: number;
  matchScore?: number;
  matchedSpecializations?: string[];
  reasons?: string[];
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
  { mode: 'smart', label: 'Recomendados (Smart)', icon: Zap },
  { mode: 'proximity', label: 'Más Cercanos', icon: Target },
  { mode: 'distance', label: 'Mejor Ruta', icon: Navigation },
  { mode: 'verified', label: 'Verificados', icon: CheckCircle },
];

export default function SupplierNearby({ 
  location, 
  onSelect, 
  destinationCoords, 
  missionItems = [], 
  missionCoords 
}: SupplierNearbyProps) {
  const { suppliers: allSuppliers, loading, error } = useSuppliers();
  const [sortMode, setSortMode] = useState<SortMode>('smart');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState<EnrichedSupplier | null>(null);

  // Enrich suppliers with distance and smart match scores
  const enrichedSuppliers = useMemo((): EnrichedSupplier[] => {
    if (!location) return allSuppliers.map(s => ({ ...s, distanceKm: 0 }));
    
    // If we have mission items, use smart matching
    if (missionItems.length > 0) {
      const smartMatches = getSmartSupplierMatches(
        missionItems,
        location.lat,
        location.lng,
        missionCoords?.lat,
        missionCoords?.lng,
        allSuppliers,
        allSuppliers.length
      );
      
      // Create a map for quick lookup
      const matchMap = new Map(smartMatches.map(m => [m.supplier.name, m]));
      
      return allSuppliers.map(s => {
        const match = matchMap.get(s.name);
        return {
          ...s,
          distanceKm: match?.distanceKm ?? calculateDistance(location.lat, location.lng, s.lat, s.lng),
          matchScore: match?.matchScore,
          matchedSpecializations: match?.matchedSpecializations,
          reasons: match?.reasons,
        };
      });
    }
    
    // Otherwise just add distance
    return allSuppliers.map(s => ({
      ...s,
      distanceKm: calculateDistance(location.lat, location.lng, s.lat, s.lng),
    }));
  }, [allSuppliers, location, missionItems, missionCoords]);

  // Filter and sort suppliers
  const filteredSuppliers = useMemo(() => {
    let result = enrichedSuppliers;

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      result = result.filter(s => {
        const name = s.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const chain = (s.chain || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const addr = (s.address || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return name.includes(q) || chain.includes(q) || addr.includes(q);
      });
    }

    // Sort
    switch (sortMode) {
      case 'smart':
        if (missionItems.length > 0) {
          result.sort((a, b) => {
            const scoreA = (a.matchScore ?? 0) * 0.7 + Math.max(0, 100 - a.distanceKm * 5) * 0.3;
            const scoreB = (b.matchScore ?? 0) * 0.7 + Math.max(0, 100 - b.distanceKm * 5) * 0.3;
            return scoreB - scoreA;
          });
        } else {
          result.sort((a, b) => a.distanceKm - b.distanceKm);
        }
        break;
      case 'proximity':
      case 'distance':
        result.sort((a, b) => a.distanceKm - b.distanceKm);
        break;
      case 'verified':
        result.sort((a, b) => {
          if (a.is_verified !== b.is_verified) return b.is_verified ? -1 : 1;
          return a.distanceKm - b.distanceKm;
        });
        break;
    }

    return result;
  }, [enrichedSuppliers, searchQuery, sortMode, missionItems.length]);

  const verifiedCount = useMemo(() => allSuppliers.filter(s => s.is_verified).length, [allSuppliers]);
  const chainsCount = useMemo(() => new Set(allSuppliers.map(s => s.chain).filter(Boolean)).size, [allSuppliers]);
  const open24hCount = useMemo(() => allSuppliers.filter(s => s.hours === '24h').length, [allSuppliers]);

  if (loading) {
    return (
      <div className="p-4 space-y-4 animate-pulse">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="h-4 bg-slate-100 rounded w-1/3 mb-2"></div>
          <div className="h-6 bg-slate-100 rounded w-1/2"></div>
        </div>
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="h-6 w-2/3 bg-slate-200 rounded mb-2"></div>
            <div className="h-4 w-full bg-slate-100 rounded mb-4"></div>
            <div className="flex gap-2">
              <div className="h-14 flex-1 bg-slate-200 rounded-xl"></div>
              <div className="h-14 w-28 bg-slate-100 rounded-xl"></div>
            </div>
          </div>
        ))}
        <p className="text-center text-xs text-slate-400">Cargando proveedores...</p>
      </div>
    );
  }

  if (error) {
    return <div className="p-4 text-red-600">Error: {error.message}</div>;
  }

  if (!location) {
    return (
      <div className="p-8 text-center">
        <Crosshair size={48} className="mx-auto text-slate-300 mb-4" />
        <h3 className="text-lg font-bold text-slate-700">GPS no disponible</h3>
        <p className="text-sm text-slate-500 mt-1">Activa la ubicación para ver proveedores cercanos</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Stats Header */}
      <div className="grid grid-cols-4 gap-2">
        <div className="bg-white border border-slate-200 rounded-xl p-3 text-center">
          <p className="text-xl font-black text-slate-900">{allSuppliers.length}</p>
          <p className="text-[10px] text-slate-500 uppercase font-bold">Total</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
          <p className="text-xl font-black text-emerald-700">{verifiedCount}</p>
          <p className="text-[10px] text-emerald-600 uppercase font-bold">Verificados</p>
        </div>
        <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 text-center">
          <p className="text-xl font-black text-teal-700">{chainsCount}</p>
          <p className="text-[10px] text-teal-600 uppercase font-bold">Cadenas</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-center">
          <p className="text-xl font-black text-green-700">{open24hCount}</p>
          <p className="text-[10px] text-green-600 uppercase font-bold">24h</p>
        </div>
      </div>

      {/* Search + Sort */}
      <div className="space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, cadena, dirección, especialidad..."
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

        {/* Sort tabs */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl overflow-x-auto">
          {SORT_OPTIONS.map(opt => (
            <button
              key={opt.mode}
              onClick={() => setSortMode(opt.mode)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                sortMode === opt.mode
                  ? 'bg-white text-teal-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
              }`}
              disabled={sortMode === 'smart' && missionItems.length === 0}
            >
              <opt.icon size={12} />
              {opt.label}
            </button>
          ))}
        </div>

        {/* Smart mode explanation when mission items present */}
        {sortMode === 'smart' && missionItems.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-start gap-3">
            <Zap size={18} className="text-blue-500 shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-bold mb-1">Modo Smart Activo</p>
              <p className="text-xs">Ordenados por probabilidad de tener tus <span className="font-medium">{missionItems.length} insumo(s)</span> + distancia.</p>
              {filteredSuppliers[0]?.matchScore && (
                <p className="text-xs mt-1 opacity-80">
                  Top match: <span className="font-bold">{filteredSuppliers[0].name}</span> — {filteredSuppliers[0].reasons?.join(', ') || 'Cercano'}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {filteredSuppliers.length === 0 ? (
        <div className="text-center py-10 text-slate-400 text-sm">
          No se encontraron proveedores con &ldquo;{searchQuery}&rdquo;
        </div>
      ) : (
        <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
          {filteredSuppliers.slice(0, 30).map((supplier, index) => (
            <SupplierCard
              key={supplier.name}
              supplier={supplier}
              index={index}
              location={location}
              destinationCoords={destinationCoords}
              missionItems={missionItems}
              onSelect={setSelectedSupplier}
              onAction={onSelect}
            />
          ))}
          {filteredSuppliers.length > 30 && (
            <div className="text-center py-4 text-xs text-slate-500">
              Mostrando 30 de {filteredSuppliers.length} resultados. Refina tu búsqueda.
            </div>
          )}
        </div>
      )}

      {/* Selected Supplier Detail Modal */}
      {selectedSupplier && (
        <SupplierDetailModal
          supplier={selectedSupplier}
          location={location}
          destinationCoords={destinationCoords}
          missionItems={missionItems}
          onClose={() => setSelectedSupplier(null)}
          onAction={onSelect}
        />
      )}
    </div>
  );
}

// Supplier Card Component
function SupplierCard({
  supplier,
  index,
  location,
  destinationCoords,
  missionItems,
  onSelect,
  onAction,
}: {
  supplier: EnrichedSupplier;
  index: number;
  location: Coords;
  destinationCoords?: Coords | null;
  missionItems: string[];
  onSelect: (s: EnrichedSupplier) => void;
  onAction: (name: string) => void;
}) {
  const is24h = supplier.hours === '24h';
  const isVerified = supplier.is_verified;
  const distKm = supplier.distanceKm?.toFixed(1) ?? '?';
  const destDistKm = destinationCoords 
    ? calculateDistance(supplier.lat, supplier.lng, destinationCoords.lat, destinationCoords.lng).toFixed(1)
    : null;
  
  const phoneClean = cleanPhoneForWa(supplier.phone);
  const waLink = phoneClean ? generateWaLink(phoneClean, `Hola, necesito consultar disponibilidad de insumos médicos.`) : null;
  const mapsLink = mapsDirectionsUrl(supplier.lat, supplier.lng);

  return (
    <div 
      className={`bg-white border rounded-xl p-4 h-full flex flex-col justify-center transition-all hover:shadow-md ${
        isVerified ? 'border-slate-200' : 'border-dashed border-slate-300'
      }`}
      onClick={() => onSelect(supplier)}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-slate-800 flex items-center gap-2 truncate">
            {isVerified ? (
              <CheckCircle size={14} className="text-emerald-500 shrink-0" />
            ) : (
              <ShieldCheck size={14} className="text-slate-300 shrink-0" />
            )}
            <span className="truncate">{supplier.name}</span>
            {supplier.matchScore && missionItems.length > 0 && (
              <span className="bg-teal-100 text-teal-700 text-[10px] font-bold px-2 py-0.5 rounded border border-teal-200 shrink-0">
                Match {supplier.matchScore}%
              </span>
            )}
          </h2>
          <p className="text-sm text-slate-600 mt-1 truncate">{supplier.address}</p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            <span className="text-[10px] bg-slate-50 text-slate-500 font-medium px-2 py-0.5 rounded border border-slate-200">
              {supplier.chain || 'Independiente'}
            </span>
            {is24h && (
              <span className="text-[10px] bg-green-50 text-green-600 font-bold px-2 py-0.5 rounded border border-green-200 flex items-center gap-1">
                <Clock size={10} /> 24h
              </span>
            )}
            {supplier.matchScore && supplier.reasons && (
              <span className="text-[10px] bg-blue-50 text-blue-600 font-medium px-2 py-0.5 rounded border border-blue-200 flex items-center gap-1">
                <Zap size={10} /> {supplier.reasons[0]}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <MapPin size={12} /> {distKm} km
          </span>
          {destDistKm && (
            <span className="flex items-center gap-1 text-teal-600 font-medium">
              <Navigation size={12} /> → Destino: {destDistKm} km
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {waLink && (
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-500 text-white p-2 rounded-lg hover:bg-green-600 transition-colors"
              aria-label="WhatsApp"
              onClick={e => e.stopPropagation()}
            >
              <MessageSquareText size={18} />
            </a>
          )}
          <a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-colors"
            aria-label="Navegar"
            onClick={e => e.stopPropagation()}
          >
            <Navigation size={18} />
          </a>
          <button
            onClick={e => { e.stopPropagation(); onAction(supplier.name); }}
            className="bg-teal-500 text-white p-2 rounded-lg hover:bg-teal-600 transition-colors"
            aria-label="Seleccionar proveedor"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

// Supplier Detail Modal
function SupplierDetailModal({
  supplier,
  location,
  destinationCoords,
  missionItems,
  onClose,
  onAction,
}: {
  supplier: EnrichedSupplier;
  location: Coords;
  destinationCoords?: Coords | null;
  missionItems: string[];
  onClose: () => void;
  onAction: (name: string) => void;
}) {
  const phoneClean = cleanPhoneForWa(supplier.phone);
  const waLink = phoneClean ? generateWaLink(phoneClean, `Hola, necesito consultar disponibilidad y precio de: ${missionItems.join(', ') || 'insumos médicos'}.`) : null;
  const mapsLink = mapsDirectionsUrl(supplier.lat, supplier.lng);
  const destDistKm = destinationCoords 
    ? calculateDistance(supplier.lat, supplier.lng, destinationCoords.lat, destinationCoords.lng).toFixed(1)
    : null;
  const distKm = supplier.distanceKm?.toFixed(1) ?? '?';

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md sm:max-w-lg max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom-full sm:zoom-in">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              {supplier.is_verified && <CheckCircle size={18} className="text-emerald-500" />}
              {supplier.name}
            </h3>
            <p className="text-sm text-slate-500">{supplier.chain || 'Independiente'}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500">
            <X size={24} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Address & Distance */}
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-sm text-slate-500 mb-1 flex items-center gap-1">
              <MapPin size={14} /> {supplier.address}
            </p>
            <div className="flex flex-wrap gap-4 text-sm">
              <span className="flex items-center gap-1 font-medium text-slate-700">
                <MapPin size={14} className="text-teal-500" /> {distKm} km de ti
              </span>
              {destDistKm && (
                <span className="flex items-center gap-1 font-medium text-teal-600">
                  <Navigation size={14} /> → Destino: {destDistKm} km
                </span>
              )}
            </div>
          </div>

          {/* Hours Badge */}
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${hoursBadgeColor(supplier.hours)}`}>
              {supplier.hours === '24h' && <Clock size={12} className="mr-1" />}
              {hoursLabel(supplier.hours)}
            </span>
            {supplier.is_verified && (
              <span className="px-3 py-1.5 rounded-lg text-xs font-bold border bg-emerald-50 text-emerald-700 border-emerald-200 flex items-center gap-1">
                <ShieldCheck size={12} /> Verificado {supplier.last_verified_at ? `(${supplier.last_verified_at.split('T')[0]})` : ''}
              </span>
            )}
          </div>

          {/* Smart Match Details */}
          {missionItems.length > 0 && supplier.matchScore && supplier.reasons && (
            <div className="bg-teal-50 border border-teal-200 rounded-xl p-4">
              <h4 className="font-bold text-teal-800 flex items-center gap-2 mb-2">
                <Zap size={16} /> Análisis de coincidencia: {supplier.matchScore}%
              </h4>
              <p className="text-sm text-teal-700 mb-2">Este proveedor es recomendado para tu misión por:</p>
              <ul className="space-y-1 text-xs text-teal-600">
                {supplier.reasons.map((r, i) => (
                  <li key={i} className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                    {r}
                  </li>
                ))}
              </ul>
              {supplier.matchedSpecializations && supplier.matchedSpecializations.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {supplier.matchedSpecializations.map(spec => (
                    <span key={spec} className="px-2 py-0.5 bg-teal-100 text-teal-700 text-[10px] rounded border border-teal-200">
                      {spec}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Phone & WhatsApp */}
          {supplier.phone && (
            <div className="flex gap-2">
              <a
                href={`tel:${supplier.phone.replace(/\D/g, '')}`}
                className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-xl font-bold text-center hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
              >
                <Phone size={18} /> Llamar
              </a>
              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-green-500 text-white py-3 rounded-xl font-bold text-center hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                >
                  <MessageSquareText size={18} /> WhatsApp
                </a>
              )}
            </div>
          )}

          {/* Navigation + Select Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <a
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-blue-500 text-white py-3 rounded-xl font-bold text-center hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
            >
              <Navigation size={18} /> Navegar
            </a>
            <button
              onClick={() => { onAction(supplier.name); onClose(); }}
              className="bg-teal-500 text-white py-3 rounded-xl font-bold hover:bg-teal-600 transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle size={18} /> Seleccionar
            </button>
          </div>

          {/* Mission items reminder */}
          {missionItems.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
              <p className="text-xs text-amber-800 font-bold mb-1 flex items-center gap-1">
                <AlertTriangle size={12} /> Insumos de tu misión activa:
              </p>
              <ul className="text-xs text-amber-700 space-y-0.5">
                {missionItems.map((item, i) => (
                  <li key={i} className="flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-amber-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}