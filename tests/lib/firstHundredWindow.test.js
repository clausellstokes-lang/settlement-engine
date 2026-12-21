/**
 * firstHundredWindow.test.js - the First Hundred's address and its crawler listing, inside and outside its window
 * (the owner, 2026-12-21: "First 100 will only show for the first six months"; HUNDRED 2 of the twenty-fifth chair,
 * unit (b)).
 *
 * Inside the window (today's build: no VITE_LAUNCHED_ON) nothing changes. Outside it the address answers exactly as an
 * unknown address answers (the page not found, the address kept), the old `?view=` link as an unknown view, and the
 * site map and the prerender (both read isIndexable) leave it out.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveLocation } from '../../src/lib/routes.js';
import { isIndexable, staticUrls } from '../../scripts/generate-sitemap.mjs';
import { ROUTES } from '../../src/lib/routes.js';

const OVER = '2020-01-01'; // six months after it ended in mid-2020
const ROUTE = ROUTES.find((r) => r.view === 'first-hundred');
const listed = () => staticUrls().some((u) => u.loc.endsWith('/first-hundred'));

afterEach(() => { vi.unstubAllEnvs(); });

describe('inside the window (no value): the address and the listing are as today', () => {
  it('the address draws the First Hundred', () => {
    expect(resolveLocation('/first-hundred')).toEqual({ view: 'first-hundred', params: {} });
    expect(resolveLocation('/?view=first-hundred')).toEqual({ view: 'first-hundred', params: {}, legacy: true });
  });

  it('the site map and the prerender list it', () => {
    expect(isIndexable(ROUTE)).toBe(true);
    expect(listed()).toBe(true);
  });

  it('a launch date whose window is still open changes nothing', () => {
    vi.stubEnv('VITE_LAUNCHED_ON', '2999-01-01');
    expect(resolveLocation('/first-hundred')).toEqual({ view: 'first-hundred', params: {} });
    expect(listed()).toBe(true);
  });
});

describe('outside the window: the address is an unknown address and nothing lists it', () => {
  it('the address answers exactly as an unknown address answers', () => {
    vi.stubEnv('VITE_LAUNCHED_ON', OVER);
    expect(resolveLocation('/first-hundred')).toEqual(resolveLocation('/no-such-page'));
    expect(resolveLocation('/first-hundred').notFound).toBe(true);
  });

  it('the old ?view= link answers exactly as an unknown view answers', () => {
    vi.stubEnv('VITE_LAUNCHED_ON', OVER);
    expect(resolveLocation('/?view=first-hundred')).toEqual(resolveLocation('/?view=no-such-view'));
  });

  it('the site map and the prerender leave it out', () => {
    vi.stubEnv('VITE_LAUNCHED_ON', OVER);
    expect(isIndexable(ROUTE)).toBe(false);
    expect(listed()).toBe(false);
  });
});
