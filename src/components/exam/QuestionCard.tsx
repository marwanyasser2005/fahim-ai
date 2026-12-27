import { useState } from 'react';
import { Check, X } from 'lucide-react';
import MathText from './MathText';
import { slips } from '@/exam/slips';
import { gradeOption } from '@/exam/engine';
import { gradeEssay } from '@/exam/essay';
import { fmt, marksLabel, UNITS } from '@/exam/format';
import type { Lang, Question } from '@/exam/types';

export type CardResult = { score: number; slip?: string };

const LETTERS = { ar: ['أ', 'ب', 'ج', 'د'], en: ['A', 'B', 'C', 'D'] };

export function RedNote({ slip, lang }: { slip: string; lang: Lang }) {
  const entry = slips[slip];
  if (!entry) return null;
  return <div className="red-note"><strong>{entry.name[lang]}</strong><p>{entry.fix[lang]}</p></div>;
}

export function Solution({ question, lang }: { question: Question; lang: Lang }) {
  return <details className="exam-solution" open>
    <summary>{lang === 'ar' ? 'الحل خطوة بخطوة' : 'Worked solution'}</summary>
    <ol>{question.solution.map((line, index) => <li key={index}><MathText text={line} lang={lang} /></li>)}</ol>
  </details>;
}

export function ChoiceCard({ question, lang, marker, onDone, allowUnknown = true }: { question: Question; lang: Lang; marker: string; onDone: (result: CardResult) => void; allowUnknown?: boolean }) {
  const [picked, setPicked] = useState<number | null>(null);
  const ar = lang === 'ar';
  const answer = (index: number) => {
    if (picked !== null) return;
    setPicked(index);
    const { score, slip } = gradeOption(question, index < 0 ? null : index);
    onDone({ score, slip });
  };
  const chosen = picked !== null && picked >= 0 ? question.options[picked] : null;
  return <article className="sheet">
    <span className="sheet-margin" aria-hidden="true">{marker}</span>
    <div className="sheet-body">
      <h2 className="exam-stem"><MathText text={question.stem} lang={lang} /></h2>
      <div className="exam-options" role="group" aria-label={ar ? 'الاختيارات' : 'Options'}>
        {question.options.map((option, index) => {
          const state = picked === null ? '' : option.correct ? 'is-right' : index === picked ? 'is-wrong' : 'is-muted';
          return <button key={index} type="button" className={`exam-option ${state}`} disabled={picked !== null} aria-pressed={picked === index} onClick={() => answer(index)}>
            <b aria-hidden="true">{LETTERS[lang][index]}</b><span><MathText text={option.text} lang={lang} /></span>
            {state === 'is-right' && <Check aria-label={ar ? 'الإجابة الصحيحة' : 'Correct answer'} />}
            {state === 'is-wrong' && <X aria-label={ar ? 'اختيارك' : 'Your choice'} />}
          </button>;
        })}
      </div>
      {picked === null && allowUnknown && <button type="button" className="exam-unknown" onClick={() => answer(-1)}>{ar ? 'مش عارف. عرّفني الحل.' : 'I don’t know. Show me.'}</button>}
      <div aria-live="polite">
        {picked !== null && <>
          {chosen?.correct ? <p className="exam-right">{ar ? 'إجابة صحيحة' : 'Correct'}</p> : chosen?.slip ? <RedNote slip={chosen.slip} lang={lang} /> : null}
          <Solution question={question} lang={lang} />
        </>}
      </div>
    </div>
  </article>;
}

