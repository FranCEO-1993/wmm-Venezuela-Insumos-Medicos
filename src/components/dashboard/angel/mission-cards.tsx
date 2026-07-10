/**
 * Memoized mission card components for AngelView.
 * Extracted to prevent full re-renders of the mission list when unrelated state changes.
 */
'use client';
import React, { memo } from 'react';
import {
  MapPin, Siren, ChevronRight, CheckCircle, Activity, PartyPopper,
  MessageSquareText, Clipboard, Store, Clock, Navigation,
} from 'lucide-react';
import { CATEGORIES } from '@/lib/constants';
import { calculateDistance, generateWaLink, cn } from '@/lib/utils';
import type { Mission, MissionStatus } from '@/lib/types';
import type { SupplierMatchScore } from '@/lib/utils';
import { missionRefId } from '@/lib/helpers';

// ── Open Mission Card (missions an Angel can take) ──

interface OpenMissionCardProps {
  mission: Mission;
  location: { lat: number; lng: number } | null;
  smartMatches: SupplierMatchScore[];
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
      <div className="flex justify-between items-start mb-3">
        <span
          className={cn(
            'text-[10px] font-bold px-3 py-1.5 rounded-lg flex gap-1.5 uppercase tracking-widest items-center',
            CatInfo.bgLight,
            CatInfo.textColor
          )}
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
      <p className="text-[9px] text-slate-400 font-mono mb-2">{missionRefId(m.id)}</p>
      {m.extremeUrgency && (
        <div className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded inline-flex items-center gap-1 mb-4 uppercase animate-pulse shadow-sm">
          <Siren size={12} /> Prioridad Absoluta
        </div>
      )}

      {/* Mission Items - What to buy */}
      <div className="mb-4 pb-3 border-b border-slate-100">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Insumos solicitados:</p>
        <ul className="space-y-1">
          {m.items.map(item => (
            <li key={item.id} className="flex justify-between text-sm text-slate-700">
              <span className="truncate pr-2">{item.name}</span>
              <span className="font-bold text-teal-700 shrink-0 ml-2">{item.quantity}x</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Smart Supplier Matches - Top 3 */}
      {smartMatches.length > 0 && (
        <div className="mb-4 pb-3 border-b border-slate-100">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Store size={12} /> Mejores proveedores para esta misión:
          </p>
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {smartMatches.slice(0, 3).map((match) => (
              <div
                key={match.supplier.name}
                className="bg-teal-50 border border-teal-100 rounded-xl p-2.5 hover:bg-teal-100 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-teal-800 truncate">{match.supplier.name}</span>
                      {match.supplier.is_verified && <CheckCircle size={12} className="text-emerald-500 shrink-0" />}
                    </div>
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">{match.supplier.address}</p>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      <span className="text-[9px] font-medium bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded border border-teal-200">
                        {match.supplier.chain || 'Independiente'}
                      </span>
                      <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded border ${
                        match.supplier.hours === '24h'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        <Clock size={9} className="inline mr-0.5" />
                        {match.supplier.hours === '24h' ? '24h' : 'Comercial'}
                      </span>
                      <span className="text-[9px] font-bold text-teal-600 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">
                        {match.distanceKm < 1
                          ? `${Math.round(match.distanceKm * 1000)}m`
                          : `${match.distanceKm.toFixed(1)}km`}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Match: {match.matchScore}%
                    </span>
                    <div className="text-[9px] text-slate-500 flex flex-wrap gap-0.5 max-w-[140px]">
                      {match.reasons.slice(0, 2).map((r, i) => (
                        <span key={i} className="bg-white/50 px-1.5 py-0.5 rounded border border-slate-200">{r}</span>
                      ))}
                    </div>
                  </div>
                </div>
                {/* Quick actions for supplier */}
                <div className="flex gap-1.5 mt-2 pt-2 border-t border-teal-100">
                  {match.supplier.phone && (
                    <a
                      href={generateWaLink(match.supplier.phone!, `Hola, soy un Ángel de WMM Rescate. ¿Tienen disponibles: ${m.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}? (Distancia: ~${Math.round(match.distanceKm * 10) / 10}km)`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-1 py-1.5 text-[10px] font-bold bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                    >
                      <MessageSquareText size={11} /> WhatsApp
                    </a>
                  )}
                  {match.supplier.lat && match.supplier.lng && (
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${match.supplier.lat},${match.supplier.lng}&travelmode=driving`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-1 py-1.5 text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      <Navigation size={11} /> Ir
                    </a>
                  )}
                </div>
              </div>
            ))}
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
      <div className="flex justify-between items-start mb-3">
        <span className={cn('text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-2 border', StatusInfo.color)}>
          <StatusIcon size={14} />
          {StatusInfo.text}
        </span>
        <span className={cn('text-[10px] font-bold px-3 py-1.5 rounded-lg flex gap-1.5 uppercase tracking-widest items-center', CatInfo.bgLight, CatInfo.textColor)}>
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