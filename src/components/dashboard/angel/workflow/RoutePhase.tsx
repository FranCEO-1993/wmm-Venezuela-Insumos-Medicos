'use client';

import { useState } from 'react';
import { Navigation, Phone, MapPin } from 'lucide-react';
import ImageUploader from '@/components/ui/image-uploader';
import Tooltip from '@/components/ui/Tooltip';
import CopyButton from '@/components/ui/CopyButton';
import WaButton from '@/components/ui/WaButton';
import { calculateETA, calculateDistance } from '@/lib/utils';
import type { Mission, ViewProps } from '@/lib/types';

interface RoutePhaseProps extends ViewProps {
  mission: Mission;
  location: { lat: number; lng: number } | null;
  updateMission: (id: string, updates: Partial<Mission>, feedback?: string) => Promise<void>;
}

export default function RoutePhase({ mission, location, updateMission, showToast }: RoutePhaseProps) {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(mission.receipt_url || null);
  const [deliveryPhotoUrl, setDeliveryPhotoUrl] = useState<string | null>(mission.delivery_photo_url || null);

  const handleCompleteMission = async (id: string) => {
    if (loadingAction) return;
    if (!receiptUrl || !deliveryPhotoUrl) return showToast('Debes subir la factura y la foto de entrega.', 'error');
    setLoadingAction(id);
    try {
      await updateMission(id, { status: 'completed', receipt_url: receiptUrl, delivery_photo_url: deliveryPhotoUrl }, 'Misión Completada y Auditada');
    } catch {
      showToast('Error al completar la misión. Intenta de nuevo.', 'error');
      setLoadingAction(null);
    }
  };
  
    if (mission.status === 'delivery_confirmed') {
    return (
      <div className="p-4 flex flex-col h-full items-center justify-center">
        <div className="bg-emerald-50 p-8 rounded-2xl text-center border border-emerald-200 animate-in zoom-in-95 w-full max-w-md">
            <h3 className="text-2xl font-black text-emerald-700 mb-2">Misión Completada</h3>
            <p className="text-sm text-emerald-600 leading-relaxed">
                El doctor ha confirmado la recepción de los insumos. ¡Gracias por tu servicio!
            </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 animate-in fade-in zoom-in duration-500">
        <div className="bg-slate-100 h-56 rounded-2xl border border-blue-200 relative overflow-hidden flex flex-col justify-between p-4">
            <div className="absolute inset-0 opacity-20" style={{backgroundImage: 'radial-gradient(#93c5fd 1.5px, transparent 1.5px)', backgroundSize: '24px 24px'}}></div>
            <div className="relative z-10 text-center mt-8">
                <div className="inline-flex items-center justify-center bg-blue-500 text-white rounded-full p-4 mb-4 shadow-lg shadow-blue-500/30 animate-bounce"><Navigation size={32} /></div>
                <div className="bg-white/95 backdrop-blur px-8 py-4 rounded-2xl inline-block border border-blue-200 shadow-md">
                {location && mission.lat && mission.lng ? (
                    <>
                    <p className="text-5xl font-black text-slate-900">{calculateETA(calculateDistance(location.lat, location.lng, mission.lat, mission.lng))} <span className="text-2xl text-slate-400">MIN</span></p>
                    <p className="text-xs text-blue-600 font-bold uppercase tracking-widest mt-2">ETA CALCULADO (TRÁFICO)</p>
                    </>
                ) : (<p className="text-sm font-bold text-slate-500 p-2">Navegando... (Sin GPS)</p>)}
                </div>
            </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-3">Receptor Verificado</p>
            <div className="flex justify-between items-center mb-4">
                <div>
                    <p className="text-xl font-bold text-slate-900">{mission.contactName}</p>
                    <p className="text-sm text-slate-500">{mission.contactRole}</p>
                    <div className="flex items-center gap-2 mt-2 text-sm text-slate-600">
                        <MapPin size={14} className="text-slate-400 shrink-0" />
                        <span>{mission.address}</span>
                    </div>
                </div>
            </div>
            <div className="flex gap-2">
                <a href={`tel:${mission.phone}`} className="flex-1 bg-slate-50 border border-slate-200 py-3 rounded-xl font-mono text-blue-600 flex justify-center items-center gap-2 hover:bg-slate-100 transition-colors"><Phone size={18}/> Llamar</a>
                <CopyButton textToCopy={mission.address || ''} />
                <WaButton phone={mission.phone} message={`WMM RESCATE: ¡Hola ${mission.contactName}! Soy el Ángel asignado. Ya compré los insumos y voy en camino al hospital. Llego en aprox ${mission.eta || 20} minutos.`} label="Avisar Ruta" className="flex-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl" />
            </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-300 border-dashed">
            <p className="text-xs text-slate-500 uppercase font-bold text-center mb-4 flex items-center justify-center gap-1">Auditoría Requerida <Tooltip text="Sube foto de la factura real y otra de ti entregando los insumos al doctor. GoFundMe lo exige."/></p>
            <div className="grid grid-cols-2 gap-3 mb-4">
                <ImageUploader missionId={mission.id} proofType="receipt" label="Foto Factura" onUploadSuccess={(url) => setReceiptUrl(url)} existingImageUrl={receiptUrl} />
                <ImageUploader missionId={mission.id} proofType="delivery" label="Foto Entrega" onUploadSuccess={(url) => setDeliveryPhotoUrl(url)} existingImageUrl={deliveryPhotoUrl} />
            </div>
            <button onClick={() => handleCompleteMission(mission.id)} disabled={!receiptUrl || !deliveryPhotoUrl || loadingAction === mission.id || mission.status === 'completed'} className={`w-full font-black text-lg py-4 rounded-xl flex justify-center items-center gap-2 transition-all ${receiptUrl && deliveryPhotoUrl ? 'bg-emerald-500 text-white shadow-sm' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}>
                {mission.status === 'completed' ? 'Esperando Confirmación del Receptor' : (loadingAction === mission.id ? 'Finalizando...' : 'FINALIZAR MISIÓN')}
            </button>
        </div>
    </div>
  );
}
