import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChoiceCard, EssayMarks } from '@/components/exam/QuestionCard';
import MathText from '@/components/exam/MathText';
import { templateById, templates } from '@/exam/bank';
import { concepts, conceptsOf, conceptById, subjects } from '@/exam/concepts';
import { publicPlans } from '@/config/plans';
import type { Lang, SubjectId } from '@/exam/types';

const faqs = [
  { ar: ['محتاج حساب عشان أبدأ؟', 'لا. التشخيص والتدريب والامتحان التجريبي شغالين من غير حساب، وتقدمك بيتحفظ على جهازك. لو عملت حساب، بيتنقل معاك لأي جهاز.'], en: ['Do I need an account to start?', 'No. The diagnostic, practice, and mock exam work without one, and progress stays on your device. With an account it follows you to any device.'] },
  { ar: ['هل دي أسئلة الوزارة؟', 'لا. الأسئلة أصلية من إعداد تختة. تختة مش تابعة لوزارة التربية والتعليم، والمرجع دائمًا الكتاب المدرسي والنماذج الاسترشادية.'], en: ['Are these Ministry questions?', 'No. They are original to Takhta, which is not affiliated with the Ministry of Education. Your textbook and the official sample papers are the reference.'] },
  { ar: ['بتغطي المنهج كله؟', 'لسه لا. حاليًا بنغطي أساسيات الفيزياء والكيمياء والأحياء والرياضيات البحتة والتطبيقية. خريطة كل مادة بتوضح الموجود بالظبط.'], en: ['Is the full syllabus covered?', 'Not yet. Today it covers the core of physics, chemistry, biology, and pure and applied mathematics. Each subject map shows exactly what is there.'] },
  { ar: ['نسبة الاستعداد دي درجتي المتوقعة؟', 'لا. ده تقدير لإتقانك للمفاهيم اللي اتقاست، وبنعرضه كمدى مش رقم واحد لأن القياس له حدود.'], en: ['Is readiness my predicted grade?', 'No. It estimates mastery of the topics measured so far, shown as a range because any measurement has limits.'] },
];

