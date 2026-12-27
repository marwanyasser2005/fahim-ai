import { Link } from 'react-router-dom';
import type { Language } from '@/App';
import evaluationReport from '@/data/evaluationReport.json';
import { templates } from '@/exam/bank';
import { concepts } from '@/exam/concepts';

const essays = templates.filter((template) => template.hasEssay).length;

const checked = [
  { ar: `${templates.length} نموذج سؤال في ${concepts.length} مفهومًا: كل نموذج بيتولد 150 مرة في كل فحص، ولازم يطلع له إجابة صحيحة واحدة وثلاث غلطات مختلفة لها أسماء.`, en: `${templates.length} question models across ${concepts.length} topics: each is generated 150 times per test run and must have one key and three distinct, named errors.` },
  { ar: `${essays} نموذج مقالي: الإجابة المثالية لازم تاخد الدرجة كاملة، والغلطة الواحدة ما تخصمش درجة الخطوات اللي بعدها.`, en: `${essays} written models: a perfect answer must earn full marks, and one early slip must not cost the later steps.` },
  { ar: 'التشخيص اتجرب على طلاب محاكاة بمستويات معروفة، وبيرتبهم صح: ضعيف ثم متوسط ثم قوي.', en: 'The diagnostic was run on simulated learners of known ability and ranks them correctly: low, middle, high.' },
  { ar: `${evaluationReport.passed} من ${evaluationReport.total} ضوابط حماية للمنتج بتتفحص تلقائيًا قبل كل إصدار.`, en: `${evaluationReport.passed} of ${evaluationReport.total} product safeguards are checked automatically before each release.` },
];
const unmeasured = [
  { ar: 'أثر تختة على درجات الطلاب: غير مقاس على طلاب حقيقيين بعد.', en: 'Effect on grades: not yet measured with real learners.' },
  { ar: 'معايرة صعوبة الأسئلة: تقديرية، ومحتاجة إجابات مئات الطلاب.', en: 'Question difficulty: judged by the authors; calibration needs answers from hundreds of students.' },
  { ar: 'مراجعة المحتوى من مدرسين مصريين متخصصين: لم تتم بعد.', en: 'Content review by specialist Egyptian teachers: not done yet.' },
  { ar: 'لا يوجد اعتماد من وزارة أو جامعة أو شراكة مع مدرسة.', en: 'No accreditation from any ministry or university, and no school partnership.' },
];

export default function EvidenceRoom({ language }: { language: Language }) {
  const ar = language === 'ar';
  return <main className="exam-page exam-narrow">
    <h1>{ar ? 'ما قسناه وما لم نقسه' : 'What we have measured, and what we have not'}</h1>
    <p>{ar ? 'فيه فرق بين منتج بيشتغل صح ومنتج ثبت إنه بيحسّن الدرجات. الأول نقدر نثبته دلوقتي، والتاني محتاج طلابًا حقيقيين.' : 'A product that works correctly is not the same as one proven to raise grades. We can show the first today. The second needs real students.'}</p>
    <section><h2>{ar ? 'مفحوص' : 'Checked'}</h2><ul className="fact-list is-checked">{checked.map((item) => <li key={item.en}>{item[language]}</li>)}</ul></section>
    <section><h2>{ar ? 'لم يُقَس بعد' : 'Not measured yet'}</h2><ul className="fact-list">{unmeasured.map((item) => <li key={item.en}>{item[language]}</li>)}</ul></section>
    <section><h2>{ar ? 'لو أنت مدرس' : 'If you teach'}</h2><p>{ar ? 'غرفة المعلم فيها قياس قبلي وبعدي لفصلك، ومش بتعرض متوسطًا قبل ما يكتمل عدد كافي من الطلاب.' : 'The teacher room supports a before-and-after measurement for your class, and shows no average until enough students complete it.'}</p>
      <div className="exam-actions"><Link className="btn btn-primary" to="/teacher">{ar ? 'افتح غرفة المعلم' : 'Open the teacher room'}</Link><Link className="btn" to="/ai-quality">{ar ? 'جودة ردود الذكاء الاصطناعي' : 'AI answer quality'}</Link></div></section>
  </main>;
}
