/**
 * Spaced-review scheduling on the reference FSRS implementation (`ts-fsrs`).
 *
 * The previous hand-written version used an incorrect retrievability curve and
 * near-zero growth weights, so the interval never rose above one day however
 * often a learner recalled an item. This module keeps the same call shape.
 *
 * Keep in step with `fsrsSchedule` in api/_lib/learning.mjs.
 */
import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from 'ts-fsrs';

export type ReviewGrade = 'again' | 'hard' | 'good' | 'easy';

export interface FsrsCard {
  /** D: item difficulty, normalised to 0..1 (FSRS uses 1..10). */
  difficulty: number;
  /** S: stability in days. */
  stability: number;
  lastReviewAt: string;
  reviews: number;
  lapses: number;
}

export interface FsrsPreview {
  nextReviewAt: string;
  intervalDays: number;
  difficulty: number;
  stability: number;
  /** R: retrievability at the moment of review, 0..1. */
  retrievability: number;
}

const RATING: Record<ReviewGrade, Grade> = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good, easy: Rating.Easy };
const scheduler = fsrs({ enable_fuzz: false, enable_short_term: false, request_retention: 0.9, maximum_interval: 365 });
const round3 = (value: number) => Math.round(value * 1000) / 1000;

function toCard(card: FsrsCard, now: Date): Card {
  const last = new Date(card.lastReviewAt);
  const reviewed = Number.isFinite(last.getTime()) && last <= now ? last : now;
  return { ...createEmptyCard(reviewed), due: reviewed, difficulty: Math.min(10, Math.max(1, card.difficulty * 10)), stability: Math.max(0.1, card.stability), reps: card.reviews, lapses: card.lapses, state: State.Review, last_review: reviewed };
}

export function fsrsSchedule(card: FsrsCard | null, grade: ReviewGrade, now: Date = new Date()): FsrsPreview & { card: FsrsCard } {
  const previous = card && card.stability > 0 ? toCard(card, now) : createEmptyCard(now);
  const retrievability = card ? scheduler.get_retrievability(previous, now, false) : 0;
  const { card: next } = scheduler.next(previous, now, RATING[grade]);
  // A forgotten item returns in ten minutes, inside the same sitting.
  const intervalDays = grade === 'again' ? 10 / 1440 : next.scheduled_days;
  const result: FsrsCard = { difficulty: round3(next.difficulty / 10), stability: round3(next.stability), lastReviewAt: now.toISOString(), reviews: (card?.reviews ?? 0) + 1, lapses: next.lapses };
  return { nextReviewAt: new Date(now.getTime() + intervalDays * 86_400_000).toISOString(), intervalDays: round3(intervalDays), difficulty: result.difficulty, stability: result.stability, retrievability: round3(retrievability), card: result };
}

export function isDue(card: { nextReviewAt?: string; lastReviewAt: string }, now: Date = new Date()): boolean {
  const parsed = Date.parse(card.nextReviewAt ?? card.lastReviewAt);
  return Number.isFinite(parsed) ? parsed <= now.getTime() : true;
}
