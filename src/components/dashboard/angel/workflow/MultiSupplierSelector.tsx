'use client';

import React, { useMemo, useState } from 'react';
import { Store, CheckCircle, Circle, Send } from 'lucide-react';
import type { Supplier } from '../../../../lib/types';
import { generateSupplierAvailabilityLinks } from '../../../../lib/utils';
import { useSupplierDistances } from '../../../../hooks/useSupplierDistances';

interface MultiSupplierSelectorProps {
  location: { lat: number; lng: number } | null;
  missionItems: string[];
  onBlast: (count: number) => void;
}

const MultiSupplierSelector: React.FC<MultiSupplierSelectorProps> = ({ location, missionItems, onBlast }) => {
  const { suppliers, isLoading } = useSupplierDistances(location, { verified: true });
  const [selectedSuppliers, setSelectedSuppliers] = useState<Set<string>>(new Set());

  const toggleSupplier = (name: string) => {
    setSelectedSuppliers(prev => {
      const next = new Set(prev);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });
  };

  const handleBlast = () => {
    const selected = suppliers.filter(s => selectedSuppliers.has(s.name) && s.phone);
    if (selected.length === 0) return;

    const links = generateSupplierAvailabilityLinks(
      selected.map(s => ({ name: s.name, phone: s.phone! })),
      missionItems
    );

    links.forEach(link => {
      window.open(link.url, '_blank');
    });
    
    onBlast(links.length);
    setSelectedSuppliers(new Set());
  };

  const nearbyVerifiedSuppliers = useMemo(() => {
    return suppliers.filter(s => s.distance !== undefined && s.distance < 10).slice(0, 10);
  }, [suppliers]);

  if (isLoading || nearbyVerifiedSuppliers.length === 0) {
    return null; // Don't show if loading or no nearby suppliers
  }

  return (
    <div className="bg-sky-50 border border-sky-200 p-4 rounded-2xl mt-5">
      <h3 className="text-sm font-bold text-sky-800 mb-3 flex items-center gap-2">
        <Send size={16} /> Stock Check Blast
      </h3>
      <p className="text-xs text-sky-700 mb-3">
        Selecciona varias farmacias y abre un chat de WhatsApp con todas a la vez para preguntar por los insumos.
      </p>
      <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
        {nearbyVerifiedSuppliers.map(supplier => {
          const isSelected = selectedSuppliers.has(supplier.name);
          return (
            <div
              key={supplier.name}
              onClick={() => toggleSupplier(supplier.name)}
              className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                isSelected ? 'bg-white ring-2 ring-sky-400' : 'bg-white/70 hover:bg-white'
              }`}
            >
              {isSelected ? (
                <CheckCircle size={20} className="text-sky-500 shrink-0" />
              ) : (
                <Circle size={20} className="text-slate-300 shrink-0" />
              )}
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-800">{supplier.name}</p>
                <p className="text-xs text-slate-500">{supplier.distance?.toFixed(1)} km</p>
              </div>
              <Store size={16} className="text-slate-400 shrink-0" />
            </div>
          );
        })}
      </div>
      <button
        onClick={handleBlast}
        disabled={selectedSuppliers.size === 0}
        className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold py-3 rounded-xl mt-4 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
      >
        <Send size={16} /> Enviar a {selectedSuppliers.size} farmacias
      </button>
    </div>
  );
};

export default MultiSupplierSelector;
