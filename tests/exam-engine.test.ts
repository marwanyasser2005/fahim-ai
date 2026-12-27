import { describe, expect, it } from 'vitest';
import { templates, questionFromId, templatesOf } from '../src/exam/bank';
import { conceptById, concepts, conceptsOf, subjects } from '../src/exam/concepts';
import { slips } from '../src/exam/slips';
import { fmt } from '../src/exam/format';
import { gradeEssay, matches, parseNumber } from '../src/exam/essay';
import { buildMock, DIAGNOSTIC_LENGTH, estimateAbility, masteryOf, nextDiagnostic, nextPractice, pCorrect, readiness, rootCauses, type Attempt } from '../src/exam/engine';
import { buildPlan, daysUntil, dueConcepts } from '../src/exam/plan';
import { mergeStates, normalize } from '../src/exam/store';
import { reportText, weekReport } from '../src/exam/report';
import { createRng } from '../src/exam/rng';
import { fsrsSchedule as clientFsrs } from '../src/lib/learning/fsrs';
import { fsrsSchedule as serverFsrs } from '../api/_lib/learning.mjs';
import type { SubjectId } from '../src/exam/types';

const SEEDS = Array.from({ length: 150 }, (_, i) => i + 1);
const subjectIds = Object.keys(subjects) as SubjectId[];
let clock = Date.parse('2026-12-01T10:00:00Z');
const attempt = (questionId: string, conceptId: string, score: number, extra: Partial<Attempt> = {}): Attempt => ({ id: `${questionId}-${(clock += 60_000)}`, questionId, conceptId, kind: 'mcq', score, mode: 'practice', at: new Date(clock).toISOString(), ms: 60_000, ...extra });

describe('item bank', () => {
  it('gives every concept at least two templates and an acyclic, same-subject prerequisite graph', () => {
    for (const concept of concepts) {
      expect(templatesOf(concept.id).length, concept.id).toBeGreaterThanOrEqual(2);
      const walk = (id: string, seen: string[]): void => { expect(seen).not.toContain(id); conceptById.get(id)!.prereqs.forEach((next) => { expect(conceptById.get(next)!.subject).toBe(concept.subject); walk(next, [...seen, id]); }); };
      walk(concept.id, []);
    }
  });

  it('builds four distinct options with one key and a named slip on every wrong option', () => {
    // Collected first and asserted once: thousands of questions, one matcher call.
    const problems: string[] = [];
    for (const template of templates) for (const seed of SEEDS) {
      const question = template.build(seed);
      const check = (ok: boolean, what: string) => { if (!ok) problems.push(`${question.id}: ${what}`); };
      check(question.options.length === 4, 'not four options');
      check(new Set(question.options.map((option) => option.text.ar)).size === 4, 'repeated Arabic option');
      check(new Set(question.options.map((option) => option.text.en)).size === 4, 'repeated English option');
      check(question.options.filter((option) => option.correct).length === 1, 'not exactly one key');
      question.options.forEach((option) => check(option.correct || Boolean(option.slip && slips[option.slip]), `unnamed slip ${option.slip}`));
      const shown = [question.stem, ...question.options.map((option) => option.text), ...question.solution, ...(question.essay ?? []).map((step) => step.ask)];
      shown.forEach((line) => (['ar', 'en'] as const).forEach((lang) => {
        check(!/NaN|undefined|Infinity|\d\.\d{8}/.test(line[lang]), `bad number in "${line[lang]}"`);
        // Math spans are delimited by paired backticks.
        check(line[lang].split('`').length % 2 === 1, `unpaired backtick in "${line[lang]}"`);
      }));
    }
    expect(problems).toEqual([]);
  });

  it('is deterministic by id', () => {
    for (const template of templates) expect(questionFromId(`${template.id}:7`)).toEqual(expect.objectContaining({ stem: template.build(7).stem, options: template.build(7).options }));
    expect(questionFromId('missing:1')).toBeNull();
  });

  it('keeps every written answer consistent: the carry rule on correct inputs returns the stated value', () => {
    const problems: string[] = [];
    for (const template of templates.filter((item) => item.hasEssay)) for (const seed of SEEDS) {
      const question = template.build(seed);
      const values: number[] = [];
      question.essay!.forEach((step) => {
        if (step.kind === 'law') { if (!step.options[step.answer]) problems.push(`${question.id} law`); return; }
        if (step.from && !matches(step.from(values), step.value)) problems.push(`${question.id} ${step.ask.en}`);
        values.push(step.value);
      });
      const perfect = gradeEssay(question, question.essay!.map((step) => (step.kind === 'law' ? step.answer : fmt(step.value))));
      if (perfect.score !== 1) problems.push(`${question.id} ${JSON.stringify(perfect.steps)}`);
    }
    expect(problems).toEqual([]);
  });

  it('rarely falls back to neutral arithmetic distractors', () => {
    const all = templates.filter((template) => template.id !== 'isomers').flatMap((template) => SEEDS.slice(0, 40).flatMap((seed) => template.build(seed).options.filter((option) => !option.correct)));
    expect(all.filter((option) => option.slip === 'arithmetic').length / all.length).toBeLessThan(0.15);
  });
});

