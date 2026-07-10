'use server';

import { createServerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import { MissionItem } from '@/lib/types';

export async function getRecentQuickRequestItems() {
  const cookieStore = cookies();
  const supabase = createServerClient(cookieStore);

  const { data, error } = await supabase
    .from('quick_request_items')
    .select('name')
    .order('created_at', { ascending: false })
    .limit(5);

  if (error) {
    console.error('Error fetching recent quick request items:', error);
    return [];
  }

  // Return a unique list of names
  const uniqueNames = [...new Set(data.map(item => item.name))];
  return uniqueNames;
}

export interface MissionTemplate {
    id?: number;
    name: string;
    items: {
        id: number | string;
        name: string;
        quantity: number;
    }[];
}

export async function addMedicineToTemplate(payload: { templateName: string, items: MissionItem[] }) {
    const { templateName, items } = payload;
    const cookieStore = cookies();
    const supabase = createServerClient(cookieStore);
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: 'Not authenticated' };
    }

    const { data: template, error: templateError } = await supabase
        .from('mission_templates')
        .select('id')
        .eq('name', templateName)
        .eq('doctor_id', user.id)
        .single();

    if (templateError && templateError.code !== 'PGRST116') { // Ignore 'not found' error
        return { success: false, error: templateError.message };
    }

    let templateId = template?.id;

    if (!templateId) {
        const { data: newTemplate, error: newTemplateError } = await supabase
            .from('mission_templates')
            .insert({ name: templateName, doctor_id: user.id })
            .select('id')
            .single();

        if (newTemplateError) {
            return { success: false, error: newTemplateError.message };
        }
        templateId = newTemplate.id;
    }

    const templateItems = items.map(item => ({
        template_id: templateId,
        medicine_id: item.id,
        quantity: item.quantity,
    }));

    const { error: itemsError } = await supabase
        .from('mission_template_items')
        .insert(templateItems);

    if (itemsError) {
        return { success: false, error: itemsError.message };
    }

    return { success: true };
}


export async function createQuickMission(payload: { medicineId: number, medicineName: string, receptorPhone: string }) {
    const { medicineId, medicineName, receptorPhone } = payload;
    const cookieStore = cookies();
    const supabase = createServerClient(cookieStore);
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: 'Not authenticated' };
    }

    const { data: lastMission, error: lastMissionError } = await supabase
        .from('missions')
        .select('hospital, address, contactName')
        .eq('phone', receptorPhone)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

    if (lastMissionError) {
        return { success: false, error: lastMissionError.message };
    }

    const { data: mission, error: missionError } = await supabase
        .from('missions')
        .insert({
            category: 'medica',
            extremeUrgency: true,
            priority: 'high',
            hospital: lastMission.hospital,
            address: lastMission.address,
            contactName: lastMission.contactName,
            phone: receptorPhone,
            status: 'pending_verification',
            doctor_id: user.id,
        })
        .select('id')
        .single();

    if (missionError) {
        return { success: false, error: missionError.message };
    }

    const { error: itemError } = await supabase
        .from('mission_items')
        .insert({
            mission_id: mission.id,
            medicine_id: medicineId,
            name: medicineName,
            quantity: 1,
        });

    if (itemError) {
        return { success: false, error: itemError.message };
    }

    return { success: true };
}

export async function createTemplate(template: MissionTemplate) {
    const cookieStore = cookies();
    const supabase = createServerClient(cookieStore);
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: 'Not authenticated' };
    }

    const { data, error } = await supabase
        .from('mission_templates')
        .insert({
            name: template.name,
            doctor_id: user.id,
            items: template.items,
        })
        .select()
        .single();
    
    if (error) {
        return { success: false, error: error.message };
    }

    return { success: true, data };
}

export async function getTemplates() {
    const cookieStore = cookies();
    const supabase = createServerClient(cookieStore);
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: 'Not authenticated' };
    }

    const { data, error } = await supabase
        .from('mission_templates')
        .select('*, items:mission_template_items(*, medicine:medicines(name))')
        .eq('doctor_id', user.id);
    
    if (error) {
        return { success: false, error: error.message };
    }

    const templates = data.map(t => ({
        id: t.id,
        name: t.name,
        items: t.items.map((i: any) => ({ id: i.medicine_id, name: i.medicine.name, quantity: i.quantity }))
    }));

    return { success: true, data: templates };
}

export async function deleteTemplate(id: number) {
    const cookieStore = cookies();
    const supabase = createServerClient(cookieStore);
    
    const { error } = await supabase
        .from('mission_templates')
        .delete()
        .eq('id', id);
        
    if (error) {
        return { success: false, error: error.message };
    }
    
    return { success: true };
}
