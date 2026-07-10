'use server';

import { cookies } from 'next/headers';
import { createServerClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

interface ClaimMissionParams {
  missionId: string;
  angelName: string;
  angelPhone: string | null;
}

/**
 * Claims a mission for an angel. This is an atomic operation.
 * It will only update the mission if its status is currently 'open'.
 * This prevents race conditions where multiple angels try to claim the same mission.
 */
export async function claimMissionAction({
  missionId,
  angelName,
  angelPhone,
}: ClaimMissionParams) {
  const cookieStore = cookies();
  const supabase = createServerClient(cookieStore);

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { success: false, error: 'Authentication failed.' };
  }

  const angelId = userData.user.id;

  const { data, error } = await supabase
    .from('missions')
    .update({
      status: 'angel_assigned',
      angel_id: angelId,
      angel_name: angelName, // This might be redundant if we link to profiles, but good for display
      angel_phone: angelPhone,
      angel_assigned_at: new Date().toISOString(),
    })
    .eq('id', missionId)
    .eq('status', 'open') // Atomic part of the operation
    .select()
    .single();

  if (error) {
    console.error('Error claiming mission:', error);
    return { success: false, error: 'Database error. Check server logs.' };
  }

  // If data is null, it means the mission was not 'open' and thus was already claimed.
  if (!data) {
    return { success: false, error: 'Mission already claimed.' };
  }

  // Revalidate paths to reflect the change immediately
  revalidatePath('/'); // Root for doctors/admins
  revalidatePath('/angel'); // For the angel view

  return { success: true, data };
}
