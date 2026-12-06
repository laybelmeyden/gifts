import { describe, expect, it } from 'vitest';
import { routes } from './routes';
import { INDEXABLE_PATHS, ROBOTS_DISALLOW } from './seo';

describe('seo', () => {
  it('indexes only public marketing pages', () => {
    expect([...INDEXABLE_PATHS]).toEqual([routes.home, routes.rules, routes.signUp]);
  });

  it('keeps share links crawlable so noindex can be read', () => {
    const blocked: readonly string[] = ROBOTS_DISALLOW;
    expect(blocked.some((path) => path === '/w' || path.startsWith('/w/'))).toBe(false);
    expect(blocked).not.toContain(routes.signIn);
    expect(blocked).not.toContain(routes.myList);
  });

  it('blocks api, admin and unused board from crawling', () => {
    expect([...ROBOTS_DISALLOW]).toEqual(['/api/', routes.admin, routes.adminVideo, '/u/']);
  });

  it('does not disallow an indexable path', () => {
    for (const path of INDEXABLE_PATHS) {
      expect(ROBOTS_DISALLOW).not.toContain(path);
    }
  });
});