export default function Home({ language }: { language: Lang }) {
  const ar = language === 'ar';
  const [demoSeed, setDemoSeed] = useState(4);
  const demo = useMemo(() => templateById.get('ohm-stretch')!.build(demoSeed), [demoSeed]);
  const [demoDone, setDemoDone] = useState(false);
  const essay = useMemo(() => templateById.get('induced-flip')!.build(6), []);
  // A real marked answer: flux is right, the reversal is missed, the last line follows from it.
  const essayAnswers = useMemo(() => {
    const steps = essay.essay!.filter((step) => step.kind === 'num');
    const [phi, , emf] = steps.map((step) => (step.kind === 'num' ? step.value : 0));
    return [String(phi), String(phi), String(emf / 2)];
  }, [essay]);
  const chain = ['ohm', 'circuits', 'magnetism', 'ac'].map((id) => conceptById.get(id)!);

  return <main className="home">
    <section className="home-hero"><div className="home-wrap">
      <div>
        <h1>{ar ? <>مكانك في<br /><span className="marker">أول تختة.</span></> : <>Your seat is in<br /><span className="marker">the front row.</span></>}</h1>
        <p className="home-lead">{ar ? 'تختة بتجهّزك للثانوية العامة والبكالوريا المصرية: بتلاقي أنهي خطوة وقعت فيها، وتدرّبك عليها لحد ما تثبت.' : 'Takhta prepares you for Thanaweya Amma and the Egyptian Baccalaureate. It finds the exact step where you went wrong, then trains you on it until it holds.'}</p>
        <div className="exam-actions"><Link className="btn btn-primary btn-lg" to="/exam">{ar ? 'ابدأ التشخيص مجانًا' : 'Start the free diagnostic'}</Link><Link className="btn btn-lg" to="/exam/mock">{ar ? 'امتحان تجريبي' : 'Take a mock exam'}</Link></div>
        <p className="home-note">{ar ? 'من غير حساب، ومن غير بطاقة.' : 'No account. No card.'}</p>
      </div>
      <div>
        <ChoiceCard key={demo.id} question={demo} lang={language} marker="1" onDone={() => setDemoDone(true)} />
        {demoDone && <button type="button" className="btn exam-next" onClick={() => { setDemoSeed((seed) => seed + 1); setDemoDone(false); }}>{ar ? 'نفس الفكرة بأرقام تانية' : 'Same idea, new numbers'}</button>}
      </div>
    </div></section>

    <section><div className="home-wrap home-split">
      <div>
        <h2>{ar ? 'المقالي بيتصحح خطوة خطوة' : 'Written answers, marked line by line'}</h2>
        <p>{ar ? 'الصحف المصرية نشرت في ديسمبر 2026 إن المقالي هيبقى نص امتحان 2027. عشان كده كل خطوة عندنا عليها درجة. ولو غلطت في سطر وكمّلت صح عليه، بتاخد درجة اللي بعده زي ما المصحح بيعمل.' : 'In December 2026 the Egyptian press reported that written questions will be half of the 2027 exam. So every step here earns marks, and if you slip on one line but carry on correctly from it, the next line still counts.'}</p>
        <p style={{ marginTop: '1rem' }}><Link className="text-link" to="/exam/practice/induction">{ar ? 'جرّب سؤالًا مقاليًا' : 'Try a written question'}</Link></p>
      </div>
      <article className="sheet"><span className="sheet-margin" aria-hidden="true">2</span><div className="sheet-body"><p className="exam-kind">{ar ? 'مثال على ورقة مصححة' : 'A sample marked answer'}</p><h3 className="exam-stem"><MathText text={essay.stem} lang={language} /></h3><EssayMarks question={essay} lang={language} answers={essayAnswers} /></div></article>
    </div></section>

    <section className="home-band"><div className="home-wrap">
      <h2>{ar ? 'الغلطة في درس، والسبب في درس قبله' : 'The mistake is in one lesson. The cause is in an earlier one.'}</h2>
      <p>{ar ? 'لو التيار المتردد واقف معاك، ممكن يكون السبب قانون أوم. تختة بترجع في سلسلة المفاهيم لحد أول حلقة ضعيفة، وتبدأ منها.' : 'If AC circuits will not click, the cause may be Ohm’s law. Takhta walks back along the chain to the first weak link and starts there.'}</p>
      <ol className="chain">{chain.map((concept, index) => <li key={concept.id} className={index === 0 ? 'is-root' : ''}><strong>{concept.name[language]}</strong><span>{index === 0 ? (ar ? 'السبب: ابدأ من هنا' : 'The cause: start here') : index === chain.length - 1 ? (ar ? 'هنا ظهرت المشكلة' : 'Where it showed up') : (ar ? 'اتأثر بيها' : 'Affected by it')}</span></li>)}</ol>
    </div></section>

    <section><div className="home-wrap">
      <h2>{ar ? 'الموجود دلوقتي' : 'What is there today'}</h2>
      <p>{ar ? `${concepts.length} مفهومًا و${templates.length} نموذج سؤال. الأسئلة الحسابية بتتولد بأرقام جديدة كل مرة، وكل اختيار غلط مربوط بغلطة تفكير معروفة.` : `${concepts.length} topics and ${templates.length} question models. Numerical questions get new numbers every time, and every wrong option is tied to a known thinking error.`}</p>
      <table className="subject-table"><tbody>{(Object.keys(subjects) as SubjectId[]).map((id) => <tr key={id}><th scope="row"><Link className="text-link" to={`/exam?subject=${id}`}>{subjects[id][language]}</Link></th><td>{conceptsOf(id).map((concept) => concept.name[language]).join(ar ? '، ' : ', ')}</td></tr>)}</tbody></table>
    </div></section>

    <section style={{ background: 'var(--panel)', borderBlock: '1px solid var(--border)' }}><div className="home-wrap">
      <h2>{ar ? 'مش للطالب لوحده' : 'Not only for students'}</h2>
      <div className="who">
        <div><h3>{ar ? 'لولي الأمر' : 'For parents'}</h3><p>{ar ? 'تقرير أسبوعي قصير بيتبعت واتساب: ذاكر كام يوم، واقف فين، ويبدأ منين. من غير ما تشوف محادثاته.' : 'A short weekly WhatsApp report: study days, where they are stuck, and where to start. Private chats stay private.'}</p><Link className="text-link" to="/exam/report">{ar ? 'شوف شكل التقرير' : 'See the report'}</Link></div>
        <div><h3>{ar ? 'للمدرس والسنتر' : 'For teachers and centres'}</h3><p>{ar ? 'ورقة امتحان جاهزة للطباعة بنماذج أ وب وج ود ونموذج إجابة، وفصول بتوضح الغلطة المشتركة من غير أسماء.' : 'Printable exam papers in up to four versions with an answer key, and classes that show shared mistakes without names.'}</p><Link className="text-link" to="/exam/paper">{ar ? 'اعمل ورقة امتحان' : 'Make an exam paper'}</Link></div>
        <div><h3>{ar ? 'للمذاكرة بمصادرك' : 'With your own material'}</h3><p>{ar ? 'ارفع ملفاتك واسأل المعلّم الذكي منها. الملف بيتقرأ على جهازك، والإجابة بتشاور على الجزء اللي اعتمدت عليه.' : 'Add your files and ask the AI tutor about them. Files are read on your device, and answers point to the passage they used.'}</p><Link className="text-link" to="/tutor">{ar ? 'اسأل المعلّم' : 'Ask the tutor'}</Link></div>
      </div>
    </div></section>

    <section><div className="home-wrap home-split">
      <div><h2>{ar ? 'السعر' : 'Pricing'}</h2><p>{ar ? 'التشخيص والتدريب والامتحان التجريبي والخطة مجانية. خطة بلس للمعلّم الذكي وخزانة الملفات، وكل مزاياها مفتوحة حاليًا في فترة الإطلاق.' : 'The diagnostic, practice, mock exams, and plan are free. Plus adds the AI tutor and file vault, and everything in it is open during launch.'}</p><p style={{ marginTop: '1rem' }}><Link className="text-link" to="/pricing">{ar ? 'تفاصيل الخطط' : 'Plan details'}</Link></p></div>
      <table className="subject-table" style={{ marginTop: 0 }}><tbody>{publicPlans.map((plan) => <tr key={plan.code}><th scope="row">{plan.name[language]}</th><td><strong><bdi>{plan.priceEgp}</bdi> {ar ? 'جنيه' : 'EGP'}</strong> {plan.billingPeriod === 'month' ? (ar ? 'في الشهر' : 'a month') : plan.billingPeriod === 'year' ? (ar ? 'في السنة' : 'a year') : (ar ? 'دائمًا' : 'always')}</td></tr>)}</tbody></table>
    </div></section>

    <section style={{ paddingTop: 0 }}><div className="home-wrap home-faq">
      <h2 style={{ marginBottom: '1.5rem' }}>{ar ? 'أسئلة بتتسأل' : 'Common questions'}</h2>
      {faqs.map((faq) => <details key={faq.en[0]}><summary>{faq[language][0]}</summary><p>{faq[language][1]}</p></details>)}
    </div></section>
  </main>;
}
