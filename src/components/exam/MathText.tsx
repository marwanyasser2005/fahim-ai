import type { L, Lang } from '@/exam/types';

/** Text between backticks is a formula: always left-to-right, even inside an Arabic sentence. */
export default function MathText({ text, lang }: { text: L; lang: Lang }) {
  return <>{text[lang].split('`').map((part, index) => (index % 2 ? <bdi key={index} dir="ltr" className={/^[\d.,−+%°\s]+$/.test(part) ? undefined : 'math'}>{part}</bdi> : part))}</>;
}
