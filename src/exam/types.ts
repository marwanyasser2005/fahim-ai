export type Lang = 'ar' | 'en';
export type L = { ar: string; en: string };
export type SubjectId = 'physics' | 'chemistry' | 'biology' | 'math' | 'mechanics';

/** One node of the prerequisite graph. `weight` is a planning weight, not an official mark share. */
export type Concept = {
  id: string;
  subject: SubjectId;
  name: L;
  prereqs: string[];
  weight: number;
  /** The rule a learner must hold to solve anything in this concept. */
  rule: L;
};

/** A named thinking error. Every wrong option points at exactly one. */
export type Slip = { name: L; fix: L };

export type Option = { text: L; correct: boolean; slip?: string };

export type EssayStep =
  | { kind: 'law'; ask: L; options: L[]; answer: number; marks: number }
  | {
      kind: 'num';
      ask: L;
      unit: string;
      value: number;
      marks: number;
      /** Recomputes the expected value from the learner's own earlier numbers (error carried forward). */
      from?: (previous: number[]) => number;
    };

export type Question = {
  /** `${templateId}:${seed}` — enough to rebuild the exact question later. */
  id: string;
  templateId: string;
  conceptId: string;
  /** Difficulty on the IRT ability scale, roughly -2..2. Expert-assigned, not yet calibrated on learners. */
  difficulty: number;
  stem: L;
  options: Option[];
  solution: L[];
  essay?: EssayStep[];
};

export type Template = {
  id: string;
  conceptId: string;
  difficulty: number;
  hasEssay: boolean;
  build: (seed: number) => Question;
};
