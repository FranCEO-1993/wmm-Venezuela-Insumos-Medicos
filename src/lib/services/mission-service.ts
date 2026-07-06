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

export async function getMissions(supabase: SupabaseClient) {
    const { data, error } = await supabase
        .from('missions')
        .select(`
            *,
            doctor:doctor_id ( full_name, phone ),
            items:mission_items ( id, name, quantity, notes )
        `);

    if (error) {
        console.error('Error fetching missions:', error);
        throw new Error(error.message);
    }

    return data;
}
