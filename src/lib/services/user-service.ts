// src/lib/services/user-service.ts
'use server';

import { createServerClient } from '../supabase/server';
import { cookies } from 'next/headers';

type AngelProfile = {
  id: string;
  full_name: string;
};

export async function getAvailableAngels(currentAngelId?: string): Promise<{ angels: AngelProfile[]; error?: string; }> {
  const cookieStore = cookies();
  const supabase = createServerClient(cookieStore);

  let query = supabase
    .from('profiles')
    .select<string, AngelProfile>('id, full_name')
    .eq('role', 'angel')
    .not('full_name', 'is', null)
    .order('full_name', { ascending: true });

  if (currentAngelId) {
    query = query.not('id', 'eq', currentAngelId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching available angels:', error);
    return { angels: [], error: error.message };
  }

  return { angels: data || [] };
}
