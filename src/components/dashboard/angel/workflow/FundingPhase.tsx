'use client';

import { useState } from 'react';
import { Clock, CheckCircle, Truck, MessageSquareText } from 'lucide-react';
import type { Mission, ViewProps } from '@/lib/types';
import { calculateETA, calculateDistance, generateWaLink } from '@/lib/utils';

interface FundingPhaseProps extends ViewProps {
  mission: Mission;
  location: { lat: number, lng: number } | null;
  updateMission: (id: string, updates: Partial<Mission>, feedback?: string) => Promise<void>;
}

export default function FundingPhase({ mission, location, updateMission, showToast }: FundingPhaseProps) {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  const startRoute = async (id: string) => {
      if (loadingAction) return;
      setLoadingAction(id);
      const eta = location && mission.lat && mission.lng ? calculateETA(calculateDistance(location.lat, location.lng, mission.lat, mission.lng)) : 25;
      try {
        await updateMission(id, { status: 'en_route', eta }, `En Ruta al destino (ETA: ${eta}m)`);
        showToast('Navegación iniciada');
      } finally {
        setLoadingAction(null);
      }
  };

  const startRouteAndNotifyDoctor = async (id: string) => {
    if (loadingAction) return;
    setLoadingAction(id);
    const eta = location && mission.lat && mission.lng ? calculateETA(calculateDistance(location.lat, location.lng, mission.lat, mission.lng)) : 25;

    // First update the mission status
    try {
      await updateMission(id, { status: 'en_route', eta }, `En Ruta al destino (ETA: ${eta}m)`);
      showToast('Navegación iniciada');

      // Then open WhatsApp with pre-filled message to notify the doctor
      const waLink = generateWaLink(
        mission.phone,
        `WMM RESCATE — ¡En camino! 🚗

Hola ${mission.contactName}, soy el Ángel asignado. Ya compré los insumos y voy rumbo a ${mission.hospital}.

📍 ETA: aproximadamente ${eta} minutos.
📦 Insumos: ${mission.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}

Por favor, espérame en la entrada. ¡Gracias! 🙏`
      );
      window.open(waLink, '_blank');
    } catch {
      showToast('Error al iniciar ruta. Intenta de nuevo.', 'error');
    } finally {
      setLoadingAction(null);
    }
  };

  if (mission.status === 'pending_funds') {
    return (
      <div className="p-4 flex flex-col h-full items-center justify-center">
        <div className="bg-amber-50 p-10 rounded-2xl text-center border border-amber-200 animate-in zoom-in-95  w-full max-w-md">
            <Clock className="mx-auto text-amber-500 mb-6 animate-spin-slow" size={56} />
            <h3 className="text-3xl font-black text-amber-600 mb-3">Esperando Zelle</h3>
            <p className="text-slate-600 text-lg">Miami está enviando <strong className="text-slate-900">${mission.cost}</strong> a <strong className="text-slate-900">{mission.angelZelle}</strong>.<br/><br/>No te muevas de la caja.</p>
        </div>
      </div>
    );
  }

  if (mission.status === 'funded') {
    // Calculate ETA for display
    const eta = location && mission.lat && mission.lng ? calculateETA(calculateDistance(location.lat, location.lng, mission.lat, mission.lng)) : 25;
    return (
        <div className="p-4 flex flex-col h-full items-center justify-center">
            <div className="bg-white p-6 rounded-2xl border border-blue-200 text-center shadow-sm animate-in zoom-in-95  w-full max-w-md">
                <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-500/30">
                    <CheckCircle size={40} className="text-white"/>
                </div>
                <h3 className="text-3xl font-black text-slate-900 mb-2">¡Zelle Confirmado!</h3>
                <p className="text-slate-500 mb-6 text-lg">El fondo ha sido liberado por Admin. Realiza el pago en la tienda, pide tu factura y arranca.</p>
                
                {/* Combined action: notify doctor + start navigation in one tap */}
                <div className="space-y-3">
                  <button 
                    onClick={() => startRouteAndNotifyDoctor(mission.id)} 
                    disabled={loadingAction === mission.id} 
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg py-5 rounded-2xl shadow-sm transition-all flex justify-center items-center gap-3 disabled:opacity-50"
                  >
                    <MessageSquareText size={22} /> {loadingAction === mission.id ? 'Iniciando...' : 'AVISAR AL DOCTOR + INICIAR RUTA'}
                  </button>
                  <p className="text-xs text-slate-400">Abre WhatsApp con el doctor y activa la navegación en 1 solo paso</p>
                  <button 
                    onClick={() => startRoute(mission.id)} 
                    disabled={loadingAction === mission.id} 
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm py-3 rounded-xl shadow-sm transition-all flex justify-center items-center gap-2 disabled:opacity-50"
                  >
                    <Truck size={18} /> {loadingAction === mission.id ? 'Iniciando...' : 'Solo Iniciar Ruta (sin WhatsApp)'}
                  </button>
                </div>
            </div>
        </div>
    );
  }

  return null;
}
