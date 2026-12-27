import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Attempt } from '../src/exam/engine';

const attempt = (id: string): Attempt => ({ id, questionId: 'ohm-power:1', conceptId: 'ohm', kind: 'mcq', score: 1, mode: 'practice', at: '2026-12-01T10:00:00.000Z', ms: 1000 });
const data = new Map<string, string>();
const storage = { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => void data.set(key, value), removeItem: (key: string) => void data.delete(key), key: (i: number) => [...data.keys()][i] ?? null, get length() { return data.size; } };

describe('progress ownership on a shared device', () => {
  beforeEach(() => { data.clear(); vi.stubGlobal('localStorage', storage); vi.stubGlobal('window', { localStorage: storage, dispatchEvent: () => true }); });
  afterEach(() => vi.unstubAllGlobals());

  it('moves guest work to the first account and hides it from the next one', async () => {
    const { setUserScope } = await import('../src/lib/userScope');
    const { addAttempts, adoptGuestProgress, loadExam } = await import('../src/exam/store');
    setUserScope(null); addAttempts([attempt('offline')]);
    setUserScope('guest-1'); adoptGuestProgress('guest-1', true); addAttempts([attempt('guest')]);
    expect(loadExam().attempts.map((item) => item.id).sort()).toEqual(['guest', 'offline']);
    setUserScope('mona'); adoptGuestProgress('mona', false);
    expect(loadExam().attempts).toHaveLength(2);
    setUserScope('omar'); adoptGuestProgress('omar', false);
    expect(loadExam().attempts).toHaveLength(0);
  });
});
