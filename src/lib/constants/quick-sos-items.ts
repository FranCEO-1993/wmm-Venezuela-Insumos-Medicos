import type { CategoryId } from '../types';

export interface QuickSOSItem {
  name: string;
  category: CategoryId;
  /** Item strings like "5x Solución Fisiológica 0.9%" — parsed for name + quantity */
  items: string[];
  urgency: boolean;
}

export const QUICK_SOS_ITEMS: QuickSOSItem[] = [
  {
    name: 'Kit Urgencia Vital',
    category: 'medica',
    items: [
      '5x Solución Fisiológica 0.9%',
      '10x Yelco 22G',
      '20x Guantes Descartables',
      '2x Adrenalina',
      '2x Atropina',
    ],
    urgency: true,
  },
  {
    name: 'Kit Quirúrgico Básico',
    category: 'medica',
    items: [
      '10x Gasas Estériles',
      '5x Bisturí #15',
      '10x Guantes Quirúrgicos 7.5',
      '2x Lidocaína 2%',
      '5x Sutura Nylon 3-0',
    ],
    urgency: true,
  },
  {
    name: 'Kit Pediatría',
    category: 'medica',
    items: [
      '5x Suero Oral Pediátrico',
      '10x Paracetamol Gotas',
      '10x Yelco 24G',
      '5x Sonda Nasogástrica',
      '2x Amoxicilina Suspensión',
    ],
    urgency: false,
  },
  {
    name: 'Insumos Refugio',
    category: 'damnificados',
    items: [
      '5x Carpa Familiar',
      '10x Cobija Térmica',
      '100x Agua Embotellada 500ml',
      '5x Kit Higiene',
      '20x Ración Alimenticia',
    ],
    urgency: false,
  },
];
