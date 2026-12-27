/**
 * The product was called "Fahim" until December 2026. Learners who used it have
 * progress under `fahim-*` keys; this moves each key to its `takhta-*` name once.
 * It must run before anything reads storage, so main.tsx imports it first.
 */
export function migrateLegacyStorage(storage: Storage) {
  const legacy: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key?.startsWith('fahim-')) legacy.push(key);
  }
  for (const key of legacy) {
    const next = `takhta-${key.slice('fahim-'.length)}`;
    const value = storage.getItem(key);
    if (value !== null && storage.getItem(next) === null) storage.setItem(next, value);
    storage.removeItem(key);
  }
  return legacy.length;
}

if (typeof window !== 'undefined') {
  try {
    migrateLegacyStorage(window.localStorage);
    migrateLegacyStorage(window.sessionStorage);
  } catch {
    /* Storage can be blocked or full. The old keys stay in place. */
  }
}
