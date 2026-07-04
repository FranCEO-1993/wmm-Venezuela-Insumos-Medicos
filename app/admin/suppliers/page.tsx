import { createServerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SUPPLIERS } from '@/lib/suppliers';
import SupplierList from '@/components/views/admin/SupplierList';

// A simple function to check for admin role.
const isAdmin = (userEmail: string | undefined) => {
    const ADMIN_EMAILS = ['hermes@wmm.dev', 'fran@wmm.dev'];
    return userEmail && ADMIN_EMAILS.includes(userEmail);
}

export default async function AdminSuppliersPage() {
    const cookieStore = cookies();
    const supabase = createServerClient(await cookieStore);

    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session || !isAdmin(session.user.email)) {
        redirect('/');
    }

    return (
        <div className="min-h-screen bg-slate-100 p-8">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-4xl font-black text-slate-800 mb-2">Directorio de Proveedores</h1>
                <p className="text-slate-500 mb-8">Busca y explora la lista de proveedores médicos.</p>
                
                <SupplierList suppliers={SUPPLIERS} />
            </div>
        </div>
    );
}
