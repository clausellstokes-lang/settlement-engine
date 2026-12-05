/**
 * journeyManifest.js — THE LOADING JOURNEYS media map (Slice C2L).
 *
 * Pure data: the per-leg video URLs, per-stop still URLs, and the tier→legs
 * mapping for the generation loading film. Everything derives from the canonical
 * TIER_ORDER (copy law: tier names from config, zero hand-typed tier strings) —
 * the sole hand-typed literal is ORIGIN ('desk'), the pre-tier starting frame of
 * the growth film, which is not a settlement tier and has no config home.
 *
 * The URLs are STRINGS pointing at static assets under public/media/ — the media
 * is NEVER imported into JS (Slice C2 engineering law #6). This module is reached
 * only by the lazy loading-surface chunks (PipelineReveal is React.lazy in
 * GenerateWizard; the realm film is React.lazy), so it adds ZERO eager bytes
 * (enforced by tests/build/loadingJourneyLazy.test.js).
 *
 * The taste walk selected the `bg` masters: six 5.04s legs (CRF 25-27,
 * ~42 MB, all-keyframe 121/121 I). They live under
 * public/media/journey-legs/bg/. The shorter comparison set was retired.
 */

import { TIER_ORDER } from '../../data/constants.js';

// Load-bearing fingerprint minted by the film layer (rendered as a data-attribute
// so it survives minification). The lazy ratchet (tests/build/loadingJourneyLazy.test.js)
// asserts this string is ABSENT from the entry's transitive static closure — i.e.
// the conductor never reaches first paint (Slice C2 engineering law #2, ZERO EAGER JS).
export const JOURNEY_FILM_FINGERPRINT = '::loading-journey:v1:';

// The growth film's stages, in play order: the desk (origin, pre-settlement)
// then every settlement tier. ORIGIN is the one literal the config can't supply.
export const ORIGIN = 'desk';
export const JOURNEY_STAGES = Object.freeze([ORIGIN, ...TIER_ORDER]);

const MEDIA_ROOT = '/media/journey-legs/bg';

/**
 * legsForTier(tier) — how many travel legs a settlement of this tier plays.
 * desk→thorp is leg 1, thorp→hamlet leg 2, … city→metropolis leg 6. A hamlet
 * order plays legs 1–2; a metropolis plays all six. Unknown/undefined tier →
 * the full journey (6), so the film degrades to the complete growth arc rather
 * than nothing.
 */
export function legsForTier(tier) {
  const i = TIER_ORDER.indexOf(tier);
  return i < 0 ? TIER_ORDER.length : i + 1;
}

/**
 * legVideoUrl(n) — URL of travel leg n (1-based). Leg n travels from
 * JOURNEY_STAGES[n-1] to JOURNEY_STAGES[n], matching the produced filenames
 * (leg-1-desk-to-thorp.mp4 … leg-6-city-to-metropolis.mp4).
 */
export function legVideoUrl(n) {
  const from = JOURNEY_STAGES[n - 1];
  const to = JOURNEY_STAGES[n];
  return `${MEDIA_ROOT}/leg-${n}-${from}-to-${to}.mp4`;
}

/**
 * stopStillUrl(stopIndex) — URL of the crisp stop still at stopIndex
 * (0 = desk … 6 = metropolis), matching the produced filenames
 * (still-0-desk.jpg … still-6-metropolis.jpg). These are THE FLOOR — the
 * complete journey renders from stills alone with the film entirely absent.
 */
export function stopStillUrl(stopIndex) {
  return `${MEDIA_ROOT}/still-${stopIndex}-${JOURNEY_STAGES[stopIndex]}.jpg`;
}

// ── THE FIRST STILL, WARMED ON CREATE (2026-12-05) ───────────────────────────
// On a slow line the reveal's first stop still took seconds to arrive, so the
// generation opened on an empty frame. The Create page warms it once per session,
// after the page's own load work and when the browser is idle, at low priority — so
// it is in the cache when the reveal starts. Never when the user asked to save data.
let firstStillPrefetched = false;

/**
 * prefetchFirstStill({ win }) — schedule the one-time warm of still 0. Returns a
 * cancel function (a Create page left before it went idle fetches nothing).
 */
export function prefetchFirstStill({ win = typeof window === 'undefined' ? undefined : window } = {}) {
  const none = () => {};
  if (firstStillPrefetched || !win || typeof win.Image !== 'function') return none;
  if (win.navigator?.connection?.saveData) return none;
  let idleId = null;
  let timer = null;
  let cancelled = false;
  const run = () => {
    if (cancelled || firstStillPrefetched) return;
    firstStillPrefetched = true;
    const img = new win.Image();
    try { img.fetchPriority = 'low'; } catch { /* older engines: a plain fetch */ }
    img.decoding = 'async';
    img.src = stopStillUrl(0);
  };
  const whenIdle = () => {
    if (cancelled) return;
    if (typeof win.requestIdleCallback === 'function') idleId = win.requestIdleCallback(run, { timeout: 4000 });
    else timer = win.setTimeout(run, 1500);
  };
  if (win.document?.readyState === 'complete') whenIdle();
  else win.addEventListener('load', whenIdle, { once: true });
  return () => {
    cancelled = true;
    win.removeEventListener?.('load', whenIdle);
    if (idleId != null) win.cancelIdleCallback?.(idleId);
    if (timer != null) win.clearTimeout?.(timer);
  };
}

/** Test-only: forget that this session already warmed the first still. */
export function __resetFirstStillPrefetch() { firstStillPrefetched = false; }
