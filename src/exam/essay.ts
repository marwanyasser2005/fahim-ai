import type { EssayStep, Question } from './types';

/** Accepts 1.6e-19, 1.6×10^-19, 1.6*10⁻¹⁹, Arabic digits, Arabic decimal separators, and fractions such as 3/4. */
export function parseNumber(input: string): number | null {
  const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  let text = input.trim()
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/[٫،]/g, '.')
    .replace(/٬/g, '')
    .replace(/[−–]/g, '-')
    .replace(/⁻/g, '^-')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run, offset: number, whole: string) => (whole[offset - 1] === '-' ? '' : '^') + run.split('').map((char) => superscripts.indexOf(char)).join(''))
    .replace(/\s+/g, '');
  text = text.replace(/[×x*·]10\^?([+-]?\d+)$/i, 'e$1').replace(/^10\^([+-]?\d+)$/, '1e$1');
  const fraction = text.match(/^([+-]?\d*\.?\d+)\/(\d*\.?\d+)$/);
  if (fraction) return Number(fraction[2]) ? Number(fraction[1]) / Number(fraction[2]) : null;
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

/** 1.5% covers normal three-figure rounding. */
export const matches = (given: number, expected: number) => Math.abs(given - expected) <= Math.max(Math.abs(expected) * 0.015, 1e-30);

export type StepAnswer = number | string | null;
export type StepVerdict = 'right' | 'carried' | 'wrong' | 'blank';
export type StepResult = { verdict: StepVerdict; earned: number; expected: number | null };
export type EssayResult = { steps: StepResult[]; earned: number; total: number; score: number; firstBreak: number | null };

/**
 * Marks a worked answer line by line. A line that is wrong only because an earlier
 * line was wrong still earns its marks ("carried"), as a human marker would do.
 */
export function gradeEssay(question: Question, answers: StepAnswer[]): EssayResult {
  const essay = question.essay ?? [];
  const learner: number[] = [];
  const steps = essay.map((step: EssayStep, index): StepResult => {
    const answer = answers[index] ?? null;
    if (step.kind === 'law') {
      if (answer === null || answer === '') return { verdict: 'blank', earned: 0, expected: step.answer };
      return Number(answer) === step.answer ? { verdict: 'right', earned: step.marks, expected: step.answer } : { verdict: 'wrong', earned: 0, expected: step.answer };
    }
    const given = typeof answer === 'number' ? answer : answer === null ? null : parseNumber(answer);
    const previous = [...learner];
    learner.push(given ?? step.value);
    if (given === null) return { verdict: 'blank', earned: 0, expected: step.value };
    if (matches(given, step.value)) return { verdict: 'right', earned: step.marks, expected: step.value };
    if (step.from && matches(given, step.from(previous))) return { verdict: 'carried', earned: step.marks, expected: step.value };
    return { verdict: 'wrong', earned: 0, expected: step.value };
  });
  const earned = steps.reduce((sum, step) => sum + step.earned, 0);
  const total = essay.reduce((sum, step) => sum + step.marks, 0);
  const firstBreak = steps.findIndex((step) => step.verdict === 'wrong' || step.verdict === 'blank');
  return { steps, earned, total, score: total ? earned / total : 0, firstBreak: firstBreak === -1 ? null : firstBreak };
}
