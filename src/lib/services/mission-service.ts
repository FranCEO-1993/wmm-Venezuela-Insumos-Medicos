// src/lib/services/mission-service.ts
import { createServerClient } from '../supabase/server';
import { Mission } from '../types';
import { cookies } from 'next/headers';

export async function getMissionsWithItems(): Promise<Mission[]> {
  const cookieStore = cookies();
  const supabase = createServerClient(cookieStore);
  const { data, error } = await supabase
    .from('missions')
    .select(`
      *,
      mission_items (
        id,
        name,
        quantity
      )
    `);

  if (error) {
    console.error('Error fetching missions with items:', error);
    return [];
  }

  // The data structure from Supabase will have mission_items as a nested array.
  // We need to map this to the 'items' property of the Mission type.
  const missions = data.map((mission: any) => ({
    ...mission,
    items: mission.mission_items,
  }));

  return missions as Mission[];
}
