import { readScopedJson, writeScopedJson } from '@/lib/userScope';

export type StudyAction = 'session' | 'explain' | 'video' | 'source' | 'quiz';

export interface StudyEvent {
  id: string;
  action: StudyAction;
  topic: string;
  createdAt: string;
  demo?: boolean;
}

const KEY = 'takhta-study-events-v1';

export function getStudyEvents(): StudyEvent[] {
  const events = readScopedJson<StudyEvent[]>(KEY, []);
  return Array.isArray(events) ? events : [];
}

export function recordStudyAction(action: StudyAction, topic: string, opts?: { demo?: boolean }) {
  const cleanTopic = topic.trim().slice(0, 120);
  if (!cleanTopic) return;
  const events = getStudyEvents();
  events.unshift({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, action, topic: cleanTopic, createdAt: new Date().toISOString(), ...(opts?.demo ? { demo: true } : {}) });
  writeScopedJson(KEY, events.slice(0, 100));
  window.dispatchEvent?.(new Event('takhta-progress'));
}

/** Remove labelled demo activity while keeping the learner's real history. */
export function clearDemoStudyEvents() {
  const events = getStudyEvents().filter((event) => !event.demo);
  writeScopedJson(KEY, events);
  window.dispatchEvent?.(new Event('takhta-progress'));
}

export function getStudyStats() {
  const events = getStudyEvents();
  const today = new Date().toISOString().slice(0, 10);
  const todayEvents = events.filter((event) => event.createdAt.slice(0, 10) === today);
  return {
    total: events.length,
    today: todayEvents.length,
    topics: new Set(events.map((event) => event.topic.toLowerCase())).size,
    actions: new Set(todayEvents.map((event) => event.action)).size,
    recent: events.slice(0, 4),
  };
}
