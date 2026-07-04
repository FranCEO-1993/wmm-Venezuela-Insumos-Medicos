'use client';

import { useState } from 'react';
import type { Supplier } from '@/lib/types';
import { Building, Phone, MapPin } from 'lucide-react';

interface SupplierListProps {
  suppliers: Supplier[];
}

export default function SupplierList({ suppliers }: SupplierListProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (supplier.chain || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="mb-8">
        <input
          type="text"
          placeholder="Buscar por nombre o cadena..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-lg px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-md border border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-700">
            Mostrando {filteredSuppliers.length} de {suppliers.length} proveedores
          </h2>
        </div>
        
        {filteredSuppliers.length > 0 ? (
          <ul className="divide-y divide-slate-100">
            {filteredSuppliers.map((supplier, index) => (
              <li key={`${supplier.name}-${index}`} className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                <div className="font-bold text-slate-800 col-span-1 flex items-center gap-3">
                    <Building className="w-5 h-5 text-slate-400" />
                    <span>
                        {supplier.name}
                        <span className="ml-2 px-2 py-0.5 text-xs font-semibold bg-slate-100 text-slate-600 rounded-full">{supplier.chain}</span>
                    </span>
                </div>
                <div className="text-slate-600 col-span-1 flex items-center gap-3 text-sm">
                    <MapPin className="w-5 h-5 text-slate-400" />
                    <span>{supplier.address}</span>
                </div>
                <div className="text-slate-600 col-span-1 flex items-center gap-3 text-sm font-mono">
                    <Phone className="w-5 h-5 text-slate-400" />
                    <span>{supplier.phone || 'N/A'}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-10 text-center text-slate-400">No se encontraron proveedores con ese criterio de búsqueda.</p>
        )}
      </div>
    </div>
  );
}
