import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import MathText from '@/components/exam/MathText';
import ReadinessBar from '@/components/exam/ReadinessBar';
import { ChoiceCard, EssayCard, RedNote, type CardResult } from '@/components/exam/QuestionCard';
import { bandOf, DIAGNOSTIC_LENGTH, masteryOf, nextDiagnostic, nextPractice, readiness, rootCauses, type Attempt, type AttemptMode } from '@/exam/engine';
import { conceptById, subjects } from '@/exam/concepts';
import { addAttempts } from '@/exam/store';
import { reviewState } from '@/exam/plan';
import { useExam } from '@/exam/useExam';
import type { Lang, Question, SubjectId } from '@/exam/types';

const PRACTICE_LENGTH = 5;

export default function ExamRun({ language, mode }: { language: Lang; mode: Extract<AttemptMode, 'diagnose' | 'practice'> }) {
  const { id = '' } = useParams();
  const valid = mode === 'diagnose' ? id in subjects : conceptById.has(id);
  const [round, setRound] = useState(0);
  if (!valid) return <Navigate to="/exam" replace />;
  return <Session key={`${mode}-${id}-${round}`} language={language} mode={mode} id={id} restart={() => setRound((value) => value + 1)} />;
}

function Session({ language, mode, id, restart }: { language: Lang; mode: 'diagnose' | 'practice'; id: string; restart: () => void }) {
  const ar = language === 'ar';
  const Next = ar ? ArrowLeft : ArrowRight;
  const { state } = useExam();
  const [history] = useState<Attempt[]>(state.attempts);
  const [salt] = useState(() => 1 + Math.floor(Math.random() * 100_000));
  const [session, setSession] = useState<Attempt[]>([]);
  const [answered, setAnswered] = useState<CardResult | null>(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const length = mode === 'diagnose' ? DIAGNOSTIC_LENGTH : PRACTICE_LENGTH;
  // While feedback is on screen the answered question stays; `step` moves only on "next".
  const step = session.length - (answered ? 1 : 0);
  const finished = step >= length;

  const { question, kind } = useMemo((): { question: Question | null; kind: 'mcq' | 'essay' } => {
    if (step >= length) return { question: null, kind: 'mcq' };
    const past = session.slice(0, step);
    if (mode === 'diagnose') return { question: nextDiagnostic(id as SubjectId, past, history, salt), kind: 'mcq' };
    // Practice alternates: choice, written, choice, written.
    const wantsEssay = step % 2 === 1;
    const next = nextPractice(id, [...history, ...past], salt, wantsEssay);
    return { question: next, kind: wantsEssay && next.essay ? 'essay' : 'mcq' };
    // `session` only matters up to `step`, which changes with it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const record = (result: CardResult) => {
    if (!question) return;
    const attempt: Attempt = { id: crypto.randomUUID(), questionId: question.id, conceptId: question.conceptId, kind, score: result.score, slip: result.slip, mode, at: new Date().toISOString(), ms: Date.now() - startedAt };
    setSession((current) => [...current, attempt]);
    setAnswered(result);
    addAttempts([attempt]);
  };
  const advance = () => { setAnswered(null); setStartedAt(Date.now()); window.scrollTo({ top: 0, behavior: 'instant' }); };

  const concept = mode === 'practice' ? conceptById.get(id)! : null;
  if (finished) return mode === 'diagnose'
    ? <DiagnosisResult language={language} subject={id as SubjectId} session={session} attempts={[...history, ...session]} restart={restart} />
    : <PracticeResult language={language} conceptId={id} session={session} attempts={[...history, ...session]} restart={restart} />;

  return <main className="exam-page exam-narrow">
    <header className="exam-run-head">
      <h1>{concept ? concept.name[language] : ar ? `تشخيص ${subjects[id as SubjectId].ar}` : `${subjects[id as SubjectId].en} diagnostic`}</h1>
      <div className="exam-progress" role="progressbar" aria-valuemin={0} aria-valuemax={length} aria-valuenow={session.length} aria-label={ar ? 'التقدم' : 'Progress'}><i style={{ width: `${(100 * session.length) / length}%` }} /></div>
      <p><bdi>{step + 1}</bdi> {ar ? 'من' : 'of'} <bdi>{length}</bdi></p>
    </header>
    {concept && step === 0 && !answered && <p className="concept-reminder"><strong>{ar ? 'القاعدة: ' : 'The rule: '}</strong><MathText text={concept.rule} lang={language} /></p>}
    {kind === 'essay'
      ? <EssayCard key={question!.id} question={question!} lang={language} marker={String(step + 1)} onDone={record} />
      : <ChoiceCard key={question!.id} question={question!} lang={language} marker={String(step + 1)} onDone={record} />}
    {answered && <button type="button" className="btn btn-primary exam-next" onClick={advance} autoFocus>{session.length >= length ? (ar ? 'اعرض النتيجة' : 'See the result') : (ar ? 'السؤال التالي' : 'Next question')}<Next aria-hidden="true" /></button>}
  </main>;
}

function DiagnosisResult({ language, subject, session, attempts, restart }: { language: Lang; subject: SubjectId; session: Attempt[]; attempts: Attempt[]; restart: () => void }) {
  const ar = language === 'ar';
  const roots = rootCauses(subject, attempts).slice(0, 3);
  const right = session.filter((attempt) => attempt.score === 1).length;
  return <main className="exam-page exam-narrow">
    <h1>{ar ? `نتيجة تشخيص ${subjects[subject].ar}` : `${subjects[subject].en} diagnostic result`}</h1>
    <section className="sheet"><span className="sheet-margin" aria-hidden="true" /><div className="sheet-body">
      <p className="result-score"><bdi dir="ltr">{right}/{session.length}</bdi> <span>{ar ? 'إجابة صحيحة' : 'correct'}</span></p>
      <ReadinessBar value={readiness(subject, attempts)} lang={language} />
    </div></section>
    {roots.length ? <section><h2>{ar ? 'المشكلة بدأت من هنا' : 'Where the problem starts'}</h2>
      <ul className="root-list">{roots.map((root) => <li key={root.concept.id}><div><h3>{root.concept.name[language]}</h3>
        {root.blocks.length > 0 && <p>{ar ? 'بيوقّف: ' : 'Blocks: '}{root.blocks.map((concept) => concept.name[language]).join(ar ? '، ' : ', ')}</p>}
        {root.mastery.topSlip && <RedNote slip={root.mastery.topSlip} lang={language} />}</div>
        <Link className="btn btn-primary" to={`/exam/practice/${root.concept.id}`}>{ar ? 'اشتغل عليه دلوقتي' : 'Work on it now'}</Link></li>)}</ul>
    </section> : <p className="exam-right">{ar ? 'مفيش مفهوم ضعيف ظهر في التشخيص. جرّب امتحانًا تجريبيًا.' : 'No weak topic showed up. Try a mock exam.'}</p>}
    <div className="exam-actions"><Link className="btn btn-primary" to="/exam/plan">{ar ? 'اعمل خطة على النتيجة' : 'Build a plan from this'}</Link><Link className="btn" to={`/exam?subject=${subject}`}>{ar ? 'خريطة المادة' : 'Subject map'}</Link><button type="button" className="btn" onClick={restart}>{ar ? 'تشخيص جديد' : 'New diagnostic'}</button></div>
  </main>;
}

function PracticeResult({ language, conceptId, session, attempts, restart }: { language: Lang; conceptId: string; session: Attempt[]; attempts: Attempt[]; restart: () => void }) {
  const ar = language === 'ar';
  const concept = conceptById.get(conceptId)!;
  const mastery = masteryOf(conceptId, attempts);
  const band = bandOf(mastery);
  const due = reviewState(conceptId, attempts);
  const average = Math.round((100 * session.reduce((sum, attempt) => sum + attempt.score, 0)) / session.length);
  const headline = band === 'solid' ? (ar ? 'المفهوم ده ثبت' : 'This topic is solid') : band === 'growing' ? (ar ? 'بتقرّب. محتاج جولة كمان' : 'Getting there. One more round') : (ar ? 'محتاج ترجع للقاعدة الأول' : 'Go back to the rule first');
  return <main className="exam-page exam-narrow">
    <h1>{headline}</h1>
    <section className="sheet"><span className="sheet-margin" aria-hidden="true" /><div className="sheet-body">
      <p className="result-score"><bdi dir="ltr">{average}%</bdi> <span>{concept.name[language]}</span></p>
      <p className="concept-reminder"><strong>{ar ? 'القاعدة: ' : 'The rule: '}</strong><MathText text={concept.rule} lang={language} /></p>
      {mastery.topSlip && band !== 'solid' && <RedNote slip={mastery.topSlip} lang={language} />}
      {due && <p>{ar ? 'المراجعة الجاية: ' : 'Next review: '}<strong>{Date.parse(due.dueAt) - Date.now() < 86_400_000 / 2 ? (ar ? 'النهارده' : 'today') : new Intl.DateTimeFormat(ar ? 'ar-EG-u-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(due.dueAt))}</strong></p>}
    </div></section>
    <div className="exam-actions"><button type="button" className="btn btn-primary" onClick={restart}>{ar ? 'جولة كمان بأرقام جديدة' : 'Another round, new numbers'}</button><Link className="btn" to={`/exam?subject=${concept.subject}`}>{ar ? 'خريطة المادة' : 'Subject map'}</Link></div>
  </main>;
}
