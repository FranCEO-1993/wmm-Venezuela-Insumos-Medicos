'use client';
import { useState, useEffect } from 'react';
import { createQuickMission } from '@/lib/actions/doctor-actions';
import { Zap } from 'lucide-react';
import Tooltip from '@/components/ui/Tooltip';
import { supabase } from '@/lib/supabase/client';

interface QuickRequestItem {
  id: number;
  medicine_id: number;
  medicine_name: string;
}

interface QuickRequestProps {
  onSuccess: (medicineName: string) => void;
  receptorPhone: string;
}

export default function QuickRequest({ onSuccess, receptorPhone }: QuickRequestProps) {
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [quickRequestItems, setQuickRequestItems] = useState<QuickRequestItem[]>([]);

  useEffect(() => {
    const fetchQuickRequestItems = async () => {
      const { data, error } = await supabase
        .from('quick_request_items')
        .select('id, medicine_id, medicine_name')
        .order('display_order');
      if (error) {
        console.error('Error fetching quick request items:', error);
      } else {
        setQuickRequestItems(data as QuickRequestItem[]);
      }
    };
    fetchQuickRequestItems();
  }, []);
  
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
        {quickRequestItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleQuickRequest(item.medicine_name, item.medicine_id)}
            disabled={!!submitting}
            className="text-left bg-amber-50 border border-amber-200 text-amber-800 font-bold p-3 rounded-xl hover:bg-amber-100 hover:border-amber-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting === item.medicine_name ? `Solicitando ${item.medicine_name}...` : `Solicitar ${item.medicine_name}`}
          </button>
        ))}
      </div>
    </div>
  );
}
