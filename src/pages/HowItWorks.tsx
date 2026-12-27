import { Link } from 'react-router-dom';

const steps = [
  { ar: ['12 سؤالًا يعرفوا أنت واقف فين', 'كل سؤال بيتحدد على إجابتك اللي قبله. لو غلطت في التيار المتردد، السؤال الجاي بينزل للحث أو الدوائر علشان نعرف الغلطة جاية منين.'], en: ['Twelve questions that locate you', 'Each question depends on your last answer. Miss one on AC circuits and the next drops to induction or resistor networks to see where the error comes from.'] },
  { ar: ['كل اختيار غلط له اسم', 'الاختيارات الغلط مش عشوائية. كل واحد هو الناتج اللي بيطلع لو نسيت تحوّل الوحدة، أو قلبت النسبة، أو أهملت المقاومة الداخلية. فأول ما تختار، بنعرف إيه اللي حصل.'], en: ['Every wrong option has a name', 'Wrong options are not random. Each is the exact result of forgetting a unit, flipping a ratio, or ignoring internal resistance. The moment you choose, we know what happened.'] },
  { ar: ['نبدأ من أول حلقة ضعيفة', 'المفاهيم متوصلة ببعض. لو الأساس ضعيف، بنبدأ بيه قبل الدرس اللي ظهرت فيه المشكلة.'], en: ['Work starts at the first weak link', 'Topics are connected. If a foundation is weak, you start there, before the lesson where the problem appeared.'] },
  { ar: ['تدريب بأرقام جديدة ومقالي بخطوات', 'نفس الفكرة بترجع بأرقام مختلفة لحد ما تثبت. وفي المقالي كل سطر عليه درجة، والغلطة الواحدة ما بتضيعش باقي الحل.'], en: ['Practice with new numbers and written steps', 'The same idea returns with different numbers until it holds. In written answers each line earns marks, and one slip does not cost you the rest.'] },
  { ar: ['مراجعة قبل ما تنسى', 'موعد المراجعة بيتحسب من أدائك بخوارزمية FSRS مفتوحة المصدر. كل ما تفتكر أحسن، المسافة تطول.'], en: ['Review before you forget', 'Review dates come from your own results, using the open-source FSRS algorithm. The better you recall, the longer the gap.'] },
];

export default function HowItWorks({ language }: { language: 'ar' | 'en' }) {
  const ar = language === 'ar';
  return <main className="exam-page exam-narrow">
    <h1>{ar ? 'كيف تعمل تختة' : 'How Takhta works'}</h1>
    <p>{ar ? 'التشخيص والتصحيح والخطة قواعد وحسابات ثابتة، مش ذكاء اصطناعي. نفس الإجابة بتاخد نفس الدرجة كل مرة. الذكاء الاصطناعي موجود في «اسأل المعلّم» للشرح والمناقشة، ومصادره ظاهرة.' : 'Diagnosis, marking, and planning are fixed rules and arithmetic, not AI: the same answer always gets the same mark. AI is used in “Ask the tutor”, for explanation and discussion, with its sources shown.'}</p>
    <ol className="how-steps">{steps.map((step, index) => <li key={step.en[0]}><span aria-hidden="true">{index + 1}</span><div><h2>{step[language][0]}</h2><p>{step[language][1]}</p></div></li>)}</ol>
    <h2>{ar ? 'حدود لازم تعرفها' : 'Limits worth knowing'}</h2>
    <p>{ar ? 'صعوبة الأسئلة متقدّرة بخبرة إعدادها ولسه ما اتعايرتش على إجابات طلاب حقيقيين. ونسبة الاستعداد تقدير تدريبي، مش توقع لدرجتك. والمرجع دائمًا كتاب الوزارة ونماذجها.' : 'Question difficulty is set by judgement and has not been calibrated on real students yet. Readiness is a practice estimate, not a predicted grade. The Ministry’s textbook and sample papers remain the reference.'}</p>
    <div className="exam-actions"><Link className="btn btn-primary" to="/exam">{ar ? 'ابدأ التشخيص' : 'Start the diagnostic'}</Link><Link className="btn" to="/evidence">{ar ? 'ما قسناه وما لم نقسه' : 'What we have measured'}</Link></div>
  </main>;
}
