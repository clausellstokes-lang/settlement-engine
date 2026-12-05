/** @vitest-environment jsdom */
/**
 * loadingJourneyFilm.test.jsx — STILLS ARE THE FLOOR (Slice C2L engineering law #1).
 *
 * The loading surface must render the COMPLETE journey with the film entirely
 * absent: the crisp stop still is the floor, the video a progressive enhancement.
 * This is the test-level equivalent of the network-blocked walk —
 *   (a) with no fine-pointer / no matchMedia (jsdom default) the film never mounts,
 *       yet a journey still still paints; and
 *   (b) even when the film IS live, a video error leaves the still floor intact.
 * Also pins the lazy-ratchet fingerprint on the rendered root, and (2026-12-05, the
 * owner: "the video scrub when generating a settlement sometimes doesn't show") the
 * still HAND-OVER — a half-leg never swaps to an empty frame — and the generation
 * surface's hold: no film byte is requested before the floor's first still is up.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, waitFor, act } from '@testing-library/react';
import JourneyFilm, { JourneyFilmView } from '../../src/components/loadingJourney/JourneyFilm.jsx';
import { JOURNEY_FILM_FINGERPRINT, prefetchFirstStill, __resetFirstStillPrefetch } from '../../src/components/loadingJourney/journeyManifest.js';
import RealmUnfurlLoading, { REALM_UNFURL_FINGERPRINT } from '../../src/components/loadingJourney/RealmUnfurlLoading.jsx';

const STILL_RE = /\/media\/journey-legs\/bg\/still-\d+-[a-z]+\.jpg$/;

afterEach(() => cleanup());

describe('THE FLOOR — the journey renders from stills with the film absent', () => {
  it('paints a stop still even with no fine-pointer / no matchMedia (film never mounts)', () => {
    // jsdom provides no window.matchMedia → filmLive stays false → stills only.
    const { container } = render(
      <JourneyFilm legsToPlay={3} arrived scriptWindowMs={1} startedAtMs={0} />,
    );
    const img = container.querySelector('img');
    expect(img, 'the stop still (the floor) must render').not.toBeNull();
    expect(img.getAttribute('src')).toMatch(STILL_RE);
    // Progressive enhancement only: no <video> when the film is not live.
    expect(container.querySelector('video'), 'no film without a fine pointer').toBeNull();
  });

  it('mints the lazy-ratchet fingerprint on the rendered root', () => {
    const { container } = render(
      <JourneyFilm legsToPlay={2} arrived scriptWindowMs={1} startedAtMs={0} />,
    );
    const root = container.querySelector('[data-journey-film]');
    expect(root).not.toBeNull();
    expect(root.getAttribute('data-journey-film')).toBe(JOURNEY_FILM_FINGERPRINT);
  });

  it('keeps the still floor intact when the live film errors', async () => {
    // Force the fine-pointer + motion-allowed path so the <video> mounts.
    const realMM = window.matchMedia;
    window.matchMedia = (q) => ({
      matches: q.includes('pointer: fine') ? true : !q.includes('reduced-motion') && false,
      media: q,
      addEventListener() {}, removeEventListener() {},
      addListener() {}, removeListener() {},
      onchange: null, dispatchEvent() { return false; },
    });
    try {
      const { container } = render(
        <JourneyFilm legsToPlay={3} arrived scriptWindowMs={1} startedAtMs={0} />,
      );
      const video = await waitFor(() => {
        const v = container.querySelector('video');
        expect(v).not.toBeNull();
        return v;
      });
      // The film errors — the still floor must survive.
      fireEvent.error(video);
      const img = container.querySelector('img');
      expect(img, 'the floor still survives a video error').not.toBeNull();
      expect(img.getAttribute('src')).toMatch(STILL_RE);
    } finally {
      window.matchMedia = realMM;
    }
  });
});

describe('THE REALM UNFURL FLOOR — parchment renders while the FMG iframe boots', () => {
  it('renders the parchment scroll floor with no film master (the drop-in seam is empty)', () => {
    const { container } = render(<RealmUnfurlLoading bridgeReady={false} />);
    const root = container.querySelector('[data-realm-unfurl]');
    expect(root, 'the unfurl backdrop must render while booting').not.toBeNull();
    expect(root.getAttribute('data-realm-unfurl')).toBe(REALM_UNFURL_FINGERPRINT);
    // The parchment texture is the floor material (existing shipped asset).
    const parchment = [...container.querySelectorAll('div')].find((d) => (d.getAttribute('style') || '').includes('paper-grain'));
    expect(parchment, 'the parchment floor renders film-independently').toBeDefined();
    // No master exists yet → no <video> even on a fine pointer.
    expect(container.querySelector('video'), 'the unfurl video seam is empty until a master ships').toBeNull();
  });
});

const fineMM = () => (q) => ({
  matches: q.includes('pointer: fine') ? true : !q.includes('reduced-motion') && false,
  media: q,
  addEventListener() {}, removeEventListener() {},
  addListener() {}, removeListener() {},
  onchange: null, dispatchEvent() { return false; },
});

// jsdom loads no images: a stub Image records each preload so a test decides when
// (and whether) its bytes "arrive".
function stubImages({ cached = null } = {}) {
  const made = [];
  const Real = globalThis.Image;
  globalThis.Image = class {
    constructor() { this.onload = null; this.onerror = null; this._src = ''; made.push(this); }
    set src(v) { this._src = v; if (cached && cached.test(v)) { this.complete = true; this.naturalWidth = 40; } }
    get src() { return this._src; }
  };
  const arrive = (re, how = 'onload') => act(() => {
    made.filter((m) => re.test(m.src) && m[how]).forEach((m) => m[how]());
  });
  return { made, arrive, restore: () => { globalThis.Image = Real; } };
}
// The sharp stills on screen (a still held back at opacity 0 is not on screen; the
// soft data: still is reported separately).
const shownSrcs = (c) => [...c.querySelectorAll('img')]
  .filter((i) => !String(i.getAttribute('src')).startsWith('data:') && i.style.opacity !== '0')
  .map((i) => i.getAttribute('src'));
const softStill = (c) => c.querySelector('img[data-journey-soft]');

describe('THE STILL HAND-OVER — a half-leg never swaps to an empty frame', () => {
  it('keeps the previous still on screen until the next one has loaded', () => {
    const imgs = stubImages();
    try {
      const frame = (floorStill) => ({ currentLeg: 0, legT: 0.2, floorStill });
      const { container, rerender } = render(<JourneyFilmView frame={frame(0)} />);
      imgs.arrive(/still-0-desk\.jpg$/);
      rerender(<JourneyFilmView frame={frame(1)} />);
      // The desk still stays up while the next stop's bytes are still on the wire.
      expect(shownSrcs(container)).toEqual([expect.stringMatching(/still-0-desk\.jpg$/)]);
      imgs.arrive(/still-1-[a-z]+\.jpg$/);
      expect(shownSrcs(container)).toEqual([expect.stringMatching(/still-1-[a-z]+\.jpg$/)]);
    } finally { imgs.restore(); }
  });
});

describe('ONE STILL IN FLIGHT — a slow line still lands its first still', () => {
  it('never cancels an in-flight still: the first is pinned until it lands, then the NEWEST stop is fetched', () => {
    const imgs = stubImages();
    try {
      const frame = (floorStill) => ({ currentLeg: 0, legT: 0.2, floorStill });
      const { container, rerender } = render(<JourneyFilmView frame={frame(0)} />);
      rerender(<JourneyFilmView frame={frame(1)} />);
      rerender(<JourneyFilmView frame={frame(2)} />);
      // Half-legs passed while the desk still was on the wire: it is neither cancelled
      // nor joined by competing requests, and the screen stays on it (its soft copy
      // until the sharp bytes are in).
      // (distinct URLs: the first-frame cache probe asks for the same desk still)
      expect([...new Set(imgs.made.map((m) => m.src))]).toEqual([expect.stringMatching(/still-0-desk\.jpg$/)]);
      expect(shownSrcs(container)).toEqual([]);
      expect(softStill(container)).not.toBeNull();
      imgs.arrive(/still-0-desk\.jpg$/);
      // Landed: shown, and the next request is the NEWEST stop (2), not the stale 1.
      expect(shownSrcs(container)).toEqual([expect.stringMatching(/still-0-desk\.jpg$/)]);
      expect([...new Set(imgs.made.map((m) => m.src))]).toEqual([
        expect.stringMatching(/still-0-desk\.jpg$/), expect.stringMatching(/still-2-[a-z]+\.jpg$/),
      ]);
      imgs.arrive(/still-2-[a-z]+\.jpg$/);
      expect(shownSrcs(container)).toEqual([expect.stringMatching(/still-2-[a-z]+\.jpg$/)]);
    } finally { imgs.restore(); }
  });
});

describe('THE GENERATION HOLD — no film byte before the floor\'s first still', () => {
  it('filmAfterFirstStill: no <video> until the first still has loaded, then the film mounts and the surface is told once', async () => {
    const realMM = window.matchMedia;
    window.matchMedia = fineMM();
    const imgs = stubImages();
    try {
      const onFirstStill = vi.fn();
      const { container } = render(
        <JourneyFilm legsToPlay={3} arrived scriptWindowMs={60_000} startedAtMs={Date.now()} filmAfterFirstStill onFirstStill={onFirstStill} />,
      );
      await waitFor(() => expect(container.querySelector('img')).not.toBeNull());
      expect(container.querySelector('video'), 'no film request before the first still is up').toBeNull();
      imgs.arrive(/still-0-desk\.jpg$/);
      await waitFor(() => expect(container.querySelector('video')).not.toBeNull());
      expect(onFirstStill).toHaveBeenCalledTimes(1);
    } finally {
      imgs.restore();
      window.matchMedia = realMM;
    }
  });

  it('a still that fails to load releases the hold (the film is never held forever)', async () => {
    const realMM = window.matchMedia;
    window.matchMedia = fineMM();
    const imgs = stubImages();
    try {
      const onFirstStill = vi.fn();
      const { container } = render(
        <JourneyFilm legsToPlay={3} arrived scriptWindowMs={60_000} startedAtMs={Date.now()} filmAfterFirstStill onFirstStill={onFirstStill} />,
      );
      await waitFor(() => expect(container.querySelector('img')).not.toBeNull());
      expect(container.querySelector('video')).toBeNull();
      imgs.arrive(/still-0-desk\.jpg$/, 'onerror');
      await waitFor(() => expect(container.querySelector('video')).not.toBeNull());
      expect(onFirstStill).toHaveBeenCalledTimes(1);
    } finally {
      imgs.restore();
      window.matchMedia = realMM;
    }
  });
});

describe('THE FIRST STILL, WARMED ON CREATE — in the cache before Generate is pressed', () => {
  // A fake window: the test decides when the page's load and idle moments come.
  function fakeWin({ readyState = 'loading', saveData = false } = {}) {
    const made = [];
    const listeners = {};
    const idles = [];
    const win = {
      document: { readyState },
      navigator: { connection: { saveData } },
      Image: class { constructor() { made.push(this); } },
      addEventListener: (ev, fn) => { (listeners[ev] ||= []).push(fn); },
      removeEventListener: (ev, fn) => { listeners[ev] = (listeners[ev] || []).filter((f) => f !== fn); },
      requestIdleCallback: (fn) => { idles.push(fn); return idles.length; },
      cancelIdleCallback: (id) => { idles[id - 1] = null; },
      setTimeout: () => 0, clearTimeout: () => {},
    };
    const fire = (ev) => (listeners[ev] || []).slice().forEach((f) => f());
    const idle = () => idles.splice(0).forEach((f) => f && f());
    return { win, made, fire, idle };
  }
  afterEach(() => __resetFirstStillPrefetch());

  it('waits for the page\'s own load, then idle, then fetches the first still ONCE at low priority', () => {
    const w = fakeWin();
    prefetchFirstStill({ win: w.win });
    w.idle();
    expect(w.made, 'nothing before the page has loaded').toEqual([]);
    w.fire('load');
    expect(w.made, 'nothing before the page is idle').toEqual([]);
    w.idle();
    expect(w.made).toHaveLength(1);
    expect(w.made[0].src).toMatch(/still-0-desk\.jpg$/);
    expect(w.made[0].fetchPriority).toBe('low');
    // Once per session: a second visit to Create asks again for nothing.
    const w2 = fakeWin({ readyState: 'complete' });
    prefetchFirstStill({ win: w2.win });
    w2.idle();
    expect(w2.made).toEqual([]);
  });

  it('never when the browser says the user asked to save data', () => {
    const w = fakeWin({ readyState: 'complete', saveData: true });
    prefetchFirstStill({ win: w.win });
    w.idle();
    expect(w.made).toEqual([]);
  });

  it('a Create page left before it went idle fetches nothing', () => {
    const w = fakeWin({ readyState: 'complete' });
    const cancel = prefetchFirstStill({ win: w.win });
    cancel();
    w.idle();
    expect(w.made).toEqual([]);
  });
});

describe('THE SOFT FIRST STILL — a picture at the reveal\'s first frame with no request', () => {
  it('the first frame, sharp still held back: the soft still paints (carried in the chunk, no request), the sharp one is not shown yet', () => {
    const imgs = stubImages();
    try {
      const { container } = render(<JourneyFilmView frame={{ currentLeg: 0, legT: 0, floorStill: 0 }} />);
      const soft = softStill(container);
      expect(soft, 'the soft first still must paint before the sharp one lands').not.toBeNull();
      expect(soft.getAttribute('src')).toMatch(/^data:image\/jpeg;base64,/);
      expect(soft.style.filter).toMatch(/blur/);
      expect(shownSrcs(container)).toEqual([]);
    } finally { imgs.restore(); }
  });

  it('the sharp still replaces the soft one only once it has decoded — no frame between without a picture', () => {
    const imgs = stubImages();
    try {
      const { container } = render(<JourneyFilmView frame={{ currentLeg: 0, legT: 0, floorStill: 0 }} />);
      expect(softStill(container)).not.toBeNull();
      imgs.arrive(/still-0-desk\.jpg$/);
      expect(shownSrcs(container)).toEqual([expect.stringMatching(/still-0-desk\.jpg$/)]);
      expect(softStill(container), 'the soft still leaves once the sharp one is up').toBeNull();
    } finally { imgs.restore(); }
  });

  it('a sharp still already in the cache at the first frame is shown at once — the soft one never paints', () => {
    const imgs = stubImages({ cached: /still-0-desk\.jpg$/ });
    try {
      const { container } = render(<JourneyFilmView frame={{ currentLeg: 0, legT: 0, floorStill: 0 }} />);
      expect(shownSrcs(container)).toEqual([expect.stringMatching(/still-0-desk\.jpg$/)]);
      expect(softStill(container)).toBeNull();
    } finally { imgs.restore(); }
  });
});
