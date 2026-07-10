// src/lib/services/supplier-service.ts
import { createServerClient } from '../supabase/server';
import { Supplier } from '../types';
import { cookies } from 'next/headers';

export async function getSuppliers(): Promise<Supplier[]> {
  const cookieStore = cookies();
  const supabase = createServerClient(cookieStore);
  const { data, error } = await supabase
    .from('suppliers')
    .select('*');

  if (error) {
    console.error('Error fetching suppliers:', error);
    return [];
  }

  return data as Supplier[];
}
