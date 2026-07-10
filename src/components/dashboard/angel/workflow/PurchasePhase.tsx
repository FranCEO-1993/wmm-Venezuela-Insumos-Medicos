'use client';

import { useState, useMemo } from 'react';
import { DollarSign, Send, CheckCircle, MessageSquareText, Lightbulb, Store, Navigation, Target, Clock } from 'lucide-react';
import type { Mission } from '@/lib/types';
import { calculateDistance, generateWaLink, mapsDirectionsUrl } from '@/lib/utils';
import { SUPPLIERS } from '@/lib/suppliers';

interface Coords { lat: number; lng: number; }

interface PurchasePhaseProps {
  mission: Mission;
  angelName: string;
  zelle: string;
  location: Coords | null;
  updateMission: (id: string, updates: Partial<Mission>, feedback?: string) => Promise<void>;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  saveZelle: (zelle: string) => void;
}

export default function PurchasePhase({
  mission,
  angelName,
  zelle,
  location,
  updateMission,
  showToast,
  saveZelle,
}: PurchasePhaseProps) {
  const [submitting, setSubmitting] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<string | null>(null);

  // Find nearby suppliers sorted by distance
  const nearbySuppliers = useMemo(() => {
    const refLat = mission.lat ?? location?.lat ?? 10.4979;
    const refLng = mission.lng ?? location?.lng ?? -66.8532;

    return SUPPLIERS
      .map(s => ({
        ...s,
        distanceKm: s.lat && s.lng ? calculateDistance(refLat, refLng, s.lat, s.lng) : 999,
      }))
      .filter(s => s.distanceKm < 15) // Within 15km of mission
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 5); // Top 5
  }, [mission.lat, mission.lng, location]);

  const handleSubmitCost = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await updateMission(
        mission.id,
        {
          status: 'pending_funds',
          supplier_name: selectedSupplier || undefined,
          cost: mission.cost || undefined,
        },
        `Compra completada por ${angelName}${selectedSupplier ? ` en ${selectedSupplier}` : ''}`
      );
      showToast('Compra registrada. Esperando fondos...', 'success');
    } finally {
      setSubmitting(false);
    }
  };

  const waMessageToAngel = (supplier: (typeof nearbySuppliers)[0]): string => {
    const distanceStr = `~${Math.round(supplier.distanceKm * 10) / 10}km`;
    return `Hola, soy Ángel de WMM Rescate coordinando entrega. Necesito: ${mission.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}. (Distancia: ${distanceStr})`;
  };

  const missionItemsSummary = mission.items.map(i => `${i.quantity}x ${i.name}`).join(', ');

  return (
    <div className="space-y-4 pb-10">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <h2 className="text-lg font-black text-slate-900 mb-1">🛒 Comprar Insumos</h2>
        <p className="text-sm text-slate-500">Registra los gastos y elige un proveedor.</p>
      </div>

      {/* Items to buy */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Lista de Insumos</h3>
        <div className="space-y-2">
          {mission.items.map(item => (
            <div key={item.id} className="flex items-center justify-between bg-slate-50 rounded-xl p-3">
              <div className="flex items-center gap-2">
                <CheckCircle size={14} className="text-teal-500 shrink-0" />
                <span className="text-sm font-medium text-slate-800">{item.name}</span>
              </div>
              <span className="text-xs font-bold bg-teal-50 text-teal-700 px-2 py-0.5 rounded">
                x{item.quantity}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Cost Input */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
          <DollarSign size={14} /> Costo Total
        </h3>
        <input
          type="text"
          value={mission.cost || ''}
          onChange={e => updateMission(mission.id, { cost: e.target.value })}
          placeholder="Ej: 45$"
          className="w-full bg-white border border-slate-300 rounded-xl p-3 text-xl font-bold text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
        />
      </div>

      {/* Supplier Selection */}
      {nearbySuppliers.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Store size={14} /> Proveedores Cercanos
          </h3>
          <div className="space-y-2">
            {nearbySuppliers.map(supplier => (
              <div
                key={supplier.name}
                className={`border rounded-xl p-3 cursor-pointer transition-all ${
                  selectedSupplier === supplier.name
                    ? 'border-teal-300 bg-teal-50 ring-1 ring-teal-200'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
                onClick={() => setSelectedSupplier(supplier.name)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      supplier.hours === '24h' ? 'bg-green-50' : 'bg-slate-50'
                    }`}>
                      <Store size={14} className={supplier.hours === '24h' ? 'text-green-600' : 'text-slate-400'} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate flex items-center gap-1.5">
                        {supplier.name}
                        {supplier.is_verified && <CheckCircle size={12} className="text-emerald-500 shrink-0" />}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {supplier.distanceKm < 1
                          ? `${Math.round(supplier.distanceKm * 1000)}m`
                          : `${supplier.distanceKm.toFixed(1)}km`}
                        {' · '}{supplier.chain || 'Independiente'}
                        {supplier.hours === '24h' && ' · 24h'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 ml-2">
                    {supplier.lat && supplier.lng && (
                      <a
                        href={mapsDirectionsUrl(supplier.lat, supplier.lng)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                        title="Abrir en Maps"
                      >
                        <Navigation size={14} />
                      </a>
                    )}
                    <a
                      href={generateWaLink(supplier.phone || '584141234567', waMessageToAngel(supplier))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100"
                      title="Contactar por WhatsApp"
                    >
                      <MessageSquareText size={14} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Need funds message - quick Zelle info */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
        <div className="flex items-start gap-3">
          <Lightbulb size={20} className="text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-bold text-amber-800 mb-1">¿Necesitas fondos?</h3>
            <p className="text-xs text-amber-700 leading-relaxed">
              Pide al Admin que envíe fondos por Zelle. Indica tu Zelle aquí para recibir.
            </p>
            <input
              type="text"
              value={zelle}
              onChange={e => saveZelle(e.target.value)}
              placeholder="Tu Zelle (correo o teléfono)"
              className="w-full mt-2 bg-white border border-amber-200 rounded-xl p-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
        </div>
      </div>

      {/* Submit button */}
      <button
        onClick={handleSubmitCost}
        disabled={submitting}
        className="w-full bg-teal-600 text-white font-black text-base py-4 rounded-2xl shadow-sm hover:shadow-md hover:bg-teal-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Send size={18} />
        {submitting ? 'Registrando...' : '✅ Marcar como Comprado — Solicitar Fondos'}
      </button>
    </div>
  );
}
