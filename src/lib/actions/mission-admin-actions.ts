// src/lib/actions/mission-admin-actions.ts
'use server';

import { createServerClient } from '../supabase/server';
import { Mission } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { cookies } from 'next/headers';

export async function reRequestMission(missionId: string): Promise<Mission | null> {
  const cookieStore = cookies();
  const supabase = createServerClient(cookieStore);

  // 1. Fetch the original mission with its items
  const { data: originalMission, error: fetchError } = await supabase
    .from('missions')
    .select(`
      *,
      mission_items (
        name,
        quantity
      )
    `)
    .eq('id', missionId)
    .single();

  if (fetchError || !originalMission) {
    console.error(`Error fetching original mission ${missionId} for re-request:`, fetchError);
    return null;
  }

  // 2. Create a new mission object
  const newMissionId = uuidv4();
  const newMission: Omit<Mission, 'id' | 'created_at' | 'updated_at' | 'logs'> & { id: string, logs: any[] } = {
    id: newMissionId,
    category: originalMission.category,
    urgencyType: originalMission.urgencyType,
    extremeUrgency: originalMission.extremeUrgency,
    priority: 'medium',
    hospital: originalMission.hospital,
    address: originalMission.address,
    contactName: originalMission.contactName,
    contactRole: originalMission.contactRole,
    phone: originalMission.phone,
    status: 'pending_verification', // Reset status
    cost: null as string | null,
    angelName: null,
    angelZelle: null,
    angelNotes: null,
    adminFeedback: 'Re-solicitud de misión ' + missionId,
    lat: originalMission.lat,
    lng: originalMission.lng,
    eta: undefined as number | undefined,
    logs: [{ time: new Date().toLocaleTimeString(), msg: 'Misión creada como re-solicitud.' }],
    items: [], // Items will be inserted separately
  };

  // 3. Insert the new mission
  const { data: insertedMission, error: missionInsertError } = await supabase
    .from('missions')
    .insert(newMission)
    .select()
    .single();

  if (missionInsertError) {
    console.error('Error inserting new mission for re-request:', missionInsertError);
    return null;
  }

  // 4. Prepare and insert the new mission items
  const newItems = (originalMission.mission_items as any[]).map(item => ({
    mission_id: newMissionId,
    name: item.name,
    quantity: item.quantity,
  }));

  const { error: itemsInsertError } = await supabase
    .from('mission_items')
    .insert(newItems);

  if (itemsInsertError) {
    console.error('Error inserting new mission items for re-request:', itemsInsertError);
    // Even if items fail, the mission was created. We can decide how to handle this.
    // For now, we'll return the mission but log the error.
  }
  
  // The returned mission won't have items attached unless we re-fetch, which is fine for now.
  return insertedMission as Mission;
}
