'use client';
import type { ViewProps } from '@/lib/types';
import { SUPPLIERS } from '@/lib/suppliers';
import { useState } from 'react';
import { Search, X } from 'lucide-react';

export default function SupplierList({ showToast }: ViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSuppliers = SUPPLIERS.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.chain?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.address?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-slate-900 mb-4">Gestión de Proveedores</h1>
      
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

      <div className="space-y-3">
        {filteredSuppliers.map(supplier => (
          <div key={supplier.name} className="bg-white border border-slate-200 rounded-lg p-4">
            <h2 className="font-bold text-slate-800">{supplier.name}</h2>
            <p className="text-sm text-slate-600">{supplier.address}</p>
            <p className="text-xs text-slate-400 mt-1">{supplier.chain} - {supplier.phone}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
