import type { Language } from '@/App';

type FahimBrandProps = {
  language?: Language;
  compact?: boolean;
  descriptor?: boolean;
  className?: string;
  onDark?: boolean;
};

/** Canonical responsive lockup for Rassikhli Brand Identity V3.2. */
export default function FahimBrand({
  language = 'ar',
  compact = false,
  descriptor = true,
  className = '',
  onDark = false,
}: FahimBrandProps) {
  const arabic = language === 'ar';
  const label = arabic ? 'رسّخلي، افهمها وافتكرها' : 'Rassikhli, learning that sticks';

  return (
    <span
      className={`fahim-v32-lockup ${compact ? 'is-compact' : ''} ${onDark ? 'on-dark' : ''} ${className}`.trim()}
      role="img"
      aria-label={label}
    >
      <span className="fahim-v32-symbol" aria-hidden="true">
        <img src="/brand/rassikhli.png" alt="" width="512" height="512" decoding="async" />
      </span>
      {!compact && (
        <span className="fahim-v32-copy">
          <strong lang={arabic ? 'ar' : 'en'}>{arabic ? 'رسّخلي' : 'Rassikhli'}</strong>
          {descriptor && <small>{arabic ? 'افهمها وافتكرها' : 'Learning that sticks'}</small>}
        </span>
      )}
    </span>
  );
}
