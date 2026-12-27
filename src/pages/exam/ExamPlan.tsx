import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { subjectIds, subjects } from '@/exam/concepts';
import { buildPlan, daysUntil, isoDay, parseDay, type PlanSettings } from '@/exam/plan';
import { savePlan } from '@/exam/store';
import { useExam } from '@/exam/useExam';
import type { Lang, SubjectId } from '@/exam/types';

const taskText = {
  learn: { ar: 'اشتغل على', en: 'Work on' }, review: { ar: 'راجع', en: 'Review' }, mock: { ar: 'امتحان تجريبي في', en: 'Mock exam:' },
};

export default function ExamPlan({ language }: { language: Lang }) {
  const ar = language === 'ar';
  const { state } = useExam();
  const [editing, setEditing] = useState(false);
  const plan = state.plan;
  const days = useMemo(() => (plan ? buildPlan(plan, state.attempts) : []), [plan, state.attempts]);
  if (!plan || editing) return <main className="exam-page exam-narrow"><h1>{ar ? 'خطة المذاكرة' : 'Study plan'}</h1><p>{ar ? 'الخطة بتبدأ من المفاهيم اللي بتفتح غيرها، وبتتغير مع كل سؤال تحله.' : 'The plan starts with the topics that unlock others, and changes with every question you answer.'}</p><PlanForm language={language} initial={plan} onSave={(next) => { savePlan(next); setEditing(false); }} /></main>;

  const left = daysUntil(plan.examDate);
  const format = new Intl.DateTimeFormat(ar ? 'ar-EG-u-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const today = isoDay(new Date());
  return <main className="exam-page exam-narrow">
    <header className="exam-head"><div><h1>{ar ? 'خطة المذاكرة' : 'Study plan'}</h1><p>{plan.subjects.map((id) => subjects[id][language]).join(ar ? '، ' : ', ')}، {plan.minutesPerDay} {ar ? 'دقيقة في اليوم' : 'minutes a day'}</p></div>
      {left > 0 && <p className="exam-count"><strong>{left}</strong><span>{ar ? 'يوم على الامتحان' : 'days to the exam'}</span></p>}</header>
    <div className="exam-actions"><button type="button" className="btn no-print" onClick={() => setEditing(true)}>{ar ? 'عدّل الخطة' : 'Edit the plan'}</button><button type="button" className="btn no-print" onClick={() => window.print()}>{ar ? 'اطبعها' : 'Print it'}</button></div>
    {days.length === 0 ? <p className="exam-right">{ar ? 'تاريخ الامتحان عدّى. عدّل الخطة لموعد جديد.' : 'The exam date has passed. Edit the plan for a new one.'}</p>
      : <ol className="plan-days">{days.map((day) => <li key={day.date} className={day.date === today ? 'is-today' : ''}>
        <h2>{day.date === today ? (ar ? 'النهارده' : 'Today') : format.format(parseDay(day.date))}</h2>
        {day.rest ? <p>{ar ? 'راحة' : 'Rest'}</p> : day.tasks.length === 0 ? <p>{ar ? 'مفيش جديد. راجع أخطاءك القديمة.' : 'Nothing new. Look back at old mistakes.'}</p>
          : <ul>{day.tasks.map((task, index) => <li key={index}><Link to={task.kind === 'mock' ? `/exam/mock?subject=${task.subject}` : `/exam/practice/${task.concept!.id}`}><span>{taskText[task.kind][language]} <strong>{task.kind === 'mock' ? subjects[task.subject][language] : task.concept!.name[language]}</strong></span><small><bdi>{task.minutes}</bdi> {ar ? 'دقيقة' : 'min'}</small></Link></li>)}</ul>}
      </li>)}</ol>}
  </main>;
}

function PlanForm({ language, initial, onSave }: { language: Lang; initial: PlanSettings | null; onSave: (plan: PlanSettings) => void }) {
  const ar = language === 'ar';
  const [examDate, setExamDate] = useState(initial?.examDate ?? '');
  const [minutes, setMinutes] = useState(initial?.minutesPerDay ?? 90);
  const [chosen, setChosen] = useState<SubjectId[]>(initial?.subjects ?? ['physics']);
  const [restDay, setRestDay] = useState<number | null>(initial ? initial.restDay : 5);
  const [error, setError] = useState('');
  const weekday = new Intl.DateTimeFormat(ar ? 'ar-EG' : 'en-GB', { weekday: 'long' });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!examDate || daysUntil(examDate) <= 0) return setError(ar ? 'اختار تاريخ امتحان بعد النهارده.' : 'Pick an exam date after today.');
    if (!chosen.length) return setError(ar ? 'اختار مادة واحدة على الأقل.' : 'Pick at least one subject.');
    onSave({ examDate, minutesPerDay: minutes, subjects: chosen, restDay });
  };
  return <form className="sheet" onSubmit={submit} noValidate><span className="sheet-margin" aria-hidden="true" /><div className="sheet-body mock-setup">
    <label className="field">{ar ? 'أول يوم امتحان' : 'First exam day'}<input type="date" min={isoDay(new Date())} value={examDate} onChange={(event) => setExamDate(event.target.value)} /></label>
    <fieldset><legend>{ar ? 'المواد' : 'Subjects'}</legend><div className="choice-row">{subjectIds.map((id) => <label key={id} className={chosen.includes(id) ? 'is-on' : ''}><input type="checkbox" checked={chosen.includes(id)} onChange={() => setChosen((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))} />{subjects[id][language]}</label>)}</div></fieldset>
    <label className="field">{ar ? 'وقتك في اليوم' : 'Time per day'}<select value={minutes} onChange={(event) => setMinutes(Number(event.target.value))}>{[30, 45, 60, 90, 120, 180, 240].map((value) => <option key={value} value={value}>{value} {ar ? 'دقيقة' : 'minutes'}</option>)}</select></label>
    <label className="field">{ar ? 'يوم الراحة' : 'Rest day'}<select value={restDay ?? ''} onChange={(event) => setRestDay(event.target.value === '' ? null : Number(event.target.value))}><option value="">{ar ? 'من غير راحة' : 'None'}</option>{[6, 0, 1, 2, 3, 4, 5].map((day) => <option key={day} value={day}>{weekday.format(new Date(2026, 1, 1 + day))}</option>)}</select></label>
    {error && <p className="red-note" role="alert">{error}</p>}
    <button type="submit" className="btn btn-primary">{ar ? 'اعمل الخطة' : 'Build the plan'}</button>
  </div></form>;
}
