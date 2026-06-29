'use server';

import { createServerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

export async function verifyMission(missionId: string) {
    const cookieStore = cookies();
    const supabase = createServerClient(cookieStore);
    
    const { error } = await supabase
        .from('missions')
        .update({ status: 'open' })
        .eq('id', missionId);

    if (error) {
        console.error('Error verifying mission:', error);
        return { success: false, message: 'Error al verificar la misión.' };
    }

    revalidatePath('/admin/missions');
    return { success: true, message: 'Misión verificada y abierta para Ángeles.' };
}

export async function rejectMission(missionId: string) {
    const cookieStore = cookies();
    const supabase = createServerClient(cookieStore);

    const { error } = await supabase
        .from('missions')
        .update({ status: 'rejected' })
        .eq('id', missionId);

    if (error) {
        console.error('Error rejecting mission:', error);
        return { success: false, message: 'Error al rechazar la misión.' };
    }

    revalidatePath('/admin/missions');
    return { success: true, message: 'Misión rechazada.' };
}

export async function highlightMission(missionId: string, angelName: string) {
    const cookieStore = cookies();
    const supabase = createServerClient(cookieStore);

    const { error } = await supabase
        .from('missions')
        .update({ highlighted_for_angel: angelName })
        .eq('id', missionId);

    if (error) {
        console.error('Error highlighting mission:', error);
        return { success: false, message: 'Error al destacar la misión.' };
    }

    revalidatePath('/admin/missions');
    revalidatePath('/'); // Revalidate the main page so Angels see the change
    return { success: true, message: `Misión destacada para ${angelName}.` };
}
