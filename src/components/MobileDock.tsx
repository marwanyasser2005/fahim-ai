import { Link, useLocation } from 'react-router-dom';
import { ClipboardCheck, FileText } from 'lucide-react';
import type { Language } from '@/App';
import { label, productNav } from '@/lib/appNavigation';

/** Thumb-reach navigation inside the learning tools. Exam practice sits in the middle. */
export default function MobileDock({ language, hidden }: { language: Language; hidden: boolean }) {
  const location = useLocation();
  if (hidden) return null;
  const entry = (to: string) => { const found = productNav.find((item) => item.to === to)!; return { to, text: label(found, language), icon: found.icon }; };
  const items = [
    entry('/dashboard'),
    entry('/exam/plan'),
    { to: '/exam', text: language === 'ar' ? 'تدرّب' : 'Practise', icon: ClipboardCheck, primary: true },
    { to: '/exam/mock', text: language === 'ar' ? 'امتحان' : 'Mock', icon: FileText },
    entry('/tutor'),
  ];
  return <nav className="mobile-dock" aria-label={language === 'ar' ? 'التنقل السريع' : 'Quick navigation'}>{items.map((item) => {
    const active = location.pathname === item.to;
    return <Link key={item.to} to={item.to} aria-current={active ? 'page' : undefined} className={`${'primary' in item ? 'mobile-dock-primary' : ''} ${active ? 'mobile-dock-active' : ''}`}><item.icon className="h-5 w-5" aria-hidden="true" focusable="false" /><span>{item.text}</span></Link>;
  })}</nav>;
}
