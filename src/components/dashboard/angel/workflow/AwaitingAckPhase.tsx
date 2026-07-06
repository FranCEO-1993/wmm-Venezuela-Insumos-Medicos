'use client';

import { Clock } from 'lucide-react';
import type { Mission, ViewProps } from '@/lib/types';
import WaButton from '@/components/ui/WaButton';

interface AwaitingAckPhaseProps extends ViewProps {
  mission: Mission;
  angelName: string;
  updateMission: (id: string, updates: Partial<Mission>, feedback?: string) => Promise<void>;
}

export default function AwaitingAckPhase({ mission, angelName, showToast }: AwaitingAckPhaseProps) {
  return (
    <div className="p-4 flex flex-col h-full items-center justify-center">
        <div className="bg-amber-50 p-8 rounded-2xl text-center border border-amber-200 animate-in zoom-in-95 w-full max-w-md">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="text-amber-600 animate-pulse" size={32} />
            </div>
            <h3 className="text-xl font-black text-amber-700 mb-2">Esperando confirmación del Doctor</h3>
            <p className="text-sm text-amber-600 leading-relaxed">
                El doctor debe confirmar que vio tu asignación antes de que puedas continuar. 
                Esto asegura que ambos estén coordinados.
            </p>
            <div className="mt-6 pt-6 border-t border-amber-200">
                <WaButton 
                    phone={mission.phone} 
                    message={`¡Hola ${mission.contactName}! Soy ${angelName}, el Ángel asignado a tu misión en ${mission.hospital}. ¿Ya viste la notificación? Necesito tu confirmación para comenzar la compra.`}
                    label="Contactar al Doctor"
                    className="bg-amber-600 hover:bg-amber-500 text-white rounded-xl"
                />
            </div>
        </div>
    </div>
  );
}
