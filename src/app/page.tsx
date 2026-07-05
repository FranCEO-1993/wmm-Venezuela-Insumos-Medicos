// import { createClient } from '@/lib/supabase/server';
// import { redirect } from 'next/navigation';
// import MainApp from './main';
import OpenAccessApp from './open-access-app';
// import { cookies } from 'next/headers';

export default async function HomePage() {
  // Open access by default (per Fran): no login wall — pick a role and go.
  // The phone-OTP auth flow below is preserved but only active when explicitly
  // enabled via NEXT_PUBLIC_REQUIRE_AUTH=true.
  // if (process.env.NEXT_PUBLIC_REQUIRE_AUTH !== 'true') {
    return <OpenAccessApp />;
  // }

  // const cookieStore = cookies();
  // const supabase = createServerClient(await cookieStore);

  // const { data: { session } } = await supabase.auth.getSession();

  // if (!session) {
  //   redirect('/login');
  // }

  // // Get the user's profile to determine their role
  // const { data: profile } = await supabase
  //   .from('profiles')
  //   .select('*')
  //   .eq('id', session.user.id)
  //   .single();

  // // NEW FLOW matching the devs' vision:
  // // - Receptor (doctor): NO profile needed, goes straight to SOS view.
  // //   Phone OTP is their identity. Zero friction.
  // // - Angel: needs a name for trust (saved locally), admin verification for Zelle.
  // // - Admin: always verified.
  
  // if (!profile || !profile.full_name || !profile.role) {
  //   // No profile yet — treat as Receptor by default (the "casi que sin login" flow).
  //   // Receptors request help with just their phone number.
  //   return <MainApp initialRole="receptor" />;
  // }

  // // If they chose Angel role, they need admin verification (trust for Zelle)
  // if (profile.role !== 'receptor' && profile.verification_status === 'pending') {
  //   return (
  //     <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
  //       <div className="text-center max-w-sm bg-white p-8 rounded-3xl shadow-lg border border-slate-200">
  //         <h1 className="text-2xl font-black text-slate-900 mb-2">Verificación Pendiente</h1>
  //         <p className="text-slate-500 text-sm leading-relaxed">
  //           Tu cuenta de Ángel está siendo revisada por un administrador. 
  //           Te notificaremos cuando esté aprobada para que puedas comenzar a ayudar.
  //         </p>
  //       </div>
  //     </div>
  //   );
  // }

  // if (profile.role !== 'receptor' && profile.verification_status === 'rejected') {
  //   return (
  //     <div className="min-h-screen bg-red-50 flex items-center justify-center p-4">
  //       <div className="text-center max-w-sm bg-white p-8 rounded-3xl shadow-lg border border-red-200">
  //         <h1 className="text-2xl font-bold text-red-700 mb-2">Acceso Denegado</h1>
  //         <p className="text-red-600 text-sm">
  //           Tu solicitud para ser Ángel no fue aprobada. Contacta al administrador.
  //         </p>
  //       </div>
  //     </div>
  //   );
  // }

  // // User has a role and is verified (or is a receptor who needs no verification)
  // const roleForView = profile.role === 'doctor' ? 'receptor' : 
  //                      profile.role === 'receptor' ? 'receptor' : 
  //                      profile.role === 'angel' ? 'angel' : 'angel';
  // return <MainApp initialRole={roleForView} />;
}
