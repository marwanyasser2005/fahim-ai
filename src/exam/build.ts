import { createRng, hashSeed, type Rng } from './rng';
import { fmt, withUnit } from './format';
import type { EssayStep, L, Option, Question, Template } from './types';

export type Pair = [ar: string, en: string];
export const T = ([ar, en]: Pair): L => ({ ar, en });

export type NumericSpec = {
  stem: Pair;
  unit: string;
  answer: number;
  /** Each wrong value is what a learner gets by making that specific slip. */
  wrong: Array<[value: number, slip: string]>;
  solution: Pair[];
  essay?: EssayStep[];
};

const FILLERS = [2, 0.5, 1.5, 0.75, 3, 1.25, 4, 0.2];
const close = (a: number, b: number) => fmt(a) === fmt(b) || Math.abs(a - b) <= 0.02 * Math.max(Math.abs(a), Math.abs(b));

export function numeric(id: string, conceptId: string, difficulty: number, make: (r: Rng) => NumericSpec): Template {
  const build = (seed: number): Question => {
    const rng = createRng(hashSeed(`${id}:${seed}`));
    const spec = make(rng);
    const values: Array<{ value: number; slip?: string }> = [{ value: spec.answer }];
    const add = (value: number, slip: string) => {
      if (values.length < 4 && Number.isFinite(value) && !values.some((entry) => close(entry.value, value))) values.push({ value, slip });
    };
    spec.wrong.forEach(([value, slip]) => add(value, slip));
    // Only when two slips collapse onto the same number: neutral arithmetic errors fill the gap.
    const integers = Number.isInteger(spec.answer) && Math.abs(spec.answer) < 1000;
    for (const factor of FILLERS) {
      const value = spec.answer === 0 ? factor * 2 : spec.answer * factor;
      add(integers ? Math.round(value) : value, 'arithmetic');
    }
    for (let step = 1; values.length < 4; step += 1) add(spec.answer + step, 'arithmetic');
    const options: Option[] = rng.shuffle(values.map((entry, index) => ({ text: withUnit(entry.value, spec.unit), correct: index === 0, slip: entry.slip })));
    return { id: `${id}:${seed}`, templateId: id, conceptId, difficulty, stem: T(spec.stem), options, solution: spec.solution.map(T), essay: spec.essay };
  };
  return { id, conceptId, difficulty, build, hasEssay: Boolean(build(1).essay) };
}

export type ChoiceVariant = { stem: Pair; answer: Pair; wrong: Array<[text: Pair, slip: string]>; why: Pair };

export function choice(id: string, conceptId: string, difficulty: number, variants: ChoiceVariant[] | ((r: Rng) => ChoiceVariant)): Template {
  return {
    id, conceptId, difficulty, hasEssay: false,
    build: (seed) => {
      const rng = createRng(hashSeed(`${id}:${seed}`));
      // Seeds walk the variants in order, so a learner sees every one before a repeat.
      const spec = typeof variants === 'function' ? variants(rng) : variants[Math.abs(seed) % variants.length];
      const options: Option[] = rng.shuffle([
        { text: T(spec.answer), correct: true },
        ...spec.wrong.map(([text, slip]) => ({ text: T(text), correct: false, slip })),
      ]);
      return { id: `${id}:${seed}`, templateId: id, conceptId, difficulty, stem: T(spec.stem), options, solution: [T(spec.why)] };
    },
  };
}

/** The first option is the correct law; positions rotate with the marks step so it is never always first. */
export function law(ask: Pair, options: Pair[], position: number, marks = 1): EssayStep {
  const answer = position % options.length;
  const [correct, ...rest] = options.map(T);
  rest.splice(answer, 0, correct);
  return { kind: 'law', ask: T(ask), options: rest, answer, marks };
}

export function num(ask: Pair, unit: string, value: number, marks = 1, from?: (previous: number[]) => number): EssayStep {
  return { kind: 'num', ask: T(ask), unit, value, marks, from };
}
