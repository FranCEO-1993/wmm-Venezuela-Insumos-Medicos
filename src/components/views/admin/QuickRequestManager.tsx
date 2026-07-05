'use client';
import type { ViewProps } from '@/lib/types';

export default function QuickRequestManager({ showToast }: ViewProps) {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold text-slate-900 mb-4">Solicitudes Rápidas</h1>
      <div className="bg-white border border-slate-200 border-dashed rounded-lg p-8 text-center">
        <p className="text-slate-500">Gestión de solicitudes rápidas estará disponible aquí.</p>
      </div>
    </div>
  );
}
