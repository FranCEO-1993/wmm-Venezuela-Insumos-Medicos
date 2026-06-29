import { createClient } from '@supabase/supabase-js';

// This client uses the SERVICE_ROLE_KEY and should only be used on the server.
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
