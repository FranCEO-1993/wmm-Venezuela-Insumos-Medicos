import React from 'react';
import { User, HeartHandshake, Store, DollarSign, FileText, Camera } from 'lucide-react';
import { formatLogTime } from '@/lib/utils';
import type { Mission } from '@/lib/types';

/**
 * Read-only proof artifact for a mission: who requested, who delivered, to whom,
 * what it cost, where it was bought, and the full timestamped event chain +
 * receipt/delivery photos. Reused in the Receptor "Mis Alertas" tracker and the
 * Admin audit view. Renders only the data that exists (degrades gracefully).
 */
function MissionTimeline({ mission }: { mission: Mission }) {
  const logs = [...(mission.logs ?? [])].sort((a, b) => {
    const ta = a.ts ?? a.time ?? '';
    const tb = b.ts ?? b.time ?? '';
    return ta.localeCompare(tb);
  });

  const facts: { icon: React.ReactNode; label: string; value: string }[] = [];
  if (mission.contactName) facts.push({ icon: <User size={14} className="text-blue-500" />, label: 'Solicita', value: `${mission.contactName}${mission.phone ? ` · ${mission.phone}` : ''}` });
  if (mission.angelName) facts.push({ icon: <HeartHandshake size={14} className="text-amber-500" />, label: 'Ángel', value: `${mission.angelName}${mission.angel_phone ? ` · ${mission.angel_phone}` : ''}` });
  if (mission.supplier_name) facts.push({ icon: <Store size={14} className="text-teal-500" />, label: 'Comprado en', value: mission.supplier_name });
  if (mission.cost) facts.push({ icon: <DollarSign size={14} className="text-emerald-500" />, label: 'Costo', value: `$${mission.cost}${mission.angelZelle ? ` → ${mission.angelZelle}` : ''}` });

  const photos: { url: string; label: string; icon: React.ReactNode }[] = [];
  if (mission.receipt_url) photos.push({ url: mission.receipt_url, label: 'Factura', icon: <FileText size={16} /> });
  if (mission.delivery_photo_url) photos.push({ url: mission.delivery_photo_url, label: 'Entrega', icon: <Camera size={16} /> });

  return (
    <div className="space-y-4">
      {facts.length > 0 && (
        <div className="grid grid-cols-1 gap-1.5">
          {facts.map((f, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              {f.icon}
              <span className="text-slate-400 font-bold uppercase tracking-wide w-24 shrink-0">{f.label}</span>
              <span className="text-slate-800 font-medium truncate">{f.value}</span>
            </div>
          ))}
        </div>
      )}

      {photos.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {photos.map((p, i) => (
            <a key={i} href={p.url} target="_blank" rel="noopener noreferrer" className="group relative aspect-video rounded-lg border border-slate-200 overflow-hidden block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
              <span className="absolute bottom-0 inset-x-0 bg-black/55 text-white text-[10px] font-bold uppercase tracking-wide py-0.5 text-center flex items-center justify-center gap-1">{p.icon} {p.label}</span>
            </a>
          ))}
        </div>
      )}

      {logs.length > 0 && (
        <ol className="relative border-l border-slate-200 ml-1.5 space-y-3">
          {logs.map((log, i) => {
            const isLast = i === logs.length - 1;
            return (
              <li key={i} className="ml-4">
                <span className={`absolute -left-[5px] w-2.5 h-2.5 rounded-full ${isLast ? 'bg-teal-500 ring-4 ring-teal-500/15' : 'bg-slate-300'}`} />
                <div className="flex items-baseline justify-between gap-2">
                  <p className={`text-sm ${isLast ? 'text-slate-900 font-bold' : 'text-slate-600'}`}>{log.msg}</p>
                  <time className="text-[10px] text-slate-400 font-mono shrink-0">{formatLogTime(log.ts ?? log.time)}</time>
                </div>
                {log.actor && <p className="text-[10px] text-slate-400">{log.actor}</p>}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

export default React.memo(MissionTimeline);

