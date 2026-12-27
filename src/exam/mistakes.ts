import type { Attempt } from './engine';

export type MistakeGroup = { slip: string | null; count: number; attempts: Attempt[] };

const templateOf = (attempt: Attempt) => attempt.questionId.split(':')[0];

/**
 * Mistakes still open: the last try on that question model fell short. Solving the same
 * idea with new numbers closes it. Groups are ordered by how often the mistake recurs.
 */
export function openMistakes(attempts: Attempt[]): MistakeGroup[] {
  const last = new Map<string, Attempt>();
  const missed = new Map<string, Attempt>();
  [...attempts].sort((a, b) => a.at.localeCompare(b.at)).forEach((attempt) => {
    last.set(templateOf(attempt), attempt);
    if (attempt.score < 1) missed.set(templateOf(attempt), attempt);
  });
  const groups = new Map<string | null, MistakeGroup>();
  missed.forEach((attempt, template) => {
    if (last.get(template)!.score === 1) return;
    const slip = attempt.slip && attempt.slip !== 'arithmetic' ? attempt.slip : null;
    const group = groups.get(slip) ?? { slip, count: 0, attempts: [] };
    group.attempts.push(attempt);
    groups.set(slip, group);
  });
  groups.forEach((group) => { group.count = attempts.filter((attempt) => (group.slip ? attempt.slip === group.slip : group.attempts.includes(attempt))).length; });
  return [...groups.values()].sort((a, b) => Number(a.slip === null) - Number(b.slip === null) || b.count - a.count);
}
