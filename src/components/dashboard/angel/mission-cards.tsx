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

