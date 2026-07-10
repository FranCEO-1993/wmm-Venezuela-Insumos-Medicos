import { createServerClient } from '@/lib/supabase/server';
import { SupabaseClient } from '@supabase/supabase-js';

export const reportStockOut = async (
  supabase: SupabaseClient,
  missionId: string,
  angelName: string,
  itemName: string,
  supplierName: string
) => {
  const { data, error } = await supabase
    .from('supplier_stock_reports')
    .insert({
      mission_id: missionId,
      angel_name: angelName,
      item_name: itemName,
      supplier_name: supplierName,
    });

  if (error) {
    console.error('Error reporting stock out:', error);
    throw new Error(error.message);
  }

  return data;
};

export async function getMissionStats(supabase: SupabaseClient) {
    const { data, error } = await supabase.rpc('get_mission_stats');

    if (error) {
        console.error('Error fetching mission stats:', error);
        return {
            total_missions: 0,
            pending_missions: 0,
            active_missions: 0,
            completed_missions: 0,
        };
    }

    return data[0];
}

export async function getMissions(
    supabase: SupabaseClient,
    status: string[] = ['pending_verification', 'pending_funding', 'in_progress'],
    page: number = 1,
    pageSize: number = 20
) {
    const offset = (page - 1) * pageSize;

    let query = supabase
        .from('missions')
        .select(`
            *,
            doctor:doctor_id ( full_name, phone ),
            items:mission_items ( id, name, quantity, notes )
        `)
        .in('status', status)
        .order('created_at', { ascending: false })
        .range(offset, offset + pageSize - 1);

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching missions:', error);
        throw new Error(error.message);
    }

    return data;
}

export async function getMissionsForAngel(
    supabase: SupabaseClient,
    angelId: string,
    status: string[] = ['pending_verification', 'pending_funding', 'in_progress'],
    page: number = 1,
    pageSize: number = 20
) {
    const offset = (page - 1) * pageSize;

    // Fetches missions assigned to the angel OR unassigned 'pending_verification' missions
    const { data, error } = await supabase
        .from('missions')
        .select(`
            *,
            doctor:doctor_id ( full_name, phone ),
            items:mission_items ( id, name, quantity, notes )
        `)
        .in('status', status)
        .or(`angel_id.eq.${angelId},and(angel_id.is.null,status.eq.pending_verification)`)
        .order('created_at', { ascending: false })
        .range(offset, offset + pageSize - 1);
    
    if (error) {
        console.error('Error fetching missions for angel:', error);
        throw new Error(error.message);
    }

    return data;
}

