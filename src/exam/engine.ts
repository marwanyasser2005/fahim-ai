import type { Concept, Option, Question, SubjectId, Template } from './types';
import { conceptById, concepts, conceptsOf } from './concepts';
import { subjectOf, templateById, templates, templatesOf } from './bank';

export type AttemptMode = 'diagnose' | 'practice' | 'mock';
export type Attempt = {
  id: string;
  questionId: string;
  conceptId: string;
  kind: 'mcq' | 'essay';
  /** 0..1 — for essays, earned marks over available marks. */
  score: number;
  slip?: string;
  mode: AttemptMode;
  at: string;
  ms: number;
};

/* ---------- Ability: 3PL model, expected-a-posteriori estimate on a grid ---------- */

const GUESS = 0.25;
const DISCRIMINATION = 1.4;
const GRID = Array.from({ length: 61 }, (_, i) => -3 + i * 0.1);

export const pCorrect = (ability: number, difficulty: number) => GUESS + (1 - GUESS) / (1 + Math.exp(-DISCRIMINATION * (ability - difficulty)));

export function information(ability: number, difficulty: number) {
  const p = pCorrect(ability, difficulty);
  return DISCRIMINATION ** 2 * ((1 - p) / p) * ((p - GUESS) / (1 - GUESS)) ** 2;
}

export function estimateAbility(responses: Array<{ difficulty: number; score: number }>) {
  const logs = GRID.map((theta) => responses.reduce((sum, { difficulty, score }) => {
    const p = pCorrect(theta, difficulty);
    return sum + score * Math.log(p) + (1 - score) * Math.log(1 - p);
  }, -(theta * theta) / 2));
  const top = Math.max(...logs);
  const weights = logs.map((value) => Math.exp(value - top));
  const total = weights.reduce((a, b) => a + b, 0);
  const mean = GRID.reduce((sum, theta, i) => sum + theta * weights[i], 0) / total;
  const variance = GRID.reduce((sum, theta, i) => sum + (theta - mean) ** 2 * weights[i], 0) / total;
  return { ability: mean, error: Math.sqrt(variance) };
}

/* ---------- Mastery: Bayesian knowledge tracing per concept ---------- */

const BKT = { prior: 0.35, learn: 0.12, slip: 0.1, guessMcq: 0.25, guessEssay: 0.05 };

export type Mastery = { conceptId: string; value: number; attempts: number; lastAt?: string; topSlip?: string };

export function observe(prior: number, attempt: Pick<Attempt, 'score' | 'kind'>) {
  const guess = attempt.kind === 'essay' ? BKT.guessEssay : BKT.guessMcq;
  const right = (prior * (1 - BKT.slip)) / (prior * (1 - BKT.slip) + (1 - prior) * guess);
  const wrong = (prior * BKT.slip) / (prior * BKT.slip + (1 - prior) * (1 - guess));
  const posterior = attempt.score * right + (1 - attempt.score) * wrong;
  return posterior + (1 - posterior) * BKT.learn;
}

export function masteryOf(conceptId: string, attempts: Attempt[]): Mastery {
  const own = attempts.filter((attempt) => attempt.conceptId === conceptId).sort((a, b) => a.at.localeCompare(b.at));
  const slipCounts = new Map<string, number>();
  own.slice(-12).forEach((attempt) => { if (attempt.slip) slipCounts.set(attempt.slip, (slipCounts.get(attempt.slip) ?? 0) + 1); });
  const topSlip = [...slipCounts.entries()].filter(([id]) => id !== 'arithmetic').sort((a, b) => b[1] - a[1])[0]?.[0];
  return { conceptId, value: own.reduce(observe, BKT.prior), attempts: own.length, lastAt: own.at(-1)?.at, topSlip };
}

export type Band = 'unseen' | 'weak' | 'growing' | 'solid';
export const bandOf = (mastery: Mastery): Band => (mastery.attempts === 0 ? 'unseen' : mastery.value < 0.5 ? 'weak' : mastery.value < 0.8 ? 'growing' : 'solid');

