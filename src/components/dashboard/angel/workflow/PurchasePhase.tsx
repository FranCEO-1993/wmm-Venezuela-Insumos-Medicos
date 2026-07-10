'use client';

import { useState, useMemo, useEffect } from 'react';
import { DollarSign, Send, CheckCircle, MessageSquareText, XCircle, Lightbulb } from 'lucide-react';
import Tooltip, { InlineHelp } from '@/components/ui/Tooltip';
import { Combobox } from '@/components/ui/combobox';
import SupplierNearby from '@/components/dashboard/angel/supplier-nearby';
import { SUPPLIERS } from '@/lib/suppliers';
import { calculateDistance, generateWaLink } from '@/lib/utils';
import { useSupplierDistances } from '@/hooks/useSupplierDistances';
import { usePersistedString } from '@/hooks/usePersistedState';
import type { Mission, ViewProps, Supplier } from '@/lib/types';
import WaButton from '@/components/ui/WaButton';
import { reportStockOut } from '@/lib/services/mission-service';
import { getAlternateSuppliers } from '@/lib/location-helpers';
import { supabase } from '@/lib/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';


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
  const [alternateSuppliers, setAlternateSuppliers] = useState<Supplier[]>([]);
  const [showAlternateSupplierDialog, setShowAlternateSupplierDialog] = useState(false);

  const stockQueryMessage = useMemo(() => {
    if (!selectedSupplier || mission.items.length === 0) return '';
    const itemsList = mission.items.map(i => `  • ${i.quantity}x ${i.name}`).join('\n');
    return `WMM RESCATE — Consulta de Stock\n\nHola, soy un Ángel de Rescate. ¿Tienen disponibles los siguientes insumos?\n\n${itemsList}\n\n📍 Misión: ${mission.hospital}\n🆔 #${mission.id.slice(-4)}`;
  }, [selectedSupplier, mission.items, mission.hospital, mission.id]);

  const selectedSupplierPhone = useMemo(() => {
    if (!selectedSupplier) return null;
    return SUPPLIERS.find(s => s.name === selectedSupplier)?.phone || null;
  }, [selectedSupplier]);

  const sortedSuppliers = useSupplierDistances(location);
  const supplierOptions = useMemo(() => 
    sortedSuppliers.map(s => ({ value: s.name, label: s.name })),
    [sortedSuppliers]
  );
  
  const handleReportStockOut = async (itemName: string) => {
    if (!selectedSupplier) {
      showToast('Selecciona una farmacia antes de reportar.', 'error');
      return;
    }
    setLoadingAction(`report_${itemName}`);
    try {
      await reportStockOut(supabase, mission.id, angelName, itemName, selectedSupplier);
      showToast(`Reportado: ${itemName} no disponible en ${selectedSupplier}.`);

      if (mission.lat && mission.lng) {
        const alternates = getAlternateSuppliers(selectedSupplier, { lat: mission.lat, lng: mission.lng });
        if (alternates.length > 0) {
          setAlternateSuppliers(alternates);
          setShowAlternateSupplierDialog(true);
        }
      }
    } catch (error) {
      console.error('Error reporting stock out:', error);
      showToast('Error al reportar. Intenta de nuevo.', 'error');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleRequestFunds = async (id: string) => {
    if (loadingAction) return;
    if (!costInput || !zelle) return showToast('Llena el Monto y tu Zelle', 'error');
    if (!selectedSupplier) return showToast('Selecciona la farmacia donde estás comprando', 'error');
    setLoadingAction(id);
    try {
      const supplier = SUPPLIERS.find(s => s.name === selectedSupplier);
      await updateMission(id, { 
        status: 'pending_funds', 
        cost: costInput, 
        angelZelle: zelle, 
        angelNotes: notesInput, 
        adminFeedback: null,
        supplier_id: supplier?.name,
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

  useEffect(() => {
    setCheckedItems(new Set());
  }, [mission.id]);

  return (
    <>
      <Dialog open={showAlternateSupplierDialog} onOpenChange={setShowAlternateSupplierDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lightbulb className="text-yellow-500" />
              Sugerencia de Proveedor
            </DialogTitle>
            <DialogDescription>
              Hemos detectado un problema de stock. Aquí tienes algunas alternativas verificadas cerca del hospital:
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-4">
            {alternateSuppliers.map(supplier => (
              <div key={supplier.name} className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <h4 className="font-bold text-slate-800">{supplier.name}</h4>
                <p className="text-xs text-slate-500">{supplier.address}</p>
                <p className="text-xs text-slate-500 mt-1">{supplier.phone}</p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm animate-in fade-in">
        <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <p className="text-[10px] text-slate-400 uppercase font-bold mb-2 tracking-widest flex items-center gap-1">
              {checkedItems.size > 0 && (
                <span className="text-teal-600 font-black text-sm">{checkedItems.size}/{mission.items.length}</span>
              )}
              Insumos Requeridos <Tooltip text="Marca los insumos que ya encontraste. Ayuda a Admin a ver tu progreso y evita comprar duplicados."/>
            </p>
            {mission.items.length > 0 && (
              <div className="w-full bg-slate-200 rounded-full h-1.5 mb-3">
                <div
                  className="bg-teal-500 h-1.5 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${(checkedItems.size / mission.items.length) * 100}%` }}
                />
              </div>
            )}
            <ul className="text-sm text-slate-700 space-y-2">{mission.items.map((it) => (<li key={it.id} className="flex gap-2 items-center">
              <input
                type="checkbox"
                checked={checkedItems.has(it.id)}
                onChange={() => {
                  const next = new Set(checkedItems);
                  if (next.has(it.id)) next.delete(it.id);
                  else next.add(it.id);
                  setCheckedItems(next);
                }}
                className="mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500 shrink-0"
              />
              <span className={checkedItems.has(it.id) ? 'line-through text-slate-400' : ''}>
                {it.quantity}x {it.name}
              </span>
              {checkedItems.has(it.id) ? (
                <CheckCircle size={14} className="text-emerald-500 shrink-0 ml-auto" />
              ) : (
                <button
                  onClick={() => handleReportStockOut(it.name)}
                  disabled={!selectedSupplier || loadingAction === `report_${it.name}`}
                  className="ml-auto text-slate-400 hover:text-red-500 disabled:text-slate-300 disabled:cursor-not-allowed transition-colors"
                  title={`Reportar "${it.name}" como no disponible en ${selectedSupplier || '...'}`}
                >
                  <XCircle size={16} />
                </button>
              )}
            </li>))}</ul>
             {selectedSupplier && <p className="text-[10px] text-slate-400 mt-2">Reporta un item si no está disponible en <strong>{selectedSupplier}</strong>.</p>}
        </div>
        <div className="space-y-5">
            <SupplierNearby
              location={location}
              onSelect={setSelectedSupplier}
              destinationCoords={mission.lat != null && mission.lng != null ? { lat: mission.lat, lng: mission.lng } : null}
              missionItems={mission.items.map(it => it.name)}
              missionCoords={mission.lat != null && mission.lng != null ? { lat: mission.lat, lng: mission.lng } : null}
              cachedSortedSuppliers={sortedSuppliers}
            />
            <div>
                <label className="text-xs font-bold text-slate-500 uppercase">1. Farmacia donde Compras <Tooltip text="Elige la farmacia donde harás la compra. Si no aparece, escribe 'Otra' y menciónala en las notas." style="help"/></label>
                <Combobox
                    options={supplierOptions}
                    value={selectedSupplier}
                    onChange={setSelectedSupplier}
                    placeholder="Selecciona una farmacia..."
                    searchPlaceholder="Buscar farmacia..."
                    emptyPlaceholder="No se encontró la farmacia."
                />
                {selectedSupplierPhone && stockQueryMessage && (
                  <a
                    href={generateWaLink(selectedSupplierPhone, stockQueryMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 flex items-center justify-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 font-bold text-sm py-2.5 px-3 rounded-xl hover:bg-blue-100 transition-colors w-full"
                  >
                    <MessageSquareText size={16} /> Consultar Stock por WhatsApp
                  </a>
                )}
            </div>
            <div>
                <label className="text-xs font-bold text-slate-500 uppercase">2. Monto Exacto a Pagar (USD) <Tooltip text="El monto exacto en dólares que te cobran en la farmacia. Redondea al entero más cercano." style="help"/></label>
                <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-300 mt-1 focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/20 transition-colors"><DollarSign className="text-emerald-500 ml-2" /><input type="number" value={costInput} onChange={e => setCostInput(e.target.value)} placeholder="0.00" className="w-full bg-transparent p-2 text-slate-900 font-black text-2xl outline-none placeholder:text-slate-300" /></div>
                <InlineHelp>Admin verificará este monto. Debe coincidir con la factura.</InlineHelp>
            </div>
            <div>
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">3. Zelle de Recepción <Tooltip text="El email o número de teléfono asociado a tu cuenta Zelle en USA. Allí recibirás los fondos." style="help"/></label>
                <input type="text" value={zelle} onChange={e => saveZelle(e.target.value)} placeholder="email@zelle.com o Teléfono" className={`${inputClass} text-base`} />
                <InlineHelp>Se guarda automáticamente para futuras misiones.</InlineHelp>
            </div>
            <div>
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">4. Notas para Miami <span className="text-slate-400 font-normal normal-case">(Opcional)</span> <Tooltip text="Ej: 'Faltó gasas, compré suero en su lugar' o 'Farmatodo no tenía, fui a Locatel'." style="help"/></label>
                <input type="text" value={notesInput} onChange={e => { setNotesInput(e.target.value); setPersistedNotes(e.target.value); }} placeholder="Ej: Faltó gasas, pero compré más suero..." className={`${inputClass} text-sm`} />
            </div>
        </div>
        <button onClick={() => handleRequestFunds(mission.id)} disabled={!costInput || !zelle || loadingAction === mission.id} className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-black text-lg py-4 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed mt-6 shadow-sm transition-all flex justify-center items-center gap-2"><Send size={20}/> {loadingAction === mission.id ? 'Enviando...' : 'ENVIAR COTIZACIÓN A MIAMI'}</button>
        {showAbortConfirm ? (<div className="mt-6 bg-red-50 border border-red-300 p-4 rounded-xl text-center"><p className="text-sm font-bold text-red-600 mb-3">¿Seguro que deseas abortar esta misión?</p><div className="flex gap-2"><button onClick={() => setShowAbortConfirm(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-lg text-sm font-bold transition-colors">No, seguiré</button><button onClick={() => abortMission(mission.id)} className="flex-1 bg-red-600 hover:bg-red-500 text-white py-3 rounded-lg font-bold text-sm shadow-sm transition-colors">Sí, Soltar</button></div></div>) : (<button onClick={() => setShowAbortConfirm(true)} className="w-full text-slate-400 hover:text-red-500 font-bold py-4 mt-2 text-sm transition-colors">Soltar Misión (Abortar)</button>)}
      </div>
    </>
  );
}
