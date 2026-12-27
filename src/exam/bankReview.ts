import { readScopedJson, writeScopedJson } from '@/lib/userScope';
import { templates, subjectOf } from './bank';
import { conceptById, subjects } from './concepts';

export type Verdict = 'ok' | 'fix';
export type BankReview = Record<string, { verdict: Verdict; note: string; at: string }>;
const KEY = 'takhta-bank-review-v1';

export const loadReviews = (): BankReview => { const value = readScopedJson<BankReview>(KEY, {}); return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; };
export function saveReview(templateId: string, verdict: Verdict, note: string): BankReview {
  const next = { ...loadReviews(), [templateId]: { verdict, note: note.trim().slice(0, 1000), at: new Date().toISOString() } };
  writeScopedJson(KEY, next);
  return next;
}

const cell = (value: string) => {
  // A leading =, +, - or @ would run as a formula in a spreadsheet.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
};

/** UTF-8 with a byte-order mark, so Excel opens the Arabic correctly. */
export function reviewCsv(reviews: BankReview, reviewer: string): string {
  const rows = templates.map((template) => {
    const review = reviews[template.id]; const sample = template.build(1);
    return [template.id, subjects[subjectOf(template)].ar, conceptById.get(template.conceptId)!.name.ar, review ? (review.verdict === 'ok' ? 'سليم' : 'محتاج تعديل') : 'لم يراجع', review?.note ?? '', review?.at.slice(0, 10) ?? '', reviewer, sample.stem.ar.replaceAll('`', '')];
  });
  return `\uFEFF${[['الكود', 'المادة', 'المفهوم', 'الحكم', 'الملاحظة', 'التاريخ', 'المراجع', 'مثال'], ...rows].map((row) => row.map(cell).join(',')).join('\r\n')}`;
}
