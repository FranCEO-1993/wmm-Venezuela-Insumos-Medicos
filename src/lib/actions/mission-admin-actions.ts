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

export async function quickAssignAngel(missionId: string) {
    const cookieStore = cookies();
    const supabase = createServerClient(cookieStore);

    // 1. Find the first available angel
    const { data: angels, error: angelError } = await supabase
        .from('angels')
        .select('id, name')
        .eq('is_available', true)
        .limit(1);

    if (angelError || !angels || angels.length === 0) {
        console.error('Error finding an available angel:', angelError);
        return { success: false, message: 'No hay Ángeles disponibles o error al buscar.' };
    }

    const angel = angels[0];

    // 2. Assign the mission to the angel
    const { error: missionError } = await supabase
        .from('missions')
        .update({ 
            status: 'angel_assigned', 
            assigned_to_angel_id: angel.id,
            // Also denormalize the name for easier display, assuming 'angelName' column exists
            // If not, this can be removed or the table updated. Let's assume it exists from the previous UI.
            angelName: angel.name 
        })
        .eq('id', missionId);

    if (missionError) {
        console.error('Error assigning mission:', missionError);
        return { success: false, message: 'Error al asignar la misión.' };
    }

    revalidatePath('/admin/missions');
    return { success: true, message: `Misión asignada a ${angel.name}.` };
}

export async function reportStockOut(formData: FormData) {
  const cookieStore = cookies();
  const supabase = createServerClient(cookieStore);

  const missionId = formData.get("mission_id") as string;
  const angelName = formData.get("angel_name") as string;
  const supplierName = formData.get("supplier_name") as string;
  // In a real app, you might want to get the specific item name
  const itemName = "General Stock";

  if (!missionId || !angelName || !supplierName) {
    throw new Error("Missing required form data for stock out report.");
  }

  const { data, error } = await supabase.from("supplier_stock_reports").insert({
    mission_id: missionId,
    angel_name: angelName,
    item_name: itemName,
    supplier_name: supplierName,
  });

  if (error) {
    console.error("Error reporting stock out:", error);
    throw new Error(error.message);
  }

  revalidatePath(`/angel/missions/${missionId}`);
  return data;
}

