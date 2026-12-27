import { supabase } from '@/lib/supabase/client';
import { bandOf, masteryOf, type Attempt, type Band } from './engine';
import { concepts } from './concepts';

export type SharedItem = { concept: string; band: Exclude<Band, 'unseen'>; slip?: string };
export type ExamClass = { class_id: string; title: string; subject: string | null; sharing: boolean; shared_at: string | null };
export type ClassExamSignal = { sharing: number; topics: Array<{ concept: string; learners: number; weak: number | null; slip: string | null; slipLearners: number | null }> };

/** Everything a class ever receives about one student: a band per topic and its recurring mistake. */
export function sharedItems(attempts: Attempt[]): SharedItem[] {
  return concepts.flatMap((concept) => {
    const mastery = masteryOf(concept.id, attempts);
    const band = bandOf(mastery);
    return band === 'unseen' ? [] : [{ concept: concept.id, band, ...(mastery.topSlip && band !== 'solid' ? { slip: mastery.topSlip } : {}) }];
  });
}

const rpc = async <T>(name: string, args?: Record<string, unknown>): Promise<T> => {
  if (!supabase) throw new Error('offline');
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(error.message);
  return data as T;
};

export const loadExamClasses = async () => { const data = await rpc<ExamClass[]>('my_exam_classes_v1'); return Array.isArray(data) ? data : []; };
export const shareWithClass = (classId: string, attempts: Attempt[]) => rpc<void>('share_exam_progress_v1', { p_class_id: classId, p_items: sharedItems(attempts) });
export const stopSharing = (classId: string) => rpc<void>('stop_exam_sharing_v1', { p_class_id: classId });
export const loadClassSignal = (classId: string) => rpc<ClassExamSignal>('class_exam_signal_v1', { p_class_id: classId });
