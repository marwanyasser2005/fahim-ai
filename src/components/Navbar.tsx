import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Archive, BadgeCheck, ChevronDown, CircleUserRound, Globe2, Headphones, Laptop, LogIn, LogOut, Menu, Moon, Sun, Wifi, WifiOff, X } from 'lucide-react';
import type { Language, Theme } from '@/App';
import { useAuth } from '@/contexts/AuthContext';
import { useProfileRole } from '@/hooks/useProfileRole';
import CommandPalette from '@/components/CommandPalette';
import Brand from '@/components/brand/Brand';
import { hint, label, productNav, publicNav } from '@/lib/appNavigation';

interface NavbarProps {
  language: Language;
  setLanguage: (language: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  lowBandwidth: boolean;
  setLowBandwidth: (value: boolean) => void;
  /** Inside the learning tools the sidebar carries navigation on wide screens. */
  product: boolean;
}

const copy = {
  ar: { nav: 'التنقل الرئيسي', login: 'دخول', start: 'ابدأ التشخيص', account: 'حسابي', certificates: 'شهاداتي', vault: 'ملفاتي', support: 'الدعم', signOut: 'خروج', menu: 'القائمة', theme: 'تغيير المظهر', data: 'وضع البيانات الخفيفة', language: 'Switch language to English' },
  en: { nav: 'Main navigation', login: 'Sign in', start: 'Start the diagnostic', account: 'My account', certificates: 'Certificates', vault: 'My files', support: 'Support', signOut: 'Sign out', menu: 'Menu', theme: 'Change theme', data: 'Low-data mode', language: 'تغيير اللغة إلى العربية' },
} as const;

export default function Navbar({ language, setLanguage, theme, setTheme, lowBandwidth, setLowBandwidth, product }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const { isGuest, signOut } = useAuth();
  const { isStaff } = useProfileRole();
  const t = copy[language];
  const items = (product ? productNav : publicNav).filter((entry) => entry.role === 'all' || isStaff);
  const cycleTheme = () => {
    if (theme === 'system') setTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'light' : 'dark');
    else setTheme(theme === 'light' ? 'dark' : 'system');
  };
  const linkClass = ({ isActive }: { isActive: boolean }) => `inline-flex min-h-11 items-center rounded-lg px-3 text-[.95rem] font-medium transition-colors hover:bg-[var(--soft)] hover:text-[var(--text)] ${isActive ? 'text-[var(--text)] underline decoration-2 underline-offset-8' : 'text-[var(--muted)]'}`;
  const menuLink = 'flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--soft)]';
  const close = () => setOpen(false);

  return <header className="tk-navigation sticky top-0 z-50">
    <nav className="mx-auto flex h-[var(--nav-height)] min-w-0 max-w-[90rem] items-center gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8" aria-label={t.nav}>
      <Link to="/" className="shrink-0 rounded-lg" onClick={close}><Brand language={language} /></Link>
      {!product && <div className="ms-6 hidden items-center lg:flex">{items.slice(0, 5).map((item) => <NavLink key={item.to} to={item.to} end className={linkClass}>{label(item, language)}</NavLink>)}</div>}
      {product && <div className="ms-auto hidden xl:block"><CommandPalette language={language} theme={theme} setTheme={setTheme} /></div>}
      <div className={`flex items-center gap-1.5 ${product ? 'ms-auto xl:ms-0' : 'ms-auto'}`}>
        <button type="button" onClick={() => setLowBandwidth(!lowBandwidth)} className="icon-button hidden sm:grid" aria-pressed={lowBandwidth} aria-label={t.data} title={t.data}>{lowBandwidth ? <WifiOff className="h-4 w-4" /> : <Wifi className="h-4 w-4" />}</button>
        <button type="button" onClick={cycleTheme} className="icon-button" aria-label={t.theme} title={t.theme}>{theme === 'dark' ? <Moon className="h-4 w-4" /> : theme === 'light' ? <Sun className="h-4 w-4" /> : <Laptop className="h-4 w-4" />}</button>
        <button type="button" aria-label={t.language} onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')} className="inline-flex h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-bold text-[var(--text)] hover:bg-[var(--soft)]"><Globe2 className="h-4 w-4" />{language === 'ar' ? 'EN' : 'ع'}</button>
        {isGuest
          ? <><Link to="/login" className="btn max-md:!hidden"><LogIn aria-hidden="true" />{t.login}</Link>{!product && <Link to="/exam" className="btn btn-primary max-sm:!hidden">{t.start}</Link>}</>
          : <div className="group relative hidden md:block">
            <button type="button" className="btn" aria-haspopup="true"><CircleUserRound aria-hidden="true" />{t.account}<ChevronDown aria-hidden="true" /></button>
            <div className="nav-profile-menu invisible absolute end-0 top-12 w-52 p-1.5 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100">
              <Link to="/profile" className={menuLink}><CircleUserRound className="h-4 w-4" />{t.account}</Link>
              <Link to="/certificates" className={menuLink}><BadgeCheck className="h-4 w-4" />{t.certificates}</Link>
              <Link to="/knowledge-vault" className={menuLink}><Archive className="h-4 w-4" />{t.vault}</Link>
              <Link to="/support" className={menuLink}><Headphones className="h-4 w-4" />{t.support}</Link>
              <button type="button" onClick={() => void signOut()} className={`${menuLink} w-full text-start !text-[var(--danger)]`}><LogOut className="h-4 w-4" />{t.signOut}</button>
            </div>
          </div>}
        <button type="button" className="icon-button lg:hidden" aria-expanded={open} aria-label={t.menu} onClick={() => setOpen((value) => !value)}>{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>
    </nav>
    {open && <div className="max-h-[calc(100dvh-var(--nav-height))] overflow-y-auto border-t border-[var(--border)] bg-[var(--panel)] px-4 py-3 lg:hidden">
      <div className="mx-auto grid max-w-7xl gap-1 sm:grid-cols-2">
        {items.map((item) => <NavLink key={item.to} to={item.to} end title={hint(item, language)} className={menuLink} onClick={close}><item.icon className="h-4 w-4 text-[var(--lapis)]" />{label(item, language)}</NavLink>)}
        {isGuest ? <Link to="/login" onClick={close} className={menuLink}><LogIn className="h-4 w-4 text-[var(--lapis)]" />{t.login}</Link> : <><Link to="/profile" onClick={close} className={menuLink}><CircleUserRound className="h-4 w-4 text-[var(--lapis)]" />{t.account}</Link><button type="button" onClick={() => { close(); void signOut(); }} className={`${menuLink} text-start`}><LogOut className="h-4 w-4 text-[var(--lapis)]" />{t.signOut}</button></>}
      </div>
    </div>}
  </header>;
}