export const masteryMap = (subject: SubjectId, attempts: Attempt[]) => new Map(conceptsOf(subject).map((concept) => [concept.id, masteryOf(concept.id, attempts)]));

/* ---------- Root cause: the earliest weak prerequisite, not the last failed topic ---------- */

export type RootCause = { concept: Concept; blocks: Concept[]; mastery: Mastery };

export function rootCauses(subject: SubjectId, attempts: Attempt[]): RootCause[] {
  const map = masteryMap(subject, attempts);
  const isWeak = (id: string) => { const m = map.get(id); return Boolean(m && bandOf(m) === 'weak'); };
  const deepest = (id: string): string[] => {
    const weak = conceptById.get(id)!.prereqs.filter(isWeak);
    return weak.length ? weak.flatMap(deepest) : [id];
  };
  const roots = new Map<string, Set<string>>();
  conceptsOf(subject).filter((concept) => isWeak(concept.id)).forEach((concept) => {
    deepest(concept.id).forEach((root) => {
      const blocked = roots.get(root) ?? new Set<string>();
      if (root !== concept.id) blocked.add(concept.id);
      roots.set(root, blocked);
    });
  });
  return [...roots.entries()]
    .map(([id, blocked]) => ({ concept: conceptById.get(id)!, blocks: [...blocked].map((item) => conceptById.get(item)!), mastery: map.get(id)! }))
    .sort((a, b) => b.blocks.length - a.blocks.length || b.concept.weight - a.concept.weight || a.mastery.value - b.mastery.value);
}

/* ---------- Readiness: an interval, never a bare number ---------- */

export type Readiness = { low: number; mid: number; high: number; coverage: number };

/** Weighted mastery. Topics with no evidence widen the interval instead of being guessed. */
export function readiness(subject: SubjectId, attempts: Attempt[]): Readiness {
  let low = 0; let mid = 0; let high = 0; let seen = 0; let total = 0;
  for (const concept of conceptsOf(subject)) {
    const mastery = masteryOf(concept.id, attempts);
    const spread = mastery.attempts ? 0.45 / Math.sqrt(mastery.attempts + 1) : 0;
    total += concept.weight;
    if (mastery.attempts) seen += concept.weight;
    low += concept.weight * (mastery.attempts ? Math.max(0, mastery.value - spread) : 0.1);
    mid += concept.weight * mastery.value;
    high += concept.weight * (mastery.attempts ? Math.min(1, mastery.value + spread) : 0.75);
  }
  const pct = (value: number) => Math.round((100 * value) / total);
  return { low: pct(low), mid: pct(mid), high: pct(high), coverage: pct(seen) };
}

/* ---------- Item selection ---------- */

export const DIAGNOSTIC_LENGTH = 12;

function freshSeed(template: Template, attempts: Attempt[], salt: number) {
  const used = attempts.filter((attempt) => attempt.questionId.startsWith(`${template.id}:`)).length;
  return salt + used;
}

/**
 * Next diagnostic question. A failed concept sends the probe down to its prerequisites
 * first; otherwise the most informative question in the least-covered concept wins.
 */
export function nextDiagnostic(subject: SubjectId, session: Attempt[], history: Attempt[], salt = 1): Question {
  const pool = templates.filter((template) => subjectOf(template) === subject);
  const { ability } = estimateAbility(session.map((attempt) => ({ difficulty: templateById.get(attempt.questionId.split(':')[0])!.difficulty, score: attempt.score })));
  const count = (id: string) => session.filter((attempt) => attempt.conceptId === id).length;
  const last = session.at(-1);
  const probe = new Set(last && last.score < 0.5 ? conceptById.get(last.conceptId)!.prereqs.filter((id) => count(id) === 0) : []);
  const asked = new Set(session.map((attempt) => attempt.questionId.split(':')[0]));
  const ranked = pool.map((template) => ({
    template,
    value: information(ability, template.difficulty) + (probe.has(template.conceptId) ? 3 : 0) - count(template.conceptId) * 1.5 - (asked.has(template.id) ? 2 : 0) + conceptById.get(template.conceptId)!.weight * 0.05,
  })).sort((a, b) => b.value - a.value || a.template.id.localeCompare(b.template.id));
  const chosen = ranked[0].template;
  return chosen.build(freshSeed(chosen, [...history, ...session], salt));
}