export function EssayFields({ question, lang, answers, onChange, disabled = false, idPrefix }: { question: Question; lang: Lang; answers: Array<string | null>; onChange: (index: number, value: string) => void; disabled?: boolean; idPrefix: string }) {
  const ar = lang === 'ar';
  return <ol className="essay-steps">{question.essay!.map((step, index) => {
    const id = `${idPrefix}-${index}`;
    return <li key={index}>
      {step.kind === 'law'
        ? <fieldset disabled={disabled}><legend><MathText text={step.ask} lang={lang} /> <small>{marksLabel(step.marks, lang)}</small></legend>
          <div className="essay-laws">{step.options.map((option, choice) => <label key={choice} className={answers[index] === String(choice) ? 'is-on' : ''}><input type="radio" name={id} checked={answers[index] === String(choice)} onChange={() => onChange(index, String(choice))} /><MathText text={option} lang={lang} /></label>)}</div></fieldset>
        : <><label htmlFor={id}><MathText text={step.ask} lang={lang} /> <small>{marksLabel(step.marks, lang)}</small></label>
          <span className="essay-input"><input id={id} dir="ltr" inputMode="text" autoComplete="off" placeholder={ar ? 'مثال: 0.25 أو 1.6e-19' : 'e.g. 0.25 or 1.6e-19'} value={answers[index] ?? ''} disabled={disabled} onChange={(event) => onChange(index, event.target.value)} />{UNITS[step.unit]?.[lang] && <i>{UNITS[step.unit][lang]}</i>}</span></>}
    </li>;
  })}</ol>;
}

export function EssayMarks({ question, lang, answers }: { question: Question; lang: Lang; answers: Array<string | null> }) {
  const ar = lang === 'ar';
  const result = gradeEssay(question, answers);
  const words = ar
    ? { right: 'صح', carried: 'صح بناءً على خطوتك السابقة', wrong: 'هنا وقعت', blank: 'لم تُجب' }
    : { right: 'Right', carried: 'Right, given your earlier step', wrong: 'It broke here', blank: 'No answer' };
  return <div className="essay-marks">
    <ol>{question.essay!.map((step, index) => {
      const mark = result.steps[index];
      const good = mark.verdict === 'right' || mark.verdict === 'carried';
      const expected = step.kind === 'law' ? step.options[step.answer] : { ar: `\`${fmt(step.value)}\` ${UNITS[step.unit]?.ar ?? ''}`, en: `\`${fmt(step.value)}\` ${UNITS[step.unit]?.en ?? ''}` };
      return <li key={index} className={good ? 'is-right' : 'is-wrong'}>
        <span className="essay-mark-line"><MathText text={step.ask} lang={lang} /></span>
        <span className="essay-mark-verdict">{words[mark.verdict]}</span>
        <bdi dir="ltr" className="essay-mark-score">{mark.earned}/{step.marks}</bdi>
        {!good && <span className="essay-mark-expected">{ar ? 'المطلوب: ' : 'Expected: '}<MathText text={expected} lang={lang} /></span>}
      </li>;
    })}</ol>
    <p className="essay-total"><span>{ar ? 'درجتك' : 'Your mark'}</span> <bdi dir="ltr">{result.earned}/{result.total}</bdi></p>
  </div>;
}

export function EssayCard({ question, lang, marker, onDone }: { question: Question; lang: Lang; marker: string; onDone: (result: CardResult) => void }) {
  const [answers, setAnswers] = useState<Array<string | null>>(() => question.essay!.map(() => null));
  const [done, setDone] = useState(false);
  const ar = lang === 'ar';
  const submit = () => { setDone(true); onDone({ score: gradeEssay(question, answers).score }); };
  return <article className="sheet">
    <span className="sheet-margin" aria-hidden="true">{marker}</span>
    <div className="sheet-body">
      <p className="exam-kind">{ar ? 'سؤال مقالي: كل خطوة عليها درجة' : 'Written answer: every step earns marks'}</p>
      <h2 className="exam-stem"><MathText text={question.stem} lang={lang} /></h2>
      <form onSubmit={(event) => { event.preventDefault(); if (!done) submit(); }}>
        {!done && <><EssayFields question={question} lang={lang} answers={answers} idPrefix={question.id} onChange={(index, value) => setAnswers((current) => current.map((item, i) => (i === index ? value : item)))} />
          <button type="submit" className="btn btn-primary">{ar ? 'صحّح إجابتي' : 'Mark my answer'}</button></>}
      </form>
      <div aria-live="polite">{done && <><EssayMarks question={question} lang={lang} answers={answers} /><Solution question={question} lang={lang} /></>}</div>
    </div>
  </article>;
}
