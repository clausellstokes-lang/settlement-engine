/** @vitest-environment jsdom */
/** batchFacts.test.js - the device, the browser, the account and the page's pattern. */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { accountKind, browserFamily, deviceKind, pagePattern } from '../../src/lib/batchFacts.js';
import { ROUTES } from '../../src/lib/routes.js';
import { everyRow } from '../helpers/everyRow.js';

const afterRow = () => { vi.unstubAllGlobals(); };
afterEach(afterRow);

describe('batchFacts', () => {
  test('deviceKind reads the main pointer and the short side of the screen', () => {
    const at = (coarse, width, height) => {
      vi.stubGlobal('matchMedia', () => ({ matches: coarse }));
      vi.stubGlobal('screen', { width, height });
      return deviceKind();
    };
    expect(at(true, 390, 844)).toBe('phone');
    expect(at(true, 844, 390)).toBe('phone');
    expect(at(true, 820, 1180)).toBe('tablet');
    expect(at(false, 390, 844)).toBe('desktop');
  });

  test('browserFamily: %s', () => everyRow([
    ['chrome', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'],
    ['chrome', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1'],
    ['safari', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15'],
    ['firefox', 'Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0'],
    ['edge', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0'],
    ['samsung', 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36'],
    ['other', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 OPR/115.0.0.0'],
    ['other', ''],
  ], (family, ua) => { expect(browserFamily(ua)).toBe(family); }, afterRow));

  test('accountKind', () => {
    const user = { id: 'u' };
    expect(accountKind({ user: null, tier: 'anon' })).toBe('signed_out');
    expect(accountKind({ user, tier: 'free', role: 'user' })).toBe('free');
    expect(accountKind({ user, tier: 'premium', role: 'user' })).toBe('cartographer');
    expect(accountKind({ user, tier: 'premium', role: 'user', isFounder: true })).toBe('founder');
    expect(accountKind({ user, tier: 'premium', role: 'admin', isFounder: true })).toBe('staff');
    expect(accountKind(null, true)).toBe('staff');
    // Not read yet: nothing is said.
    expect(accountKind({ user: null, loading: true })).toBeUndefined();
    expect(accountKind({ user, tier: 'free', planUnread: true })).toBeUndefined();
  });

  test('pagePattern holds no ID and nothing after the path', () => {
    const of = {
      '/': '/', '/forge': '/forge', '/about/guide': '/about/guide', '/gallery/at-war': '/gallery/at-war',
      '/settlements/3f2504e0?tab=npcs#a': '/settlements/:id', '/settlements/abc/preview': '/settlements/:id/preview',
      '/gallery/old-mill': '/gallery/:id', '/gallery/by/Freya': '/gallery/by/:id', '/gallery/tier/town': '/gallery/tier/:id',
      '/compendium/tier-thorp': '/compendium/:id', '/3f2504e0': '/:other',
      // an address the site does not have may hold a word a person typed: none of it is kept
      '/lady-mirelle': '/:other', '/about/lady-mirelle': '/:other', '/checkout/lady-mirelle': '/:other', '/forge/lady-mirelle': '/:other',
    };
    expect(Object.fromEntries(Object.keys(of).map((p) => [p, pagePattern(p)]))).toEqual(of);
  });

  test('pagePattern names every page of the routing table whole', () => {
    const paths = ROUTES.map((r) => r.path);
    expect(paths.length).toBeGreaterThan(30);
    expect(paths.map((p) => pagePattern(p))).toEqual(paths);
  });
});
