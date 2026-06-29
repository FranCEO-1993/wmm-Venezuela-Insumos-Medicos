import { createClient } from '@supabase/supabase-js';

/**
 * Service-role client — server-only. Bypasses RLS.
 * Never import from a client component. Returns null if env vars are unset.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