describe('written-answer marking', () => {
  const question = templates.find((template) => template.id === 'circuit-current')!.build(3);
  const [p, total] = question.essay!.map((step) => (step.kind === 'num' ? step.value : 0));

  it('awards follow-through marks after one early mistake', () => {
    const steps = question.essay! as Extract<NonNullable<typeof question.essay>[number], { kind: 'num' }>[];
    const wrongP = p + 1; const wrongTotal = steps[1].from!([wrongP]); const wrongI = steps[2].from!([wrongP, wrongTotal]); const v = steps[3].from!([wrongP, wrongTotal, wrongI]);
    const result = gradeEssay(question, [wrongP, wrongTotal, wrongI, v]);
    expect(result.steps.map((step) => step.verdict)).toEqual(['wrong', 'carried', 'carried', 'carried']);
    expect(result.earned).toBe(result.total - steps[0].marks);
    expect(result.firstBreak).toBe(0);
    expect(total).toBeGreaterThan(p);
  });

  it('marks blanks as zero without throwing', () => {
    expect(gradeEssay(question, []).earned).toBe(0);
    expect(gradeEssay(question, ['abc', '', null, '']).steps.every((step) => step.verdict === 'blank')).toBe(true);
  });

  it('reads the ways Egyptian learners type numbers', () => {
    expect(parseNumber('٣٫٥')).toBe(3.5);
    expect(parseNumber('1.6×10^-19')).toBeCloseTo(1.6e-19, 30);
    expect(parseNumber('1.6×10⁻¹⁹')).toBeCloseTo(1.6e-19, 30);
    expect(parseNumber('1.6*10-19')).toBeCloseTo(1.6e-19, 30);
    expect(parseNumber('2×10²')).toBe(200);
    expect(parseNumber('−3/4')).toBe(-0.75);
    expect(parseNumber('10⁻³')).toBe(0.001);
    ['', 'abc', '1/0', '1..2'].forEach((bad) => expect(parseNumber(bad)).toBeNull());
  });
});

