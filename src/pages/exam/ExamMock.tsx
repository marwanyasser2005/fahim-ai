import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock3, Flag } from 'lucide-react';
import MathText from '@/components/exam/MathText';
import { EssayFields, EssayMarks, RedNote, Solution } from '@/components/exam/QuestionCard';
import { buildMock, gradeOption, mockMinutes, type Attempt, type MockItem } from '@/exam/engine';
import { gradeEssay } from '@/exam/essay';
import { marksLabel } from '@/exam/format';
import { conceptById, subjectIds, subjects } from '@/exam/concepts';
import { addAttempts } from '@/exam/store';
import { readScopedJson, writeScopedJson } from '@/lib/userScope';
import { useExam } from '@/exam/useExam';
import type { Lang, SubjectId } from '@/exam/types';

const KEY = 'takhta-mock-v1';
type Answer = Array<string | null>;
type Paper = { subject: SubjectId; size: 'short' | 'full'; salt: number; startedAt: number; answers: Record<number, Answer>; flags: number[] };

const readPaper = () => { const saved = readScopedJson<Paper | null>(KEY, null); return saved && saved.subject in subjects ? saved : null; };
const scoreItem = (item: MockItem, answer: Answer | undefined) => {
  if (item.kind === 'essay') { const result = gradeEssay(item.question, answer ?? []); return { score: result.score, earned: result.earned, slip: undefined }; }
  const { score, slip } = gradeOption(item.question, answer?.[0] == null ? null : Number(answer[0]));
  return { score, earned: score, slip };
};

export default function ExamMock({ language }: { language: Lang }) {
  const ar = language === 'ar';
  useExam();
  const [params] = useSearchParams();
  const requested = params.get('subject') as SubjectId | null;
  const [subject, setSubject] = useState<SubjectId>(requested && subjectIds.includes(requested) ? requested : 'physics');
  const [size, setSize] = useState<'short' | 'full'>('short');
  const [paper, setPaper] = useState<Paper | null>(readPaper);
  const [finished, setFinished] = useState<Paper | null>(null);

  const update = useCallback((next: Paper | null) => { setPaper(next); writeScopedJson(KEY, next); }, []);

  const preview = useMemo(() => buildMock(subject, size, 1), [subject, size]);
  if (finished) return <MockResult language={language} paper={finished} again={() => setFinished(null)} />;
  if (paper) return <MockPaper language={language} paper={paper} update={update} finish={(done) => { setFinished(done); update(null); window.scrollTo({ top: 0, behavior: 'instant' }); }} />;

  return <main className="exam-page exam-narrow">
    <h1>{ar ? 'امتحان تجريبي' : 'Mock exam'}</h1>
    <p>{ar ? 'نص الدرجات اختيار من متعدد ونصها مقالي بخطوات، حسب التوزيع اللي نشرته الصحف المصرية لامتحانات 2027 في ديسمبر 2026. راجع النماذج الاسترشادية للوزارة لأنها المرجع.' : 'Half the marks are multiple choice and half are written steps, matching the 2027 split the Egyptian press reported in December 2026. The Ministry’s sample papers are the reference.'}</p>
    <form className="sheet" onSubmit={(event) => { event.preventDefault(); update({ subject, size, salt: 1 + Math.floor(Math.random() * 100_000), startedAt: Date.now(), answers: {}, flags: [] }); }}>
      <span className="sheet-margin" aria-hidden="true" />
      <div className="sheet-body mock-setup">
        <fieldset><legend>{ar ? 'المادة' : 'Subject'}</legend><div className="choice-row">{subjectIds.map((id) => <label key={id} className={subject === id ? 'is-on' : ''}><input type="radio" name="subject" checked={subject === id} onChange={() => setSubject(id)} />{subjects[id][language]}</label>)}</div></fieldset>
        <fieldset><legend>{ar ? 'الطول' : 'Length'}</legend><div className="choice-row">{(['short', 'full'] as const).map((value) => <label key={value} className={size === value ? 'is-on' : ''}><input type="radio" name="size" checked={size === value} onChange={() => setSize(value)} />{value === 'short' ? (ar ? 'قصير' : 'Short') : (ar ? 'كامل' : 'Full')}</label>)}</div></fieldset>
        <p className="mock-facts">{ar ? `${preview.filter((item) => item.kind === 'mcq').length} اختياري و${preview.filter((item) => item.kind === 'essay').length} مقالي، حوالي ${mockMinutes(preview)} دقيقة` : `${preview.filter((item) => item.kind === 'mcq').length} multiple choice, ${preview.filter((item) => item.kind === 'essay').length} written, about ${mockMinutes(preview)} minutes`}</p>
        <button type="submit" className="btn btn-primary">{ar ? 'ابدأ الامتحان' : 'Start the exam'}</button>
      </div>
    </form>
  </main>;
}

