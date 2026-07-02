'use client';
import { useState, useMemo, useEffect } from 'react';
import { getGroupedMedicines, GroupedMedicines, Medicine } from '@/lib/actions/medicine-actions';
import TemplateManager from './template-manager';
import { PlusCircle, Search, X, Minus, Plus } from 'lucide-react';
import { addMedicineToTemplate } from '@/lib/actions/doctor-actions';
import { useDebounce } from 'use-debounce';

export interface SelectedItem {
  id: number;
  name: string;
  quantity: number;
}

interface MedicinePickerProps {
  selectedItems: SelectedItem[];
  onSelectionChange: (items: SelectedItem[]) => void;
}

// Lazy load medicines
let medicinePromise: Promise<GroupedMedicines> | null = null;
const getMedicines = () => {
    if (!medicinePromise) {
        medicinePromise = getGroupedMedicines();
    }
    return medicinePromise;
};

import MedicineListItem from './medicine-list-item';

export default function MedicinePicker({ selectedItems, onSelectionChange }: MedicinePickerProps) {
  const [medicines, setMedicines] = useState<GroupedMedicines>({});
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [debouncedSearchTerm] = useDebounce(searchTerm, 300);

  useEffect(() => {
    setIsSearching(searchTerm !== debouncedSearchTerm);
  }, [searchTerm, debouncedSearchTerm]);

  // ... existing useEffect ...

  useEffect(() => {
    getMedicines().then(setMedicines);
  }, []);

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
      onSelectionChange([...selectedItems, { id: medicine.id, name: medicine.nombre_generico, quantity: 1 }]);
    } else {
      onSelectionChange(selectedItems.filter(item => item.id !== medicine.id));
    }
  };
  
  const handleQuantityChange = (id: number, quantity: number) => {
    const newQuantity = Math.max(1, quantity);
    onSelectionChange(selectedItems.map(item => item.id === id ? { ...item, quantity: newQuantity } : item));
  };

  const handleSaveTemplate = async () => {
    const templateName = prompt('Enter a name for this template:');
    if (templateName && selectedItems.length > 0) {
      setIsSaving(true);
      try {
        await addMedicineToTemplate({ templateName, items: selectedItems });
        alert(`Template "${templateName}" guardado!`); // Placeholder for toast
      } catch (error) {
        console.error('Failed to save template', error);
        alert('Error al guardar la plantilla.'); // Placeholder for toast
      } finally {
        setIsSaving(false);
      }
    }
  };

  const visibleCategories = debouncedSearchTerm ? Object.keys(filteredMedicines) : categories;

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
              <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                <button 
                  type="button"
                  onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                  className="px-2 py-1.5 text-slate-500 hover:bg-slate-100 hover:text-red-500 transition-colors disabled:opacity-30"
                  disabled={item.quantity <= 1}
                >
                  <Minus size={14} />
                </button>
                <span className="w-8 text-center text-sm font-bold text-slate-800 select-none">
                  {item.quantity}
                </span>
                <button 
                  type="button"
                  onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                  className="px-2 py-1.5 text-slate-500 hover:bg-slate-100 hover:text-emerald-500 transition-colors"
                >
                  <Plus size={14} />
                </button>
              </div>
              <button type="button" onClick={() => handleSelect({id: item.id} as Medicine, false)} className="text-slate-400 hover:text-red-500 p-1 rounded-lg hover:bg-red-50 transition-colors">
                <X size={16} />
              </button>
            </div>
          ))
        )}
      </div>

      {selectedItems.length > 0 && (
        <div className="flex justify-end mb-3">
            <button
                type="button"
                onClick={handleSaveTemplate}
                disabled={isSaving}
                className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full border bg-white text-slate-600 border-slate-300 hover:bg-slate-50 disabled:opacity-50"
            >
                <PlusCircle size={14} />
                {isSaving ? 'Saving...' : 'Save as Template'}
            </button>
        </div>
      )}


      {/* Search Bar */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Buscar insumos por nombre..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setActiveCategory(null); // Reset category when searching
          }}
          className="w-full bg-white border border-slate-300 rounded-xl p-3 pl-10 text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-colors"
        />
      </div>

      {/* Category Selector or Search Results */}
      {!debouncedSearchTerm && (
        <div className="flex flex-wrap gap-2 mb-3">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setActiveCategory(activeCategory === category ? null : category)}
              className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-colors ${activeCategory === category ? 'bg-teal-500 text-white border-teal-500' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}
            >
              {category}
            </button>
          ))}
        </div>
      )}
      
      {/* Item Checklist */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 max-h-60 overflow-y-auto space-y-2">
        {(debouncedSearchTerm ? visibleCategories : (activeCategory ? [activeCategory] : [])).map(category => (
            <div key={category}>
                {debouncedSearchTerm && visibleCategories.length > 1 && <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider my-2 px-2">{category}</h3>}
                {(debouncedSearchTerm ? filteredMedicines[category] : medicines[category]).map(med => {
                    const isSelected = selectedItems.some(item => item.id === med.id);
                    return (
                        <label key={med.id} className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${isSelected ? 'bg-teal-50' : 'hover:bg-slate-50'}`}>
                            <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={(e) => handleSelect(med, e.target.checked)}
                                className="rounded border-slate-400 text-teal-600 focus:ring-teal-500"
                            />
                            <span className="flex-1 text-sm text-slate-700">{med.nombre_generico}{med.presentacion ? <span className="text-slate-400"> ({med.presentacion})</span> : ''}</span>
                        </label>
                    );
                })}
            </div>
        ))}
        {isSearching && (
            <p className="text-sm text-slate-400 text-center py-4">Buscando...</p>
        )}
        {!isSearching && debouncedSearchTerm && visibleCategories.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-4">No se encontraron insumos.</p>
        )}
      </div>

      <TemplateManager selectedItems={selectedItems} onLoadTemplate={onSelectionChange} />
    </div>
  );
}
