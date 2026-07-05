'use client';

import { ClipboardCopy } from 'lucide-react';
import Tooltip from '@/components/ui/Tooltip';
import type { Mission } from '@/lib/types';

/**
 * Copies a human-readable mission summary to the clipboard.
 * Useful for sharing mission details via WhatsApp or other messengers.
 */
export function copyMissionSummary(mission: Mission): void {
  const statusMap: Record<string, string> = {
    pending_verification: '⏳ En revisión',
    open: '🟢 Buscando Ángel',
    angel_assigned: '👤 Ángel asignado',
    active: '🛒 En compra',
    pending_funds: '💰 Cotización enviada',
    funded: '✅ Fondos enviados',
    en_route: '🚗 En ruta',
    completed: '📦 Entregado',
    delivery_confirmed: '✅ Confirmado',
    rejected: '❌ Rechazado',
  };

  const lines = [
    '🏥 *WMM RESCATE — Resumen de Misión*',
    '',
    `📍 *Hospital:* ${mission.hospital}`,
    `📋 *Estado:* ${statusMap[mission.status] || mission.status}`,
    `👤 *Contacto:* ${mission.contactName}`,
    `📞 *Teléfono:* ${mission.phone}`,
    `🏠 *Dirección:* ${mission.address}`,
    '',
    '📦 *Insumos:*',
    ...mission.items.map((i) => `  • ${i.quantity}x ${i.name}${i.notes ? ` (${i.notes})` : ''}`),
  ];

  if (mission.angelName) {
    lines.push('', `🛐 *Ángel:* ${mission.angelName}`);
  }
  if (mission.cost) {
    lines.push(`💰 *Costo:* $${mission.cost}`);
  }

  lines.push(
    '',
    `🆔 ID: ${mission.id.slice(-6).toUpperCase()}`,
    '— Enviado desde WMM Rescate',
  );

  navigator.clipboard.writeText(lines.join('\n'));
}

interface ShareMissionProps {
  mission: Mission;
  /** Optional callback to fire after copying (e.g. showToast) */
  onCopy?: () => void;
}

/**
 * Renders a small share/copy button for a mission card.
 * Copies a formatted summary to the clipboard on click.
 * Works in all role views (Receptor, Angel, Admin).
 */
export default function ShareMission({ mission, onCopy }: ShareMissionProps) {
  return (
    <button
      type="button"
      onClick={() => {
        copyMissionSummary(mission);
        onCopy?.();
      }}
      className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 hover:text-teal-600 transition-colors"
      aria-label="Copiar resumen de la misión"
    >
      <ClipboardCopy size={12} />
      Compartir
      <Tooltip
        text="Copia un resumen formateado de la misión al portapapeles para compartir por WhatsApp."
        style="help"
      />
    </button>
  );
}
