import type { Language } from '@/App';

type BrandProps = { language?: Language; compact?: boolean; descriptor?: boolean; className?: string; onDark?: boolean };

/** The letter ت drawn as a school bench: two dots for the two students, a tray for the desk. */
export function BrandSymbol({ className = '', onDark = false }: { className?: string; onDark?: boolean }) {
  return <svg viewBox="60 80 392 340" className={className} aria-hidden="true" focusable="false">
    <circle cx="186" cy="152" r="45" fill="currentColor" />
    <circle cx="326" cy="152" r="45" fill={onDark ? '#ffd84d' : 'var(--vermilion)'} />
    <path d="M96 232v66c0 47 38 85 85 85h150c47 0 85-38 85-85v-66" fill="none" stroke="currentColor" strokeWidth="58" strokeLinecap="round" />
  </svg>;
}

export default function Brand({ language = 'ar', compact = false, descriptor = true, className = '', onDark = false }: BrandProps) {
  const arabic = language === 'ar';
  return <span className={`tk-brand ${onDark ? 'on-dark' : ''} ${className}`.trim()} role="img" aria-label={arabic ? 'تختة' : 'Takhta'}>
    <BrandSymbol className="tk-brand-symbol" onDark={onDark} />
    {!compact && <span className="tk-brand-copy">
      <strong lang={arabic ? 'ar' : 'en'}>{arabic ? 'تختة' : 'Takhta'}</strong>
      {descriptor && <small>{arabic ? 'مكانك في أول تختة' : 'Your front-row seat'}</small>}
    </span>}
  </span>;
}
