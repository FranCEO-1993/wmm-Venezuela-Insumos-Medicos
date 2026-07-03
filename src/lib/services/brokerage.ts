import { supabase } from '@/lib/supabase/client';
import { brokerageSchema, type Brokerage } from '@/lib/schemas/brokerage';

export async function getBrokerages(): Promise<Brokerage[]> {
  const { data, error } = await supabase
    .from('brokerages')
    .select('*');

  if (error) throw error;
  return brokerageSchema.array().parse(data);
}

export async function createBrokerage(name: string): Promise<Brokerage> {
  const { data, error } = await supabase
    .from('brokerages')
    .insert([{ name }])
    .select()
    .single();

  if (error) throw error;
  return brokerageSchema.parse(data);
}
