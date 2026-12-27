import { rootCauses, readiness, type Attempt } from './engine';
import { subjects } from './concepts';
import { slips } from './slips';
import { isoDay } from './plan';
import type { Lang, SubjectId } from './types';

export type WeekReport = {
  answered: number;
  activeDays: number;
  minutes: number;
  accuracy: number | null;
  subjects: Array<{ id: SubjectId; low: number; high: number; coverage: number; start: string | null; startSlip: string | null }>;
};

export function weekReport(attempts: Attempt[], lang: Lang, now = new Date()): WeekReport {
  const since = now.getTime() - 7 * 86_400_000;
  const week = attempts.filter((attempt) => Date.parse(attempt.at) >= since);
  const active = (Object.keys(subjects) as SubjectId[]).filter((id) => readiness(id, attempts).coverage > 0);
  return {
    answered: week.length,
    activeDays: new Set(week.map((attempt) => isoDay(new Date(attempt.at)))).size,
    minutes: Math.round(week.reduce((sum, attempt) => sum + Math.min(attempt.ms, 600_000), 0) / 60_000),
    accuracy: week.length ? Math.round((100 * week.reduce((sum, attempt) => sum + attempt.score, 0)) / week.length) : null,
    subjects: active.map((id) => {
      const { low, high, coverage } = readiness(id, attempts);
      const root = rootCauses(id, attempts)[0];
      return { id, low, high, coverage, start: root?.concept.name[lang] ?? null, startSlip: root?.mastery.topSlip ? slips[root.mastery.topSlip].name[lang] : null };
    }),
  };
}

/** Plain text for WhatsApp. Numbers and topics only: no questions, answers, or conversations. */
export function reportText(report: WeekReport, name: string, lang: Lang): string {
  const ar = lang === 'ar';
  const lines = ar
    ? [`*تقرير الأسبوع${name ? ` — ${name}` : ''}*`, `أيام المذاكرة: ${report.activeDays} من 7`, `أسئلة محلولة: ${report.answered}`, `وقت الحل: ${report.minutes} دقيقة`]
    : [`*Weekly report${name ? ` — ${name}` : ''}*`, `Study days: ${report.activeDays} of 7`, `Questions answered: ${report.answered}`, `Solving time: ${report.minutes} min`];
  if (report.accuracy !== null) lines.push(ar ? `متوسط الدرجة: ${report.accuracy}%` : `Average score: ${report.accuracy}%`);
  report.subjects.forEach((subject) => {
    lines.push('', ar ? `*${subjects[subject.id].ar}*` : `*${subjects[subject.id].en}*`);
    lines.push(ar ? `الاستعداد التقديري: ${subject.low}–${subject.high}% (تمت تغطية ${subject.coverage}%)` : `Estimated readiness: ${subject.low}–${subject.high}% (${subject.coverage}% covered)`);
    if (subject.start) lines.push(ar ? `نقطة البداية: ${subject.start}${subject.startSlip ? ` (${subject.startSlip})` : ''}` : `Start with: ${subject.start}${subject.startSlip ? ` (${subject.startSlip})` : ''}`);
  });
  lines.push('', ar ? 'تقدير تدريبي من تختة، وليس درجة رسمية.' : 'A practice estimate from Takhta, not an official grade.');
  return lines.join('\n');
}
