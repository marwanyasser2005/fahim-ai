import { describe, expect, it } from 'vitest';
import { isFirstPartyApi } from '../src/lib/supabase/apiTarget';

const origin = 'https://class.example';
describe('session request scope', () => {
  it.each(['/api/chat', '/api/learning-paths?id=1', origin + '/api/quiz'])('accepts %s', target => {
    expect(isFirstPartyApi(target, origin)).toBe(true);
  });
  it.each(['https://other.example/api/chat', '//other.example/api/chat', '/api/../profile', '/profile', 'http://class.example/api/chat'])('declines %s', target => {
    expect(isFirstPartyApi(target, origin)).toBe(false);
  });
});
