import { getFreshSession, supabase } from '@/lib/supabase/client';
import { loadExam, mergeStates, normalize, saveExam, type ExamState } from './store';

export type SyncStatus = 'local' | 'synced' | 'failed';

/**
 * Merges this device with the learner's row in `exam_progress` and writes the result
 * back to both. Offline, signed out, or before the migration is applied, the device
 * copy simply stays the only copy.
 */
export async function syncExam(): Promise<{ status: SyncStatus; state: ExamState }> {
  const local = loadExam();
  if (!supabase) return { status: 'local', state: local };
  const { session } = await getFreshSession();
  if (!session) return { status: 'local', state: local };
  const { data, error } = await supabase.from('exam_progress').select('state').eq('user_id', session.user.id).maybeSingle();
  if (error) return { status: 'failed', state: local };
  // Re-read: the learner may have answered while the request was in flight.
  const merged = data ? mergeStates(loadExam(), normalize(data.state)) : loadExam();
  if (merged.attempts.length !== local.attempts.length || merged.updatedAt !== local.updatedAt) saveExam(merged);
  if (!merged.attempts.length && !merged.plan) return { status: 'synced', state: merged };
  const { error: writeError } = await supabase.from('exam_progress').upsert({ user_id: session.user.id, state: merged, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
  return { status: writeError ? 'failed' : 'synced', state: merged };
}
