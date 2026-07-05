// @ts-nocheck
import { createServerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Mission, MissionItem } from '@/lib/types';
import { notFound } from 'next/navigation';
import { User, MapPin, Phone, Hospital, Package } from 'lucide-react';
import { SUPPLIERS } from '@/lib/suppliers';

// A simplified map component for demonstration
const StaticMap = ({ lat, lng }: { lat: number; lng: number }) => {
    const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!GOOGLE_MAPS_API_KEY) {
        return <div className="bg-slate-200 rounded-lg flex items-center justify-center h-64 text-slate-500">Map requires Google Maps API Key</div>;
    }
    const mapUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=15&size=600x300&maptype=roadmap&markers=color:red%7C${lat},${lng}&key=${GOOGLE_MAPS_API_KEY}`;
    return <img src={mapUrl} alt="Map of supplier location" className="rounded-lg w-full" />;
};


interface AngelMissionPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AngelMissionPage({ params }: AngelMissionPageProps) {
    const { id } = await params;
    const cookieStore = cookies();
    const supabase = createServerClient(cookieStore);

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
        redirect('/login');
    }

    const { data: mission, error } = await supabase
        .from('missions')
        .select(`
            *,
            doctor:doctor_id ( full_name, phone ),
            items:mission_items ( id, name, quantity, notes )
        `)
        .eq('id', id)
        .single();

    if (error || !mission) {
        notFound();
    }

    // Security: Ensure the logged-in user is the assigned angel for this mission
    if (mission.angel_id !== session.user.id) {
        // Redirect or show an unauthorized message. Redirecting is safer.
        redirect('/');
    }

    const supplier = SUPPLIERS.find(s => s.name === mission.supplier_name);

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200">

                    <div className="mb-8">
                        <span className="text-sm font-bold text-teal-600 bg-teal-50 px-3 py-1 rounded-full">{mission.status.toUpperCase()}</span>
                        <h1 className="text-4xl font-extrabold text-gray-800 mt-2">{mission.hospital}</h1>
                        <p className="text-gray-500">Misión de rescate asignada.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-lg font-bold text-gray-700 flex items-center gap-2"><Hospital size={20} /> Contacto Médico</h2>
                                <div className="mt-2 p-4 bg-slate-50 rounded-lg border">
                                    <p className="font-semibold text-gray-800 flex items-center gap-2"><User size={16} /> {mission.doctor.full_name}</p>
                                    <p className="text-gray-600 flex items-center gap-2"><Phone size={16} /> {mission.doctor.phone || 'No disponible'}</p>
                                </div>
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-gray-700 flex items-center gap-2"><MapPin size={20} /> Proveedor</h2>
                                {supplier ? (
                                    <div className="mt-2 p-4 bg-slate-50 rounded-lg border">
                                        <p className="font-bold text-gray-800">{supplier.name}</p>
                                        <p className="text-sm text-gray-600">{supplier.address}</p>
                                        <p className="text-sm text-gray-600 mt-1">{supplier.phone || 'No disponible'}</p>
                                    </div>
                                ) : (
                                    <p className="text-gray-500">Proveedor no encontrado.</p>
                                )}
                            </div>
                        </div>
                        <div>
                             <h2 className="text-lg font-bold text-gray-700 mb-2 flex items-center gap-2"><Package size={20} /> Insumos Requeridos</h2>
                             <ul className="divide-y divide-gray-200 border rounded-lg bg-white">
                                {mission.items.map((item: MissionItem) => (
                                    <li key={item.id} className="p-3">
                                        <div className="flex justify-between items-center">
                                            <span className="font-semibold text-gray-800">{item.name}</span>
                                            <span className="text-lg font-bold text-teal-600">x{item.quantity}</span>
                                        </div>
                                        {item.notes && <p className="text-sm text-gray-500 mt-1">{item.notes}</p>}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                    
                    {supplier && supplier.lat && supplier.lng && (
                        <div className="mt-8">
                             <h2 className="text-lg font-bold text-gray-700 mb-2">Ubicación del Proveedor</h2>
                             <StaticMap lat={supplier.lat} lng={supplier.lng} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
