'use server';

import { createServerClient } from '../supabase/server';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

export interface MissionTemplate {
  id?: number;
  name: string;
  items: { id: number; name: string; quantity: number }[];
}

export async function createTemplate(template: Omit<MissionTemplate, 'id'>) {
  const cookieStore = cookies();
  const supabase = await createServerClient(cookieStore);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const { data, error } = await supabase
    .from('mission_templates')
    .insert([{ ...template, doctor_id: user.id }])
    .select()
    .single();

  if (error) {
    console.error('Error creating template:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/main');
  return { success: true, data };
}

export async function getTemplates() {
  const cookieStore = cookies();
  const supabase = await createServerClient(cookieStore);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const { data, error } = await supabase
    .from('mission_templates')
    .select('id, name, items')
    .eq('doctor_id', user.id);

  if (error) {
    console.error('Error getting templates:', error);
    return { success: false, error: error.message };
  }

  return { success: true, data };
}

export async function deleteTemplate(templateId: number) {
  const cookieStore = cookies();
  const supabase = await createServerClient(cookieStore);
  const { error } = await supabase
    .from('mission_templates')
    .delete()
    .eq('id', templateId);

  if (error) {
    console.error('Error deleting template:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/main');
  return { success: true };
}
