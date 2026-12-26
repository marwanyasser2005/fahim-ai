import { bandOf, masteryOf, type Attempt, type Mastery } from './engine';
import { conceptById, conceptsOf } from './concepts';
import type { Concept, SubjectId } from './types';
import { fsrsSchedule, type FsrsCard } from '@/lib/learning/fsrs';

export type PlanSettings = { examDate: string; minutesPerDay: number; subjects: SubjectId[]; restDay: number | null };
export type PlanTask = { kind: 'learn' | 'review' | 'mock'; concept?: Concept; subject: SubjectId; minutes: number };
export type PlanDay = { date: string; rest: boolean; tasks: PlanTask[] };

const DAY = 86_400_000;
export const isoDay = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export const parseDay = (day: string) => new Date(`${day}T12:00:00`);
export const daysUntil = (day: string, now = new Date()) => Math.round((parseDay(day).getTime() - parseDay(isoDay(now)).getTime()) / DAY);

/** Each concept is one FSRS card, replayed from its attempts (at most one review per day). */
export function reviewState(conceptId: string, attempts: Attempt[]): { dueAt: string } | null {
  const byDay = new Map<string, Attempt[]>();
  attempts.filter((attempt) => attempt.conceptId === conceptId).sort((a, b) => a.at.localeCompare(b.at)).forEach((attempt) => {
    const day = isoDay(new Date(attempt.at));
    byDay.set(day, [...(byDay.get(day) ?? []), attempt]);
  });
  let card: FsrsCard | null = null;
  let dueAt = '';
  byDay.forEach((list) => {
    const average = list.reduce((sum, attempt) => sum + attempt.score, 0) / list.length;
    const result = fsrsSchedule(card, average < 0.5 ? 'again' : average < 0.75 ? 'hard' : average < 1 ? 'good' : 'easy', new Date(list.at(-1)!.at));
    card = result.card;
    dueAt = result.nextReviewAt;
  });
  return dueAt ? { dueAt } : null;
}

export function dueConcepts(attempts: Attempt[], now = new Date()): Concept[] {
  const ids = [...new Set(attempts.map((attempt) => attempt.conceptId))];
  return ids.map((id) => ({ concept: conceptById.get(id), state: reviewState(id, attempts) }))
    .filter((entry) => entry.concept && entry.state && Date.parse(entry.state.dueAt) <= now.getTime())
    .sort((a, b) => a.state!.dueAt.localeCompare(b.state!.dueAt)).map((entry) => entry.concept!);
}

/** Order of work: weight and what it unlocks, times what is missing, with foundations first. */
export function priorities(subjects: SubjectId[], attempts: Attempt[]) {
  const ranked = subjects.flatMap((subject) => {
    const list = conceptsOf(subject);
    return list.map((concept) => {
      const mastery: Mastery = masteryOf(concept.id, attempts);
      const unlocks = list.filter((other) => other.prereqs.includes(concept.id)).length;
      const gap = 1 - mastery.value;
      return { concept, mastery, band: bandOf(mastery), value: gap * (concept.weight + unlocks * 0.8) };
    });
  }).filter((entry) => entry.band !== 'solid').sort((a, b) => b.value - a.value);
  // A topic never comes before an unfinished topic it is built on.
  const byId = new Map(ranked.map((entry) => [entry.concept.id, entry]));
  const ordered = new Set<(typeof ranked)[number]>();
  const place = (entry: (typeof ranked)[number]) => {
    if (ordered.has(entry)) return;
    entry.concept.prereqs.forEach((id) => { const base = byId.get(id); if (base) place(base); });
    ordered.add(entry);
  };
  ranked.forEach(place);
  return [...ordered];
}

export function buildPlan(settings: PlanSettings, attempts: Attempt[], now = new Date(), horizon = 14): PlanDay[] {
  const left = daysUntil(settings.examDate, now);
  if (left <= 0 || !settings.subjects.length) return [];
  const length = Math.min(horizon, left);
  const reviews = new Map<string, Concept[]>();
  const pushReview = (offset: number, concept: Concept) => {
    if (offset >= length) return;
    const key = isoDay(new Date(parseDay(isoDay(now)).getTime() + offset * DAY));
    const list = reviews.get(key) ?? [];
    if (!list.includes(concept)) reviews.set(key, [...list, concept]);
  };
  settings.subjects.flatMap(conceptsOf).forEach((concept) => {
    const state = reviewState(concept.id, attempts);
    if (state) pushReview(Math.max(0, daysUntil(isoDay(new Date(state.dueAt)), now)), concept);
  });

  const queue = priorities(settings.subjects, attempts).map((entry) => entry.concept);
  const days: PlanDay[] = [];
  let studyDays = 0;
  for (let offset = 0; offset < length; offset += 1) {
    const date = new Date(parseDay(isoDay(now)).getTime() + offset * DAY);
    const key = isoDay(date);
    if (settings.restDay === date.getDay()) {
      // A review that lands on the rest day moves forward by one day.
      (reviews.get(key) ?? []).forEach((concept) => pushReview(offset + 1, concept));
      days.push({ date: key, rest: true, tasks: [] });
      continue;
    }
    studyDays += 1;
    const tasks: PlanTask[] = [];
    let budget = settings.minutesPerDay;
    const finalStretch = left - offset <= 7;
    // One timed paper every sixth study day; every third in the last week.
    if (budget >= 45 && studyDays % (finalStretch ? 3 : 6) === 0) {
      const subject = settings.subjects[Math.floor(studyDays / (finalStretch ? 3 : 6) - 1) % settings.subjects.length];
      tasks.push({ kind: 'mock', subject, minutes: 45 }); budget -= 45;
    }
    // A topic scheduled for full work today does not also need a short review.
    const working = new Set(left - offset > 3 ? queue.slice(0, Math.max(0, Math.floor((budget - 10) / 30))) : []);
    const due = (reviews.get(key) ?? []).filter((concept) => !working.has(concept));
    due.forEach((concept, index) => {
      if (budget >= 10 && tasks.filter((task) => task.kind === 'review').length < 4) { tasks.push({ kind: 'review', concept, subject: concept.subject, minutes: 10 }); budget -= 10; }
      else if (index >= 0) pushReview(offset + 1, concept);
    });
    while (budget >= 20 && queue.length) {
      // New topics stop three days before the exam.
      if (left - offset <= 3) break;
      const concept = queue.shift()!;
      const minutes = Math.min(30, budget);
      tasks.push({ kind: 'learn', concept, subject: concept.subject, minutes }); budget -= minutes;
      pushReview(offset + 2, concept);
      pushReview(offset + 7, concept);
    }
    days.push({ date: key, rest: false, tasks });
  }
  return days;
}
