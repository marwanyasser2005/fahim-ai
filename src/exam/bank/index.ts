import type { Question, SubjectId, Template } from '../types';
import { conceptById } from '../concepts';
import { physics } from './physics';
import { chemistry } from './chemistry';
import { math } from './math';
import { biology } from './biology';
import { mechanics } from './mechanics';

export const templates: Template[] = [...physics, ...chemistry, ...biology, ...math, ...mechanics];
export const templateById = new Map(templates.map((template) => [template.id, template]));
export const templatesOf = (conceptId: string) => templates.filter((template) => template.conceptId === conceptId);
export const subjectOf = (template: Template): SubjectId => conceptById.get(template.conceptId)!.subject;

/** Rebuild the exact question a learner saw from its stored id. */
export function questionFromId(id: string): Question | null {
  const [templateId, seed] = id.split(':');
  const template = templateById.get(templateId);
  return template && Number.isFinite(Number(seed)) ? template.build(Number(seed)) : null;
}
