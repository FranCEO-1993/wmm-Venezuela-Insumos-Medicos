import { HeartPulse, Tent, Wrench } from 'lucide-react';
import type { CategoryConfig, CategoryId, Mission } from './types';

export const CATEGORIES: Record<CategoryId, CategoryConfig> = {
  medica: { id: 'medica', label: 'Médica / Hospitales', icon: HeartPulse, color: 'bg-red-500', textColor: 'text-red-400', bgLight: 'bg-red-950/40', border: 'border-red-500/30' },
  damnificados: { id: 'damnificados', label: 'Refugios / Damnificados', icon: Tent, color: 'bg-blue-500', textColor: 'text-blue-400', bgLight: 'bg-blue-950/40', border: 'border-blue-500/30' },
  rescate: { id: 'rescate', label: 'Rescate / Operativa', icon: Wrench, color: 'bg-amber-500', textColor: 'text-amber-400', bgLight: 'bg-amber-950/40', border: 'border-amber-500/30' },
};

// Seed data used in in-memory demo mode (when Supabase env vars are unset).
export const INITIAL_MISSIONS: Mission[] = [
  {
    id: 'm1', category: 'medica', urgencyType: 'critica_1h', extremeUrgency: true,
    hospital: 'Hospital Vargas', address: 'San José, Caracas', contactName: 'Dra. Alejandra Tálamo',
    phone: '+584121234567', items: ['2x Muletas Talla S', '10x Solución Dextro 5%'],
    status: 'open', cost: null, angelName: null, angelZelle: null, angelNotes: null, adminFeedback: null,
    lat: 10.5152, lng: -66.9126,
    logs: [{ time: '08:30', msg: 'Alerta Creada' }, { time: '08:35', msg: 'Verificada por Admin' }],
  },
  {
    id: 'm2', category: 'damnificados', urgencyType: 'hoy', extremeUrgency: false,
    hospital: 'Refugio Polideportivo', address: 'La Urbina', contactName: 'Carlos Méndez',
    phone: '+584149876543', items: ['5x Carpas', '100L Agua'],
    status: 'pending_verification', cost: null, angelName: null,
    lat: 10.4855, lng: -66.8202,
    logs: [{ time: '09:00', msg: 'Alerta Creada' }],
  },
];
