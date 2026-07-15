'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { DollarSign, Send, CheckCircle, MessageSquareText, XCircle, PackageX, ChevronDown, ChevronUp, Search, Target, Zap, Trophy } from 'lucide-react';
import Tooltip, { InlineHelp } from '../../../ui/Tooltip';
import { Combobox } from '../../../ui/combobox';
import SupplierNearby from '../supplier-nearby';
import { generateWaLink, getSmartSupplierMatches, generateSupplierAvailabilityLink, generateSupplierAvailabilityLinks } from '../../../../lib/utils';
import { useSupplierDistances } from '../../../../hooks/useSupplierDistances';
import { usePersistedString } from '../../../../hooks/usePersistedState';
import type { Mission, ViewProps, Supplier } from '../../../../lib/types';
import WaButton from '../../../ui/WaButton';
import MultiSupplierSelector from './MultiSupplierSelector';

interface PurchasePhaseProps extends Omit<ViewProps, 'user'> {
  mission: Mission;
  zelle: string;
  location: { lat: number, lng: number } | null;
  updateMission: (id: string, updates: Partial<Mission>, feedback?: string) => Promise<void>;
  saveZelle: (zelle: string) => void;
  angelName: string;
}

const inputClass = 'w-full bg-white border border-slate-300 rounded-xl p-4 mt-1 text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors';