/** Next practice question: matched to ability, and it returns to the template behind the last slip. */
export function nextPractice(conceptId: string, history: Attempt[], salt = 1, essayOnly = false): Question {
  const own = history.filter((attempt) => attempt.conceptId === conceptId);
  const pool = templatesOf(conceptId).filter((template) => !essayOnly || template.hasEssay);
  const usable = pool.length ? pool : templatesOf(conceptId);
  const last = own.at(-1);
  const lastTemplate = last?.questionId.split(':')[0];
  const { ability } = estimateAbility(own.map((attempt) => ({ difficulty: templateById.get(attempt.questionId.split(':')[0])?.difficulty ?? 0, score: attempt.score })));
  const chosen = last && last.score < 0.5 && usable.some((template) => template.id === lastTemplate)
    ? templateById.get(lastTemplate!)!
    : [...usable].sort((a, b) => Number(a.id === lastTemplate) - Number(b.id === lastTemplate) || information(ability, b.difficulty) - information(ability, a.difficulty))[0];
  return chosen.build(freshSeed(chosen, history, salt));
}

/* ---------- Mock paper ---------- */

export type MockItem = { question: Question; kind: 'mcq' | 'essay'; marks: number };

/** Half the marks are written answers, matching the 2027 split reported by the Egyptian press. */
export function buildMock(subject: SubjectId, size: 'short' | 'full', salt: number): MockItem[] {
  const written = size === 'full' ? 5 : 2;
  const pool = templates.filter((template) => subjectOf(template) === subject);
  const spread = (list: Template[], n: number, offset: number) => {
    const byConcept = new Map<string, Template[]>();
    list.forEach((template) => byConcept.set(template.conceptId, [...(byConcept.get(template.conceptId) ?? []), template]));
    const order = [...byConcept.values()];
    const picked: Template[] = [];
    for (let round = 0; picked.length < n && round < 6; round += 1) {
      for (let i = 0; i < order.length && picked.length < n; i += 1) {
        const group = order[(i + offset) % order.length];
        if (round < group.length) picked.push(group[(round + offset) % group.length]);
      }
    }
    return picked;
  };
  const essays = spread(pool.filter((template) => template.hasEssay), written, salt).map((template) => {
    const question = template.build(salt);
    return { question, kind: 'essay' as const, marks: question.essay!.reduce((sum, step) => sum + step.marks, 0) };
  });
  const essayMarks = essays.reduce((sum, item) => sum + item.marks, 0);
  const usedByEssay = new Set(essays.map((item) => item.question.templateId));
  const choicePool = pool.filter((template) => !usedByEssay.has(template.id));
  // Every written mark is matched by one single-mark choice question.
  const mcq: MockItem[] = Array.from({ length: Math.ceil(essayMarks / choicePool.length) }, (_, lap) => spread(choicePool, choicePool.length, salt + lap).map((template) => ({ question: template.build(salt + 1 + lap), kind: 'mcq' as const, marks: 1 }))).flat().slice(0, essayMarks);
  return [...mcq, ...essays];
}

export const mockMinutes = (items: MockItem[]) => Math.round(items.reduce((sum, item) => sum + (item.kind === 'essay' ? item.marks * 2 : 1.75), 0) / 5) * 5;

export function gradeOption(question: Question, index: number | null): { score: number; slip?: string; option?: Option } {
  const option = index === null ? undefined : question.options[index];
  return { score: option?.correct ? 1 : 0, slip: option?.correct ? undefined : option?.slip, option };
}

export const allConcepts = concepts;
