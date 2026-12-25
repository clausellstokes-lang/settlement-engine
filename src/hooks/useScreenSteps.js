/**
 * hooks/useScreenSteps.js: BACK GOES BACK ONE SCREEN (the owner's order of 2026-12-23). Where a person moves to another tab or
 * screen of a page whose address stays the same, the move adds one history entry of that same address, and the entry holds which
 * screen it is. The browser's Back and Forward put that screen back and add nothing.
 *
 * An entry holds `history.state.screens[slot] = { of, at, n }`: `of` whose screens they are (a settlement, a draft), `at` the
 * screen, `n` how many screens of this page stand behind it. Whatever else the state holds is kept.
 *   a person's move           go(at)                    adds an entry; the screen one is on already adds nothing
 *   the page's own move       go(at, {replace: true}),  writes over the entry it stands on
 *                             or `at` changed by itself
 *   a screen closed           back(at)                  leaves the entry the screen added (Save, Cancel, "Back to messages")
 *   a link to a part          the browser's own entry, which holds nothing: the screen is written into it; pressed again, no entry (sameAddress.js)
 *
 * A TOWN FORGED ON CREATE is a screen as well (the owner's order of 2026-12-25): its entries carry `history.state.town`, and the entry
 * before the first of them is the forge page, or the form, that it was forged from (generate/useLeavingCreate.js).
 */
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { pageTurned } from '../lib/look.js';
import { keepSameAddress } from './sameAddress.js';

/** What marks ONE entry for its own keeper (NotesLeaveGuard.jsx, EditingPage.jsx, useTownPlace.js, lib/pagePlace.js): never carried into the next entry. */
const ONE_ENTRY = ['notesUnsaved', 'editKitPage', 'depth', 'townPlace', 'pagePlace'];

const stateNow = () => (typeof window === 'undefined' ? null : window.history.state);
const pathNow = () => (typeof window === 'undefined' ? '' : window.location.pathname);

/** The state for a next entry of this address: what this one (`from`) holds, without the marks of one entry, and `more`. */
export function nextEntry(more = {}, from = stateNow()) {
  const kept = { ...from };
  for (const mark of ONE_ENTRY) delete kept[mark];
  return { ...kept, ...more };
}

/** The screen this entry holds for a slot, or null. @param {string} slot @param {string} [of] */
export function screenHere(slot, of) {
  const here = stateNow()?.screens?.[slot];
  return here && typeof here.at === 'string' && (of === undefined || here.of === of) ? here : null;
}

/** Whether this entry is one of a town that stands, or stood, on Create. */
export const onTownEntry = () => !!stateNow()?.town;

function write(how, slot, screen, base = how === 'pushState' ? nextEntry() : stateNow()) {
  try { window.history[how]({ ...base, screens: { ...base?.screens, [slot]: screen } }, ''); } catch { /* the browser's own limit on entries */ }
}

/** While the page itself walks back over its screens, no screen follows. */
let walking = false;
/** Whether it does so now: a page that keeps an entry of its own asks nothing and closes nothing of it. */
export const walkingBack = () => walking;
/** How long the browser is given to take the steps asked of it; a history shorter than they are takes none and says nothing. */
const WALK_MS = 800;

/**
 * Go back over the screens of these slots to the entry the first of them stands on, then do `then` (at once where none was added).
 * @param {string[]} slots @param {() => void} then
 */
export function backToFirstScreen(slots, then) {
  // a preview of a saved settlement that stands on Create (settlementDetail/savedPlace.js) lies over the dossier's own screens
  const now = slots.includes('dossier') ? stateNow() : null;
  const over = now?.savedPreview;
  // the editing page has an entry of its own over the tab, and one more for each part of it gone to (editKit/EditingPage.jsx)
  const editing = now?.editKitPage ? 1 + (now.depth || 0) : 0;
  const town = now?.town ? 1 : 0; // the town's first page, over the screen it was forged from
  const steps = slots.reduce((sum, slot) => sum + (screenHere(slot)?.n || 0), (over ? (over.screen?.n || 0) + 1 : 0) + editing + town);
  if (!steps) { then(); return; }
  walking = true;
  const arrive = () => {
    clearTimeout(late);
    window.removeEventListener('popstate', arrive);
    walking = false;
    then();
  };
  const late = setTimeout(arrive, WALK_MS);
  window.addEventListener('popstate', arrive);
  window.history.go(-steps);
}

