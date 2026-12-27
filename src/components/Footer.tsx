import { Link } from 'react-router-dom';
import Brand from '@/components/brand/Brand';

export default function Footer({ language }: { language: 'ar' | 'en' }) {
  const ar = language === 'ar';
  const groups: Array<{ title: string; links: Array<[label: string, to: string]> }> = [
    { title: ar ? 'المذاكرة' : 'Study', links: [[ar ? 'التشخيص والتدريب' : 'Diagnose & practise', "/exam"], [ar ? 'امتحان تجريبي' : 'Mock exam', "/exam/mock"], [ar ? 'خطة المذاكرة' : 'Study plan', "/exam/plan"], [ar ? 'مسارات المهارات' : 'Skill paths', "/courses"], [ar ? 'مصادر رسمية' : 'Official sources', "/resources"]] },
    { title: ar ? 'تختة' : 'Takhta', links: [[ar ? 'عن تختة' : 'About', "/about"], [ar ? 'كيف تعمل' : 'How it works', "/how-it-works"], [ar ? 'الأسعار' : 'Pricing', "/pricing"], [ar ? 'ما قسناه وما لم نقسه' : 'What we have measured', "/evidence"], [ar ? 'للمدرس: ورقة امتحان' : 'For teachers: exam paper', "/exam/paper"], [ar ? 'للمدرس: مراجعة الأسئلة' : 'For teachers: review questions', "/exam/bank"], [ar ? 'الدعم' : 'Support', "/support"]] },
    { title: ar ? 'الثقة' : 'Trust', links: [[ar ? 'مركز الثقة' : 'Trust Center', "/trust"], [ar ? 'الخصوصية' : 'Privacy', "/privacy"], [ar ? 'شروط الاستخدام' : 'Terms', "/terms"], [ar ? 'سياسة الذكاء الاصطناعي' : 'AI policy', "/ai-policy"], [ar ? 'الشارات والشهادات' : 'Credentials', "/credentials-policy"]] },
  ];
  return <footer className="bg-[var(--band)] pb-24 text-[#cbd4f2] sm:pb-0">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:px-8 xl:grid-cols-[1.3fr_.8fr_.8fr_.8fr]">
      <div><Link to="/" className="inline-flex rounded-lg"><Brand language={language} onDark /></Link>
        <p className="mt-5 max-w-sm leading-8">{ar ? 'تحضير للثانوية العامة والبكالوريا المصرية، بيبدأ من الغلطة مش من أول الكتاب. معمول في القاهرة.' : 'Exam preparation for Thanaweya Amma and the Egyptian Baccalaureate that starts from the mistake. Made in Cairo.'}</p></div>
      {groups.map((group) => <div key={group.title}><h2 className="font-bold text-white">{group.title}</h2><ul className="mt-2">{group.links.map(([text, to]) => <li key={to}><Link to={to} className="inline-flex min-h-11 items-center hover:text-white hover:underline hover:underline-offset-4">{text}</Link></li>)}</ul></div>)}
    </div>
    <div className="border-t border-white/15"><p className="mx-auto max-w-7xl px-4 py-5 text-sm leading-7 sm:px-6 lg:px-8">{ar ? `© ${new Date().getFullYear()} تختة. غير تابعة لوزارة التربية والتعليم ولا لأي جهة امتحانات. المحتوى الخارجي ملك أصحابه.` : `© ${new Date().getFullYear()} Takhta. Not affiliated with the Ministry of Education or any examining body. External content belongs to its owners.`}</p></div>
  </footer>;
}
