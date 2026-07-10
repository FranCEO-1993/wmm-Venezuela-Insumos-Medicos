'use client';
import { useState, useMemo, useEffect, useCallback } from 'react';

export interface SelectedItem {
  id: string | number;
  name: string;
  quantity: number;
}

interface MedicinePickerProps {
  selectedItems: SelectedItem[];
  onSelectionChange: (items: SelectedItem[]) => void;
}

const COMMON_MEDICINES = [
  'Adrenalina 1mg/ml',
  'Atropina 1mg',
  'Solución Fisiológica 0.9% 500ml',
  'Dextrosa 5% 500ml',
  'Ringer Lactato 500ml',
  'Amoxicilina 500mg',
  'Ceftriaxona 1g',
  'Metronidazol 500mg',
  'Paracetamol 500mg',
  'Ibuprofeno 400mg',
  'Morfina 10mg/ml',
  'Fentanilo 0.1mg/ml',
  'Ketorolaco 30mg/ml',
  'Dexametasona 8mg',
  'Heparina 5000 UI',
  'Insulina NPH',
  'Insulina Regular',
  'Furosemida 40mg',
  'Enalapril 10mg',
  'Omeprazol 20mg',
  'Lidocaína 2%',
  'Propofol 1%',
  'Suero Oral (Sobres)',
  'Gasas Estériles 10x10',
  'Vendas Elásticas',
  'Esparadrapo',
  'Guantes Quirúrgicos Talla 7',
  'Guantes Quirúrgicos Talla 7.5',
  'Jeringa 10ml',
  'Jeringa 5ml',
  'Aguja Hipodérmica #21',
  'Aguja Hipodérmica #22',
  'Catéter IV #18',
  'Catéter IV #20',
  'Solución Antiséptica (Povidona)',
  'Alcohol 70°',
];

export default function MedicinePicker({ selectedItems, onSelectionChange }: MedicinePickerProps) {
  const [query, setQuery] = useState('');
  const [customText, setCustomText] = useState('');

  const filtered = useMemo(() => {
    if (!query.trim()) return COMMON_MEDICINES;
    const q = query.toLowerCase();
    return COMMON_MEDICINES.filter(m => m.toLowerCase().includes(q));
  }, [query]);

  const addItem = useCallback((name: string) => {
    if (selectedItems.some(i => i.name === name)) {
      onSelectionChange(
        selectedItems.map(i =>
          i.name === name ? { ...i, quantity: i.quantity + 1 } : i
        )
      );
    } else {
      onSelectionChange([...selectedItems, { id: Date.now(), name, quantity: 1 }]);
    }
    setQuery('');
  }, [selectedItems, onSelectionChange]);

  const removeItem = useCallback((name: string) => {
    onSelectionChange(selectedItems.filter(i => i.name !== name));
  }, [onSelectionChange]);

  const updateQuantity = useCallback((name: string, delta: number) => {
    onSelectionChange(
      selectedItems.map(i =>
        i.name === name ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i
      )
    );
  }, [onSelectionChange]);

  return (
    <div className="space-y-3">
      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
        Medicamentos e Insumos
      </label>

      {/* Selected items */}
      {selectedItems.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedItems.map(item => (
            <div
              key={item.name}
              className="flex items-center gap-1.5 bg-teal-50 border border-teal-200 rounded-xl px-3 py-1.5 text-sm"
            >
              <button
                onClick={() => updateQuantity(item.name, -1)}
                className="w-5 h-5 rounded bg-teal-100 text-teal-700 font-bold text-xs flex items-center justify-center hover:bg-teal-200"
              >
                -
              </button>
              <span className="font-bold text-teal-800 min-w-[1ch] text-center">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.name, 1)}
                className="w-5 h-5 rounded bg-teal-100 text-teal-700 font-bold text-xs flex items-center justify-center hover:bg-teal-200"
              >
                +
              </button>
              <span className="text-teal-900 ml-1">{item.name}</span>
              <button
                onClick={() => removeItem(item.name)}
                className="ml-1 text-teal-400 hover:text-red-500 text-xs p-0.5"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Search / Add */}
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Buscar medicamento..."
          className="w-full bg-white border border-slate-300 rounded-xl p-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
        />
        {query && (
          <div className="absolute z-10 top-full mt-1 left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
            {filtered.length === 0 && (
              <div className="p-3 text-sm text-slate-400">No encontrado. Escribe el nombre exacto y presiona "Agregar".</div>
            )}
            {filtered.map(name => (
              <button
                key={name}
                onClick={() => addItem(name)}
                className="w-full text-left p-3 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700 transition-colors border-b border-slate-100 last:border-b-0"
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Custom add */}
      {!query && (
        <div className="flex gap-2">
          <input
            type="text"
            value={customText}
            onChange={e => setCustomText(e.target.value)}
            placeholder="Otro insumo (ej: Muletas, Silla de ruedas)..."
            className="flex-1 bg-white border border-slate-200 rounded-xl p-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
          <button
            onClick={() => {
              if (customText.trim()) {
                addItem(customText.trim());
                setCustomText('');
              }
            }}
            disabled={!customText.trim()}
            className="px-4 py-2.5 bg-teal-600 text-white font-bold text-sm rounded-xl hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Agregar
          </button>
        </div>
      )}
    </div>
  );
}
