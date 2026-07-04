'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Combobox } from '@/components/ui/combobox';
import { createMission } from '@/lib/actions/doctor-actions';
import { toast } from 'sonner';

interface QuickRequestProps {
    receptorInfo: {
        hospital: string;
        address: string;
        contactName: string;
        phone: string;
    };
    updateMission: (id: string, newData: Partial<any>, logMsg?: string | null) => void;
}
// TODO: Move this to a more appropriate place, like a constants file.
const COMMON_MEDICINES = [
    { value: 'acetaminofen', label: 'Acetaminofén' },
    { value: 'ibuprofeno', label: 'Ibuprofeno' },
    { value: 'omeprazol', label: 'Omeprazol' },
    { value: 'losartan', label: 'Losartán Potásico' },
    { value: 'amoxicilina', label: 'Amoxicilina' },
];

export default function QuickRequest({ receptorInfo, updateMission }: QuickRequestProps) {
    const [selectedMedicine, setSelectedMedicine] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleRequest = async () => {
        if (!selectedMedicine || !receptorInfo.phone) {
            toast.error('Se requiere un número de teléfono para la solicitud rápida. Por favor, rellene el formulario principal una vez.');
            return;
        }

        setIsSubmitting(true);
        try {
            const newMissionId = 'm' + Date.now();
            const missionData = {
                id: newMissionId,
                items: [`1 x ${selectedMedicine}`],
                hospital: receptorInfo.hospital || 'Hospital no especificado',
                address: receptorInfo.address || 'Dirección no especificada',
                contactName: receptorInfo.contactName || 'Contacto no especificado',
                phone: receptorInfo.phone,
                priority: 'medium' as const,
                status: 'pending_verification' as const,
                category: 'medica' as const,
                extremeUrgency: false,
                logs: [{ time: new Date().toISOString(), msg: 'Solicitud Rápida Creada' }],
            };
            
            updateMission(newMissionId, missionData, 'Solicitud Rápida Creada');
            
            toast.success(`Solicitud rápida para ${selectedMedicine} creada.`);
            setSelectedMedicine(null);
        } catch (error) {
            console.error('Error creating quick request:', error);
            toast.error('Error al crear la solicitud. Intente de nuevo.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
            <h3 className="font-bold text-white mb-2">Solicitud Rápida</h3>
            <div className="flex gap-2">
                <div className="flex-grow">
                     <Combobox
                        options={COMMON_MEDICINES}
                        value={selectedMedicine || ''}
                        onChange={setSelectedMedicine}
                        placeholder="Seleccione un insumo..."
                    />
                </div>
                <Button onClick={handleRequest} disabled={!selectedMedicine || isSubmitting}>
                    {isSubmitting ? 'Enviando...' : 'Solicitar'}
                </Button>
            </div>
        </div>
    );
}
