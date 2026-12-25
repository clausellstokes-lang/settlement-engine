/**
 * usePageCount.js - which page is open, and for how many seconds it was in sight.
 *
 * One page is open at a time: a settlement's page where a settlement is open, else the page of the address. The clock runs
 * while the document is visible alone. Hiding the window sends the seconds so far and coming back starts the next count, so
 * the seconds of a page add up to its true time. The effects set nothing and draw nothing.
 */
import { useEffect } from 'react';
import { viewedPage, leftPage, tookTime } from '../lib/usage.js';
import { routeCode, dossierCode } from '../lib/usageReasons.js';

/** @type {{ route: string|null, tab: string|null, surface: string|undefined, page: string|null, on: string|undefined, since: number|null, due: boolean, listening: boolean, first: boolean, pressed: number|null }} */
const now = { route: null, tab: null, surface: undefined, page: null, on: undefined, since: null, due: false, listening: false, first: true, pressed: null };

const clock = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
const inSight = () => typeof document === 'undefined' || document.visibilityState === 'visible';

/** The seconds since the clock was started, sent once; the clock stands still after it. */
function sendSeconds() {
  if (now.page === null || now.since === null) return;
  const s = (clock() - now.since) / 1000;
  now.since = null;
  leftPage(now.page, s, now.on);
}

function onSight() {
  if (inSight()) { if (now.page !== null && now.since === null) now.since = clock(); } else sendSeconds();
}

/** Before the queue's own listeners, which send on leaving: the document hears a change before the window, and the window's capture before its rest. */
function listen() {
  if (now.listening || typeof window === 'undefined') return;
  now.listening = true;
  document.addEventListener('visibilitychange', onSight);
  window.addEventListener('pagehide', sendSeconds, { capture: true });
  window.addEventListener('pageshow', onSight);
}

/** What is open now, read once the page has settled: a page that goes and one that comes in the same turn are one move. */
function settle() {
  now.due = false;
  const page = now.tab ?? now.route;
  if (page === now.page) return;
  const from = now.page;
  sendSeconds();
  now.page = page;
  now.on = now.tab ? now.surface : undefined;
  if (page === null) return;
  now.since = inSight() ? clock() : null;
  viewedPage(page, from ?? undefined);
  if (now.first) { now.first = false; if (inSight()) tookTime('first_page', clock()); }
}
function soon() {
  listen();
  if (now.due) return;
  now.due = true;
  queueMicrotask(settle);
}

/** The page of the address. @param {string} view */
export function useRoutePage(view) {
  useEffect(() => { now.route = routeCode(view); soon(); }, [view]);
}

/** A settlement's page. @param {string} tab @param {boolean} reader whether it is a reader's page and not the maker's own */
export function useDossierPage(tab, reader) {
  useEffect(() => {
    if (!tab) return undefined;
    now.tab = dossierCode(tab);
    now.surface = reader ? 'reader' : 'own';
    soon();
    return () => { now.tab = null; soon(); };
  }, [tab, reader]);
}

/** A press that opens a settlement's page: the drawing is timed from here. */
export function pagePressed() { now.pressed = clock(); }

/** The pressed page broke: there is no drawing to time, and none that a later "Try again" may be counted from. */
export function pageBroke() { now.pressed = null; }

/**
 * Stands beside a settlement's page, inside its boundary and its Suspense: so it is drawn when the page itself is, and never for one whose file
 * is still on its way or which broke. @param {{ page: string }} props
 */
export function PageTimed({ page }) {
  useEffect(() => {
    const pressed = now.pressed;
    now.pressed = null;
    if (pressed !== null && typeof requestAnimationFrame === 'function') requestAnimationFrame(() => tookTime('dossier_page', clock() - pressed));
  }, [page]);
  return null;
}
