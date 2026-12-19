/** @vitest-environment jsdom */
/**
 * shareArrivalFirstRead.test.js: THE SHARE FLAG'S FIRST READ (the list's L40, the chair's find of X-8; cured on EDIT PAGE 2's lane).
 * A made draft's "Share" opens the saved page with `?share=open`, and the page opens the Community tab's "Sharing" once
 * (settlementDetail/shareOnArrival.js). The flag was read in a state initializer that also took the ask out of the address, so
 * a render begun and thrown away before the page stood (a suspended first render) left the page that did stand reading an
 * address already cleared. THE GUARANTEE: reading the ask changes nothing, so every render before the page stands reads the same
 * answer; the ask is taken out of the address once the page stands (an effect), so a reload or a return opens nothing.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { shareAskedOnArrival, forgetShareAsk, SHARE_ON_ARRIVAL } from '../../src/components/settlementDetail/shareOnArrival.js';

const at = (path) => window.history.replaceState(null, '', path);
afterEach(() => at('/'));

describe('the share flag\'s first read', () => {
  test('two reads before the page stands both answer yes; the address keeps the ask until the page forgets it', () => {
    at(`/settlements/zq-save${SHARE_ON_ARRIVAL}#top`);
    expect(shareAskedOnArrival(), 'a first render').toBe(true);
    expect(shareAskedOnArrival(), 'a second render, the first thrown away').toBe(true);
    expect(window.location.search).toBe('?share=open');
    forgetShareAsk();
    expect(window.location.pathname + window.location.search + window.location.hash).toBe('/settlements/zq-save#top');
    expect(shareAskedOnArrival(), 'a reload: nothing asked').toBe(false);
  });

  test('forgetting keeps every other part of the address and adds no history entry', () => {
    at('/settlements/zq-save?a=1&share=open&b=2');
    const length = window.history.length;
    forgetShareAsk();
    expect(window.location.search).toBe('?a=1&b=2');
    expect(window.history.length).toBe(length);
  });

  test('an address with no ask, or another value, reads no; forgetting it changes nothing', () => {
    for (const path of ['/settlements/zq-save', '/settlements/zq-save?share=closed']) {
      at(path);
      expect(shareAskedOnArrival()).toBe(false);
      forgetShareAsk();
      expect(window.location.pathname + window.location.search).toBe(path);
    }
  });

  test('the saved page reads the flag in its initializer and forgets the ask in an effect, once it stands', () => {
    const src = readFileSync(join(process.cwd(), 'src/components/SettlementDetail.jsx'), 'utf8');
    expect(src).toMatch(/useState\(shareAskedOnArrival\)/);
    expect(src).toMatch(/useEffect\(\(\) => \{ if \(shareOnArrival\) forgetShareAsk\(\); \}, \[shareOnArrival\]\);/);
  });
});
