"use client";
import React, { Suspense, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMissions } from '@/hooks/useMissions';
import { getTimestamp } from '@/lib/utils';
import type { SelectedItem } from '@/lib/types';
import MedicinePicker from '@/components/dashboard/doctor/medicine-picker';
import { usePersistedString } from '@/hooks/usePersistedState';

function QuickRequestForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { updateMission } = useMissions();
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Persisted state for doctor's info
  const [hospital, setHospital] = usePersistedString('wmm_qr_hospital', '');
  const [address, setAddress] = usePersistedString('wmm_qr_address', '');
  const [phone, setPhone] = usePersistedString('wmm_qr_phone', '');
  const [contactName, setContactName] = usePersistedString('wmm_qr_contactName', '');


  // Handle pre-fill from URL parameter (e.g., ?medicine=Adrenalina 1mg/ml)
  useEffect(() => {
    const prefillMedicine = searchParams.get('medicine');
    if (prefillMedicine) {
      console.log('Pre-fill requested for:', prefillMedicine);
    }
  }, [searchParams]);

  const isFormInvalid = () => {
    return selectedItems.length === 0 || !hospital || !address || !phone || !contactName;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || isFormInvalid()) return;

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
        hospital,
        address,
        contactName,
        phone,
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
        Completa tus datos de contacto una vez y se guardarán para futuras solicitudes.
      </p>
      <form onSubmit={handleSubmit}>
        <div className="space-y-4 mb-6">
          <div>
            <label htmlFor="hospital" className="block text-sm font-medium text-gray-200 mb-1">Hospital / Clínica</label>
            <input type="text" id="hospital" value={hospital} onChange={(e) => setHospital(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-200 mb-1">Dirección de Entrega</label>
            <input type="text" id="address" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label htmlFor="contactName" className="block text-sm font-medium text-gray-200 mb-1">Nombre de Contacto</label>
            <input type="text" id="contactName" value={contactName} onChange={(e) => setContactName(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-200 mb-1">Teléfono de Contacto</label>
            <input type="text" id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:ring-blue-500 focus:border-blue-500" />
          </div>
        </div>

        <div className="mb-4">
          <MedicinePicker selectedItems={selectedItems} onSelectionChange={setSelectedItems} />
        </div>
        <Button 
          type="submit" 
          disabled={submitting || isFormInvalid()}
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
