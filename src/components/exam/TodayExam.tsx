import { Link } from 'react-router-dom';
import { rootCauses } from '@/exam/engine';
import { subjectIds, subjects } from '@/exam/concepts';
import { openMistakes } from '@/exam/mistakes';
import { buildPlan, daysUntil, isoDay } from '@/exam/plan';
import { useExam } from '@/exam/useExam';
import type { Lang } from '@/exam/types';

/** The one thing to do today, from the plan if there is one, or the step that leads to it. */
export default function TodayExam({ language }: { language: Lang }) {
  const ar = language === 'ar';
  const { state } = useExam();
  const plan = state.plan && daysUntil(state.plan.examDate) > 0 ? state.plan : null;
  const today = plan ? buildPlan(plan, state.attempts).find((day) => day.date === isoDay(new Date())) : null;
  const root = subjectIds.flatMap((id) => rootCauses(id, state.attempts)).sort((a, b) => b.blocks.length - a.blocks.length)[0];
  const mistakes = openMistakes(state.attempts).reduce((sum, group) => sum + group.attempts.length, 0);
  return <section className="sheet today-exam"><span className="sheet-margin" aria-hidden="true" /><div className="sheet-body">
    <h2>{plan ? (ar ? `باقي ${daysUntil(plan.examDate)} يوم على الامتحان` : `${daysUntil(plan.examDate)} days to the exam`) : (ar ? 'ابدأ من الامتحان' : 'Start from the exam')}</h2>
    {today && today.tasks.length > 0 ? <ul className="today-tasks">{today.tasks.map((task, index) => <li key={index}><Link to={task.kind === 'mock' ? `/exam/mock?subject=${task.subject}` : `/exam/practice/${task.concept!.id}`}><span>{task.kind === 'mock' ? (ar ? 'امتحان تجريبي في ' : 'Mock exam: ') : task.kind === 'review' ? (ar ? 'راجع ' : 'Review ') : (ar ? 'اشتغل على ' : 'Work on ')}<strong>{task.kind === 'mock' ? subjects[task.subject][language] : task.concept!.name[language]}</strong></span><small>{task.minutes} {ar ? 'دقيقة' : 'min'}</small></Link></li>)}</ul>
      : <p>{today?.rest ? (ar ? 'النهارده راحة.' : 'Today is a rest day.') : root ? (ar ? `أول حاجة تستاهل وقتك: ${root.concept.name.ar}.` : `First thing worth your time: ${root.concept.name.en}.`) : (ar ? '12 سؤالًا يعرّفوك أول مفهوم محتاج شغل.' : 'Twelve questions show the first topic that needs work.')}</p>}
    <div className="exam-actions">{!state.attempts.length ? <Link className="btn btn-primary" to="/exam">{ar ? 'ابدأ التشخيص' : 'Start the diagnostic'}</Link> : root ? <Link className="btn btn-primary" to={`/exam/practice/${root.concept.id}`}>{ar ? 'اشتغل على نقطة البداية' : 'Work on the starting point'}</Link> : null}
      {!plan && <Link className="btn" to="/exam/plan">{ar ? 'اعمل خطة' : 'Make a plan'}</Link>}
      {mistakes > 0 && <Link className="btn" to="/exam/mistakes">{ar ? `كراسة الأخطاء (${mistakes})` : `Mistake notebook (${mistakes})`}</Link>}</div>
  </div></section>;
}
