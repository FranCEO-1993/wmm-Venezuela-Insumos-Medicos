import { createServerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Mission, MissionItem } from '@/lib/types';
import { notFound } from 'next/navigation';
import { User, MapPin, Phone, Hospital, Package, Store, Truck } from 'lucide-react';
import { SUPPLIERS } from '@/lib/suppliers';
import { Button } from '@/components/ui/button';
import { reportStockOut } from '@/lib/services/mission-service';


const InteractiveMap = ({ lat, lng, name }: { lat: number; lng: number; name: string }) => {
    const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!GOOGLE_MAPS_API_KEY) {
        return <div className="bg-slate-200 rounded-lg flex items-center justify-center h-64 text-slate-500">Map requires Google Maps API Key</div>;
    }
    const mapUrl = `https://www.google.com/maps/embed/v1/place?key=${GOOGLE_MAPS_API_KEY}&q=${encodeURIComponent(name)},${lat},${lng}`;
    return (
        <iframe
            className="w-full h-64 rounded-lg border border-slate-200"
            loading="lazy"
            allowFullScreen
            src={mapUrl}
        ></iframe>
    );
};


interface AngelMissionPageProps {
  params: Promise<{
    id: string;
  }>;
}

// Define a more specific type for the mission data
type MissionWithDoctorAndItems = Mission & {
  doctor: { full_name: string; phone: string } | null;
  items: MissionItem[];
};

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
    
    const typedMission = mission as unknown as MissionWithDoctorAndItems;

    // Security: Ensure the logged-in user is the assigned angel for this mission
    if (mission.angel_id !== session.user.id) {
        // Redirect or show an unauthorized message. Redirecting is safer.
        redirect('/');
    }

    const supplier = SUPPLIERS.find(s => s.name === mission.supplier_name);
        const doctor = typedMission.doctor;
        const angelName = session.user.user_metadata?.full_name ?? 'Ángel Anónimo';
        const missionItems = typedMission.items;

        // Find nearby suppliers (within 15km) that are verified and have phone
        const nearbySuppliers = SUPPLIERS
          .filter(s => s.is_verified && s.phone)
          .map(s => ({
            ...s,
            distance: s.lat && s.lng && mission.lat && mission.lng 
              ? Math.round(calculateDistance(mission.lat, mission.lng, s.lat, s.lng) * 10) / 10
              : null
          }))
          .filter(s => s.distance !== null && s.distance <= 15)
          .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0))
          .slice(0, 8);

        // Helper function for distance calculation
        function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
          const R = 6371; // Earth radius in km
          const dLat = (lat2 - lat1) * Math.PI / 180;
          const dLng = (lng2 - lng1) * Math.PI / 180;
          const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
          return R * c;
        }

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
                                    <p className="font-semibold text-gray-800 flex items-center gap-2"><User size={16} /> {doctor?.full_name || 'No disponible'}</p>
                                    <p className="text-gray-600 flex items-center gap-2"><Phone size={16} /> {doctor?.phone || 'No disponible'}</p>
                                </div>
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-gray-700 flex items-center gap-2"><MapPin size={20} /> Proveedor</h2>
                                {supplier ? (
                                    <div className="mt-2 p-4 bg-slate-50 rounded-lg border">
                                        <p className="font-bold text-gray-800">{supplier.name}</p>
                                        <p className="text-sm text-gray-600">{supplier.address}</p>
                                        <p className="text-sm text-gray-600 mt-1">{supplier.phone || 'No disponible'}</p>
                                        <form action={async () => {
                                                'use server';
                                                const cookieStore = cookies();
                                                const supabase = createServerClient(cookieStore);
                                                for (const item of missionItems) {
                                                    await reportStockOut(supabase, mission.id, angelName, item.name, supplier.name);
                                                }
                                            }}>
                                            <input type="hidden" name="mission_id" value={mission.id} />
                                            <input type="hidden" name="angel_name" value={angelName} />
                                            <input type="hidden" name="supplier_name" value={supplier.name} />
                                            <Button variant="outline" className="mt-2 text-xs">Reportar Sin Stock</Button>
                                        </form>
                                    </div>
                                ) : (
                                    <p className="text-gray-500">Proveedor no encontrado.</p>
                                )}
                            </div>
                        </div>
                        <div>
                             <h2 className="text-lg font-bold text-gray-700 mb-2 flex items-center gap-2"><Package size={20} /> Insumos Requeridos</h2>
                             <ul className="divide-y divide-gray-200 border rounded-lg bg-white">
                                {missionItems.map((item: MissionItem) => (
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
                             <InteractiveMap lat={supplier.lat} lng={supplier.lng} name={supplier.name} />
                        </div>
                    )}

                    {/* Nearby Alternative Suppliers */}
                    {nearbySuppliers.length > 0 && (
                        <div className="mt-8">
                            <h2 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
                                <Store size={20} /> Proveedores Alternativos Cercanos (≤15km)
                            </h2>
                            <p className="text-sm text-gray-500 mb-3">Verificados con teléfono. Llama antes para confirmar stock.</p>
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {nearbySuppliers.map((s, idx) => (
                                    <button
                                        key={s.name}
                                        type="button"
                                        className="w-full text-left p-3 bg-white rounded-lg border border-gray-200 hover:border-teal-300 hover:bg-teal-50 transition-colors flex items-center gap-3"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-gray-800 truncate">{s.name}</p>
                                            <p className="text-sm text-gray-600 truncate">{s.address}</p>
                                            <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                                                <Phone size={14} /> {s.phone}
                                                <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
                                                    {s.hours === '24h' ? '24h' : 'Horario laboral'}
                                                </span>
                                                {s.distance !== null && (
                                                    <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-teal-100 text-teal-700 font-medium">
                                                        {s.distance} km
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <Truck className="text-teal-500" size={24} />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
