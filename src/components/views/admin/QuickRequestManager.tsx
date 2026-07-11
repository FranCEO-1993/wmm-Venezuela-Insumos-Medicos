'use client';
import type { ViewProps, Mission } from '@/lib/types';
import { useMissions } from '@/hooks/useMissions';
import { useState, useMemo } from 'react';
import { Search, X, ShieldAlert, Store, Phone, CheckCircle, XCircle, MessageSquare } from 'lucide-react';
import WaButton from '@/components/ui/WaButton';
import { batchUpdateMissionStatus } from '@/lib/actions/admin-actions';

export default function QuickRequestManager({ showToast }: ViewProps) {
  const { missions, updateMission } = useMissions({ initialStatus: ['pending_verification', 'open'] });
  const [searchQuery, setSearchQuery] = useState('');
  const [processingBatch, setProcessingBatch] = useState<string | null>(null);

  const quickRequests = useMemo(() => {
    let list = missions.filter(m =>
      m.hospital === 'Solicitud Rápida' ||
      m.hospital === 'N/A' ||
      m.extremeUrgency
    );
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(m =>
        m.items.some(item => item.name.toLowerCase().includes(q)) ||
        m.contactName.toLowerCase().includes(q)
      );
    }
    return list;
  }, [missions, searchQuery]);

  const pending = quickRequests.filter(m => m.status === 'pending_verification');
  const published = quickRequests.filter(m => m.status === 'open');

  const approveAll = async () => {
    if (processingBatch || pending.length === 0) return;
    setProcessingBatch('approve');
    const ids = pending.map(m => m.id);
    const result = await batchUpdateMissionStatus(ids, 'open');
    if (result.success) {
      showToast(`${ids.length} solicitudes rápidas publicadas`);
    } else {
      showToast(`Error al publicar: ${result.error}`, 'error');
    }
    setProcessingBatch(null);
  };

  const rejectAll = async () => {
    if (processingBatch || pending.length === 0) return;
    setProcessingBatch('reject');
    const ids = pending.map(m => m.id);
    const result = await batchUpdateMissionStatus(ids, 'rejected');
    if (result.success) {
      showToast(`${ids.length} solicitudes rechazadas`, 'error');
    } else {
      showToast(`Error al rechazar: ${result.error}`, 'error');
    }
    setProcessingBatch(null);
  };

  const approveOne = (id: string) => {
    updateMission(id, { status: 'open' }, 'Solicitud rápida verificada');
    showToast('Solicitud publicada');
  };

  const rejectOne = (id: string) => {
    updateMission(id, { status: 'rejected' }, 'Solicitud rápida rechazada');
    showToast('Solicitud rechazada', 'error');
  };

  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Solicitudes Rápidas</h1>
        <p className="text-sm text-slate-500">
          Solicitudes urgentes de medicamentos que llegan sin información de hospital o contacto.
          Verifícalas y publícalas para que los Ángeles las tomen.
        </p>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Buscar por medicamento..."
          className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5">
            <X size={14} />
          </button>
        )}
      </div>

      {/* Pending verification */}
      <div>
        <h2 className="text-sm font-bold text-amber-600 mb-3 flex items-center gap-2 uppercase tracking-wide">
          <ShieldAlert size={16} /> Pendientes ({pending.length})
        </h2>
        {pending.length >= 2 && (
          <div className="flex gap-2 mb-3">
            <button
              onClick={approveAll}
              disabled={processingBatch !== null}
              className="flex-1 bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              <CheckCircle size={14} /> Aprobar todas ({pending.length})
            </button>
            <button
              onClick={rejectAll}
              disabled={processingBatch !== null}
              className="flex-1 bg-red-500 hover:bg-red-400 disabled:opacity-50 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              <XCircle size={14} /> Rechazar todas ({pending.length})
            </button>
          </div>
        )}
        {pending.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6 bg-white border border-slate-200 border-dashed rounded-xl">
            No hay solicitudes rápidas pendientes.
          </p>
        ) : (
          <div className="space-y-3">
            {pending.map(m => (
              <QuickRequestCard
                key={m.id}
                mission={m}
                onApprove={() => approveOne(m.id)}
                onReject={() => rejectOne(m.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Published / Open */}
      {published.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-emerald-600 mb-3 flex items-center gap-2 uppercase tracking-wide">
            <Store size={16} /> Publicadas ({published.length})
          </h2>
          <div className="space-y-3">
            {published.map(m => (
              <div key={m.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {m.items.map(i => i.name).join(', ')}
                  </p>
                  <p className="text-xs text-slate-500">
                    {m.contactName} · {m.phone} · {m.angelName ? `Ángel: ${m.angelName}` : 'Sin ángel'}
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded-full whitespace-nowrap ml-2">
                  Publicada
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function QuickRequestCard({ mission, onApprove, onReject }: { mission: Mission; onApprove: () => void; onReject: () => void }) {
  const itemSummary = mission.items.map(i => `${i.quantity}× ${i.name}`).join(', ');
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
      <div className="flex items-start justify-between mb-2">
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900">{itemSummary || 'Sin insumos listados'}</p>
          <p className="text-xs text-slate-500 mt-1">
            {mission.contactName} {mission.phone !== 'N/A' ? `· ${mission.phone}` : ''}
          </p>
        </div>
      </div>
      {mission.phone !== 'N/A' && (
        <div className="mb-3">
          <WaButton
            phone={mission.phone}
            message={`WMM RESCATE:\n\nHola ${mission.contactName}, recibimos tu solicitud urgente de medicamentos. Te escribimos para validar tu requerimiento...`}
            label="Contactar"
            className="w-full bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 py-2 rounded-xl text-xs"
          />
        </div>
      )}
      <div className="flex gap-2">
        <button onClick={onApprove} className="flex-1 bg-teal-600 hover:bg-teal-500 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1 transition-colors">
          <CheckCircle size={14} /> Publicar
        </button>
        <button onClick={onReject} className="flex-1 bg-white border border-slate-200 hover:bg-red-50 hover:border-red-300 text-slate-400 hover:text-red-500 font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1 transition-colors">
          <XCircle size={14} /> Rechazar
        </button>
      </div>
    </div>
  );
}
