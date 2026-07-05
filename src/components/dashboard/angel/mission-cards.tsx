/**
 * Memoized mission card components for AngelView.
 * Extracted to prevent full re-renders of the mission list when unrelated state changes.
 */
'use client';
import React, { memo } from 'react';
import {
  MapPin, Siren, ChevronRight, CheckCircle, Activity, PartyPopper,
  MessageSquareText, Clipboard,
} from 'lucide-react';
import Tooltip from '@/components/ui/Tooltip';
import ShareMission from '@/components/ui/ShareMission';
import { CATEGORIES } from '@/lib/constants';
import { calculateDistance, generateWaLink } from '@/lib/utils';
import type { Mission } from '@/lib/types';
import type { SupplierMatchScore } from '@/lib/utils';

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
      className={`${
        m.extremeUrgency
          ? 'bg-red-50 border-red-300 ring-1 ring-red-500/15'
          : 'bg-white border-slate-200'
      } rounded-2xl p-5 border shadow-sm relative transition-all hover:shadow-md`}
    >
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
        className={`text-xl font-bold mb-1 leading-tight ${
          m.extremeUrgency ? 'text-red-600' : 'text-slate-900'
        }`}
      >
        {m.hospital}
      </h3>
      <p className="text-xs text-slate-500 mb-4">{m.address}</p>
      {m.extremeUrgency && (
        <div className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded inline-flex items-center gap-1 mb-4 uppercase animate-pulse shadow-sm">
          <Siren size={12} /> Prioridad Absoluta
        </div>
      )}
      {location && smartMatches.length > 0 && (
        <div className="mb-3 p-3 bg-teal-50 border border-teal-200 rounded-xl animate-in fade-in">
          <p className="text-[10px] text-teal-700 font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
            <MessageSquareText size={12} /> Mejores farmacias para estos insumos
          </p>
          <div className="space-y-1.5">
            {smartMatches.filter(m => m.supplier.phone).map((match, i) => (
              <button
                key={match.supplier.name}
                onClick={() => {
                  const message = `Hola, soy un Ángel de WMM Rescate. Necesito cotizar los siguientes insumos:\n${m.items
                    .map((it) => `- ${it.quantity}x ${it.name}`)
                    .join('\n')}\n¿Me pueden confirmar disponibilidad y precio?`;
                  window.open(
                    generateWaLink(match.supplier.phone!, message),
                    '_blank',
                    'noopener,noreferrer'
                  );
                  showToast(`Abriendo WhatsApp con ${match.supplier.name}`);
                }}
                className="w-full bg-white border border-teal-200 text-slate-800 text-[11px] font-bold px-3 py-2 rounded-lg hover:bg-teal-50 transition-all flex justify-between items-center gap-2"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold ${
                      i === 0
                        ? 'bg-teal-500'
                        : i === 1
                          ? 'bg-blue-500'
                          : 'bg-slate-400'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="truncate">{match.supplier.name}</span>
                  {match.matchedSpecializations.length > 0 && (
                    <span className="text-[8px] bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded font-mono">
                      {match.matchedSpecializations.join(', ')}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-teal-600 text-[10px] font-mono bg-teal-50 px-2 py-0.5 rounded">
                    {match.distanceKm.toFixed(1)} km
                  </span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-mono">
                    {match.matchScore}%
                  </span>
                </div>
              </button>
            ))}
          </div>
          <p className="text-[9px] text-teal-600 mt-2 text-center">
            Ordenadas por: coincidencia de insumos + distancia + verificación
          </p>
          <ShareMission mission={m} onCopy={() => showToast('Resumen copiado')} />
        </div>
      )}
      <div className="flex gap-2">
        <button
          onClick={() => handleTakeMission(m.id)}
          disabled={!angelName || loadingAction === m.id}
          className={`group flex-1 ${
            m.extremeUrgency
              ? 'bg-red-600 hover:bg-red-500'
              : CatInfo.color + ' hover:brightness-105'
          } text-white font-black text-lg py-4 rounded-xl shadow-sm transition-all flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {loadingAction === m.id ? 'Cargando...' : 'RECLAMAR MISIÓN'}
          <ChevronRight
            size={20}
            className="group-hover:translate-x-0.5 transition-transform"
          />
        </button>
        {/* New Quick Claim button */}
        <button
          onClick={() => handleTakeMission(m.id)}
          disabled={!angelName || loadingAction === m.id}
          className={`w-28 text-sm font-bold flex flex-col items-center justify-center p-2 rounded-xl border-2 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${
            loadingAction === m.id
              ? 'bg-slate-100 border-slate-200 text-slate-400'
              : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100 hover:border-emerald-400'
          }`}
          title="Tomar esta misión inmediatamente"
        >
          {loadingAction === m.id ? (
            <div className="w-5 h-5 border-2 border-slate-300 border-t-slate-500 rounded-full animate-spin"></div>
          ) : (
            <Siren size={20} />
          )}
          <span className="mt-1">{loadingAction === m.id ? '...' : 'SOS'}</span>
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

// ── Angel Mission Card (missions already taken — My Missions tab) ──

interface MyMissionCardProps {
  mission: Mission;
  handleConfirmDelivery: (m: Mission) => void;
}

export const MyMissionCard = memo(function MyMissionCard({
  mission: m,
  handleConfirmDelivery,
}: MyMissionCardProps) {
  const CatInfo = CATEGORIES[m.category];
  const isPendingFunds = m.status === 'pending_funds';
  const isFunded = m.status === 'funded';
  const isEnRoute = m.status === 'en_route';
  const isCompleted = m.status === 'completed' || m.status === 'delivery_confirmed';
  const isActive = m.status === 'active';
  const isConfirmed = m.status === 'delivery_confirmed';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div
        className={`p-4 border-b border-slate-100 ${
          isEnRoute
            ? 'bg-blue-50'
            : isCompleted || isConfirmed
              ? 'bg-emerald-50'
              : isPendingFunds
                ? 'bg-amber-50'
                : isFunded
                  ? 'bg-sky-50'
                  : isActive
                    ? 'bg-teal-50'
                    : 'bg-slate-50'
        }`}
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">
              Estado
            </p>
            <h3
              className={`font-black text-lg ${
                isEnRoute
                  ? 'text-blue-600'
                  : isCompleted
                    ? 'text-emerald-600'
                    : isConfirmed
                      ? 'text-blue-700'
                      : isPendingFunds
                        ? 'text-amber-600'
                        : isFunded
                          ? 'text-sky-600'
                          : isActive
                            ? 'text-teal-600'
                            : 'text-slate-700'
              }`}
            >
              {isActive
                ? 'En Compra'
                : isPendingFunds
                  ? 'Esperando Zelle'
                  : isFunded
                    ? 'Zelle Recibido'
                    : isEnRoute
                      ? 'En Camino'
                      : isCompleted
                        ? 'Entregada'
                        : isConfirmed
                          ? '✓ Confirmada'
                          : m.status}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-bold px-2 py-1 rounded-lg ${CatInfo.bgLight} ${CatInfo.textColor}`}
            >
              {CatInfo.label.split('/')[0]}
            </span>
            {m.cost && (
              <span className="text-base font-black text-emerald-600">
                ${m.cost}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="p-4">
        <p className="text-sm font-bold text-slate-900 mb-2">
          {m.hospital} •{' '}
          <span className="font-normal text-slate-500">{m.address}</span>
        </p>
        <p className="text-xs text-slate-500 mb-3">{m.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}</p>

        {/* Celebration for delivery_confirmed */}
        {isConfirmed && (
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-4 text-center mb-3 animate-in zoom-in">
            <PartyPopper size={28} className="mx-auto text-emerald-500 mb-2" />
            <p className="text-sm font-bold text-emerald-700">
              ¡Misión Completada!
            </p>
            <p className="text-xs text-emerald-600">
              El receptor confirmó la recepción. Gracias por tu servicio. 🙌
            </p>
          </div>
        )}

        {isCompleted && !isConfirmed && (
          <div className="mb-3 pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-400 mb-2">
              ¿El receptor ya recibió todo?
            </p>
            <button
              onClick={() => handleConfirmDelivery(m)}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-2.5 rounded-xl transition-all text-sm flex items-center justify-center gap-1.5"
            >
              <CheckCircle size={16} /> Confirmar Recepción
            </button>
          </div>
        )}

        <div className="border-t border-slate-100 pt-3 space-y-2">
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">
            Historial
          </p>
          {m.logs &&
            m.logs.slice(-3).map((log, i) => (
              <div key={i} className="flex gap-3 text-xs">
                <span className="text-slate-400 font-mono shrink-0">
                  {log.time}
                </span>
                <span
                  className={
                    i === Math.min(m.logs.length - 1, 2)
                      ? 'text-slate-800 font-bold'
                      : 'text-slate-500'
                  }
                >
                  {log.msg}
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
});
