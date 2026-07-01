import { createClient } from '@supabase/supabase-js'

/**
 * Admin client for Server Actions that need elevated privileges.
 * Uses the service_role key to bypass RLS.
 * 
 * SECURITY: Only use in Server Actions where brokerage_id is explicitly validated.
 * Never expose this client to the browser.
 */
export const createAdminClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceRole = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceRole) {
    throw new Error(
      'Missing Supabase environment variables. Check NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.'
    )
  }

  return createClient(supabaseUrl, supabaseServiceRole, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
