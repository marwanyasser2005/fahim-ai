import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const dashboard = readFileSync(new URL('../src/pages/Dashboard.tsx', import.meta.url), 'utf8');
const quiz = readFileSync(new URL('../src/pages/QuizLab.tsx', import.meta.url), 'utf8');
const navigation = readFileSync(new URL('../src/lib/appNavigation.ts', import.meta.url), 'utf8');
const dock = readFileSync(new URL('../src/components/MobileDock.tsx', import.meta.url), 'utf8');

describe('learning experience', () => {
  it('makes exam practice, not chat or gamification, the primary action', () => {
    expect(navigation).toContain("to: '/exam'");
    expect(dock).toMatch(/to: '\/exam',[^}]+primary: true/);
  });

  it('centres the dashboard on evidence, misconceptions, and retention', () => {
    expect(dashboard).toContain('LearningEvidencePanel');
    expect(dashboard).toContain('MisconceptionMap');
    expect(dashboard).toContain('stats.dueReviews');
    expect(dashboard).not.toMatch(/\bTrophy\b|\bFlame\b|\bxp\b/i);
  });

  it('requires learner reasoning before server grading', () => {
    expect(quiz).toContain('reasoning.trim().length < 8');
    expect(quiz).toContain('payload: { reasonings:');
    expect(quiz).toContain('Reviewable diagnosis');
  });

  it('does not render the correct answer after an incorrect response', () => {
    expect(quiz).not.toContain('{result.correctAnswer}');
    expect(quiz).toContain('result?.correct && result.correctIndex');
    expect(quiz).toContain('Post-intervention retry');
  });
});