export default function PurchasePhase({ mission, zelle, location, updateMission, showToast, saveZelle, angelName }: PurchasePhaseProps) {
  const [persistedNotes, setPersistedNotes] = usePersistedString('wmm_angel_notes', '');
  const [costInput, setCostInput] = useState(mission.cost || '');
  const [notesInput, setNotesInput] = useState(persistedNotes);
  const [selectedSupplier, setSelectedSupplier] = useState(mission.supplier_name || '');
  const [showAbortConfirm, setShowAbortConfirm] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [stockOutItems, setStockOutItems] = useState<Record<string, string>>({});
  const [stockCheck, setStockCheck] = useState<{ open: boolean; loading: boolean; data: any; medicineName: string | null }>({
    open: false,
    loading: false,
    data: null,
    medicineName: null,
  });

  // CONSOLIDATED: Single hook call instead of 4 separate useSupplierDistances-based hooks
  const { suppliers: allSupplierDistances, isLoading: isLoadingSuppliers } = useSupplierDistances(location);

  // Derive combobox options, nearest suppliers from the single data source
  const supplierOptions = useMemo(() => {
    if (isLoadingSuppliers) return [];
    return allSupplierDistances.map(s => ({ value: s.name, label: s.name }));
  }, [allSupplierDistances, isLoadingSuppliers]);

  const nearestSuppliers = useMemo(() => {
    if (isLoadingSuppliers || !location) return [];
    return allSupplierDistances.filter(s => s.phone).slice(0, 3);
  }, [allSupplierDistances, isLoadingSuppliers, location]);

  // Smart Supplier Matching - top 3 matches for this mission's items
    const missionItemNames = useMemo(() => mission.items.map(i => i.name), [mission.items]);
    const smartMatches = useMemo(() => {
      if (!location || !missionItemNames.length || !allSupplierDistances.length) return [];
      return getSmartSupplierMatches(
        missionItemNames,
        location.lat,
        location.lng,
        undefined, // missionCoords - not needed since we use angel location
        undefined,
        allSupplierDistances,
        3
      );
    }, [location, missionItemNames, allSupplierDistances]);

  // The selected supplier's phone must be derived from the full supplier list
  const selectedSupplierPhone = useMemo(() => {
    if (!selectedSupplier) return null;
    // Search all suppliers (not just nearest 3) for the selected supplier
    const found = allSupplierDistances.find(s => s.name === selectedSupplier);
    return found?.phone || null; 
  }, [selectedSupplier, allSupplierDistances]);

  const stockQueryMessage = useMemo(() => {
    if (!selectedSupplier || mission.items.length === 0) return '';
    const itemsList = mission.items.map(i => `  • ${i.quantity}x ${i.name}`).join('\\n');
    return `WMM RESCATE — Consulta de Stock\\n\\nHola, soy un Ángel de Rescate. ¿Tienen disponibilidad y precio de:\\n${itemsList}\\n\\n¿Tienen stock? ¿Precio y tiempo de preparación?\\n\\nGracias.`;
  }, [selectedSupplier, mission.items]);

  const handleReportStockOut = async (itemName: string) => {
    if (!selectedSupplier || !angelName) return;
    try {
      await fetch('/api/stock-out', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mission_id: mission.id,
          angel_name: angelName,
          item_name: itemName,
          supplier_name: selectedSupplier,
        }),
      });
      showToast(`Reportado: ${itemName} sin stock en ${selectedSupplier}`);
    } catch {
      showToast('Error al reportar falta de stock', 'error');
    }
  };
  
  const handleRequestFunds = async (id: string) => {
    if (loadingAction) return;
    if (!costInput || !zelle) return showToast('Llena el Monto y tu Zelle', 'error');
    if (!selectedSupplier) return showToast('Selecciona la farmacia donde estás comprando', 'error');
    setLoadingAction(id);
    try {
      await updateMission(id, { 
        status: 'pending_funds', 
        cost: costInput, 
        angelZelle: zelle, 
        angelNotes: notesInput, 
        adminFeedback: null,
        supplier_name: selectedSupplier,
      }, `Cotización enviada: $${costInput} desde ${selectedSupplier}`);
      showToast('Cotización enviada a Miami');
    } finally {
      setLoadingAction(null);
    }
  };

  const abortMission = (id: string) => {
        updateMission(id, { status: 'open', angelName: null, cost: null, adminFeedback: null }, 'Misión abortada por el Ángel');
        setShowAbortConfirm(false);
        showToast('Misión liberada para otro Ángel');
    };

    // Quick Stock Check: one-tap WhatsApp to nearest 3 verified pharmacies with mission items pre-filled
    const handleQuickStockCheck = useCallback(() => {
          if (!location || !angelName) return;

          const missionItems = mission.items.map(i => i.name);
          if (!missionItems.length) return;

          const verifiedSuppliers = allSupplierDistances
            .filter(s => s.is_verified && s.phone)
            .sort((a, b) => (a.distance ?? Number.MAX_SAFE_INTEGER) - (b.distance ?? Number.MAX_SAFE_INTEGER))
            .slice(0, 3);

          if (!verifiedSuppliers.length) {
            showToast('No hay farmacias verificadas con teléfono cerca', 'error');
            return;
          }

          const links = generateSupplierAvailabilityLinks(
            verifiedSuppliers.map(s => ({ name: s.name, phone: s.phone! })),
            missionItems,
            mission.id,
            angelName
          );

          // Open all 3 WhatsApp links
          links.forEach(({ url }) => window.open(url, '_blank'));
          showToast(`Abriendo WhatsApp con ${links.length} farmacias cercanas...`);
        }, [location, angelName, mission.items, mission.id, allSupplierDistances, showToast]);

    useEffect(() => {
      setCheckedItems(new Set());
    }, [mission.id]);

    // The rest of the JSX remains the same, but it's driven by the new hooks.
    // I will return the full component code to be safe.
  
    return (
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm animate-in fade-in">
        <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <p className="text-[10px] text-slate-400 uppercase font-bold mb-2 tracking-widest flex items-center gap-1">
              {checkedItems.size > 0 && (
                <span className="text-teal-600 font-black text-sm">{checkedItems.size}/{mission.items.length}</span>
              )}
              Insumos Requeridos <Tooltip text="Marca los insumos que ya encontraste. Ayuda a Admin a ver tu progreso y evita comprar duplicados."/>
            </p>
            {/* Progress bar */}
            {mission.items.length > 0 && (
              <div className="w-full bg-slate-200 rounded-full h-2 mb-3 overflow-hidden">
                <div
                  className="bg-teal-500 h-full rounded-full transition-all duration-300 ease-in-out"
                  style={{ width: `${Math.round((checkedItems.size / mission.items.length) * 100)}%` }}
                />
              </div>
            )}
            <ul className="text-sm text-slate-700 space-y-2">{mission.items.map((it) => (<li key={it.id} className="flex gap-2 items-center">
              <input type="checkbox" checked={checkedItems.has(it.id)} onChange={() => {
                  const next = new Set(checkedItems);
                  if (next.has(it.id)) next.delete(it.id); else next.add(it.id);
                  setCheckedItems(next);
                  // Persist found status to mission so Doctor can see progress
                  const updatedItems = mission.items.map(i => ({
                    ...i,
                    found: i.id === it.id ? !checkedItems.has(it.id) : next.has(i.id),
                  }));
                  updateMission(mission.id, { items: updatedItems });
                }} className="mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500 shrink-0" />
              <span className={`flex-1 ${checkedItems.has(it.id) ? 'line-through text-slate-400' : ''}`}>
                {it.quantity}x {it.name}
              </span>

              <button
                type="button"
                onClick={async () => {
                  setStockCheck({ open: true, loading: true, data: null, medicineName: it.name });
                  try {
                    const response = await fetch('/api/stock-check', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ medicineName: it.name }),
                    });
                    const data = await response.json();
                    setStockCheck({ open: true, loading: false, data, medicineName: it.name });
                  } catch {
                    setStockCheck({ open: true, loading: false, data: { error: 'Error fetching data' }, medicineName: it.name });
                  }
                }}
                className="text-[10px] text-blue-500 font-bold flex items-center gap-1 hover:bg-blue-50 px-2 py-1 rounded-lg transition-colors shrink-0"
                title="Buscar proveedores probables"
              >
                <Search size={12} /> Buscar
              </button>

              {selectedSupplier && !stockOutItems[it.id] && (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await fetch('/api/stock-out', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          mission_id: mission.id,
                          angel_name: angelName,
                          item_name: it.name,
                          supplier_name: selectedSupplier,
                        }),
                      });
                      setStockOutItems(prev => ({ ...prev, [it.id]: selectedSupplier }));
                      showToast(`Reportado sin stock: ${it.name}`);
                    } catch {
                      showToast('Error al reportar', 'error');
                    }
                  }}
                  className="text-[10px] text-red-500 font-bold flex items-center gap-1 hover:bg-red-50 px-2 py-1 rounded-lg transition-colors shrink-0"
                  title="Reportar sin stock en esta farmacia"
                >
                  <PackageX size={12} /> Sin Stock
                </button>
              )}
              {stockOutItems[it.id] && (
                <span className="text-[10px] bg-red-100 text-red-700 font-bold px-2 py-1 rounded-full shrink-0 flex items-center gap-1">
                  <PackageX size={10} /> Sin stock
                </span>
              )}
            </li>))}</ul>
        </div>
        
        {stockCheck.open && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl relative">
              <button onClick={() => setStockCheck({ open: false, loading: false, data: null, medicineName: null })} className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100">
                <XCircle size={20} />
              </button>
              <h3 className="text-lg font-bold text-slate-800 mb-2">Búsqueda Rápida de Stock</h3>
              <p className="text-sm text-slate-600 mb-4">Proveedores 24h verificados (mayor probabilidad de stock) para <span className="font-bold">{stockCheck.medicineName}</span>:</p>
              {stockCheck.loading ? (
                <div className="text-center py-8">
                  <p className="text-sm text-slate-500 animate-pulse">Buscando...</p>
                </div>
              ) : stockCheck.data?.suppliers && stockCheck.data.suppliers.length > 0 ? (
                <ul className="space-y-3 max-h-64 overflow-y-auto">
                  {stockCheck.data.suppliers.map((s: Supplier) => (
                    <li key={s.name} className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <p className="font-bold text-slate-700">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.address}</p>
                      <p className="text-xs text-slate-500 font-mono mt-1">{s.phone}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-center text-red-500 py-8">No se encontraron proveedores probables.</p>
              )}
            </div>
          </div>
        )}

        <div className="space-y-5">
            <SupplierNearby
              location={location}
              onSelect={setSelectedSupplier}
              destinationCoords={mission.lat != null && mission.lng != null ? { lat: mission.lat, lng: mission.lng } : null}
              missionItems={mission.items.map(it => it.name)}
              missionCoords={mission.lat != null && mission.lng != null ? { lat: mission.lat, lng: mission.lng } : null}
            />
            <div>
                <label className="text-xs font-bold text-slate-500 uppercase">1. Farmacia donde Compras <Tooltip text="..." style="help"/></label>
                <Combobox
                    options={supplierOptions}
                    value={selectedSupplier}
                    onChange={setSelectedSupplier}
                    placeholder="Selecciona una farmacia..."
                    searchPlaceholder="Buscar farmacia..."
                    emptyPlaceholder="No se encontró la farmacia."
                    disabled={isLoadingSuppliers}
                />
                {selectedSupplierPhone && stockQueryMessage && (
                  <a href={generateWaLink(selectedSupplierPhone, stockQueryMessage)} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center justify-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 font-bold text-sm py-2.5 px-3 rounded-xl hover:bg-blue-100 transition-colors w-full">
                    <MessageSquareText size={16} /> Consultar Stock por WhatsApp
                  </a>
                )}
            </div>

            <MultiSupplierSelector
                          location={location}
                          missionItems={mission.items.map(i => `${i.quantity}x ${i.name}`)}
                          onBlast={(count) => showToast(`${count} chats de WhatsApp abiertos`)}
                        />

                        {/* Smart Supplier Match — top 3 best matches for this mission */}
                        {smartMatches.length > 0 && location && (
                          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-3">
                              <div className="bg-emerald-500 text-white rounded-lg p-2"><Target size={16} /></div>
                              <h4 className="text-sm font-bold text-emerald-700">Coincidencia Inteligente — Top 3 para esta misión</h4>
                            </div>
                            <p className="text-xs text-emerald-600 mb-3">Basado en especialización médica, distancia y verificación. Un toque = WhatsApp listo.</p>
                            <div className="grid grid-cols-1 gap-2">
                              {smartMatches.map((match, i) => {
                                const supplier = match.supplier;
                                const waLink = supplier.phone ? generateSupplierAvailabilityLink(
                                  supplier.phone,
                                  mission.items.map(it => it.name),
                                  mission.id,
                                  angelName
                                ) : null;
                                return (
                                  <a
                                    key={supplier.name}
                                    href={waLink || '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={waLink ? "flex items-center gap-3 bg-white border border-emerald-200 rounded-lg p-3 hover:border-emerald-300 hover:bg-emerald-50 transition-colors" : "opacity-50 pointer-events-none"}
                                    aria-label={waLink ? `WhatsApp a ${supplier.name}` : `Sin teléfono: ${supplier.name}`}
                                  >
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0 ${
                                      i === 0 ? 'bg-emerald-500' : i === 1 ? 'bg-blue-500' : 'bg-teal-500'
                                    }`}>
                                      #{i + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-bold text-slate-900 truncate">{supplier.name}</p>
                                      <p className="text-[10px] text-slate-500 truncate">{supplier.address}</p>
                                      <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                        {supplier.is_verified && (
                                          <span className="text-[9px] bg-emerald-100 text-emerald-700 font-bold px-1.5 py-0.5 rounded">Verificado</span>
                                        )}
                                        <span className="text-[9px] bg-slate-100 text-slate-600 font-bold px-1.5 py-0.5 rounded">
                                          {match.distanceKm.toFixed(1)} km
                                        </span>
                                        <span className="text-[9px] bg-emerald-100 text-emerald-700 font-bold px-1.5 py-0.5 rounded">
                                          Score: {match.matchScore}
                                        </span>
                                        {match.matchedSpecializations?.length && (
                                                                                  <span className="text-[9px] bg-blue-50 text-blue-700 font-bold px-1.5 py-0.5 rounded">
                                                                                    {match.matchedSpecializations[0]}
                                                                                  </span>
                                                                                )}
                                                                              </div>
                                                                            </div>
                                                                            {waLink && (
                                                                              <div className="flex items-center justify-center">
                                                                                <MessageSquareText size={20} className="text-green-500" />
                                                                              </div>
                                                                            )}
                                                                          </a>
                                                                        );
                                                                      })}
                                                                    </div>
                                                                  </div>
                                                                )}

                                                                {/* Quick Stock Check Button */}
                                                                {location && angelName && allSupplierDistances.some(s => s.is_verified && s.phone) && (
                                                                  <button
                                                                    onClick={handleQuickStockCheck}
                                                                    className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 rounded-xl mt-4 flex items-center justify-center gap-2 transition-colors shadow-sm"
                                                                  >
                                                                    <Zap size={18} /> Verificar Stock en 3 Farmacias Cercanas (WhatsApp)
                                                                  </button>
                                                                )}

                                                                <div>
                <label className="text-xs font-bold text-slate-500 uppercase">2. Monto Exacto a Pagar (USD) <Tooltip text="..." style="help"/></label>
                <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-300 mt-1 focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/20 transition-colors"><DollarSign className="text-emerald-500 ml-2" /><input type="number" value={costInput} onChange={e => setCostInput(e.target.value)} placeholder="0.00" className="w-full bg-transparent p-2 text-slate-900 font-black text-2xl outline-none placeholder:text-slate-300" /></div>
            </div>
            <div>
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">3. Zelle de Recepción <Tooltip text="..." style="help"/></label>
                <input type="text" value={zelle} onChange={e => saveZelle(e.target.value)} placeholder="email@zelle.com o Teléfono" className={`${inputClass} text-base`} />
            </div>
            <div>
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">4. Notas para Miami <span className="text-slate-400 font-normal normal-case">(Opcional)</span> <Tooltip text="..." style="help"/></label>
                <input type="text" value={notesInput} onChange={e => { setNotesInput(e.target.value); setPersistedNotes(e.target.value); }} placeholder="Ej: Faltó gasas..." className={`${inputClass} text-sm`} />
            </div>
        </div>
        <button onClick={() => handleRequestFunds(mission.id)} disabled={!costInput || !zelle || loadingAction === mission.id} className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-black text-lg py-4 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed mt-6 shadow-sm transition-all flex justify-center items-center gap-2"><Send size={20}/> {loadingAction === mission.id ? 'Enviando...' : 'ENVIAR COTIZACIÓN A MIAMI'}</button>
        {showAbortConfirm ? (<div className="mt-6 bg-red-50 border border-red-300 p-4 rounded-xl text-center"><p className="text-sm font-bold text-red-600 mb-3">¿Seguro que deseas abortar esta misión?</p><div className="flex gap-2"><button onClick={() => setShowAbortConfirm(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-lg text-sm font-bold transition-colors">No, seguiré</button><button onClick={() => abortMission(mission.id)} className="flex-1 bg-red-600 hover:bg-red-500 text-white py-3 rounded-lg font-bold text-sm shadow-sm transition-colors">Sí, Soltar</button></div></div>) : (<button onClick={() => setShowAbortConfirm(true)} className="w-full text-slate-400 hover:text-red-500 font-bold py-4 mt-2 text-sm transition-colors">Soltar Misión (Abortar)</button>)}
    </div>
  );
}
