import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { conceptById, subjects } from '@/exam/concepts';
import { slips } from '@/exam/slips';
import { loadClassSignal, type ClassExamSignal as Signal } from '@/exam/classShare';
import type { Lang } from '@/exam/types';

export default function ClassExamSignal({ classId, language }: { classId: string; language: Lang }) {
  const ar = language === 'ar';
  const [signal, setSignal] = useState<Signal | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { let active = true; loadClassSignal(classId).then((data) => { if (active) setSignal(data); }).catch(() => { if (active) setFailed(true); }); return () => { active = false; }; }, [classId]);
  const topics = (signal?.topics ?? []).filter((topic) => conceptById.has(topic.concept)).slice(0, 8);
  return <section className="class-exam">
    <h3>{ar ? 'تدريب الامتحان' : 'Exam practice'}</h3>
    {failed ? <p>{ar ? 'تعذّر تحميل البيانات.' : 'Could not load this.'}</p>
      : !signal ? <p>{ar ? 'جاري التحميل…' : 'Loading…'}</p>
      : <><p>{ar ? `${signal.sharing} طالب فاتح المشاركة. الأرقام بتظهر من 3 طلاب فأكتر.` : `${signal.sharing} students share with this class. Numbers appear from three students up.`}</p>
        {topics.length > 0 && <table><thead><tr><th>{ar ? 'المفهوم' : 'Topic'}</th><th>{ar ? 'محتاجين شغل' : 'Need work'}</th><th>{ar ? 'الغلطة المشتركة' : 'Shared mistake'}</th></tr></thead><tbody>{topics.map((topic) => { const concept = conceptById.get(topic.concept)!; return <tr key={topic.concept}><td>{concept.name[language]}<small>{subjects[concept.subject][language]}</small></td><td>{topic.weak === null ? (ar ? 'أقل من 3' : 'Fewer than 3') : <bdi>{topic.weak} {ar ? 'من' : 'of'} {topic.learners}</bdi>}</td><td>{topic.slip && slips[topic.slip] ? slips[topic.slip].name[language] : '—'}</td></tr>; })}</tbody></table>}</>}
    <Link className="btn" to="/exam/paper">{ar ? 'اعمل ورقة امتحان' : 'Make an exam paper'}</Link>
  </section>;
}
