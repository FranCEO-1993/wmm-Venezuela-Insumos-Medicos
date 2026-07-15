'use client';
import React, { memo, useCallback } from 'react';
import {
  ShieldAlert, CheckCircle, XCircle, User, Phone, Siren, Store, Copy,
  CheckSquare, MessageSquare, DollarSign, RotateCcw, ClipboardList
} from 'lucide-react';
import Tooltip from '@/components/ui/Tooltip';
import WaButton from '@/components/ui/WaButton';
import ShareMission from '@/components/ui/ShareMission';
import MissionTimeline from '@/components/MissionTimeline';
import type { Mission } from '@/lib/types';

// ── Pending Verification Card ──

import CopyButton from '@/components/ui/CopyButton';

interface PendingVerificationCardProps {
  mission: Mission;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onCopySummary: (text: string) => void;
}

export const PendingVerificationCard = memo(function PendingVerificationCard({
  mission: m,
  onApprove,
  onReject,
  onCopySummary,
}: PendingVerificationCardProps) {
  const handleApprove = useCallback(() => onApprove(m.id), [m.id, onApprove]);
  const handleReject = useCallback(() => onReject(m.id), [m.id, onReject]);

  return (
    <div className={`p-5 rounded-2xl border shadow-sm ${m.extremeUrgency ? 'bg-red-50 border-red-200 ring-1 ring-red-500/10' : 'bg-white border-slate-200'}`}>
      {m.extremeUrgency && (
        <div className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded inline-flex gap-1 mb-3 uppercase tracking-wide">
          <Siren size={12} /> Riesgo Vital Reportado
        </div>
      )}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-bold text-lg text-slate-900">{m.hospital}</h3>
          <p className="text-xs text-slate-500 mb-3">{m.contactName}{m.contactRole ? ` • ${m.contactRole}` : ''}</p>
        </div>
        <div className="flex flex-col items-end">
          <ShareMission mission={m} onCopy={() => onCopySummary('Resumen copiado')} />
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-slate-400 font-mono">{m.id.split('-')[0]}</span>
            <CopyButton textToCopy={m.id} className="bg-transparent border-0 py-1 px-2 text-slate-400 hover:bg-slate-100">
              <Copy size={14} />
            </CopyButton>
          </div>
        </div>
      </div>
      <div className="bg-slate-50 p-3 rounded-lg text-xs text-slate-700 font-mono mb-4 border border-slate-200">
        <p className="text-slate-400 mb-1 uppercase tracking-wide font-sans not-italic">Insumos:</p>
        {m.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
      </div>
      <div className="mb-4">
        <WaButton
          phone={m.phone}
          message={`WMM RESCATE:\n\nHola ${m.contactName}, recibimos tu SOS para ${m.hospital}. Te escribimos para validar tu requerimiento antes de enviar al equipo...`}
          label="Validar vía WhatsApp"
          className="w-full bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 py-3 rounded-xl text-sm"
        />
      </div>
      <div className="flex gap-2">
        <button onClick={handleApprove} className="flex-1 bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 rounded-xl text-sm flex justify-center items-center gap-2 shadow-sm transition-colors">
          <CheckCircle size={18} /> APROBAR SOS <Tooltip text="Publica la misión en el mapa para que los Ángeles la vean." style="info" />
        </button>
        <button onClick={handleReject} className="px-4 bg-white border border-slate-200 hover:bg-red-50 hover:border-red-300 text-slate-400 hover:text-red-500 font-bold rounded-xl transition-all" title="Rechazar SOS">
          <XCircle size={20} />
        </button>
      </div>
    </div>
  );
});

// ── Pending Funds Card ──

interface PendingFundsCardProps {
  mission: Mission;
  onApproveFunds: (id: string) => void;
  onRejectFunds: (id: string) => void;
  onCopy: (text: string) => void;
}

export const PendingFundsCard = memo(function PendingFundsCard({
  mission: m,
  onApproveFunds,
  onRejectFunds,
  onCopy,
}: PendingFundsCardProps) {
  const handleApproveFunds = useCallback(() => onApproveFunds(m.id), [m.id, onApproveFunds]);
  const handleRejectFunds = useCallback(() => onRejectFunds(m.id), [m.id, onRejectFunds]);
  const handleCopyCost = useCallback(() => onCopy(m.cost ?? ''), [m.cost, onCopy]);
  const handleCopyZelle = useCallback(() => onCopy(m.angelZelle ?? ''), [m.angelZelle, onCopy]);

  return (
    <div className="bg-white border border-emerald-200 rounded-2xl p-5 shadow-sm">
      <div className="flex items-start justify-between mb-4 border-b border-slate-100 pb-4">
        <div>
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Ángel en caja</p>
          <p className="font-bold text-slate-900 flex items-center gap-1"><User size={14} className="text-emerald-500" /> {m.angelName}</p>
          {m.angel_phone && (
            <a href={`tel:${m.angel_phone}`} className="text-xs text-blue-600 font-bold flex items-center gap-1 mt-1 hover:underline">
              <Phone size={12} /> {m.angel_phone}
            </a>
          )}
          <p className="text-xs text-slate-500 mt-1">Destino: {m.hospital}</p>
        </div>
        <div className="flex items-start gap-3">
          <ShareMission mission={m} onCopy={() => onCopy('Resumen copiado')} />
          <div className="text-right">
            <p className="text-[10px] text-emerald-600 uppercase font-bold tracking-wider">Monto a Enviar</p>
            <div className="flex items-center justify-end gap-2 cursor-pointer hover:text-emerald-600 transition-colors" onClick={handleCopyCost}>
              <p className="text-4xl font-black text-slate-900">${m.cost}</p>
              <Copy size={16} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-all" />
            </div>
          </div>
        </div>
      </div>
      <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-4">
        <p className="text-[10px] text-slate-400 uppercase font-bold mb-2">Enviar Zelle a:</p>
        <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200 cursor-pointer hover:border-emerald-400 transition-colors" onClick={handleCopyZelle}>
          <span className="font-mono text-emerald-700 text-base font-bold truncate">{m.angelZelle}</span>
          <Copy size={18} className="text-slate-400" />
        </div>
        {m.supplier_name && (
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 bg-white p-3 rounded-lg border border-slate-200">
            <Store size={14} className="text-teal-500 shrink-0" />
            <span className="font-semibold text-slate-700">Farmacia:</span> {m.supplier_name}
          </div>
        )}
        {m.angelNotes && (
          <div className="mt-4 border-t border-slate-200 pt-3">
            <p className="text-[10px] text-amber-600 uppercase font-bold mb-1 flex items-center gap-1">
              <MessageSquare size={12} /> Notas del Ángel
            </p>
            <p className="text-sm text-slate-700 italic bg-amber-50 p-2 rounded border border-amber-200">
              &ldquo;{m.angelNotes}&rdquo;
            </p>
          </div>
        )}
      </div>
      <div className="flex gap-2 items-stretch">
        <button onClick={handleApproveFunds} className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-white font-black py-4 rounded-xl flex justify-center items-center gap-2 shadow-sm transition-all">
          <CheckSquare size={20} /> CONFIRMAR ZELLE
          <Tooltip text="Marca el Zelle como enviado. El Ángel recibirá la notificación." style="info" />
        </button>
        {m.angel_phone && (
          <WaButton
            phone={m.angel_phone}
            message={`WMM RESCATE: ¡Hola ${m.angelName}! Admin te ha enviado $${m.cost ?? ''} por Zelle para la compra en ${m.supplier_name || 'la farmacia'}. Confirma que lo recibiste. ¡Gracias! 🚀`}
            label="Notificar"
            className="bg-blue-50 border border-blue-200 text-blue-700 rounded-xl px-3"
          />
        )}
        <button onClick={handleRejectFunds} className="px-4 bg-white border border-slate-200 hover:bg-red-50 hover:border-red-300 text-slate-400 hover:text-red-500 font-bold rounded-xl transition-all" title="Rechazar Monto">
          <XCircle size={20} />
        </button>
      </div>
    </div>
  );
});

// ── Completed Audit Card ──

interface CompletedCardProps {
  mission: Mission;
}

export const CompletedCard = memo(function CompletedCard({ mission: m }: CompletedCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <h3 className="font-bold text-slate-900 mb-3">{m.hospital}</h3>
      <MissionTimeline mission={m} />
    </div>
  );
});

// ── Rejected Card ──

interface RejectedCardProps {
  mission: Mission;
  onReopen: (id: string) => void;
}

export const RejectedCard = memo(function RejectedCard({ mission: m, onReopen }: RejectedCardProps) {
  const handleReopen = useCallback(() => onReopen(m.id), [m.id, onReopen]);

  return (
    <div className="bg-white border border-red-200 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4">
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-sm text-slate-900 truncate">{m.hospital}</h3>
        <p className="text-[10px] text-slate-500 truncate">{m.contactName}{m.contactRole ? ` • ${m.contactRole}` : ''}</p>
      </div>
      <button
        onClick={handleReopen}
        className="shrink-0 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 font-bold text-xs px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
      >
        <RotateCcw size={14} /> Re-abrir
      </button>
    </div>
  );
});
