import { getSupabaseBrowser } from '@/lib/supabase';

/**
 * Atomically claim an open mission for an Ángel.
 *
 * Implemented as a conditional UPDATE (status must still be 'open') rather than
 * an RPC, so it works with our TEXT mission ids and the anon key — no extra
 * Postgres function or migration required. Returns true if THIS caller won the
 * claim, false if another Ángel got there first.
 *
 * In demo/in-memory mode (no Supabase env), returns true so the optimistic
 * local flow proceeds.
 */
export async function claimMission(missionId: string, angelName: string): Promise<boolean> {
  const supabase = getSupabaseBrowser();
  if (!supabase) return true;

  const { data, error } = await supabase
    .from('missions')
    .update({ status: 'angel_assigned', angelName })
    .eq('id', missionId)
    .eq('status', 'open')
    .select('id');

  if (error) {
    console.error('[claimMission] failed:', error.message);
    return false;
  }
  return (data?.length ?? 0) > 0;
}