/**
 * @param {string} slot  the page's own word for its screens
 * @param {object} page
 * @param {string} page.at  the screen shown
 * @param {(at: string, fromHistory?: boolean) => unknown} page.show  shows a screen; answers false where it cannot
 * @param {string} [page.of]  whose screens they are
 * @param {boolean} [page.live]  false while something else stands in the page's place
 * @param {boolean} [page.kept]  whether an entry come back to from another page, or loaded again, puts its screen back
 * @param {((go: () => void) => boolean) | null} [page.holds]  asked before Back leaves the screen: true where a question holds it
 */
export function useScreenSteps(slot, { at, show, of = '', live = true, kept = true, holds = null }) {
  const page = useRef({ at, show, of, live, holds });
  useLayoutEffect(() => { page.current = { at, show, of, live, holds }; });
  // n and path: the entry one stands on; want: a screen asked for and not drawn yet; closed: the screen `back` is leaving
  // entry: what the history held there, for the entry a link makes over it
  const step = useRef(/** @type {{ n: number, path: string, of?: string, want?: string, closed?: string, entry?: any }} */ ({ n: 0, path: '' }));

  const put = useCallback((next, fromHistory) => {
    const s = step.current;
    s.want = next;
    if (page.current.show(next, fromHistory) === false) s.want = undefined;
  }, []);
  const stands = useCallback(() => step.current.want ?? page.current.at, []);

  useEffect(() => {
    const s = step.current;
    const arrives = s.of !== of;
    s.of = of;
    if (s.want === at) s.want = undefined;
    if (!live || s.want !== undefined || s.closed !== undefined) return;
    s.path = pathNow();
    const here = screenHere(slot, of);
    s.n = here ? here.n : 0;
    if (arrives && kept && here && here.at !== at) { put(here.at, true); if (s.want !== undefined) return; }
    if (here?.at !== at) write('replaceState', slot, { of, at, n: s.n });
    s.entry = stateNow();
  }, [slot, of, at, live, kept, put]);

  useEffect(() => {
    const onPop = () => {
      const s = step.current;
      const p = page.current;
      const { closed } = s;
      s.closed = undefined;
      if (walking || !p.live || pathNow() !== s.path) return;
      const here = screenHere(slot, p.of);
      if (!here) {
        // a link to a part of the page has just made this entry, or it is an older one of something this page has replaced
        if (!stateNow()?.screens) { s.n += 1; write('replaceState', slot, { of: p.of, at: stands(), n: s.n }, nextEntry({}, s.entry)); s.entry = stateNow(); }
        return;
      }
      if (closed !== undefined && here.at === closed) { s.closed = closed; window.history.back(); return; }
      const from = stands();
      s.n = here.n;
      s.entry = stateNow();
      if (here.at === from) return;
      if (p.holds?.(() => window.history.back())) { s.n += 1; write('pushState', slot, { of: p.of, at: from, n: s.n }); return; }
      put(here.at, true);
    };
    keepSameAddress();
    // before the page's other listeners, which then find the entry's screen written
    window.addEventListener('popstate', onPop, true);
    return () => window.removeEventListener('popstate', onPop, true);
  }, [slot, put, stands]);

  const go = useCallback((next, { replace = false } = {}) => {
    const s = step.current;
    const p = page.current;
    if (next === stands()) return;
    if (!replace) pageTurned();
    if (p.live) {
      if (!replace) s.n += 1;
      write(replace ? 'replaceState' : 'pushState', slot, { of: p.of, at: next, n: s.n });
      s.entry = stateNow();
    }
    put(next);
  }, [slot, put, stands]);

  const back = useCallback((to) => {
    const s = step.current;
    const from = stands();
    if (from === to) return;
    if (!page.current.live || s.n < 1) { go(to, { replace: true }); return; }
    s.closed = from;
    put(to);
    window.history.back();
  }, [go, put, stands]);

  return { go, back };
}
