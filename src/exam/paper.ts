import { templates, templatesOf } from './bank';
import { createRng } from './rng';
import type { Option, Question, Template } from './types';

export type PaperSpec = { conceptIds: string[]; choices: number; written: number; versions: number; code: number };
export type PaperItem = { question: Question; options: Option[]; kind: 'mcq' | 'essay'; marks: number };
export type PaperVersion = { index: number; items: PaperItem[]; key: number[] };

/** Turns through the topics so a paper covers all of them before repeating one. */
function rotate(conceptIds: string[], count: number, code: number, usable: (template: Template) => boolean) {
  const rng = createRng(code);
  const groups = conceptIds.map((id) => rng.shuffle(templatesOf(id).filter(usable))).filter((group) => group.length);
  const picked: Question[] = [];
  for (let round = 0; groups.length && picked.length < count; round += 1) {
    for (const group of groups) {
      if (picked.length >= count) break;
      const lap = Math.floor(round / group.length);
      picked.push(group[round % group.length].build(code + lap));
    }
  }
  // A choice template has few variants; drop a question that came out word for word the same.
  return picked.filter((question, index) => picked.findIndex((other) => other.stem.ar === question.stem.ar) === index);
}

/** Every version holds the same questions, so marks compare fairly; only order and letters differ. */
export function buildPaper(spec: PaperSpec): PaperVersion[] {
  const essays = rotate(spec.conceptIds, spec.written, spec.code, (template) => template.hasEssay);
  const used = new Set(essays.map((question) => question.templateId));
  const mcq = rotate(spec.conceptIds, spec.choices, spec.code + 1, (template) => !used.has(template.id));
  return Array.from({ length: spec.versions }, (_, index) => {
    const rng = createRng(spec.code * 31 + index + 1);
    const order = index === 0 ? mcq : rng.shuffle(mcq);
    const items: PaperItem[] = [
      ...order.map((question) => ({ question, options: index === 0 ? question.options : rng.shuffle(question.options), kind: 'mcq' as const, marks: 1 })),
      ...essays.map((question) => ({ question, options: [], kind: 'essay' as const, marks: question.essay!.reduce((sum, step) => sum + step.marks, 0) })),
    ];
    return { index, items, key: items.filter((item) => item.kind === 'mcq').map((item) => item.options.findIndex((option) => option.correct)) };
  });
}

export const paperMarks = (version: PaperVersion) => version.items.reduce((sum, item) => sum + item.marks, 0);
export const bankSize = templates.length;
