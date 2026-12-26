/** @vitest-environment jsdom */
/**
 * barMark.test.js: the mark of the dark look in the address bar and in the page's canonical address (src/lib/barMark.js): from the
 * reader's first touch on, on the public pages alone, with no step more in the history.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { canonicalInLook, keepBarMark, mayCarryMark } from '../../src/lib/barMark.js';
import { applyDocumentHead } from '../../src/lib/seo.js';
import { navigate } from '../../src/hooks/useRoute.js';

const night = (on) => document.documentElement.toggleAttribute('data-night', on);
const at = () => window.location.pathname + window.location.search + window.location.hash;
const canonical = () => document.head.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null;
const ogUrl = () => document.head.querySelector('meta[property="og:url"]')?.getAttribute('content') ?? null;
const touch = (how = 'pointerdown') => window.dispatchEvent(new Event(how));
const settled = () => new Promise((r) => { setTimeout(r, 0); });
const open = (address, state = null) => { window.history.replaceState(state, '', address); };

let stop = () => {};
beforeEach(() => { document.head.innerHTML = ''; window.scrollTo = vi.fn(); });
afterEach(() => { stop(); stop = () => {}; night(false); open('/'); });

describe('before the first touch', () => {
  it('nothing carries the mark, whatever is drawn and whichever look stands', async () => {
    night(true); open('/gallery/oakmere'); stop = keepBarMark();
    applyDocumentHead('gallery', { slug: 'oakmere' }); window.dispatchEvent(new Event('scroll')); window.dispatchEvent(new Event('focus'));
    await settled();
    expect([at(), canonical(), ogUrl()]).toEqual(['/gallery/oakmere', 'https://settlementforge.com/gallery/oakmere', 'https://settlementforge.com/gallery/oakmere']);
    touch();
    expect([at(), canonical(), ogUrl()]).toEqual(['/gallery/oakmere?card=dark', 'https://settlementforge.com/gallery/oakmere?card=dark', 'https://settlementforge.com/gallery/oakmere?card=dark']);
  });

  it('a pointer, a key and a finger are each a touch', () => {
    night(true);
    for (const how of ['pointerdown', 'keydown', 'touchstart']) {
      open('/pricing'); const end = keepBarMark();
      touch(how); expect(at(), how).toBe('/pricing?card=dark'); end();
    }
  });
});

describe('after it', () => {
  it('keeps the entry\'s own state and adds no step', () => {
    night(true); open('/forge', { town: true, pagePlace: 240 }); const steps = window.history.length;
    stop = keepBarMark(); touch();
    expect(at()).toBe('/forge?card=dark');
    expect(window.history.state).toEqual({ town: true, pagePlace: 240 });
    expect(window.history.length).toBe(steps);
  });

  it('a page that writes its own canonical again gets the mark again; the look turning by day takes all three off', async () => {
    night(true); open('/pricing?utm_source=x#plans'); applyDocumentHead('pricing'); stop = keepBarMark(); touch();
    applyDocumentHead('pricing');
    await settled();
    expect([at(), canonical()]).toEqual(['/pricing?utm_source=x&card=dark#plans', 'https://settlementforge.com/pricing?card=dark']);
    night(false);
    await settled();
    expect([at(), canonical(), ogUrl()]).toEqual(['/pricing?utm_source=x#plans', 'https://settlementforge.com/pricing', 'https://settlementforge.com/pricing']);
  });

  it('a marked link opened in the light look loses the mark', () => {
    open('/gallery?slug=ab&card=dark'); applyDocumentHead('gallery'); stop = keepBarMark();
    expect(at()).toBe('/gallery?slug=ab&card=dark');
    touch('touchstart');
    expect([at(), canonical()]).toEqual(['/gallery?slug=ab', 'https://settlementforge.com/gallery']);
  });

  it('the next page of the site carries it, a private one does not, and the same page asked for again adds no step', () => {
    night(true); open('/home'); stop = keepBarMark(); touch();
    navigate('gallery'); expect(at()).toBe('/gallery?card=dark');
    const steps = window.history.length;
    navigate('gallery'); expect(window.history.length).toBe(steps);
    navigate('settlements'); expect(at()).toBe('/settlements');
    navigate('account', { search: '?section=messages' }); expect(at()).toBe('/account?section=messages');
  });

  it('the front door hands out /home by night, for the bare root is a file, and the bare root by day', () => {
    expect(canonicalInLook('https://settlementforge.com/', true)).toBe('https://settlementforge.com/home?card=dark');
    expect(canonicalInLook('https://settlementforge.com/home?card=dark', false)).toBe('https://settlementforge.com/');
  });
});

describe('the addresses that are left alone', () => {
  const may = (address) => { const { pathname, search, hash } = new URL(address, 'https://x.test'); return mayCarryMark({ pathname, search, hash }); };

  it('the public pages may carry it', () => {
    for (const yes of ['/home', '/forge', '/gallery', '/gallery/oakmere', '/gallery?slug=ab', '/gallery/by/Sam_1', '/gallery/tier/town', '/compendium/tier-thorp', '/about/guide#at-the-table', '/pricing?utm_source=a', '/terms', '/home?card=dark']) expect(may(yes), yes).toBe(true);
  });

  it('no private page, no return, no sign-in, no old address and no words of a search may', () => {
    for (const no of [
      '/', '/?checkout=success&session_id=cs_1&dt=t', '/?view=gallery', '/pricing?checkout=cancelled&product=premium', '/home?code=abc', '/home?token_hash=abc&type=signup',
      '/home#access_token=abc&refresh_token=d', '/home#error=access_denied&error_code=otp_expired', '/home?error=access_denied', '/gallery#q=river', '/gallery?view=pricing', '/how-to?tab=faq', '/compendium?tab=stress',
      '/account', '/admin', '/signin?next=%2Faccount', '/register', '/reset-password', '/set-new-password', '/verify-email', '/confirm-email?token=x', '/checkout/success?session_id=x', '/settlements', '/settlements/abc', '/realm', '/search', '/feedback',
      '/no-such-page', '/create', '/gallery/%E0%A4%A',
    ]) expect(may(no), no).toBe(false);
  });
});
