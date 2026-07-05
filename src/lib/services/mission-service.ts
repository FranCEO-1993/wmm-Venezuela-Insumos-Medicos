import { createServerClient } from '../supabase/server';
import { SupabaseClient } from '@supabase/supabase-js';

export async function getMissions(
  supabase: SupabaseClient,
  searchTerm?: string | null
) {
  let query = supabase
    .from('missions')
    .select(
      `
      address,
      priority,
      urgencyType,
      id,
      status,
      category,
      logs,
      hospital,
      contactName,
      contactRole,
      phone,
      angelName,
      angel_phone,
      items,
      extremeUrgency,
      cost,
      angelZelle,
      supplier_name,
      angelNotes,
      receipt_url,
      delivery_photo_url,
      created_at
    `
    )
    .order('created_at', { ascending: false });

  if (searchTerm) {
    query = query.ilike('hospital', `%${searchTerm}%`);
  }

  // Basic pagination to prevent loading thousands of records
  query = query.range(0, 100);

  const { data: missions, error } = await query;

  if (error) {
    console.error('Error fetching missions:', error);
    throw new Error(error.message);
  }

  return missions;
}

export async function getMissionStats(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc('get_mission_stats');

  if (error) {
    console.error('Error fetching mission stats:', error);
    throw new Error(error.message);
  }
  
  // The RPC function is expected to return a single row with the stats
  return data && data.length > 0 ? data[0] : { total: 0, pending: 0, active: 0, completed: 0 };
}

