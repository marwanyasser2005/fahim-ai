import { useState } from 'react';
import { Link } from 'react-router-dom';
import MathText from '@/components/exam/MathText';
import { ChoiceCard, EssayCard, type CardResult } from '@/components/exam/QuestionCard';
import { questionFromId, templateById } from '@/exam/bank';
import { conceptById } from '@/exam/concepts';
import { openMistakes } from '@/exam/mistakes';
import { slips } from '@/exam/slips';
import { addAttempts } from '@/exam/store';
import { useExam } from '@/exam/useExam';
import type { Attempt } from '@/exam/engine';
import type { Lang, Question } from '@/exam/types';

export default function ExamMistakes({ language }: { language: Lang }) {
  const ar = language === 'ar';
  const { state } = useExam();
  const [retry, setRetry] = useState<{ source: Attempt; question: Question; startedAt: number } | null>(null);
  const [answered, setAnswered] = useState(false);
  const groups = openMistakes(state.attempts);
  const total = groups.reduce((sum, group) => sum + group.attempts.length, 0);

  const begin = (source: Attempt) => {
    const template = templateById.get(source.questionId.split(':')[0])!;
    setAnswered(false);
    setRetry({ source, question: template.build(1 + Math.floor(Math.random() * 100_000)), startedAt: Date.now() });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const record = (result: CardResult) => {
    if (!retry) return;
    addAttempts([{ id: crypto.randomUUID(), questionId: retry.question.id, conceptId: retry.question.conceptId, kind: retry.source.kind, score: result.score, slip: result.slip, mode: 'practice', at: new Date().toISOString(), ms: Date.now() - retry.startedAt }]);
    setAnswered(true);
  };

  if (retry) return <main className="exam-page exam-narrow">
    <h1>{ar ? 'نفس الفكرة بأرقام جديدة' : 'Same idea, new numbers'}</h1>
    {retry.source.kind === 'essay' && retry.question.essay ? <EssayCard question={retry.question} lang={language} marker="✎" onDone={record} /> : <ChoiceCard question={retry.question} lang={language} marker="✎" onDone={record} />}
    <div className="exam-actions"><button type="button" className={`btn ${answered ? 'btn-primary' : ''}`} onClick={() => setRetry(null)}>{ar ? 'ارجع للكراسة' : 'Back to the notebook'}</button></div>
  </main>;

  return <main className="exam-page exam-narrow">
    <h1>{ar ? 'كراسة الأخطاء' : 'Mistake notebook'}</h1>
    <p>{ar ? 'الغلطة بتفضل هنا لحد ما تحل نفس الفكرة صح بأرقام جديدة.' : 'A mistake stays here until you solve the same idea with new numbers.'}</p>
    {total === 0 ? <div className="sheet"><span className="sheet-margin" aria-hidden="true" /><div className="sheet-body"><p className="exam-right">{state.attempts.length ? (ar ? 'مفيش أخطاء مفتوحة.' : 'No open mistakes.') : (ar ? 'لسه ما حلّيتش أسئلة.' : 'You have not answered any questions yet.')}</p><Link className="btn btn-primary" to="/exam">{ar ? 'اتدرّب' : 'Practise'}</Link></div></div>
      : groups.map((group) => <section key={group.slip ?? 'other'} className="mistake-group">
        <h2 className={group.slip ? 'mistake-name' : ''}>{group.slip ? slips[group.slip].name[language] : (ar ? 'أخطاء تانية' : 'Other mistakes')}{group.slip && group.count > 1 && <small>{ar ? `اتكررت ${group.count} مرات` : `${group.count} times`}</small>}</h2>
        {group.slip && <p>{slips[group.slip].fix[language]}</p>}
        <ul>{group.attempts.map((attempt) => {
          const question = questionFromId(attempt.questionId);
          return question && <li key={attempt.id}><div><small>{conceptById.get(attempt.conceptId)!.name[language]}</small><p><MathText text={question.stem} lang={language} /></p></div><button type="button" className="btn" onClick={() => begin(attempt)}>{ar ? 'حلّها تاني' : 'Try again'}</button></li>;
        })}</ul>
      </section>)}
  </main>;
}
