import { supabase } from '@/lib/supabase/client';
import { dealSchema, type Deal, type InsertDeal, type UpdateDeal } from '@/lib/schemas/deal';

export async function getDeals(brokerageId: string): Promise<Deal[]> {
  const { data, error } = await supabase
    .from('deals')
    .select('*')
    .eq('brokerage_id', brokerageId)
    .is('archived_at', null);

  if (error) throw error;
  return dealSchema.array().parse(data);
}

export async function createDeal(deal: InsertDeal): Promise<Deal> {
  const { data, error } = await supabase
    .from('deals')
    .insert([deal])
    .select()
    .single();

  if (error) throw error;
  return dealSchema.parse(data);
}

export async function updateDeal(deal: UpdateDeal): Promise<Deal> {
  const { data, error } = await supabase
    .from('deals')
    .update(deal)
    .eq('id', deal.id)
    .select()
    .single();

  if (error) throw error;
  return dealSchema.parse(data);
}
