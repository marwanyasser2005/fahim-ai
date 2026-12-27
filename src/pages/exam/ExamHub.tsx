import { Link, useSearchParams } from 'react-router-dom';
import { BookX, ClipboardList, FileText, Send, Stethoscope } from 'lucide-react';
import MathText from '@/components/exam/MathText';
import ReadinessBar from '@/components/exam/ReadinessBar';
import { bandOf, masteryMap, readiness, rootCauses, type Band } from '@/exam/engine';
import { conceptsOf, subjectIds, subjects } from '@/exam/concepts';
import { slips } from '@/exam/slips';
import { dueConcepts, daysUntil } from '@/exam/plan';
import { useExam } from '@/exam/useExam';
import type { Lang, SubjectId } from '@/exam/types';

const bandText: Record<Band, { ar: string; en: string }> = {
  unseen: { ar: 'لم يُقَس', en: 'Not measured' }, weak: { ar: 'محتاج شغل', en: 'Needs work' }, growing: { ar: 'بيتحسن', en: 'Improving' }, solid: { ar: 'ثابت', en: 'Solid' },
};

export default function ExamHub({ language }: { language: Lang }) {
  const ar = language === 'ar';
  const { state } = useExam();
  const [params, setParams] = useSearchParams();
  const requested = params.get('subject') as SubjectId | null;
  const subject = requested && subjectIds.includes(requested) ? requested : subjectIds[0];
  const map = masteryMap(subject, state.attempts);
  const roots = rootCauses(subject, state.attempts).slice(0, 3);
  const due = dueConcepts(state.attempts).slice(0, 4);
  const left = state.plan ? daysUntil(state.plan.examDate) : null;

  return <main className="exam-page">
    <header className="exam-head">
      <div>
        <h1>{ar ? 'استعد للامتحان' : 'Exam prep'}</h1>
        <p>{ar ? 'اعرف أول مفهوم موقّف باقي المنهج، واشتغل عليه.' : 'Find the first topic holding back the rest, and work on it.'}</p>
      </div>
      {left !== null && left > 0 && <p className="exam-count"><strong>{left}</strong><span>{ar ? 'يوم على الامتحان' : 'days to the exam'}</span></p>}
    </header>

    <nav className="exam-tabs" aria-label={ar ? 'المواد' : 'Subjects'}>
      {subjectIds.map((id) => <button key={id} type="button" aria-pressed={id === subject} onClick={() => setParams({ subject: id }, { replace: true })}>{subjects[id][language]}</button>)}
    </nav>

    <section className="sheet exam-status">
      <span className="sheet-margin" aria-hidden="true" />
      <div className="sheet-body">
        <ReadinessBar value={readiness(subject, state.attempts)} lang={language} />
        <div className="exam-actions">
          <Link className="btn btn-primary" to={`/exam/diagnose/${subject}`}><Stethoscope aria-hidden="true" />{map.size && [...map.values()].some((item) => item.attempts) ? (ar ? 'أعد التشخيص' : 'Diagnose again') : (ar ? 'ابدأ التشخيص: 12 سؤالًا' : 'Start the diagnostic: 12 questions')}</Link>
          <Link className="btn" to={`/exam/mock?subject=${subject}`}><FileText aria-hidden="true" />{ar ? 'امتحان تجريبي' : 'Mock exam'}</Link>
          <Link className="btn" to="/exam/plan"><ClipboardList aria-hidden="true" />{ar ? 'خطة المذاكرة' : 'Study plan'}</Link>
          {state.attempts.length > 0 && <Link className="btn" to="/exam/mistakes"><BookX aria-hidden="true" />{ar ? 'كراسة الأخطاء' : 'Mistake notebook'}</Link>}
          <Link className="btn" to="/exam/report"><Send aria-hidden="true" />{ar ? 'تقرير لولي الأمر' : 'Report for a parent'}</Link>
        </div>
      </div>
    </section>

    {roots.length > 0 && <section>
      <h2>{ar ? 'ابدأ من هنا' : 'Start here'}</h2>
      <ul className="root-list">{roots.map((root) => <li key={root.concept.id}>
        <div><h3>{root.concept.name[language]}</h3>
          {root.blocks.length > 0 && <p>{ar ? 'ضعفه بيأثر على: ' : 'Weakness here affects: '}{root.blocks.map((concept) => concept.name[language]).join(ar ? '، ' : ', ')}</p>}
          {root.mastery.topSlip && <p className="root-slip">{ar ? 'الغلطة المتكررة: ' : 'Recurring mistake: '}{slips[root.mastery.topSlip].name[language]}</p>}
        </div>
        <Link className="btn btn-primary" to={`/exam/practice/${root.concept.id}`}>{ar ? 'اشتغل عليه' : 'Work on it'}</Link>
      </li>)}</ul>
    </section>}

    {due.length > 0 && <section>
      <h2>{ar ? 'موعد مراجعتها النهارده' : 'Due for review today'}</h2>
      <ul className="due-list">{due.map((concept) => <li key={concept.id}><Link to={`/exam/practice/${concept.id}`}>{concept.name[language]}<small>{subjects[concept.subject][language]}</small></Link></li>)}</ul>
    </section>}

    <section>
      <h2>{ar ? `مفاهيم ${subjects[subject].ar}` : `${subjects[subject].en} topics`}</h2>
      <ul className="concept-list">{conceptsOf(subject).map((concept) => {
        const mastery = map.get(concept.id)!; const band = bandOf(mastery);
        return <li key={concept.id}><Link to={`/exam/practice/${concept.id}`}>
          <span className="concept-name">{concept.name[language]}{concept.prereqs.length > 0 && <small>{ar ? 'مبني على: ' : 'Builds on: '}{concept.prereqs.map((id) => conceptsOf(subject).find((item) => item.id === id)!.name[language]).join(ar ? '، ' : ', ')}</small>}</span>
          <span className="concept-rule"><MathText text={concept.rule} lang={language} /></span>
          <span className={`band band-${band}`}><i style={{ width: `${mastery.attempts ? Math.round(mastery.value * 100) : 0}%` }} /><b>{bandText[band][language]}</b></span>
        </Link></li>;
      })}</ul>
      <p className="exam-fineprint">{ar ? 'الأسئلة أصلية من إعداد تختة وليست من امتحانات الوزارة. قارن المفاهيم دائمًا بفهرس كتابك المدرسي، فالمحتوى يغطي أساسيات هذه المواد ولا يغطي المنهج كله بعد.' : 'Questions are original to Takhta, not Ministry papers. Always check topics against your textbook’s contents: this covers the core of each subject, not the full syllabus yet.'}</p>
    </section>
  </main>;
}
