import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildPaper, paperMarks } from '../src/exam/paper';
import { openMistakes } from '../src/exam/mistakes';
import { conceptsOf, subjectIds } from '../src/exam/concepts';
import { templates } from '../src/exam/bank';
import { sharedItems } from '../src/exam/classShare';
import { loadReviews, reviewCsv, saveReview } from '../src/exam/bankReview';
import { priorities } from '../src/exam/plan';
import type { Attempt } from '../src/exam/engine';

const attempt = (questionId: string, conceptId: string, score: number, minute: number, slip?: string): Attempt => ({ id: `${questionId}@${minute}`, questionId, conceptId, kind: 'mcq', score, slip, mode: 'practice', at: new Date(Date.UTC(2026, 11, 20, 10, minute)).toISOString(), ms: 1000 });

describe('exam paper', () => {
  const spec = (subject: (typeof subjectIds)[number], versions = 4) => ({ conceptIds: conceptsOf(subject).map((concept) => concept.id), choices: 10, written: 3, versions, code: 4821 });

  it('gives every version the same questions, marks, and a correct key', () => {
    for (const subject of subjectIds) {
      const papers = buildPaper(spec(subject));
      expect(papers).toHaveLength(4);
      const ids = (index: number) => papers[index].items.map((item) => item.question.id).sort();
      papers.forEach((paper, index) => {
        expect(ids(index)).toEqual(ids(0));
        expect(paperMarks(paper)).toBe(paperMarks(papers[0]));
        const mcq = paper.items.filter((item) => item.kind === 'mcq');
        expect(paper.key).toHaveLength(mcq.length);
        mcq.forEach((item, at) => expect(item.options[paper.key[at]].correct).toBe(true));
        expect(paper.items.filter((item) => item.kind === 'essay')).toHaveLength(3);
        expect(new Set(paper.items.map((item) => item.question.stem.ar)).size).toBe(paper.items.length);
      });
      expect(new Set(papers.map((paper) => paper.key.join())).size).toBeGreaterThan(1);
    }
  });

  it('rebuilds the same paper from the same code, and another from a new code', () => {
    expect(JSON.stringify(buildPaper(spec('physics')))).toBe(JSON.stringify(buildPaper(spec('physics'))));
    expect(JSON.stringify(buildPaper({ ...spec('physics'), code: 9 }))).not.toBe(JSON.stringify(buildPaper(spec('physics'))));
  });

  it('never repeats a question to fill a request it cannot meet', () => {
    const [paper] = buildPaper({ conceptIds: ['kirchhoff'], choices: 20, written: 6, versions: 1, code: 7 });
    expect(new Set(paper.items.map((item) => item.question.stem.ar)).size).toBe(paper.items.length);
    expect(buildPaper({ conceptIds: [], choices: 10, written: 2, versions: 1, code: 1 })[0].items).toEqual([]);
  });
});

describe('mistake notebook', () => {
  it('keeps a mistake open until the same idea is solved', () => {
    const wrong = attempt('ohm-stretch:1', 'ohm', 0, 1, 'stretch-area');
    expect(openMistakes([wrong])[0]).toMatchObject({ slip: 'stretch-area', count: 1 });
    expect(openMistakes([wrong, attempt('ohm-stretch:9', 'ohm', 1, 2)])).toEqual([]);
    expect(openMistakes([wrong, attempt('ohm-stretch:9', 'ohm', 1, 2), attempt('ohm-stretch:11', 'ohm', 0, 3, 'inverse')])).toHaveLength(1);
  });

  it('puts the most repeated thinking error first and unnamed ones last', () => {
    const groups = openMistakes([attempt('ohm-power:1', 'ohm', 0, 1), attempt('wire-field:1', 'magnetism', 0, 2, 'unit'), attempt('wire-force:1', 'magnetism', 0, 3, 'unit'), attempt('ohm-stretch:1', 'ohm', 0, 4, 'stretch-area')]);
    expect(groups.map((group) => group.slip)).toEqual(['unit', 'stretch-area', null]);
  });
});

describe('study order', () => {
  it('never places a topic before an unfinished topic it is built on', () => {
    const order = priorities(subjectIds, []).map((entry) => entry.concept);
    order.forEach((concept, index) => concept.prereqs.forEach((id) => expect(order.findIndex((item) => item.id === id), `${concept.id} after ${id}`).toBeLessThan(index)));
    expect(order.length).toBe(new Set(templates.map((template) => template.conceptId)).size);
  });
});

describe('what a class receives', () => {
  it('is a band per measured topic and nothing else', () => {
    const items = sharedItems([attempt('ohm-stretch:1', 'ohm', 0, 1, 'stretch-area'), attempt('ohm-stretch:2', 'ohm', 0, 2, 'stretch-area')]);
    expect(items).toEqual([{ concept: 'ohm', band: 'weak', slip: 'stretch-area' }]);
    expect(sharedItems([])).toEqual([]);
  });
});

describe('bank review export', () => {
  const data = new Map<string, string>();
  beforeEach(() => { data.clear(); vi.stubGlobal('localStorage', { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => void data.set(key, value) }); });
  afterEach(() => vi.unstubAllGlobals());

  it('lists every model, keeps notes, and cannot inject a spreadsheet formula', () => {
    saveReview('ohm-stretch', 'fix', '=HYPERLINK("http://x")');
    const csv = reviewCsv(loadReviews(), 'أ. منى');
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv.split('\r\n')).toHaveLength(templates.length + 1);
    expect(csv).toContain(`"'=HYPERLINK(""http://x"")"`);
    expect(csv).toContain('محتاج تعديل');
  });
});
