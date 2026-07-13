import { createServerClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

export async function BrokerageDisplay() {
  const cookieStore = cookies()
  const supabase = createServerClient(cookieStore)

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data: userData } = await supabase
    .from('users')
    .select('brokerage_id')
    .eq('id', user.id)
    .single()

  if (!userData) {
    return <div className="text-sm text-red-500">Brokerage not found</div>
  }

  const { data: brokerage } = await supabase
    .from('brokerages')
    .select('name')
    .eq('id', userData.brokerage_id)
    .single()

  return (
    <div className="flex items-center h-12 mb-8 border-b border-white/10 px-2">
      <div className="font-bold text-lg text-white truncate">
        {brokerage?.name || 'My Brokerage'}
      </div>
    </div>
  )
}
