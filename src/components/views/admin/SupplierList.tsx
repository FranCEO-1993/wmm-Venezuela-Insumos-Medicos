'use client';
import type { ViewProps, Supplier } from '@/lib/types';
import { SUPPLIERS } from '@/lib/suppliers';
import { useState, useMemo } from 'react';
import { VirtualizedList } from '@/components/ui/VirtualizedList';
import { Search, X, Store, CheckCircle, ShieldCheck, MapPin } from 'lucide-react';
import WaButton from '@/components/ui/WaButton';
import { generateWaLink, mapsDirectionsUrl } from '@/lib/utils';

export default function SupplierList({ showToast }: ViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSuppliers = useMemo(() => {
    if (!searchQuery.trim()) return SUPPLIERS;
    const q = searchQuery.toLowerCase();
    return SUPPLIERS.filter(s => 
      s.name.toLowerCase().includes(q) ||
      (s.chain || '').toLowerCase().includes(q) ||
      (s.address || '').toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const verifiedCount = useMemo(() => SUPPLIERS.filter(s => s.is_verified).length, []);
  const verifiedThisWeek = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return SUPPLIERS.filter(s => s.last_verified_at && new Date(s.last_verified_at).getTime() > weekAgo).length;
  }, []);
  const chainsCount = useMemo(() => {
    const chains = new Set(SUPPLIERS.map(s => s.chain).filter(Boolean));
    return chains.size;
  }, []);

  const renderSupplier = (supplier: Supplier) => (
    <div key={supplier.name} className={`bg-white border rounded-lg p-4 h-full flex flex-col justify-center ${supplier.is_verified ? 'border-slate-200' : 'border-dashed border-slate-300'}`}>
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-slate-800 flex items-center gap-2">
              {supplier.is_verified ? (
                <CheckCircle size={14} className="text-emerald-500 shrink-0" />
              ) : (
                <ShieldCheck size={14} className="text-slate-300 shrink-0" />
              )}
              <span className="truncate">{supplier.name}</span>
            </h2>
            <p className="text-sm text-slate-600 mt-1">{supplier.address}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="text-[10px] bg-slate-50 text-slate-500 font-medium px-2 py-0.5 rounded border border-slate-200">{supplier.chain}</span>
              {supplier.phone && supplier.phone !== 'N/A' && (
                <span className="text-[10px] bg-blue-50 text-blue-600 font-medium px-2 py-0.5 rounded border border-blue-200">{supplier.phone}</span>
              )}
            </div>
            <div className="flex gap-2 mt-3">
              {supplier.phone && (
                <WaButton
                  phone={supplier.phone}
                  message="Hola, ¿tienen disponibilidad de insumos médicos?"
                  label="WhatsApp"
                  className="bg-green-50 border border-green-200 text-green-700 hover:bg-green-100 rounded-lg px-3 py-1.5 text-xs gap-1"
                />
              )}
              {supplier.lat && supplier.lng && (
                <a
                  href={mapsDirectionsUrl(supplier.lat, supplier.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 rounded-lg px-3 py-1.5 text-xs flex items-center gap-1 font-bold transition-all"
                >
                  <MapPin size={12} /> Ruta
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
  );

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-slate-900 mb-4">Proveedores en Caracas</h1>
      
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-white border border-slate-200 rounded-xl p-3 text-center">
          <p className="text-xl font-black text-slate-900">{SUPPLIERS.length}</p>
          <p className="text-[10px] text-slate-500 uppercase font-bold">Total</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
          <p className="text-xl font-black text-emerald-700">{verifiedCount}</p>
          <p className="text-[10px] text-emerald-600 uppercase font-bold">Verificados</p>
        </div>
        <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 text-center">
          <p className="text-xl font-black text-teal-700">{chainsCount}</p>
          <p className="text-[10px] text-teal-600 uppercase font-bold">Cadenas</p>
        </div>
      </div>

      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Buscar por nombre, cadena, dirección..."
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

      {filteredSuppliers.length === 0 && (
        <div className="text-center py-10 text-slate-400 text-sm">
          No se encontraron proveedores con &ldquo;{searchQuery}&rdquo;
        </div>
      )}
      <VirtualizedList
        items={filteredSuppliers}
        renderItem={renderSupplier}
        itemHeight={112}
        containerHeight={800}
        itemKey={(item) => item.name}
        className="space-y-3"
      />
    </div>
  );
}
