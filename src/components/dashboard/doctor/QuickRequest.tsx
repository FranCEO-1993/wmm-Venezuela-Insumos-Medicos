"use client";
import React from 'react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import Tooltip from '@/components/ui/Tooltip';

const QuickRequest = () => {
  const router = useRouter();

  const handleQuickRequest = () => {
    router.push('/request-medicine');
  };

  return (
    <div className="bg-teal-50 border border-teal-200 p-5 rounded-2xl shadow-sm">
      <h2 className="text-lg font-black text-teal-900 mb-1">
        ¿Necesitas medicamentos con urgencia?
      </h2>
      <p className="text-sm text-teal-700 mb-4 leading-relaxed">
        Haz una solicitud rápida y nos encargaremos de encontrar un ángel
        disponible para conseguirte los insumos.
      </p>
      <p className="text-[10px] text-teal-600 font-bold uppercase tracking-wider mb-3 flex items-center gap-1">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        Tiempo estimado: 15-30 min
      </p>
      <Button
        onClick={handleQuickRequest}
        className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-3.5 rounded-xl shadow-sm transition-all"
      >
        Solicitud Rápida de Medicamentos
      </Button>
    </div>
  );
};

export default QuickRequest;
