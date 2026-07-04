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

export async function addMedicineToTemplate({
  templateName,
  items,
}: {
  templateName: string;
  items: { id: number; name: string; quantity: number }[];
}) {
  const cookieStore = cookies();
  const supabase = await createServerClient(cookieStore);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  if (!templateName || items.length === 0) {
    return { success: false, error: 'Template name and items are required.' };
  }

  const { data, error } = await supabase
    .from('mission_templates')
    .insert([{ name: templateName, items: items, doctor_id: user.id }])
    .select()
    .single();
    
  if (error) {
    console.error('Error creating template from selection:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/main');
  return { success: true, data };
}

export async function createMission(missionData: {
  items: string[];
  hospital: string;
  address: string;
  contactName: string;
  phone: string;
  priority: 'low' | 'medium' | 'high';
}) {
    const cookieStore = cookies();
    const supabase = createServerClient(cookieStore);
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error('Not authenticated');
    }
    
    // Create a new mission object
    const newMission = {
        category: 'medica' as const,
        extremeUrgency: missionData.priority === 'high',
        status: 'pending_verification' as const,
        ...missionData,
        logs: [{ time: new Date().toISOString(), msg: 'Solicitud Rápida Creada' }],
    };

    const { data, error } = await supabase
        .from('missions')
        .insert(newMission)
        .select()
        .single();

    if (error) {
        console.error('Error creating mission:', error);
        throw new Error(error.message);
    }
    
    revalidatePath('/main');
    return data;
}

export async function createQuickMission({
  medicineId,
  medicineName,
  receptorPhone,
}: {
  medicineId: number;
  medicineName: string;
  receptorPhone: string;
}) {
  const cookieStore = cookies();
  const supabase = await createServerClient(cookieStore);
  
  // NOTE: In a real app, we'd get the user and their profile data.
  // For this demo, we'll use placeholder data, as the user is not fully authenticated.
  const missionId = `m${Date.now()}`;
  const placeholderContact = 'Doctor/a (Solicitud Rápida)';
  const placeholderHospital = 'Hospital Central';
  const placeholderAddress = 'Ubicación no especificada';

  const { data, error } = await supabase.from('missions').insert([
    {
      id: missionId,
      category: 'medica',
      "urgencyType": 'critica_1h',
      "extremeUrgency": true,
      hospital: placeholderHospital,
      address: placeholderAddress,
      "contactName": placeholderContact,
      phone: receptorPhone,
      items: JSON.stringify([{ id: medicineId, name: medicineName, quantity: 1 }]),
      status: 'open', // Go directly to 'open' as it's an urgent request
      logs: JSON.stringify([{ time: new Date().toISOString(), msg: 'Alerta Rápida Creada' }]),
    },
  ]);

  if (error) {
    console.error('Error creating quick mission:', error);
    return { success: false, error: error.message };
  }

  revalidatePath('/main');
  return { success: true, data };
}
