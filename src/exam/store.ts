import { readScopedJson, writeScopedJson } from '@/lib/userScope';
import type { Attempt } from './engine';
import type { PlanSettings } from './plan';
import { conceptById } from './concepts';

const KEY = 'takhta-exam-v1';
const LIMIT = 3000;
export const EXAM_EVENT = 'takhta-exam';

export type ExamState = { version: 1; attempts: Attempt[]; plan: PlanSettings | null; updatedAt: string };
export const emptyState = (): ExamState => ({ version: 1, attempts: [], plan: null, updatedAt: new Date(0).toISOString() });

const isAttempt = (value: unknown): value is Attempt => {
  const a = value as Attempt;
  return Boolean(a && typeof a.id === 'string' && typeof a.questionId === 'string' && conceptById.has(a.conceptId) && a.score >= 0 && a.score <= 1 && !Number.isNaN(Date.parse(a.at)));
};

export function normalize(value: unknown): ExamState {
  const raw = (value ?? {}) as Partial<ExamState>;
  return {
    version: 1,
    attempts: Array.isArray(raw.attempts) ? raw.attempts.filter(isAttempt).slice(-LIMIT) : [],
    plan: raw.plan && typeof raw.plan.examDate === 'string' && Array.isArray(raw.plan.subjects) ? raw.plan : null,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date(0).toISOString(),
  };
}

export const loadExam = (): ExamState => normalize(readScopedJson<unknown>(KEY, null));

export function saveExam(state: ExamState) {
  writeScopedJson(KEY, { ...state, attempts: state.attempts.slice(-LIMIT) });
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EXAM_EVENT));
}

export function addAttempts(attempts: Attempt[]): ExamState {
  const state = loadExam();
  const next = { ...state, attempts: [...state.attempts, ...attempts], updatedAt: new Date().toISOString() };
  saveExam(next);
  return next;
}

export function savePlan(plan: PlanSettings): ExamState {
  const next = { ...loadExam(), plan, updatedAt: new Date().toISOString() };
  saveExam(next);
  return next;
}

const GUEST_KEY = 'takhta-guest-id';

/**
 * Progress made before signing in belongs to whoever signs in next on this device.
 * It moves (never copies), so a second account cannot inherit it.
 */
export function adoptGuestProgress(userId: string, isGuest: boolean) {
  if (typeof window === 'undefined') return;
  const storage = window.localStorage;
  const own = `${KEY}:${userId}`;
  const guestId = storage.getItem(GUEST_KEY);
  const sources = [KEY, ...(!isGuest && guestId && guestId !== userId ? [`${KEY}:${guestId}`] : [])];
  const parse = (key: string) => { try { return normalize(JSON.parse(storage.getItem(key) || 'null')); } catch { return emptyState(); } };
  const found = sources.filter((key) => storage.getItem(key) !== null);
  if (found.length) {
    storage.setItem(own, JSON.stringify(found.map(parse).reduce(mergeStates, parse(own))));
    found.forEach((key) => storage.removeItem(key));
  }
  if (isGuest) storage.setItem(GUEST_KEY, userId); else storage.removeItem(GUEST_KEY);
}

/** Attempts are append-only, so two devices merge by id without losing work. The newer plan wins. */
export function mergeStates(a: ExamState, b: ExamState): ExamState {
  const byId = new Map([...a.attempts, ...b.attempts].map((attempt) => [attempt.id, attempt]));
  const newer = a.updatedAt >= b.updatedAt ? a : b;
  const older = newer === a ? b : a;
  return { version: 1, attempts: [...byId.values()].sort((x, y) => x.at.localeCompare(y.at)).slice(-LIMIT), plan: newer.plan ?? older.plan, updatedAt: newer.updatedAt };
}