function MockPaper({ language, paper, update, finish }: { language: Lang; paper: Paper; update: (paper: Paper) => void; finish: (paper: Paper) => void }) {
  const ar = language === 'ar';
  const items = useMemo(() => buildMock(paper.subject, paper.size, paper.salt), [paper.subject, paper.size, paper.salt]);
  const endsAt = paper.startedAt + mockMinutes(items) * 60_000;
  const [now, setNow] = useState(Date.now());
  const [confirming, setConfirming] = useState(false);
  const done = useRef(false);
  const isAnswered = (index: number) => (paper.answers[index] ?? []).some((value) => value !== null && value !== '');
  const blank = items.filter((_, index) => !isAnswered(index)).length;

  const submit = useCallback(() => {
    if (done.current) return;
    done.current = true;
    const at = new Date().toISOString();
    const each = Math.round((Math.min(Date.now(), endsAt) - paper.startedAt) / items.length);
    // Unanswered items are not evidence of a weak topic, so they are scored but not recorded.
    const attempts = items.flatMap((item, index): Attempt[] => {
      if (!(paper.answers[index] ?? []).some((value) => value !== null && value !== '')) return [];
      const { score, slip } = scoreItem(item, paper.answers[index]);
      return [{ id: crypto.randomUUID(), questionId: item.question.id, conceptId: item.question.conceptId, kind: item.kind, score, slip, mode: 'mock', at, ms: each }];
    });
    if (attempts.length) addAttempts(attempts);
    finish(paper);
  }, [endsAt, finish, items, paper]);

  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer); }, []);
  useEffect(() => { if (now >= endsAt) submit(); }, [now, endsAt, submit]);

  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const setAnswer = (index: number, slot: number, value: string, size: number) => {
    const current = paper.answers[index] ?? Array.from({ length: size }, () => null);
    update({ ...paper, answers: { ...paper.answers, [index]: current.map((item, i) => (i === slot ? value : item)) } });
  };
  const toggleFlag = (index: number) => update({ ...paper, flags: paper.flags.includes(index) ? paper.flags.filter((item) => item !== index) : [...paper.flags, index] });

  return <main className="exam-page exam-narrow">
    <header className="mock-bar">
      <h1>{subjects[paper.subject][language]}</h1>
      <p className={left < 300 ? 'is-late' : ''} role="timer"><Clock3 aria-hidden="true" /><bdi dir="ltr">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</bdi></p>
      <nav aria-label={ar ? 'ورقة الإجابة' : 'Answer sheet'}>{items.map((_, index) => <a key={index} href={`#q${index + 1}`} className={`${isAnswered(index) ? 'is-done' : ''} ${paper.flags.includes(index) ? 'is-flag' : ''}`} aria-label={`${ar ? 'سؤال' : 'Question'} ${index + 1}${isAnswered(index) ? (ar ? '، مجاب' : ', answered') : ''}${paper.flags.includes(index) ? (ar ? '، للمراجعة' : ', flagged') : ''}`}>{index + 1}</a>)}</nav>
    </header>
    {items.map((item, index) => <article key={item.question.id} id={`q${index + 1}`} className="sheet mock-item">
      <span className="sheet-margin" aria-hidden="true">{index + 1}</span>
      <div className="sheet-body">
        <div className="mock-item-top"><small>{item.kind === 'essay' ? (ar ? 'مقالي' : 'Written') : (ar ? 'اختياري' : 'Multiple choice')}، {marksLabel(item.marks, language)}</small>
          <button type="button" className="flag-button" aria-pressed={paper.flags.includes(index)} onClick={() => toggleFlag(index)}><Flag aria-hidden="true" />{ar ? 'أرجع له' : 'Come back'}</button></div>
        <h2 className="exam-stem"><MathText text={item.question.stem} lang={language} /></h2>
        {item.kind === 'essay'
          ? <EssayFields question={item.question} lang={language} answers={paper.answers[index] ?? []} idPrefix={`q${index + 1}`} onChange={(slot, value) => setAnswer(index, slot, value, item.question.essay!.length)} />
          : <div className="exam-options" role="radiogroup" aria-label={ar ? 'الاختيارات' : 'Options'}>{item.question.options.map((option, slot) => <button key={slot} type="button" role="radio" aria-checked={paper.answers[index]?.[0] === String(slot)} className={`exam-option ${paper.answers[index]?.[0] === String(slot) ? 'is-picked' : ''}`} onClick={() => setAnswer(index, 0, String(slot), 1)}><b aria-hidden="true">{(ar ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'])[slot]}</b><span><MathText text={option.text} lang={language} /></span></button>)}</div>}
      </div>
    </article>)}
    <div className="mock-submit" aria-live="polite">
      {confirming && blank > 0
        ? <><p>{ar ? `باقي ${blank} سؤال من غير إجابة. تسلّم برضه؟` : `${blank} still unanswered. Hand it in anyway?`}</p><button type="button" className="btn btn-primary" onClick={submit}>{ar ? 'سلّم الورقة' : 'Hand it in'}</button><button type="button" className="btn" onClick={() => setConfirming(false)}>{ar ? 'أكمل الحل' : 'Keep working'}</button></>
        : <button type="button" className="btn btn-primary" onClick={() => (blank ? setConfirming(true) : submit())}>{ar ? 'سلّم الورقة' : 'Hand it in'}</button>}
    </div>
  </main>;
}

function MockResult({ language, paper, again }: { language: Lang; paper: Paper; again: () => void }) {
  const ar = language === 'ar';
  const items = useMemo(() => buildMock(paper.subject, paper.size, paper.salt), [paper]);
  const results = items.map((item, index) => scoreItem(item, paper.answers[index]));
  const sum = (kind: MockItem['kind']) => ({ earned: results.reduce((total, result, index) => total + (items[index].kind === kind ? result.earned : 0), 0), total: items.reduce((total, item) => total + (item.kind === kind ? item.marks : 0), 0) });
  const mcq = sum('mcq'); const essay = sum('essay');
  const percent = Math.round((100 * (mcq.earned + essay.earned)) / (mcq.total + essay.total));
  return <main className="exam-page exam-narrow">
    <h1>{ar ? 'ورقتك بعد التصحيح' : 'Your marked paper'}</h1>
    <section className="sheet"><span className="sheet-margin" aria-hidden="true" /><div className="sheet-body mock-total">
      <p className="hand-score" aria-label={`${percent}%`}><bdi dir="ltr">{percent}%</bdi></p>
      <dl><div><dt>{ar ? 'الاختياري' : 'Multiple choice'}</dt><dd><bdi dir="ltr">{mcq.earned}/{mcq.total}</bdi></dd></div><div><dt>{ar ? 'المقالي' : 'Written'}</dt><dd><bdi dir="ltr">{essay.earned}/{essay.total}</bdi></dd></div></dl>
      <p>{ar ? 'درجة تدريب، وليست توقعًا لدرجتك الرسمية.' : 'A practice mark, not a prediction of your official grade.'}</p>
      <div className="exam-actions"><Link className="btn btn-primary" to={`/exam?subject=${paper.subject}`}>{ar ? 'شوف نقطة البداية' : 'See where to start'}</Link><button type="button" className="btn" onClick={again}>{ar ? 'امتحان جديد' : 'New exam'}</button></div>
    </div></section>
    {items.map((item, index) => {
      const picked = paper.answers[index]?.[0]; const result = results[index]; const right = item.question.options.find((option) => option.correct)!;
      return <article key={item.question.id} className="sheet"><span className={`sheet-margin ${result.score === 1 ? 'is-right' : 'is-wrong'}`}>{index + 1}</span><div className="sheet-body">
        <p className="exam-kind">{conceptById.get(item.question.conceptId)!.name[language]}، <bdi dir="ltr">{result.earned}/{item.marks}</bdi></p>
        <h2 className="exam-stem"><MathText text={item.question.stem} lang={language} /></h2>
        {item.kind === 'essay' ? <EssayMarks question={item.question} lang={language} answers={paper.answers[index] ?? []} /> : <p>{ar ? 'إجابتك: ' : 'Your answer: '}{picked == null ? (ar ? 'لم تُجب' : 'none') : <MathText text={item.question.options[Number(picked)].text} lang={language} />}{result.score < 1 && <>{ar ? '. الصحيح: ' : '. Correct: '}<strong><MathText text={right.text} lang={language} /></strong></>}</p>}
        {result.slip && <RedNote slip={result.slip} lang={language} />}
        {result.score < 1 && <Solution question={item.question} lang={language} />}
      </div></article>;
    })}
  </main>;
}
