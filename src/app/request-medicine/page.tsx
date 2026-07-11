"use client";
import React, { Suspense, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMissions } from '@/hooks/useMissions';
import { getTimestamp } from '@/lib/utils';
import type { SelectedItem } from '@/lib/types';
import MedicinePicker from '@/components/dashboard/doctor/medicine-picker';

function QuickRequestForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { updateMission } = useMissions();
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Handle pre-fill from URL parameter (e.g., ?medicine=Adrenalina 1mg/ml)
  useEffect(() => {
    const prefillMedicine = searchParams.get('medicine');
    if (prefillMedicine) {
      console.log('Pre-fill requested for:', prefillMedicine);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || selectedItems.length === 0) return;

    setSubmitting(true);
    const newId = 'm' + Date.now();
    const itemsForMission = selectedItems.map(item => ({
      id: String(item.id),
      name: item.name,
      quantity: item.quantity,
    }));

    try {
      await updateMission(newId, {
        id: newId,
        category: 'medica',
        items: itemsForMission,
        status: 'pending_verification',
        priority: 'high',
        hospital: 'Solicitud Rápida',
        address: 'N/A',
        contactName: 'N/A',
        phone: 'N/A',
        extremeUrgency: true,
        cost: null,
        angelName: null,
        lat: 10.4805,
        lng: -66.9036,
        logs: [{ time: getTimestamp(), msg: 'Solicitud Rápida Creada' }],
      }, 'Solicitud Rápida Creada');

      router.push('/');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Solicitud Rápida de Medicamentos</h1>
      <p className="mb-6 text-gray-400">
        Selecciona los medicamentos y las cantidades que necesitas con urgencia. Nosotros nos encargaremos del resto.
      </p>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <MedicinePicker selectedItems={selectedItems} onSelectionChange={setSelectedItems} />
        </div>
        <Button 
          type="submit" 
          disabled={submitting || selectedItems.length === 0}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3"
        >
          {submitting ? 'Enviando...' : 'Enviar Solicitud Urgente'}
        </Button>
      </form>
    </div>
  );
}

const QuickRequestPage = () => {
  return (
    <Suspense fallback={<div className="p-4 max-w-2xl mx-auto animate-pulse"><div className="h-8 bg-slate-100 rounded w-1/3 mb-4"></div><div className="h-4 bg-slate-100 rounded w-2/3 mb-6"></div><div className="h-64 bg-slate-100 rounded"></div></div>}>
      <QuickRequestForm />
    </Suspense>
  );
};

export default QuickRequestPage;
