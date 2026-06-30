import { createServerClient } from '@/lib/supabase/server';
import { getMissionStats } from '@/lib/services/mission-service';
import { cookies } from 'next/headers';
import { Package, Hourglass, Truck, CheckCircle } from 'lucide-react';

async function fetchStats() {
  const cookieStore = cookies();
  const supabase = createServerClient(cookieStore);
  const stats = await getMissionStats(supabase);
  return stats;
}

export default async function DashboardSummary() {
  const stats = await fetchStats();

  const statCards = [
    {
      title: 'Total Misiones',
      value: stats.total_missions,
      icon: <Package className="text-slate-500" />,
    },
    {
      title: 'Pendientes',
      value: stats.pending_missions,
      icon: <Hourglass className="text-amber-500" />,
    },
    {
      title: 'Activas',
      value: stats.active_missions,
      icon: <Truck className="text-blue-500" />,
    },
    {
      title: 'Completadas',
      value: stats.completed_missions,
      icon: <CheckCircle className="text-green-500" />,
    },
  ];

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-slate-800 mb-4">Resumen de Actividad</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => (
          <div key={card.title} className="bg-white p-6 rounded-2xl shadow-md border border-slate-200 flex items-center gap-4">
            <div className="bg-slate-100 p-4 rounded-full">
              {card.icon}
            </div>
            <div>
              <p className="text-slate-500 text-sm font-medium">{card.title}</p>
              <p className="text-3xl font-black text-slate-800">{card.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
