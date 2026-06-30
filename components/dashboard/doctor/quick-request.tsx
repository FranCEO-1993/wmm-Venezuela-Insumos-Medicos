'use client';
import { useState } from 'react';
import { createQuickMission } from '@/lib/actions/doctor-actions';
import { Zap } from 'lucide-react';
import Tooltip from '@/components/ui/Tooltip';

const QUICK_REQUEST_ITEMS = [
  { id: 7, name: 'Adrenalina 1mg' }, // Assuming ID from a DB
  { id: 15, name: 'Atropina 1mg' },   // Assuming ID from a DB
  { id: 55, name: 'Solución Fisiológica 0.9% 500ml' }, // Assuming ID
];

interface QuickRequestProps {
  onSuccess: (medicineName: string) => void;
  receptorPhone: string;
}

export default function QuickRequest({ onSuccess, receptorPhone }: QuickRequestProps) {
  const [submitting, setSubmitting] = useState<string | null>(null);

  const handleQuickRequest = async (itemName: string, itemId: number) => {
    if (!receptorPhone) {
      alert('Por favor, introduce tu número de WhatsApp en el formulario de abajo antes de usar una solicitud rápida.');
      return;
    }
    setSubmitting(itemName);
    try {
      await createQuickMission({
        medicineId: itemId,
        medicineName: itemName,
        receptorPhone: receptorPhone,
      });
      onSuccess(itemName);
    } catch (error) {
      console.error('Quick Request failed:', error);
      alert(`Error al crear la solicitud para ${itemName}. Por favor, inténtalo de nuevo.`);
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="mb-4">
      <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center mb-2">
        <Zap size={14} className="mr-1.5 text-amber-500" />
        SOS Urgencia
        <Tooltip text="Crea una solicitud inmediata para un item crítico. Usaremos tu última información de contacto y hospital." style="help" />
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {QUICK_REQUEST_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => handleQuickRequest(item.name, item.id)}
            disabled={!!submitting}
            className="text-left bg-amber-50 border border-amber-200 text-amber-800 font-bold p-3 rounded-xl hover:bg-amber-100 hover:border-amber-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting === item.name ? `Solicitando ${item.name}...` : `Solicitar ${item.name}`}
          </button>
        ))}
      </div>
    </div>
  );
}
