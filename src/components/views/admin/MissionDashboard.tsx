'use client';
import { useMemo, useState, useRef, useEffect } from 'react';
import FilterButtonGroup from '@/components/ui/FilterButtonGroup';
import { ShieldAlert, DollarSign, CheckCircle, CheckSquare, XCircle, Siren, User, MessageSquare, Copy, ClipboardCheck, ListTodo, Search, X, Store, RotateCcw, Phone, ClipboardList, ListFilter } from 'lucide-react';

import Tooltip, { InlineHelp } from '@/components/ui/Tooltip';
import WaButton from '@/components/ui/WaButton';
import type { ViewProps, Mission } from '@/lib/types';
import ActionCenter from './ActionCenter';
import MissionTimeline from '@/components/MissionTimeline';
import { usePersistedState } from '@/hooks/usePersistedState';
import { useTabBadge } from '@/hooks/useTabBadge';
import ShareMission from '@/components/ui/ShareMission';
import { batchUpdateMissionStatus } from '@/lib/actions/admin-actions';
import MissionCardSkeleton from './MissionCardSkeleton';
import { useMissions } from '@/hooks/useMissions';
import DashboardSkeleton from './DashboardSkeleton';
import { VirtualizedList } from '@/components/ui/VirtualizedList';
import { SUPPLIERS } from '@/lib/suppliers';
import { isSupplierOpenNow } from '@/lib/utils';

