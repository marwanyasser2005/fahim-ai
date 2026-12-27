/** Only the browser's own API routes may receive a session bearer token. */
export function isFirstPartyApi(target: string, origin: string): boolean {
  try {
    const url = new URL(target, origin);
    return url.origin === origin && !url.username && !url.password && url.pathname.startsWith('/api/');
  } catch {
    return false;
  }
}
