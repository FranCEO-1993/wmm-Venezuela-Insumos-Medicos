'use client';
import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { getGroupedMedicines, GroupedMedicines, Medicine } from '../../../lib/actions/medicine-actions';
import type { SelectedItem } from '../../../lib/types';
import TemplateManager from './template-manager';
import { VirtualizedList } from '../../ui/VirtualizedList';
import { PlusCircle, Search, X, Minus, Plus, MapPin, Phone, Store, MessageSquare } from 'lucide-react';
import { addMedicineToTemplate } from '../../../lib/actions/doctor-actions';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { generateSupplierAvailabilityLink, getSmartSuppliersForItems } from '../../../lib/utils';
import { SUPPLIERS as STATIC_SUPPLIERS } from '../../../lib/suppliers';

import MedicineListItem from './medicine-list-item';

interface MedicinePickerProps {
  selectedItems: SelectedItem[];
  onSelectionChange: (items: SelectedItem[]) => void;
}

let medicinePromise: Promise<GroupedMedicines> | null = null;
const getMedicines = () => {
  if (!medicinePromise) {
    medicinePromise = getGroupedMedicines();
  }
  return medicinePromise;
};

// Light-weight filter for doctor's supplier view - no API call, no distance calc
function getVerifiedSuppliersWithPhone(): typeof STATIC_SUPPLIERS {
  return STATIC_SUPPLIERS.filter(s => s.is_verified && s.phone).slice(0, 15);
}

