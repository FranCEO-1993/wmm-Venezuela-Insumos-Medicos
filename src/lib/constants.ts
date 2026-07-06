import { HeartPulse, Tent, Wrench } from 'lucide-react';
import type { CategoryConfig, CategoryId, Mission } from './types';

// Light "clinical" palette. color = solid fill, textColor = on-light text,
// bgLight = tinted surface, border = soft tint border.
export const CATEGORIES: Record<CategoryId, CategoryConfig> = {
  medica: { id: 'medica', label: 'Médica / Hospitales', icon: HeartPulse, color: 'bg-red-500', textColor: 'text-red-600', bgLight: 'bg-red-50', border: 'border-red-200' },
  damnificados: { id: 'damnificados', label: 'Refugios / Damnificados', icon: Tent, color: 'bg-blue-500', textColor: 'text-blue-600', bgLight: 'bg-blue-50', border: 'border-blue-200' },
  rescate: { id: 'rescate', label: 'Rescate / Operativa', icon: Wrench, color: 'bg-amber-500', textColor: 'text-amber-600', bgLight: 'bg-amber-50', border: 'border-amber-200' },
};

// Seed data used in in-memory demo mode (when Supabase env vars are unset).
export const INITIAL_MISSIONS: Mission[] = [
  {
    id: 'm1', created_at: new Date().toISOString(), category: 'medica', urgencyType: 'critica_1h', extremeUrgency: true, priority: 'high',
    hospital: 'Hospital Vargas', address: 'San José, Caracas', contactName: 'Dra. Alejandra Tálamo',
    phone: '+584****4567', items: [{id: 'i1', name: 'Muletas Talla S', quantity: 2}, {id: 'i2', name: 'Solución Dextro 5%', quantity: 10}],
    status: 'open', cost: null, angelName: null, angelZelle: null, angelNotes: null, adminFeedback: null,
    lat: 10.5152, lng: -66.9126,
    logs: [{ time: '08:30', msg: 'Alerta Creada' }, { time: '08:35', msg: 'Verificada por Admin' }],
  },
  {
    id: 'm2', created_at: new Date().toISOString(), category: 'damnificados', urgencyType: 'hoy', extremeUrgency: false, priority: 'medium',
    hospital: 'Refugio Polideportivo', address: 'La Urbina', contactName: 'Carlos Méndez',
    phone: '+584****6543', items: [{id: 'i3', name: 'Carpas', quantity: 5}, {id: 'i4', name: 'Agua', quantity: 100, notes: 'Litros'}],
    status: 'pending_verification', cost: null, angelName: null,
    lat: 10.4855, lng: -66.8202,
    logs: [{ time: '09:00', msg: 'Alerta Creada' }],
  },
];
