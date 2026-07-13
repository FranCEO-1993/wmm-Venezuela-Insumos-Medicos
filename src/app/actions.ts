'use server';

import { createServerClient } from '../lib/supabase/server';
import { cookies } from 'next/headers';
import { getTimestamp } from '../lib/utils';
import { revalidatePath } from 'next/cache';

/**
 * Adds a log entry to a mission reporting that a specific supplier is out of stock for certain items.
 * @param missionId The ID of the mission.
 * @param angelName The name of the angel reporting.
 * @param supplierName The name of the supplier that is out of stock.
 * @param itemNames An array of item names that are out of stock.
 */
export async function reportStockForSupplier(missionId: string, angelName: string, supplierName: string, itemNames: string[]) {
  const cookieStore = cookies();
  const supabase = createServerClient(cookieStore);

  const { data: mission, error: fetchError } = await supabase
    .from('missions')
    .select('logs')
    .eq('id', missionId)
    .single();

  if (fetchError || !mission) {
    console.error(`Failed to fetch mission ${missionId} to report stock out:`, fetchError);
    return { success: false, error: 'Mission not found.' };
  }

  const itemsString = itemNames.join(', ');
  const newLogEntry = {
    ts: new Date().toISOString(),
    time: getTimestamp(),
    msg: `Ángel reporta que ${supplierName} no tiene stock de: ${itemsString}.`,
    actor: angelName,
    role: 'angel' as const,
  };

  const updatedLogs = [...(mission.logs || []), newLogEntry];

  const { error: updateError } = await supabase
    .from('missions')
    .update({ logs: updatedLogs })
    .eq('id', missionId);

  if (updateError) {
    console.error(`Failed to update mission ${missionId} with stock out log:`, updateError);
    return { success: false, error: 'Failed to update mission log.' };
  }
  
  // Revalidate the mission page to show the new log entry
  revalidatePath(`/angel/missions/${missionId}`);
  revalidatePath('/'); // Also revalidate the main dashboard

  return { success: true };
}
