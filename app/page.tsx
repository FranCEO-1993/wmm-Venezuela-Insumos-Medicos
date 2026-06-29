import { createServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import NewUserForm from '@/components/auth/new-user-form';
import AwaitingVerification from '@/components/auth/awaiting-verification';
import MainApp from './main';
import { cookies } from 'next/headers';

export default async function HomePage() {
  const cookieStore = cookies();
  const supabase = createServerClient(await cookieStore);

  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect('/login');
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single();

  if (error || !profile) {
    // This case might happen if the profile trigger fails.
    // For now, we'll log out the user to be safe.
    console.error('Error fetching profile or profile not found', error);
    await supabase.auth.signOut();
    redirect('/login');
  }

  if (!profile.full_name || !profile.role) {
    // New user, profile is incomplete
    return <NewUserForm onProfileComplete={() => {
        // After form submission, the page will be re-rendered by the client-side router.
        // We might need a client component wrapper if we need to refresh server state.
        // For now, we rely on client-side navigation.
    }} />;
  }

  if (profile.verification_status === 'pending') {
    return <AwaitingVerification />;
  }

  if (profile.verification_status === 'rejected') {
    // You can create a specific page for this later
    return (
        <div className="min-h-screen bg-red-50 flex items-center justify-center p-4">
            <div className="text-center">
                <h1 className="text-2xl font-bold text-red-700">Acceso Denegado</h1>
                <p className="text-red-600">Tu cuenta no pudo ser verificada por un administrador.</p>
            </div>
        </div>
    );
  }

  // User is verified, render the main application
  const roleForView = profile.role === 'doctor' ? 'receptor' : 'angel';
  return <MainApp initialRole={roleForView} />;
}
