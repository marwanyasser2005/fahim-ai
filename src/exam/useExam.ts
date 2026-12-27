import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { setUserScope } from '@/lib/userScope';
import { adoptGuestProgress, EXAM_EVENT, loadExam, type ExamState } from './store';
import { syncExam, type SyncStatus } from './sync';

/** Local-first: usable before, without, and after a session. Sync runs behind it. */
export function useExam() {
  const { user, isGuest } = useAuth();
  const userId = user?.id ?? null;
  const [state, setState] = useState<ExamState>(loadExam);
  const [status, setStatus] = useState<SyncStatus>('local');
  const timer = useRef<number>();

  const push = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { void syncExam().then((result) => setStatus(result.status)).catch(() => setStatus('failed')); }, 1500);
  }, []);

  useEffect(() => {
    // Child effects run before AuthProvider's, so set the scope here before reading.
    setUserScope(userId);
    if (userId) { adoptGuestProgress(userId, isGuest); push(); }
    setState(loadExam());
  }, [userId, isGuest, push]);

  useEffect(() => {
    const refresh = () => { setState(loadExam()); if (userId) push(); };
    window.addEventListener(EXAM_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => { window.removeEventListener(EXAM_EVENT, refresh); window.removeEventListener('storage', refresh); window.clearTimeout(timer.current); };
  }, [userId, push]);

  return { state, status };
}
