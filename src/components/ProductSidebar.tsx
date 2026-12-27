import { Link, NavLink } from 'react-router-dom';
import { BadgeCheck, Headphones, LogIn, LogOut, Settings } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useProfileRole } from '@/hooks/useProfileRole';
import Brand from '@/components/brand/Brand';
import { hint, label, productNav } from '@/lib/appNavigation';

export default function ProductSidebar({ language }: { language: 'ar' | 'en' }) {
  const { user, isGuest, signOut } = useAuth();
  const { isStaff, isAdmin } = useProfileRole();
  const ar = language === 'ar';
  const items = productNav.filter((entry) => entry.role === 'all' || isStaff);
  const name = String(user?.user_metadata?.full_name || user?.email || '');
  return <aside className="product-sidebar">
    <Link to="/" className="sidebar-brand"><Brand language={language} /></Link>
    <nav aria-label={ar ? 'أدوات المذاكرة' : 'Study tools'}>
      {items.map((entry) => <NavLink key={entry.to} to={entry.to} end title={hint(entry, language)} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}><entry.icon size={19} />{label(entry, language)}</NavLink>)}
      {isAdmin && <NavLink to="/admin" className="sidebar-link"><Settings size={19} />{ar ? 'الإدارة' : 'Admin'}</NavLink>}
    </nav>
    <footer>
      <Link to="/certificates" className="sidebar-link"><BadgeCheck size={18} />{ar ? 'شهاداتي' : 'Certificates'}</Link>
      <Link to="/support" className="sidebar-link"><Headphones size={18} />{ar ? 'المساعدة' : 'Support'}</Link>
      {isGuest
        ? <div className="sidebar-guest"><p>{ar ? 'تقدمك محفوظ على الجهاز ده بس.' : 'Your progress is on this device only.'}</p><Link to="/register" className="btn"><LogIn aria-hidden="true" />{ar ? 'احفظه في حساب' : 'Save it to an account'}</Link></div>
        : <div className="sidebar-account"><span>{name.slice(0, 1)}</span><div><Link to="/profile"><strong>{name}</strong></Link><small>{ar ? 'حسابي' : 'My account'}</small></div><button type="button" onClick={() => void signOut()} aria-label={ar ? 'تسجيل الخروج' : 'Sign out'}><LogOut size={18} /></button></div>}
    </footer>
  </aside>;
}
