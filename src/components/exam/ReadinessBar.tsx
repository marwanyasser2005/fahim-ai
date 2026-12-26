import type { Readiness } from '@/exam/engine';
import type { Lang } from '@/exam/types';

/** Shows an interval, not a point: the shaded span is where the estimate could honestly be. */
export default function ReadinessBar({ value, lang }: { value: Readiness; lang: Lang }) {
  const ar = lang === 'ar';
  if (!value.coverage) return <p className="readiness-empty">{ar ? 'لسه مفيش قياس. ابدأ بالتشخيص.' : 'Not measured yet. Start with the diagnostic.'}</p>;
  return <div className="readiness">
    <p><strong><bdi dir="ltr">{value.low}–{value.high}%</bdi></strong> <span>{ar ? `استعداد تقديري، بعد قياس ${value.coverage}% من المفاهيم` : `estimated readiness, ${value.coverage}% of topics measured`}</span></p>
    <div className="readiness-track" role="img" aria-label={ar ? `بين ${value.low} و${value.high} بالمئة` : `Between ${value.low} and ${value.high} percent`}>
      <i style={{ insetInlineStart: `${value.low}%`, width: `${Math.max(2, value.high - value.low)}%` }} /><b style={{ insetInlineStart: `${value.mid}%` }} />
    </div>
  </div>;
}
