/**
 * Takhta Learning Algorithms — BKT, IRT, FSRS.
 *
 * Deterministic, zero-token implementations of the three algorithms that own
 * learning decisions in the Takhta vNext specification:
 *  - BKT (§33–38): per-concept mastery probability.
 *  - IRT 2PL (§39–41): adaptive item selection.
 *  - FSRS (§45–47): spaced-review scheduling.
 *
 * LLMs never compute any of these; the numbers here flow straight from
 * structured attempt data. The TypeScript twins in src/lib/learning/ are the
 * canonical copies; this module mirrors them for the Node API runtime.
 */

import { createEmptyCard, fsrs, Rating, State } from 'ts-fsrs';

export const BKT_DEFAULTS = Object.freeze({ p0: 0.2, learn: 0.15, slip: 0.1, guess: 0.2 });

const clamp01 = (value) => Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));

/** Spec §35–36: one BKT observation. */
export function bktObserve(state, correct, parameters = {}) {
  const p = { ...BKT_DEFAULTS, ...parameters };
  const prior = state ? clamp01(state.mastery) : p.p0;
  const pCorrect = prior * (1 - p.slip) + (1 - prior) * p.guess;
  const pWrong = 1 - pCorrect;
  const posterior = correct
    ? (pCorrect > 0 ? (prior * (1 - p.slip)) / pCorrect : prior)
    : (pWrong > 0 ? (prior * p.slip) / pWrong : prior);
  const after = clamp01(posterior + (1 - posterior) * p.learn);
  return {
    before: prior,
    after,
    posterior,
    state: {
      mastery: after,
      attempts: (state?.attempts ?? 0) + 1,
      correct: (state?.correct ?? 0) + (correct ? 1 : 0),
      lastAttemptAt: new Date().toISOString(),
    },
  };
}

export function bktExpectedCorrect(state, parameters = {}) {
  const p = { ...BKT_DEFAULTS, ...parameters };
  const prior = state ? clamp01(state.mastery) : p.p0;
  return clamp01(prior * (1 - p.slip) + (1 - prior) * p.guess);
}

export function newBktState(parameters = {}) {
  return { mastery: parameters.p0 ?? BKT_DEFAULTS.p0, attempts: 0, correct: 0 };
}

/* Spec §38 — UI mapping stays configuration. */
export const MASTERY_LABELS = Object.freeze([
  { min: 0, max: 0.39, label: 'Needs Foundation', labelAr: 'يحتاج الأساسيات' },
  { min: 0.4, max: 0.59, label: 'Developing', labelAr: 'قيد التطور' },
  { min: 0.6, max: 0.79, label: 'Progressing', labelAr: 'في تقدم' },
  { min: 0.8, max: 0.89, label: 'Strong', labelAr: 'قوي' },
  { min: 0.9, max: 1, label: 'Mastered', labelAr: 'مُتقَن' },
]);

export function masteryLabel(mastery, ar = true) {
  const m = clamp01(mastery);
  const band = MASTERY_LABELS.find((item) => m >= item.min && m <= item.max) ?? MASTERY_LABELS[MASTERY_LABELS.length - 1];
  return ar ? band.labelAr : band.label;
}

/* ------------------------------------------------------------------ */
/* IRT 2PL                                                            */
/* ------------------------------------------------------------------ */

export function newIrtState() {
  return { ability: 0, se: 1, responses: 0 };
}

/** Spec §39 — P(correct) = 1 / (1 + e^(-a(θ - b))). */
export function irtProbability(ability, item) {
  const a = Number.isFinite(item?.discrimination) && item.discrimination > 0 ? item.discrimination : 1;
  const z = a * (ability - item.difficulty);
  return 1 / (1 + Math.exp(-z));
}

export function irtObserve(state, item, correct) {
  const prevAbility = state?.ability ?? 0;
  const p = Math.min(0.999, Math.max(0.001, irtProbability(prevAbility, item)));
  const a = Number.isFinite(item?.discrimination) && item.discrimination > 0 ? item.discrimination : 1;
  const surprise = correct ? 1 - p : p;
  const step = (correct ? 1 : -1) * (0.5 / a) * Math.max(0.35, surprise);
  const ability = Math.min(3, Math.max(-3, prevAbility + step));
  const responses = (state?.responses ?? 0) + 1;
  return { ability, se: Math.max(0.05, 1 / Math.sqrt(responses)), responses };
}

/** Spec §40 — the item closest to current ability is the informative one. */
export function selectNextItem(ability, items) {
  if (!Array.isArray(items) || !items.length) return null;
  let best = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const item of items) {
    const distance = Math.abs(Number(item?.difficulty ?? 0) - ability);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = item;
    }
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* FSRS — the reference implementation (ts-fsrs)                        */
/* Keep in step with src/lib/learning/fsrs.ts.                          */
/* ------------------------------------------------------------------ */

const FSRS_RATING = Object.freeze({ again: Rating.Again, hard: Rating.Hard, good: Rating.Good, easy: Rating.Easy });
const scheduler = fsrs({ enable_fuzz: false, enable_short_term: false, request_retention: 0.9, maximum_interval: 365 });
const round3 = (value) => Math.round(value * 1000) / 1000;

function toFsrsCard(card, now) {
  const last = new Date(card.lastReviewAt);
  const reviewed = Number.isFinite(last.getTime()) && last <= now ? last : now;
  return {
    ...createEmptyCard(reviewed),
    due: reviewed,
    difficulty: Math.min(10, Math.max(1, Number(card.difficulty) * 10 || 5)),
    stability: Math.max(0.1, Number(card.stability) || 0.1),
    reps: Number(card.reviews) || 0,
    lapses: Number(card.lapses) || 0,
    state: State.Review,
    last_review: reviewed,
  };
}

/** `card` is null for a new item. Difficulty is stored normalised to 0..1. */
export function fsrsSchedule(card, grade, now = new Date()) {
  const known = Boolean(card && Number(card.stability) > 0);
  const previous = known ? toFsrsCard(card, now) : createEmptyCard(now);
  const retrievability = known ? scheduler.get_retrievability(previous, now, false) : 0;
  const { card: next } = scheduler.next(previous, now, FSRS_RATING[grade] ?? Rating.Good);
  // A forgotten item returns in ten minutes, inside the same sitting.
  const intervalDays = grade === 'again' ? 10 / 1440 : next.scheduled_days;
  const difficulty = round3(next.difficulty / 10);
  const stability = round3(next.stability);
  return {
    nextReviewAt: new Date(now.getTime() + intervalDays * 86_400_000).toISOString(),
    intervalDays: round3(intervalDays),
    difficulty,
    stability,
    retrievability: round3(retrievability),
    card: { difficulty, stability, lastReviewAt: now.toISOString(), reviews: (Number(card?.reviews) || 0) + 1, lapses: next.lapses },
  };
}

export function fsrsIsDue(target, now = new Date()) {
  const parsed = Date.parse(String(target || ''));
  return Number.isFinite(parsed) ? parsed <= now.getTime() : true;
}
