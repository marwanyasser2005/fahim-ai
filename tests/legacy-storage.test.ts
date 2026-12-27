import { beforeEach, describe, expect, it } from 'vitest';
import { migrateLegacyStorage } from '../src/lib/legacyStorage';

class MemoryStorage {
  data = new Map<string, string>();
  get length() { return this.data.size; }
  key(index: number) { return [...this.data.keys()][index] ?? null; }
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { this.data.set(key, value); }
  removeItem(key: string) { this.data.delete(key); }
  clear() { this.data.clear(); }
}

describe('progress saved under the former product name', () => {
  let storage: MemoryStorage;
  beforeEach(() => { storage = new MemoryStorage(); });

  it('moves every old key once, including per-account ones', () => {
    storage.setItem('fahim-review-cards-v1', 'legacy'); storage.setItem('fahim-review-cards-v1:user-1', 'scoped'); storage.setItem('other', 'x');
    expect(migrateLegacyStorage(storage as unknown as Storage)).toBe(2);
    expect(storage.getItem('takhta-review-cards-v1')).toBe('legacy');
    expect(storage.getItem('takhta-review-cards-v1:user-1')).toBe('scoped');
    expect(storage.getItem('fahim-review-cards-v1')).toBeNull();
    expect(storage.getItem('other')).toBe('x');
    expect(migrateLegacyStorage(storage as unknown as Storage)).toBe(0);
  });

  it('never overwrites newer data', () => {
    storage.setItem('fahim-theme', 'dark'); storage.setItem('takhta-theme', 'light');
    migrateLegacyStorage(storage as unknown as Storage);
    expect(storage.getItem('takhta-theme')).toBe('light');
  });
});
