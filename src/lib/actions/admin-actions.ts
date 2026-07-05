'use server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';
import { verification_status } from '@/lib/types';

export async function updateUserVerificationStatus(profileId: string, status: verification_status) {
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update({ verification_status: status })
    .eq('id', profileId)
    .select()
    .single();

  if (error) {
    console.error('Error updating verification status:', error);
    return { success: false, error: error.message };
  }

  // Revalidate the admin page to show the updated list
  revalidatePath('/admin');

  return { success: true, data };
}

export async function batchUpdateMissionStatus(missionIds: string[], status: string) {
  const { data, error } = await supabaseAdmin
    .from('missions')
    .update({ status })
    .in('id', missionIds)
    .select();

  if (error) {
    console.error('Error batch updating mission status:', error);
    return { success: false, error: error.message };
  }

  // Revalidate the main page and admin page
  revalidatePath('/');
  revalidatePath('/admin');

  return { success: true, data };
}
