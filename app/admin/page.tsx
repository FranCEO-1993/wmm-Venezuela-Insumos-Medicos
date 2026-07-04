import { createServerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { User, ShieldX, ShieldCheck } from 'lucide-react';
import { updateUserVerificationStatus } from '@/lib/actions/admin-actions';
import AdminVerificationForm from './form';

// A simple function to check for admin role.
// In a real app, this would be more robust.
const isAdmin = (userEmail: string | undefined) => {
    // For development, we'll allow a specific hardcoded user.
    // Replace with a real check against a database role.
    const ADMIN_EMAILS = ['hermes@wmm.dev', 'fran@wmm.dev'];
    return userEmail && ADMIN_EMAILS.includes(userEmail);
}

import DashboardSummary from '@/components/views/admin/DashboardSummary';

export default async function AdminPage() {
    const cookieStore = cookies();
    const supabase = createServerClient(await cookieStore);

    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session || !isAdmin(session.user.email)) {
        // Silently redirect non-admins
        redirect('/');
    }

    const { data: pendingProfiles, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('verification_status', 'pending');

    if (error) {
        return <p className="text-red-500">Error fetching profiles: {error.message}</p>
    }

    return (
        <div className="min-h-screen bg-slate-100 p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-4xl font-black text-slate-800 mb-2">Panel de Admin</h1>
                <p className="text-slate-500 mb-8">Verificación de nuevos usuarios y estado del sistema.</p>
                
                <div className="mb-8 flex gap-2">
                    <a href="/admin" className="px-4 py-2 text-sm font-bold text-white bg-slate-800 rounded-lg">Verificación de Usuarios</a>
                    <a href="/admin/suppliers" className="px-4 py-2 text-sm font-bold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">Directorio de Proveedores</a>
                </div>

                <DashboardSummary />


                <div className="bg-white rounded-2xl shadow-md border border-slate-200">
                    <div className="p-6 border-b border-slate-200">
                        <h2 className="text-lg font-bold text-slate-700">{pendingProfiles.length} Usuarios Pendientes</h2>
                    </div>
                    
                    {pendingProfiles.length > 0 ? (
                        <ul className="divide-y divide-slate-100">
                            {pendingProfiles.map((profile) => (
                                <li key={profile.id} className="p-6 flex justify-between items-center hover:bg-slate-50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="bg-slate-100 p-3 rounded-full">
                                            <User className="text-slate-500" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800">{profile.full_name}</p>
                                            <p className="text-sm text-slate-500 font-mono">{profile.phone}</p>
                                            <span className={`text-xs font-bold capitalize px-2 py-1 rounded-full mt-2 inline-block ${profile.role === 'doctor' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{profile.role}</span>
                                        </div>
                                    </div>
                                    <AdminVerificationForm profileId={profile.id} />
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="p-10 text-center text-slate-400">No hay usuarios esperando verificación.</p>
                    )}
                </div>
            </div>
        </div>
    );
}