describe('diagnosis', () => {
  it('recovers simulated ability better than chance ordering', () => {
    const run = (theta: number, seed: number) => {
      const rng = createRng(seed); const session: Attempt[] = [];
      for (let i = 0; i < DIAGNOSTIC_LENGTH; i += 1) {
        const question = nextDiagnostic('physics', session, [], seed);
        session.push(attempt(question.id, question.conceptId, rng.next() < pCorrect(theta, question.difficulty) ? 1 : 0));
      }
      return estimateAbility(session.map((item) => ({ difficulty: templates.find((t) => t.id === item.questionId.split(':')[0])!.difficulty, score: item.score }))).ability;
    };
    const mean = (theta: number) => SEEDS.slice(0, 60).reduce((sum, seed) => sum + run(theta, seed), 0) / 60;
    const [low, mid, high] = [mean(-1.5), mean(0), mean(1.5)];
    expect(low).toBeLessThan(mid - 0.4);
    expect(high).toBeGreaterThan(mid + 0.4);
  });

  it('covers many concepts and never repeats a question in one session', () => {
    for (const subject of subjectIds) {
      const session: Attempt[] = [];
      for (let i = 0; i < DIAGNOSTIC_LENGTH; i += 1) { const question = nextDiagnostic(subject, session, [], 5); session.push(attempt(question.id, question.conceptId, i % 2)); }
      expect(new Set(session.map((item) => item.questionId)).size).toBe(DIAGNOSTIC_LENGTH);
      expect(new Set(session.map((item) => item.conceptId)).size).toBeGreaterThanOrEqual(Math.min(6, conceptsOf(subject).length));
    }
  });

  it('drops to a prerequisite after a failure', () => {
    const next = nextDiagnostic('physics', [attempt('ac-impedance:1', 'ac', 0)], [], 1);
    expect(conceptById.get('ac')!.prereqs).toContain(next.conceptId);
  });

  it('names the earliest weak prerequisite as the root cause', () => {
    const fail = (id: string) => [1, 2, 3].map((seed) => attempt(`${templatesOf(id)[0].id}:${seed}`, id, 0));
    const roots = rootCauses('physics', [...fail('ohm'), ...fail('circuits'), ...fail('ac')]);
    expect(roots[0].concept.id).toBe('ohm');
    expect(roots[0].blocks.map((concept) => concept.id)).toEqual(expect.arrayContaining(['circuits', 'ac']));
  });

  it('narrows the readiness interval as evidence grows, and orders its bounds', () => {
    const none = readiness('chemistry', []);
    const many = readiness('chemistry', conceptsOf('chemistry').flatMap((concept) => SEEDS.slice(0, 8).map((seed) => attempt(`${templatesOf(concept.id)[0].id}:${seed}`, concept.id, 1))));
    expect(none.coverage).toBe(0);
    expect(many.coverage).toBe(100);
    expect(many.high - many.low).toBeLessThan(none.high - none.low);
    for (const value of [none, many]) { expect(value.low).toBeLessThanOrEqual(value.mid); expect(value.mid).toBeLessThanOrEqual(value.high); }
  });

  it('raises mastery on success, and trusts a written answer more than a choice', () => {
    const one = (kind: 'mcq' | 'essay') => masteryOf('ohm', [attempt('ohm-power:1', 'ohm', 1, { kind })]).value;
    expect(one('mcq')).toBeGreaterThan(0.35);
    expect(one('essay')).toBeGreaterThan(one('mcq'));
  });

  it('repeats the same idea with new numbers after a mistake', () => {
    const next = nextPractice('ohm', [attempt('ohm-stretch:1', 'ohm', 0)], 1);
    expect(next.templateId).toBe('ohm-stretch');
    expect(next.id).not.toBe('ohm-stretch:1');
  });
});

describe('mock paper', () => {
  it('splits marks equally between choice and written answers without repeats', () => {
    for (const subject of subjectIds) for (const size of ['short', 'full'] as const) for (const salt of [1, 2, 3, 40]) {
      const items = buildMock(subject, size, salt);
      const marks = (kind: string) => items.filter((item) => item.kind === kind).reduce((sum, item) => sum + item.marks, 0);
      expect(marks('mcq'), `${subject} ${size} ${salt}`).toBe(marks('essay'));
      expect(marks('essay')).toBeGreaterThan(0);
      expect(new Set(items.map((item) => item.question.id)).size).toBe(items.length);
    }
  });
});