export default function MedicinePicker({ selectedItems, onSelectionChange }: MedicinePickerProps) {
  const [medicines, setMedicines] = useState<GroupedMedicines>({});
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuppliers, setShowSuppliers] = useState<string | null>(null);
  const [showAllSuppliers, setShowAllSuppliers] = useState(false);
  const debouncedSearchTerm = useDebouncedValue(searchTerm, 300);

  // Only fetch suppliers when user clicks "Proveedores" or "Verificar stock"
  const verifiedSuppliersWithPhone = useMemo(() => getVerifiedSuppliersWithPhone(), []);

  // Pre-fetch all medicines on component mount for a faster search experience.
  useEffect(() => {
    getMedicines().then(setMedicines);
  }, []);

  useEffect(() => {
    setIsSearching(searchTerm !== debouncedSearchTerm);
  }, [searchTerm, debouncedSearchTerm]);

  const categories = useMemo(() => Object.keys(medicines), [medicines]);

  const filteredMedicines = useMemo(() => {
    if (!debouncedSearchTerm) return medicines;
    const lowerCaseSearch = debouncedSearchTerm.toLowerCase();
    return Object.entries(medicines).reduce((acc, [category, meds]) => {
      const filtered = meds.filter(
        med =>
          med.nombre_generico.toLowerCase().includes(lowerCaseSearch) ||
          (med.presentacion || '').toLowerCase().includes(lowerCaseSearch)
      );
      if (filtered.length > 0) {
        acc[category] = filtered;
      }
      return acc;
    }, {} as GroupedMedicines);
  }, [debouncedSearchTerm, medicines]);

  const handleSelect = (medicine: Medicine, isSelected: boolean) => {
    if (isSelected) {
      onSelectionChange([...selectedItems, { id: medicine.id.toString(), name: medicine.nombre_generico, quantity: 1 }]);
    } else {
      onSelectionChange(selectedItems.filter(item => item.id !== medicine.id.toString()));
    }
  };

  const handleQuantityChange = (id: string, quantity: number) => {
    const newQuantity = Math.max(1, quantity);
    onSelectionChange(selectedItems.map(item => item.id === id ? { ...item, quantity: newQuantity } : item));
  };

  const handleSaveTemplate = async () => {
    const templateName = prompt('Nombre para la plantilla:');
    if (templateName && selectedItems.length > 0) {
      setIsSaving(true);
      try {
        await addMedicineToTemplate({ templateName, items: selectedItems });
        alert(`Plantilla "${templateName}" guardada correctamente`);
      } catch (error) {
        console.error('Error al guardar plantilla', error);
        alert('Error al guardar la plantilla. Intenta de nuevo.');
      } finally {
        setIsSaving(false);
      }
    }
  };

  const visibleCategories = debouncedSearchTerm ? Object.keys(filteredMedicines) : categories;
  const isItemSelected = useCallback((id: number) => selectedItems.some(item => item.id === id.toString()), [selectedItems]);
  const flattenedMedicines = useMemo(() => {
    const cats = debouncedSearchTerm ? visibleCategories : (activeCategory ? [activeCategory] : []);
    const source = debouncedSearchTerm ? filteredMedicines : medicines;
    return cats.flatMap(category => source[category] || []);
  }, [debouncedSearchTerm, activeCategory, visibleCategories, filteredMedicines, medicines]);

  const renderMedicineItem = useCallback((med: Medicine) => (
    <MedicineListItem
      med={med}
      isSelected={isItemSelected(med.id)}
      onSelect={handleSelect}
    />
  ), [handleSelect, isItemSelected]);

  const toggleSuppliers = (itemName: string) => {
    setShowSuppliers(prev => prev === itemName ? null : itemName);
  };

  return (
    <div>
      <p className="text-[10px] text-slate-400 uppercase font-bold mb-2 tracking-widest">Insumos Requeridos</p>

      {/* Selected Items */}
      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 mb-3 space-y-2">
        {selectedItems.length === 0 ? (
           <p className="text-sm text-slate-400 text-center py-2">Busca o selecciona insumos abajo.</p>
        ) : (
          selectedItems.map(item => (
            <div key={item.id} className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200">
              <span className="text-sm text-slate-800 font-medium flex-1">{item.name}</span>
              <div className="flex items-center gap-2">
                {/* Quick Stock Check Button */}
                <button
                  type="button"
                  onClick={() => toggleSuppliers(item.name)}
                  className={`flex items-center gap-1 px-2 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                    showSuppliers === item.name
                      ? 'bg-teal-100 text-teal-700'
                      : 'bg-white text-slate-500 hover:bg-teal-50 hover:text-teal-700 border border-slate-200'
                  }`}
                  title="Ver proveedores cercanos"
                >
                  <MapPin size={12} />
                  <span className="hidden sm:inline">Proveedores</span>
                </button>
                <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                    className="px-2 py-1.5 text-slate-500 hover:bg-slate-100 hover:text-red-500 transition-colors disabled:opacity-30"
                    disabled={item.quantity <= 1}
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center text-sm font-bold text-slate-800 select-none">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                    className="px-2 py-1.5 text-slate-500 hover:bg-slate-100 hover:text-emerald-500 transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelect({id: parseInt(item.id)} as Medicine, false)}
                  className="text-slate-400 hover:text-red-500 p-1 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Supplier finder for selected item */}
            {showSuppliers && (
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 mb-3 animate-in slide-in-from-top-2">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-teal-800 flex items-center gap-1">
                    <Store size={14} /> Proveedores con stock potencial para: <span className="font-mono">{showSuppliers}</span>
                  </h4>
                  <button onClick={() => setShowSuppliers(null)} className="text-teal-500 hover:text-teal-700 p-1">
                    <X size={16} />
                  </button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {verifiedSuppliersWithPhone.map((supplier) => (
                    <button
                      key={supplier.name}
                      type="button"
                      className="w-full text-left p-2 bg-white rounded-lg border border-teal-100 hover:border-teal-300 hover:bg-teal-50 transition-colors flex items-center gap-2"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-teal-900 truncate">{supplier.name}</p>
                        <p className="text-[10px] text-teal-600 truncate">{supplier.address}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <a
                          href={generateSupplierAvailabilityLink(supplier.phone || '', [showSuppliers || ''], '', 'Ángel WMM')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 bg-teal-100 text-teal-600 rounded-md hover:bg-teal-200 hover:text-teal-700 transition-colors"
                          title={`Contactar a ${supplier.name} por WhatsApp`}
                          onClick={(e) => e.stopPropagation()} // Prevent card click
                        >
                          <MessageSquare size={12} />
                        </a>
                        <span className="text-[10px] text-teal-500 bg-teal-100 px-1.5 py-0.5 rounded whitespace-nowrap">
                          {supplier.hours === '24h' ? '24h' : 'Horario laboral'}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-teal-600 mt-2 text-center">
                  Llama antes para confirmar disponibilidad.
                </p>
              </div>
            )}

            {/* Quick Stock Check WhatsApp buttons for ALL selected items */}
            {!showSuppliers && selectedItems.length > 0 && verifiedSuppliersWithPhone.length > 0 && (
              <div className="bg-violet-50 border border-violet-200 rounded-xl p-3 mb-3">
                <h4 className="text-sm font-bold text-violet-800 flex items-center gap-1 mb-2">
                  <MessageSquare size={14} /> Verificar stock de todo vía WhatsApp
                </h4>
                <div className="space-y-2">
                            {verifiedSuppliersWithPhone.slice(0, 5).map((supplier) => (
                              <a
                                key={supplier.name}
                                href={generateSupplierAvailabilityLink(
                                  supplier.phone || '',
                                  selectedItems.map(i => `${i.name} x${i.quantity}`),
                                  '',
                                  'Ángel WMM'
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full inline-flex items-center gap-2 bg-white rounded-lg border border-violet-100 hover:border-violet-300 hover:bg-violet-50 transition-colors p-2"
                              >
                      <MessageSquare size={14} className="text-violet-600" />
                      <span className="text-xs font-semibold text-violet-900 truncate flex-1">{supplier.name}</span>
                      <span className="text-[10px] text-violet-500 font-medium px-2 py-0.5 rounded bg-violet-100">
                        {supplier.hours === '24h' ? '24h' : 'Horario'}
                      </span>
                    </a>
                  ))}
                </div>
                <p className="text-[10px] text-violet-600 mt-2 text-center">
                  Mensaje prellenado con todos los insumos y cantidades. ¡Solo envía!
                </p>
              </div>
            )}

            {/* Smart Supplier Matching - Show best suppliers for ALL selected items based on specialization */}
            {selectedItems.length > 0 && !showSuppliers && !showAllSuppliers && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 mb-3">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-emerald-800 flex items-center gap-1">
                    <MessageSquare size={14} /> Mejores proveedores para tu lista completa
                  </h4>
                  <button
                    onClick={() => setShowAllSuppliers(true)}
                    className="text-xs text-emerald-600 hover:text-emerald-800 font-medium"
                  >
                    Ver todos (15) →
                  </button>
                </div>
                <div className="space-y-2">
                  {getSmartSuppliersForItems(selectedItems.map(i => `${i.name} x${i.quantity}`), verifiedSuppliersWithPhone).slice(0, 3).map((supplier: any) => (
                    <a
                      key={supplier.name}
                      href={generateSupplierAvailabilityLink(
                        supplier.phone || '',
                        selectedItems.map(i => `${i.name} x${i.quantity}`),
                        '',
                        'Ángel WMM'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center gap-2 bg-white rounded-lg border border-emerald-100 hover:border-emerald-300 hover:bg-emerald-50 transition-colors p-2"
                    >
                      <MessageSquare size={14} className="text-emerald-600" />
                      <span className="text-xs font-semibold text-emerald-900 truncate flex-1">{supplier.name}</span>
                      <span className="text-[10px] text-emerald-500 font-medium px-2 py-0.5 rounded bg-emerald-100">
                        {supplier.hours === '24h' ? '24h' : 'Horario'}
                      </span>
                    </a>
                  ))}
                </div>
                <p className="text-[10px] text-emerald-600 mt-2 text-center">
                  Ranking por especialidad médica + cobertura 24h. ¡Contacta directo!
                </p>
              </div>
            )}

            {showAllSuppliers && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 mb-3">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-emerald-800 flex items-center gap-1">
                    <MessageSquare size={14} /> Todos los proveedores verificados (15)
                  </h4>
                  <button onClick={() => setShowAllSuppliers(false)} className="text-emerald-600 hover:text-emerald-800 p-1">
                    <X size={16} />
                  </button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {verifiedSuppliersWithPhone.map((supplier) => (
                    <a
                      key={supplier.name}
                      href={generateSupplierAvailabilityLink(
                        supplier.phone || '',
                        selectedItems.map(i => `${i.name} x${i.quantity}`),
                        '',
                        'Ángel WMM'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center gap-2 bg-white rounded-lg border border-emerald-100 hover:border-emerald-300 hover:bg-emerald-50 transition-colors p-2"
                    >
                      <MessageSquare size={14} className="text-emerald-600" />
                      <span className="text-xs font-semibold text-emerald-900 truncate flex-1">{supplier.name}</span>
                      <span className="text-[10px] text-emerald-500 font-medium px-2 py-0.5 rounded bg-emerald-100">
                        {supplier.hours === '24h' ? '24h' : 'Horario'}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {selectedItems.length > 0 && (
        <div className="flex justify-end mb-3">
          <button
            type="button"
            onClick={handleSaveTemplate}
            disabled={isSaving}
            className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full border bg-white text-slate-600 border-slate-300 hover:bg-slate-50 disabled:opacity-50"
          >
            <PlusCircle size={14} />
            {isSaving ? 'Guardando...' : 'Guardar como Plantilla'}
          </button>
        </div>
      )}

      {/* Search Bar & Categories... */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Buscar insumos por nombre..."
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setActiveCategory(null); }}
          className="w-full bg-white border border-slate-300 rounded-xl p-3 pl-10 text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors"
        />
      </div>

      {!debouncedSearchTerm && (
        <div className="flex flex-wrap gap-2 mb-3">
          {categories.map((category: string) => (
            <button
              key={category}
              onClick={() => setActiveCategory(activeCategory === category ? null : category)}
              className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-colors ${
                activeCategory === category
                  ? 'bg-teal-500 text-white border-teal-500'
                  : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {/* Item Checklist */}
      <div className="bg-white rounded-2xl border border-slate-200">
        {flattenedMedicines.length > 0 && (
            <VirtualizedList
              items={flattenedMedicines}
              renderItem={(item) => renderMedicineItem(item as Medicine)}
              itemHeight={44}
              containerHeight={240}
              itemKey={(item) => (item as Medicine).id.toString()}
              className="p-3"
            />
        )}
        {isSearching && (<p className="text-sm text-slate-400 text-center py-4">Buscando...</p>)}
        {!isSearching && debouncedSearchTerm.length >= 3 && flattenedMedicines.length === 0 && (<p className="text-sm text-slate-400 text-center py-4">No se encontraron insumos.</p>)}
        {!isSearching && debouncedSearchTerm.length > 0 && debouncedSearchTerm.length < 3 && (
          <p className="text-sm text-slate-400 text-center py-4">
            Escribe al menos 3 letras para iniciar la búsqueda...
          </p>
        )}
      </div>

      <TemplateManager selectedItems={selectedItems} onLoadTemplate={onSelectionChange} />
    </div>
  );
}