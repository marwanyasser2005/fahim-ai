import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { joinTeacherClass } from '@/lib/teacherCockpit';
import { loadExamClasses, shareWithClass, stopSharing, type ExamClass } from '@/exam/classShare';
import type { Attempt } from '@/exam/engine';
import type { Lang } from '@/exam/types';

export default function ClassSharing({ language, attempts }: { language: Lang; attempts: Attempt[] }) {
  const ar = language === 'ar';
  const { user } = useAuth();
  const [classes, setClasses] = useState<ExamClass[] | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const refresh = useCallback(async () => { setClasses(await loadExamClasses()); }, []);
  useEffect(() => { if (user) refresh().catch(() => setClasses(null)); }, [user, refresh]);
  // Without a session or a server there is nothing to join or share with.
  if (!user || !classes) return null;

  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true); setMessage('');
    try { await work(); await refresh(); setMessage(done); }
    catch { setMessage(ar ? 'ما نجحتش. راجع الكود أو الاتصال وجرّب تاني.' : 'That did not work. Check the code or your connection and try again.'); }
    finally { setBusy(false); }
  };
  const join = (event: FormEvent) => { event.preventDefault(); void run(async () => { await joinTeacherClass(code); setCode(''); }, ar ? 'انضميت للفصل. المشاركة لسه مقفولة لحد ما تفتحها.' : 'You joined the class. Sharing stays off until you turn it on.'); };

  return <section className="no-print"><h2>{ar ? 'فصلك' : 'Your class'}</h2>
    <p>{ar ? 'لو فتحت المشاركة، مدرسك بيشوف كام طالب واقف في كل مفهوم والغلطة المتكررة بينهم، من غير أسماء، ومن 3 طلاب فأكتر بس. أسئلتك ودرجاتك ما بتتبعتش.' : 'If you turn sharing on, your teacher sees how many students are stuck on each topic and their shared mistake: no names, and only for three or more students. Your questions and marks are never sent.'}</p>
    {classes.length > 0 && <ul className="share-list">{classes.map((item) => <li key={item.class_id}><div><strong>{item.title}</strong><small>{item.sharing ? (ar ? 'المشاركة مفتوحة' : 'Sharing is on') : (ar ? 'المشاركة مقفولة' : 'Sharing is off')}</small></div>
      <div className="exam-actions">{item.sharing
        ? <><button type="button" className="btn" disabled={busy} onClick={() => void run(() => shareWithClass(item.class_id, attempts), ar ? 'اتحدّثت.' : 'Updated.')}>{ar ? 'حدّث المشاركة' : 'Update'}</button><button type="button" className="btn" disabled={busy} onClick={() => void run(() => stopSharing(item.class_id), ar ? 'وقفت المشاركة واتمسحت بياناتك من الفصل.' : 'Sharing stopped, and your data was removed from the class.')}>{ar ? 'أوقف المشاركة' : 'Stop sharing'}</button></>
        : <button type="button" className="btn btn-primary" disabled={busy || !attempts.length} onClick={() => void run(() => shareWithClass(item.class_id, attempts), ar ? 'المشاركة اتفتحت.' : 'Sharing is on.')}>{ar ? 'شارك مع الفصل' : 'Share with the class'}</button>}</div></li>)}</ul>}
    <form className="join-form" onSubmit={join}><label className="field">{ar ? 'كود الفصل من مدرسك' : 'Class code from your teacher'}<input dir="ltr" value={code} minLength={10} maxLength={10} autoComplete="off" required onChange={(event) => setCode(event.target.value.trim())} /></label><button type="submit" className="btn" disabled={busy || code.length !== 10}>{ar ? 'انضم' : 'Join'}</button></form>
    <p role="status" aria-live="polite">{message}</p>
  </section>;
}
