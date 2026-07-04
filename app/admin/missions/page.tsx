import { createServerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Mission } from '@/lib/types';
import MissionActions from './actions';
import { Clock } from 'lucide-react';

const isAdmin = (userEmail: string | undefined) => {
    const ADMIN_EMAILS = ['hermes@wmm.dev', 'fran@wmm.dev'];
    return userEmail && ADMIN_EMAILS.includes(userEmail);
}

export default async function AdminMissionsPage() {
    const cookieStore = cookies();
    const supabase = createServerClient(cookieStore);

    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session || !isAdmin(session.user.email)) {
        redirect('/');
    }

    const { data: missions, error, count } = await supabase
        .from('missions')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false });

    if (error) {
        return <p className="text-red-500">Error fetching missions: {error.message}</p>
    }

    const lastUpdated = new Date().toLocaleString('es-VE', {
        dateStyle: 'long',
        timeStyle: 'short',
    });

    return (
        <div className="min-h-screen bg-slate-100 p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-2">
                    <h1 className="text-4xl font-black text-slate-800">Panel de Misiones</h1>
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Clock className="h-4 w-4" />
                        <span>Última act: {lastUpdated}</span>
                    </div>
                </div>
                <p className="text-slate-500 mb-8">Todas las misiones activas y pendientes.</p>

                <div className="bg-white rounded-2xl shadow-md border border-slate-200">
                    <div className="p-6 border-b border-slate-200">
                        <h2 className="text-lg font-bold text-slate-700">{count ?? 0} Misiones Encontradas</h2>
                    </div>
                    
                    {(missions ?? []).length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-slate-500">
                                <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">Hospital</th>
                                        <th scope="col" className="px-6 py-3">Estado</th>
                                        <th scope="col" className="px-6 py-3">Prioridad</th>
                                        <th scope="col" className="px-6 py-3">Angel</th>
                                        <th scope="col" className="px-6 py-3">Costo</th>
                                        <th scope="col" className="px-6 py-3">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {missions.map((mission: Mission) => (
                                        <tr key={mission.id} className="bg-white border-b hover:bg-slate-50">
                                            <th scope="row" className="px-6 py-4 font-bold text-slate-900 whitespace-nowrap">{mission.hospital}</th>
                                            <td className="px-6 py-4"><span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">{mission.status}</span></td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 text-xs font-bold rounded-full ${mission.priority === 'high' ? 'bg-red-100 text-red-800' : mission.priority === 'medium' ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>
                                                    {mission.priority === 'high' ? 'Alta' : mission.priority === 'medium' ? 'Normal' : 'Baja'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">{mission.angelName || 'N/A'}</td>
                                            <td className="px-6 py-4 font-mono">${mission.cost || '0.00'}</td>
                                            <td className="px-6 py-4">
                                                <MissionActions missionId={mission.id} currentStatus={mission.status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="p-10 text-center text-slate-400">No hay misiones.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