describe('plan', () => {
  const now = new Date('2026-12-26T09:00:00');
  const settings = { examDate: '2027-06-20', minutesPerDay: 90, subjects: ['physics', 'math'] as SubjectId[], restDay: 5 };

  it('respects the daily budget, the rest day, and the horizon', () => {
    const plan = buildPlan(settings, [], now);
    expect(plan).toHaveLength(14);
    plan.forEach((day) => { expect(day.tasks.reduce((sum, task) => sum + task.minutes, 0)).toBeLessThanOrEqual(90); if (day.rest) expect(day.tasks).toHaveLength(0); });
    expect(plan.filter((day) => day.rest)).toHaveLength(2);
    expect(plan.some((day) => day.tasks.some((task) => task.kind === 'mock'))).toBe(true);
    expect(plan.some((day) => day.tasks.some((task) => task.kind === 'review'))).toBe(true);
  });

  it('puts foundations before the topics that need them, and stops new topics at the end', () => {
    const learn = buildPlan(settings, [], now).flatMap((day) => day.tasks).filter((task) => task.kind === 'learn').map((task) => task.concept!.id);
    expect(learn.indexOf('derivative')).toBeLessThan(learn.indexOf('derivative-apps'));
    expect(buildPlan({ ...settings, examDate: '2026-12-29' }, [], now).flatMap((day) => day.tasks).some((task) => task.kind === 'learn')).toBe(false);
    expect(buildPlan({ ...settings, examDate: '2026-12-20' }, [], now)).toEqual([]);
    expect(daysUntil('2026-12-27', now)).toBe(1);
  });

  it('surfaces a forgotten concept the same day', () => {
    const at = '2026-12-26T06:00:00.000Z';
    expect(dueConcepts([attempt('ohm-power:1', 'ohm', 0, { at })], new Date('2026-12-26T07:00:00Z')).map((concept) => concept.id)).toEqual(['ohm']);
  });
});

describe('spacing', () => {
  it.each([['client', clientFsrs], ['server', serverFsrs]])('%s intervals grow with successful recall', (_name, schedule) => {
    let card = null as Parameters<typeof clientFsrs>[0]; let now = new Date('2026-01-01T00:00:00Z'); const intervals: number[] = [];
    for (let i = 0; i < 4; i += 1) { const result = schedule(card, 'good', now); intervals.push(result.intervalDays); card = result.card; now = new Date(result.nextReviewAt); }
    for (let i = 1; i < intervals.length; i += 1) expect(intervals[i], intervals.join()).toBeGreaterThan(intervals[i - 1]);
    const lapse = schedule(card, 'again', now);
    expect(lapse.intervalDays).toBeLessThan(0.01);
    expect(lapse.stability).toBeLessThan(card!.stability);
    expect(lapse.card.lapses).toBe(1);
  });
  it('keeps the two runtimes identical', () => {
    const now = new Date('2026-01-01T00:00:00Z');
    for (const grade of ['again', 'hard', 'good', 'easy'] as const) expect(clientFsrs(null, grade, now)).toEqual(serverFsrs(null, grade, now));
  });
});

describe('storage and reporting', () => {
  it('merges two devices without losing or duplicating attempts', () => {
    const a = attempt('ohm-power:1', 'ohm', 1); const b = attempt('ohm-power:2', 'ohm', 0);
    const merged = mergeStates({ ...normalize(null), attempts: [a, b], updatedAt: '2026-12-01T00:00:00Z' }, { ...normalize(null), attempts: [a], updatedAt: '2026-12-02T00:00:00Z' });
    expect(merged.attempts.map((item) => item.id)).toEqual([a.id, b.id]);
  });
  it('drops malformed records instead of crashing', () => {
    expect(normalize({ attempts: [{ id: 1 }, null, { id: 'x', questionId: 'q', conceptId: 'nope', score: 1, at: 'z' }], plan: 'x' }).attempts).toEqual([]);
  });
  it('shares numbers and topics only', () => {
    const now = new Date(clock + 1000);
    const text = reportText(weekReport([attempt('ohm-stretch:1', 'ohm', 0, { slip: 'stretch-area' }), attempt('ohm-stretch:2', 'ohm', 0, { slip: 'stretch-area' })], 'ar', now), 'منة', 'ar');
    expect(text).toContain('قانون أوم والمقاومة');
    expect(text).toContain('وليس درجة رسمية');
    expect(text).not.toContain('سلك منتظم');
  });
});