export default function MissionDashboard({ showToast }: ViewProps) {
  const { missions, updateMission, loading, fetchMore, hasMore } = useMissions();
  const [searchQuery, setSearchQuery] = usePersistedState('wmm_admin_search_query', '');
  const [statusFilter, setStatusFilter] = usePersistedState('wmm_admin_status_filter', 'todos');
  const [categoryFilter, setCategoryFilter] = usePersistedState('wmm_admin_category_filter', 'todas');
  const [dateFilter, setDateFilter] = usePersistedState('wmm_admin_date_filter', 'all');
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (topRef.current) {
      const scrollable = topRef.current.closest('.overflow-y-auto');
      if (scrollable) (scrollable as HTMLElement).scrollTop = 0;
    }
  }, [searchQuery, statusFilter, categoryFilter, dateFilter]);

  const filteredMissions = useMemo(() => {
    let list = missions;
    if (statusFilter !== 'todos') {
      list = list.filter(m => m.status === statusFilter);
    }
    if (categoryFilter !== 'todas') {
      list = list.filter(m => m.category === categoryFilter);
    }
    if (dateFilter !== 'all') {
      const now = new Date();
      list = list.filter(m => {
        const logTime = m.logs?.[0]?.ts || m.logs?.[0]?.time;
        if (!logTime) return true;
        const missionDate = new Date(logTime.includes('T') ? logTime : `2026-01-01T${logTime}:00`);
        if (dateFilter === 'today') {
          return missionDate.toDateString() === now.toDateString();
        }
        if (dateFilter === 'week') {
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return missionDate >= weekAgo;
        }
        if (dateFilter === 'month') {
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          return missionDate >= monthAgo;
        }
        return true;
      });
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(m =>
        m.hospital.toLowerCase().includes(q) ||
        m.contactName.toLowerCase().includes(q) ||
        m.phone.includes(q) ||
        (m.angelName || '').toLowerCase().includes(q) ||
        m.items.some(item => item.name.toLowerCase().includes(q))
      );
    }
    return list;
  }, [missions, searchQuery, statusFilter, categoryFilter, dateFilter]);

  const pendingVerification = useMemo(() => missions.filter(m => m.status === 'pending_verification'), [missions]);
  const pendingFunds = useMemo(() => missions.filter(m => m.status === 'pending_funds'), [missions]);
  const completed = useMemo(() => missions.filter(m => m.status === 'completed'), [missions]);
  const [showActionCenter, setShowActionCenter] = useState(false);
  const totalActions = pendingVerification.length + pendingFunds.length;
  const [processingBatch, setProcessingBatch] = useState<string | null>(null);

  const approveAllSOS = async () => {
    if (processingBatch || pendingVerification.length === 0) return;
    setProcessingBatch('approve');
    const ids = pendingVerification.map(m => m.id);
    const result = await batchUpdateMissionStatus(ids, 'open');
    if (result.success) {
      showToast(`${ids.length} SOS aprobados y publicados`);
    } else {
      showToast(`Error al aprobar SOS: ${result.error}`, 'error');
    }
    setProcessingBatch(null); 
  };

  const rejectAllSOS = async () => {
    if (processingBatch || pendingVerification.length === 0) return;
    setProcessingBatch('reject');
    const ids = pendingVerification.map(m => m.id);
    const result = await batchUpdateMissionStatus(ids, 'rejected');
    if (result.success) {
      showToast(`${ids.length} SOS rechazados`, 'error');
    } else {
      showToast(`Error al rechazar SOS: ${result.error}`, 'error');
    }
    setProcessingBatch(null); 
  };

  const exportSummary = () => {
    const statusLabels: Record<string, string> = {
      pending_verification: 'SOS por Verificar',
      open: 'Abierta',
      angel_assigned: 'Ángel Asignado',
      active: 'Activa (comprando)',
      pending_funds: 'Pendiente Zelle',
      funded: 'Zelle Enviado',
      en_route: 'En Ruta',
      completed: 'Completada',
      delivery_confirmed: 'Confirmada',
      rejected: 'Rechazada',
    };
    const lines: string[] = [];
    const now = new Date();
    lines.push(`📊 RESUMEN WMM RESCATE`);
    lines.push(`📅 ${now.toLocaleDateString('es-VE')} — ${now.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' })}`);
    lines.push(`📋 Filtradas: ${filteredMissions.length} de ${missions.length} misiones`);
    lines.push('');
    const groups = new Map<string, Mission[]>();
    for (const m of filteredMissions) {
      const arr = groups.get(m.status) ?? [];
      arr.push(m);
      groups.set(m.status, arr);
    }
    for (const [status, items] of groups) {
      lines.push(`▸ ${statusLabels[status] ?? status}: ${items.length}`);
      for (const m of items) {
        const cost = m.cost ? ` $${m.cost}` : '';
        const angel = m.angelName ? ` → ${m.angelName}` : '';
        const cat = m.category ? ` [${m.category}]` : '';
        lines.push(`  • ${m.hospital} — ${m.contactName} (${m.phone})${angel}${cost}${cat}`);
      }
      lines.push('');
    }
    const totalPending = filteredMissions
      .filter(m => m.status === 'pending_funds' && m.cost)
      .reduce((sum, m) => sum + Number(m.cost ?? 0), 0);
    if (totalPending > 0) {
      lines.push(`💰 Zelle pendiente: $${totalPending}`);
    }
    navigator.clipboard.writeText(lines.join('\n'));
    showToast(`Resumen de ${filteredMissions.length} misiones copiado al portapapeles`);
  };

  const getMissionCardHeight = (mission: Mission) => {
    let height = 250; // base height
    if (mission.items) {
      height += mission.items.length * 15;
    }
    if (mission.extremeUrgency) height += 30;
    return height;
  };

  useTabBadge(totalActions, 'admin');

  const approveSOS = (id: string) => { updateMission(id, { status: 'open' }, 'Verificada y Publicada por Admin'); showToast('Misión publicada en el mapa'); };  const rejectSOS = (id: string) => {
    const reason = window.prompt('Razón del rechazo (opcional). Esta nota será visible para el solicitante.');
    if (reason === null) return; // User cancelled
    updateMission(id, { status: 'rejected', admin_notes: reason || 'Rechazado por admin sin nota.' }, `Rechazada por Admin: ${reason}`);
    showToast('Misión rechazada y archivada', 'error');
  };
  const reopenSOS = (id: string) => { updateMission(id, { status: 'open' }, 'Re-abierta por Admin (2da oportunidad)'); showToast('Misión re-abierta en el mapa'); };

  const approveFunds = (id: string) => {
    const m = missions.find(x => x.id === id);
    updateMission(
      id,
      { status: 'funded', adminFeedback: null, funds_sent_at: new Date().toISOString() },
      `Zelle enviado: $${m?.cost ?? '?'} → ${m?.angelZelle ?? 'Ángel'}`,
    );
    showToast('Zelle confirmado al Ángel');
  };
  const rejectFunds = (id: string) => {
    const reason = window.prompt('Razón para rechazar los fondos (opcional). La nota será visible para el Ángel.');
    if (reason === null) return; // User cancelled
    updateMission(id, { status: 'active', adminFeedback: reason || 'Monto irregular o falta info.', admin_notes: reason }, `Fondos Rechazados: ${reason}`);
    showToast('Rechazo enviado al Ángel', 'error');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copiado al portapapeles');
  };

  const emptyClass = 'text-sm text-slate-500 text-center p-6 bg-white border border-slate-200 border-dashed rounded-xl';
  const rejectBtn = 'px-4 bg-white border border-slate-200 hover:bg-red-50 hover:border-red-300 text-slate-400 hover:text-red-500 font-bold rounded-xl transition-all';

  return (
    <>
    {loading && missions.length === 0 ? (
        <DashboardSkeleton />
      ) : (
    <div className="p-4 space-y-8 pb-20" ref={topRef}>
      <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-slate-900">Admin Central</h1>
          <button onClick={() => setShowActionCenter(true)} className="relative bg-teal-600 text-white font-bold text-sm px-4 py-2 rounded-xl shadow-sm flex items-center gap-2 hover:bg-teal-500 transition-colors">
              <ListTodo size={18}/>
              Acciones ({totalActions}) <Tooltip text="Centro de control rápido para atender SOS y Zelles pendientes." style="info"/>
              {totalActions > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 ring-2 ring-white text-[10px] animate-pulse">{totalActions}</span>}
          </button>
          <button onClick={exportSummary} className="bg-white border border-slate-200 text-slate-600 font-bold text-sm px-3 py-2 rounded-xl shadow-sm flex items-center gap-2 hover:bg-slate-50 transition-colors" title="Copiar resumen al portapapeles">
              <ClipboardList size={16}/>
              Resumen
          </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar hospital, contacto, insumos..."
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
        <FilterButtonGroup
          options={[
            { value: 'todos', label: 'Todos' },
            { value: 'pending_verification', label: 'SOS' },
            { value: 'open', label: 'Abierta' },
            { value: 'active', label: 'Activa' },
            { value: 'pending_funds', label: 'Zelle' },
            { value: 'completed', label: 'Completada' },
            { value: 'rejected', label: 'Rechazada' },
          ]}
          selectedValue={statusFilter}
          onChange={setStatusFilter}
        />
        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-sm text-slate-700 font-medium outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors whitespace-nowrap"
        >
          <option value="todas">Todas las categorías</option>
          <option value="medica">Médica</option>
          <option value="damnificados">Damnificados</option>
          <option value="rescate">Rescate</option>
        </select>
        <FilterButtonGroup
          options={[
            { value: 'all', label: 'Todo el tiempo' },
            { value: 'today', label: 'Hoy' },
            { value: 'week', label: 'Semana' },
            { value: 'month', label: 'Mes' },
          ]}
          selectedValue={dateFilter}
          onChange={setDateFilter}
        />
      </div>

      {searchQuery || statusFilter !== 'todos' || categoryFilter !== 'todas' || dateFilter !== 'all' ? (
        <p className="text-xs text-slate-500 flex items-center gap-1 flex-wrap">
          Filtrado: {filteredMissions.length} de {missions.length} misiones
          {(searchQuery || statusFilter !== 'todos') && (
            <button
              onClick={() => { setSearchQuery(''); setStatusFilter('todos'); setCategoryFilter('todas'); setDateFilter('all'); }}
              className="text-teal-600 font-bold hover:underline ml-1"
            >
              Limpiar filtros
            </button>
          )}
        </p>
      ) : null}

      <div>
      <h2 className="text-sm font-bold text-amber-600 mb-4 flex items-center gap-2 uppercase tracking-wide"><ShieldAlert size={18}/> SOS por Verificar ({!loading && pendingVerification.length})</h2>
      {loading ? (
        <div className="space-y-4">
          <MissionCardSkeleton />
          <MissionCardSkeleton />
          <MissionCardSkeleton />
        </div>
      ) : (
        <>
          {pendingVerification.length >= 2 && (
            <div className="flex gap-2 mb-4">
              <button
                onClick={approveAllSOS}
                disabled={processingBatch !== null}
                className="flex-1 bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-sm"
              >
                <CheckCircle size={14}/> Aprobar todos ({pendingVerification.length})
              </button>
              <button
                onClick={rejectAllSOS}
                disabled={processingBatch !== null}
                className="flex-1 bg-red-500 hover:bg-red-400 disabled:opacity-50 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-sm"
              >
                <XCircle size={14}/> Rechazar todos ({pendingVerification.length})
              </button>
            </div>
          )}
          {pendingVerification.length === 0 ? (
              <p className={emptyClass}>Bandeja de SOS limpia. <span className="block font-normal text-slate-400 mt-1">Las nuevas solicitudes de doctores aparecerán aquí para que las valides.</span></p>
            ) : (
              <VirtualizedList
                items={pendingVerification}
                renderItem={(m: Mission) => (
                    <div className={`p-5 rounded-2xl border shadow-sm ${m.extremeUrgency ? 'bg-red-50 border-red-200 ring-1 ring-red-500/10' : 'bg-white border-slate-200'}`}>
                      {m.extremeUrgency && <div className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded inline-flex gap-1 mb-3 uppercase tracking-wide"><Siren size={12}/> Riesgo Vital Reportado</div>}
                      <div className="flex items-start justify-between"><div><h3 className="font-bold text-lg text-slate-900">{m.hospital}</h3>
                      <p className="text-xs text-slate-500 mb-3">{m.contactName}{m.contactRole ? ` • ${m.contactRole}` : ''}</p></div>
                      <ShareMission mission={m} onCopy={() => showToast('Resumen copiado')} /></div>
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
                          <InlineHelp>Llama o escribe al solicitante para verificar su identidad antes de aprobar.</InlineHelp>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => approveSOS(m.id)} className="flex-1 bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 rounded-xl text-sm flex justify-center items-center gap-2 shadow-sm transition-colors"><CheckCircle size={18} /> APROBAR SOS <Tooltip text="Publica la misión en el mapa para que los Ángeles la vean y la la tomen." style="info"/></button>
                        <button onClick={() => rejectSOS(m.id)} className={rejectBtn} title="Rechazar SOS"><XCircle size={20} /></button>
                      </div>
                    </div>
                )}
                getItemHeight={(index) => getMissionCardHeight(pendingVerification[index])}
                containerHeight={800}
                itemKey={(m) => m.id}
                className="space-y-4"
            />
              
            )}
        </>
      )}
      </div>

      <div className="h-px w-full bg-slate-200"></div>

      <div>
        <h2 className="text-sm font-bold text-emerald-600 mb-4 flex items-center gap-2 uppercase tracking-wide"><DollarSign size={18}/> Zelles por Despachar ({!loading && pendingFunds.length})</h2>
        {loading ? (
          <div className="space-y-4">
            <MissionCardSkeleton />
          </div>
        ) : (
          <>
            {pendingFunds.length === 0 ? (
              <p className={emptyClass}>No hay cotizaciones pendientes. <span className="block font-normal text-slate-400 mt-1">Cuando un Ángel envíe un costo desde una farmacia, lo verás aquí.</span></p>
            ) : (
              <div className="space-y-4">
                {pendingFunds.map(m => (
                  <div key={m.id} className="bg-white border border-emerald-200 rounded-2xl p-5 shadow-sm">
                    <div className="flex items-start justify-between mb-4 border-b border-slate-100 pb-4">
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Ángel en caja</p>
                        <p className="font-bold text-slate-900 flex items-center gap-1"><User size={14} className="text-emerald-500"/> {m.angelName}</p>
                        {m.angel_phone && (
                          <a
                            href={`tel:${m.angel_phone}`}
                            className="text-xs text-blue-600 font-bold flex items-center gap-1 mt-1 hover:underline"
                          >
                            <Phone size={12} /> {m.angel_phone}
                          </a>
                        )}
                        <p className="text-xs text-slate-500 mt-1">Destino: {m.hospital}</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <ShareMission mission={m} onCopy={() => showToast('Resumen copiado')} />
                        <div className="text-right">
                          <p className="text-[10px] text-emerald-600 uppercase font-bold tracking-wider">Monto a Enviar</p>
                          <div className="flex items-center justify-end gap-2 group cursor-pointer" onClick={() => copyToClipboard(m.cost ?? '')}><p className="text-4xl font-black text-slate-900 group-hover:text-emerald-600 transition-colors">${m.cost}</p><Copy size={16} className="text-slate-300 group-hover:text-emerald-500 opacity-0 group-hover:opacity-100 transition-all"/></div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-4">
                      <p className="text-[10px] text-slate-400 uppercase font-bold mb-2">Enviar Zelle a:</p>
                      <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200 cursor-pointer hover:border-emerald-400 transition-colors" onClick={() => copyToClipboard(m.angelZelle ?? '')}><span className="font-mono text-emerald-700 text-base font-bold truncate">{m.angelZelle}</span><Copy size={18} className="text-slate-400"/></div>
                      {m.supplier_name && (<div className="mt-2 flex items-center gap-2 text-xs text-slate-500 bg-white p-3 rounded-lg border border-slate-200"><Store size={14} className="text-teal-500 shrink-0"/><span className="font-semibold text-slate-700">Farmacia:</span> {m.supplier_name}</div>)}
                      {m.angelNotes && (<div className="mt-4 border-t border-slate-200 pt-3"><p className="text-[10px] text-amber-600 uppercase font-bold mb-1 flex items-center gap-1"><MessageSquare size={12}/> Notas del Ángel</p><p className="text-sm text-slate-700 italic bg-amber-50 p-2 rounded border border-amber-200">&ldquo;{m.angelNotes}&rdquo;</p></div>)}
                    </div>
                    <div className="flex gap-2 items-stretch">
                        <button onClick={() => approveFunds(m.id)} className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-white font-black py-4 rounded-xl flex justify-center items-center gap-2 shadow-sm transition-all"><CheckSquare size={20} /> CONFIRMAR ZELLE <Tooltip text="Marca el Zelle como enviado. El Ángel recibirá la notificación y podrá pagar en la tienda." style="info"/></button>
                        {m.angel_phone && (
                          <WaButton
                            phone={m.angel_phone}
                            message={`WMM RESCATE: ¡Hola ${m.angelName}! Admin te ha enviado $${m.cost ?? ''} por Zelle para la compra en ${m.supplier_name || 'la farmacia'}. Confirma que lo recibiste. ¡Gracias por tu servicio! 🚀`}
                            label="Notificar"
                            className="bg-blue-50 border border-blue-200 text-blue-700 rounded-xl px-3"
                          />
                        )}
                        <button onClick={() => rejectFunds(m.id)} className={rejectBtn} title="Rechazar Monto"><XCircle size={20} /></button>
                    </div>
                  </div>
                ))}
              </div>
              )}
              </>
              )}
              </div>

              {/* Supplier Intelligence — compact dashboard widget */}
              <div className="bg-gradient-to-br from-slate-50 to-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <h2 className="text-sm font-bold text-indigo-600 mb-4 flex items-center gap-2 uppercase tracking-wide">
                  <Store size={18} /> Inteligencia de Proveedores
                </h2>
                {(() => {
                  const verified = SUPPLIERS.filter(s => s.is_verified).length;
                  const total = SUPPLIERS.length;
                  const openNow = SUPPLIERS.filter(s => isSupplierOpenNow(s.hours)).length;
                  const chains = new Set(SUPPLIERS.map(s => s.chain).filter(Boolean)).size;
                  const havePhone = SUPPLIERS.filter(s => s.phone).length;
                  return (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      <div className="bg-white rounded-xl border border-slate-200 p-3 text-center">
                        <p className="text-lg font-black text-slate-900">{total}</p>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Total</p>
                      </div>
                      <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-3 text-center">
                        <p className="text-lg font-black text-emerald-700">{verified}</p>
                        <p className="text-[10px] text-emerald-600 uppercase font-bold">Verificados</p>
                      </div>
                      <div className="bg-green-50 rounded-xl border border-green-200 p-3 text-center">
                        <p className="text-lg font-black text-green-700">{openNow}</p>
                        <p className="text-[10px] text-green-600 uppercase font-bold">Abiertos ahora</p>
                      </div>
                      <div className="bg-teal-50 rounded-xl border border-teal-200 p-3 text-center">
                        <p className="text-lg font-black text-teal-700">{chains}</p>
                        <p className="text-[10px] text-teal-600 uppercase font-bold">Cadenas</p>
                      </div>
                      <div className="bg-blue-50 rounded-xl border border-blue-200 p-3 text-center">
                        <p className="text-lg font-black text-blue-700">{havePhone}</p>
                        <p className="text-[10px] text-blue-600 uppercase font-bold">WhatsApp</p>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="h-px w-full bg-slate-200"></div>

              {hasMore && !loading && (
              <div className="pt-6">
              <button
              onClick={fetchMore}
              className="w-full bg-white border-2 border-slate-200 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-50 transition-colors"
              >
              Cargar Más
              </button>
              </div>
              )}

              <div>
              <h2 className="text-sm font-bold text-teal-600 mb-4 flex items-center gap-2 uppercase tracking-wide"><ClipboardCheck size={18}/> Entregas Auditadas ({!loading && completed.length})</h2>
              {loading ? (
          <div className="space-y-4">
            <MissionCardSkeleton />
          </div>
        ) : (
          <>
            {completed.length === 0 ? (
              <p className={emptyClass}>Aún no hay entregas completadas. <span className="block font-normal text-slate-400 mt-1">Las misiones completadas con fotos de factura y entrega aparecerán aquí para su auditoría.</span></p>
            ) : (
              <div className="space-y-4">
                {completed.map(m => (
                  <div key={m.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                    <h3 className="font-bold text-slate-900 mb-3">{m.hospital}</h3>
                    <MissionTimeline mission={m} />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Rechazadas — with one-tap re-open */}
      {(() => {
        const rejected = missions.filter(m => m.status === 'rejected');
        return rejected.length > 0 ? (
          <div>
            <h2 className="text-sm font-bold text-red-600 mb-4 flex items-center gap-2 uppercase tracking-wide"><XCircle size={18}/> Rechazadas ({rejected.length})</h2>
            <div className="space-y-3">
              {rejected.slice(0, 5).map(m => (
                <div key={m.id} className="bg-white border border-red-200 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm text-slate-900 truncate">{m.hospital}</h3>
                    <p className="text-[10px] text-slate-500 truncate">{m.contactName}{m.contactRole ? ` • ${m.contactRole}` : ''}</p>
                  </div>
                  <button
                    onClick={() => reopenSOS(m.id)}
                    className="shrink-0 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 font-bold text-xs px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw size={14}/> Re-abrir
                  </button>
                </div>
              ))}
              {rejected.length > 5 && (
                <p className="text-xs text-slate-400 text-center">+{rejected.length - 5} más (usa el filtro)</p>
              )}
            </div>
          </div>
        ) : null;
      })()}

      {showActionCenter && (
        <ActionCenter onClose={() => setShowActionCenter(false)} showToast={showToast} />
      )}
    </div>
    )}
    </>
  );
}
