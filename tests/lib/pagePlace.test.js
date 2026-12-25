/** @vitest-environment jsdom */
/**
 * THE READER'S PLACE ON EVERY PAGE (src/lib/pagePlace.js): Back to a long page, and a page loaded again, stand where the reader stood, although the
 * page is still short when the browser puts the scroll back. The browser is played: its window's height, the page's height, its scroll and its steps.
 * In a real browser: e2e/back-keeps-the-place.spec.js.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { goingToPlace, goToPlace, keepPagePlaces, REST_MS } from '../../src/lib/pagePlace.js';

let tall = 0; let at = 0; let stop = () => {};
const FRAME = 16;
const frames = (n) => vi.advanceTimersByTime(n * FRAME);
/** The page is scrolled, by whomever: as a browser does it, never past the page's end. */
const scroll = (to) => { at = Math.max(0, Math.min(to, tall - window.innerHeight)); window.dispatchEvent(new Event('scroll')); };
/** A press on something that leads to another page of the site (hooks/useRoute.js :: navigate). */
const press = (path) => {
  document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const left = window.history.state;
  window.history.pushState(null, '', path);
  window.dispatchEvent(new Event('sf:navigate'));
  scroll(0);
  return left;
};
/** The browser's step to an entry: the address and the state change, the page has not been drawn again yet, and the scroll is cut to it. */
const step = (path, state, short = 900) => {
  window.history.replaceState(state, '', path);
  tall = short;
  window.dispatchEvent(new PopStateEvent('popstate', { state }));
  scroll(state?.pagePlace ?? 0);
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
  tall = 6000; at = 0;
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });
  Object.defineProperty(window, 'scrollY', { configurable: true, get: () => at });
  Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, get: () => tall });
  window.scrollTo = vi.fn(({ top }) => scroll(top));
  window.history.replaceState(null, '', '/about/guide');
});
afterEach(() => { stop(); stop = () => {}; vi.useRealTimers(); delete document.documentElement.scrollHeight; });

describe('leaving a page', () => {
  test('a press keeps the place on the entry it leaves, and the page it opens holds none', () => {
    stop = keepPagePlaces();
    scroll(2400);
    expect(press('/pricing')).toEqual({ pagePlace: 2400 });
    expect(window.history.state).toBe(null);
    frames(60);
    expect(window.history.state, 'its head is no place to keep').toBe(null);
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  test('a scroll at rest is kept with all else the entry holds; one that a step cuts short is not written on the other entry', () => {
    window.history.replaceState({ compendiumUp: 1 }, '', '/compendium/powers');
    stop = keepPagePlaces();
    scroll(1200);
    expect(window.history.state).toEqual({ compendiumUp: 1 });
    vi.advanceTimersByTime(REST_MS + 1);
    expect(window.history.state).toEqual({ compendiumUp: 1, pagePlace: 1200 });
    scroll(1700);
    step('/pricing', null, 4000);
    vi.advanceTimersByTime(REST_MS + 1);
    expect(window.history.state).toBe(null);
  });
});

describe('coming back', () => {
  test('the page goes to the place once it is tall enough, and is held there while late parts come in', () => {
    stop = keepPagePlaces();
    press('/pricing');
    step('/about/guide', { pagePlace: 2400 });
    frames(10);
    expect(at, 'the page is still short').toBe(100);
    expect(window.scrollTo).not.toHaveBeenCalled();
    tall = 6000;
    frames(2);
    expect(at).toBe(2400);
    scroll(2650); // the browser holds its own line as a late part comes in above it
    frames(2);
    expect(at).toBe(2400);
    frames(60);
    expect(goingToPlace(), 'and then the page is the reader’s').toBe(false);
    expect(window.history.state).toEqual({ pagePlace: 2400 });
    scroll(3000);
    vi.advanceTimersByTime(REST_MS + 1);
    expect(at).toBe(3000);
    expect(window.history.state).toEqual({ pagePlace: 3000 });
  });

  test.each(['wheel', 'touchstart', 'pointerdown', 'keydown'])('a reader who moves first is left alone (%s)', (hand) => {
    stop = keepPagePlaces();
    press('/pricing');
    step('/about/guide', { pagePlace: 2400 });
    frames(3);
    window.dispatchEvent(new Event(hand));
    tall = 6000;
    frames(60);
    expect(at).toBe(100);
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  test('a press on the way opens the next page at its head', () => {
    stop = keepPagePlaces();
    press('/pricing');
    step('/about/guide', { pagePlace: 2400 });
    frames(3);
    tall = 6000;
    press('/roadmap');
    frames(60);
    expect(at).toBe(0);
    expect(window.history.state).toBe(null);
  });

  test('a page that stays too short is given up in the end', () => {
    stop = keepPagePlaces();
    press('/pricing');
    step('/about/guide', { pagePlace: 2400 });
    vi.advanceTimersByTime(7000);
    expect(goingToPlace()).toBe(false);
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  test('a step between two entries of one address is the browser’s own', () => {
    stop = keepPagePlaces();
    step('/about/guide#faq', { pagePlace: 2400 }, 6000);
    expect(goingToPlace()).toBe(false);
    expect(at).toBe(2400);
  });

  test('a page loaded again goes to its place', () => {
    window.history.replaceState({ pagePlace: 1500 }, '', '/terms');
    stop = keepPagePlaces();
    frames(2);
    expect(at).toBe(1500);
  });
});

test('a settlement’s page keeps its own place (hooks/useTownPlace.js): none is written there, and none is gone to', () => {
  const dossier = { screens: { dossier: { of: 'x', at: 'overview', n: 0 } } };
  window.history.replaceState(dossier, '', '/settlements/x');
  stop = keepPagePlaces();
  scroll(900);
  vi.advanceTimersByTime(REST_MS + 1);
  document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(window.history.state).toEqual(dossier);
  press('/pricing');
  step('/settlements/x', { ...dossier, pagePlace: 900 }, 6000);
  expect(goingToPlace()).toBe(false);
});

test('a second way takes the place of the first, and ending the first afterwards ends nothing', () => {
  const first = goToPlace(1000);
  tall = 6000;
  const second = goToPlace(2000);
  first();
  expect(goingToPlace()).toBe(true);
  frames(2);
  expect(at).toBe(2000);
  second();
  expect(goingToPlace()).toBe(false);
});
