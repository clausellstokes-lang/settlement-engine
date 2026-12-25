/**
 * generate/useLeavingCreate.js: A TOWN IS LEFT (the owner's orders of 2026-12-25). A town forged on Create and not saved is gone once its page is
 * left. Every road away is one of these:
 *   A PRESS that leads to another page of the site, or begins anew here, is held: the question stands in the page (generate/LeaveQuestion.jsx)
 *     with its one answer, "Discard". Saved, or gone on in the town, or Escape: the question goes and nothing has moved.
 *   THE BROWSER'S BACK asks nothing. The town's pages are entries of their own over the screen it was forged from (hooks/useScreenSteps.js);
 *     Back from the first of them lands there and the town is gone. An entry of a town that is gone leads back to that same screen.
 *   ANOTHER SITE, and back again: gone. What a new load of the tab finds is said by store/tabDraft.js.
 * A saved settlement standing on Create goes the same way by Back, and stays in the Library.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useStore } from '../../store/index.js';
import { leaveGuardNow, setLeaveGuard } from '../../hooks/useRoute.js';
import { backToFirstScreen, nextEntry, onTownEntry, screenHere, walkingBack } from '../../hooks/useScreenSteps.js';
import { resolveLocation } from '../../lib/routes.js';
import { clearDraft, readDraft } from '../../lib/pendingSaveDraft.js';
import { saveWaitsForSignIn } from '../../store/tabDraft.js';
import { forgetCreateSave } from './createSave.js';

const onCreate = () => window.location.pathname !== '/' && resolveLocation(window.location.pathname + window.location.search).view === 'generate';

/** The town's first entry, over the screen it was forged from, which is named in its own entry. @param {string} mode */
function enterTown(mode) {
  if (!onCreate() || onTownEntry()) return;
  if (!screenHere('create')) {
    const here = window.history.state;
    window.history.replaceState({ ...here, screens: { ...here?.screens, create: { of: '', at: mode, n: 0 } } }, '');
  }
  window.history.pushState(nextEntry({ town: true }), '');
}

/** The town leaves the store, and the save that waited for a sign-in goes with it. */
function putTownAway() {
  const s = useStore.getState();
  const unsaved = s.settlement && s.activeSaveId == null;
  forgetCreateSave();
  s.clearSettlement?.();
  if (!unsaved) return;
  import('../../lib/authIntents.js').then(({ INTENTS, readPending, clearPending }) => {
    if (readPending()?.type === INTENTS.SAVE_SETTLEMENT) clearPending();
  }).catch(() => { /* none waits */ });
}

/**
 * @param {{ stands: boolean, unsaved: boolean, mode: string }} page
 *   stands: a town, saved or not, holds the page; unsaved: it would be lost; mode: the form's mode, '' for the forge page
 */
export function useLeavingCreate({ stands, unsaved, mode }) {
  const [asking, setAsking] = useState(/** @type {{ run: () => void, turn: number } | null} */ (null));
  const page = useRef({ stands, unsaved, mode });
  useLayoutEffect(() => { page.current = { stands, unsaved, mode }; });
  const disarm = useRef(() => {});
  const mine = useRef(/** @type {unknown} */ (null));

  /** Raise the question; `run` is what "Discard" does. */
  const ask = useCallback((/** @type {() => void} */ run) => setAsking((was) => ({ run, turn: (was?.turn ?? 0) + 1 })), []);
  const putQuestionAway = useCallback(() => setAsking(null), []);
  if (asking && !unsaved) setAsking(null); // saved: the question goes, and nothing asks any more

  /** The town goes, its pages leave the browser's history, and the person goes where they were going. */
  const leaveFor = useCallback((/** @type {() => void} */ go) => backToFirstScreen(['dossier'], () => {
    disarm.current();
    putTownAway();
    go();
  }), []);
  const discard = useCallback(() => {
    const run = asking?.run;
    setAsking(null);
    // a save of this very town that did not land left a copy behind (lib/pendingSaveDraft.js): discarded, it is not offered again
    const town = useStore.getState().settlement;
    if (town && readDraft()?.settlement?.id === town.id) clearDraft();
    run?.();
  }, [asking]);

  // THE TOWN'S OWN ENTRY, before the dossier writes its first screen
  useLayoutEffect(() => { if (stands) enterTown(page.current.mode); }, [stands]);

  // A PRESS THAT LEADS AWAY
  useEffect(() => {
    if (!unsaved) return undefined;
    /** @type {import('../../hooks/useRoute.js').LeaveGuard} */
    const guard = (go, url) => {
      if (url && new URL(url, window.location.origin).pathname === window.location.pathname) return true;
      ask(() => leaveFor(go));
      return false;
    };
    guard.stays = true; // a move inside the town is not asked (hooks/useScreenSteps.js, the dossier's `holds`)
    mine.current = guard;
    const clear = setLeaveGuard(guard);
    disarm.current = clear;
    // a plain link the browser itself would follow to another page of the site
    const onClick = (/** @type {MouseEvent} */ e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = /** @type {HTMLAnchorElement | null} */ (e.target instanceof Element ? e.target.closest('a[href]') : null);
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      if (link.origin !== window.location.origin || link.pathname === window.location.pathname) return;
      e.preventDefault();
      const { href } = link;
      ask(() => leaveFor(() => window.location.assign(href)));
    };
    document.addEventListener('click', onClick);
    return () => { clear(); document.removeEventListener('click', onClick); };
  }, [unsaved, ask, leaveFor]);

  // THE BROWSER'S BACK AND FORWARD
  useEffect(() => {
    const onPop = () => {
      if (walkingBack() || !onCreate()) return;
      if (onTownEntry()) {
        if (page.current.stands) setAsking(null);
        else backToFirstScreen(['dossier'], () => {});
        return;
      }
      if (!page.current.stands || !screenHere('create')) return;
      // work not saved on a page opened in the town, or notes not saved: that page's own question first
      const other = leaveGuardNow();
      if (other && other !== mine.current && other(() => leaveFor(() => {})) === false) { enterTown(page.current.mode); return; }
      disarm.current();
      putTownAway();
    };
    const onShow = (/** @type {PageTransitionEvent} */ e) => {
      if (e.persisted && page.current.unsaved && !saveWaitsForSignIn()) putTownAway();
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('pageshow', onShow);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('pageshow', onShow);
      if (page.current.unsaved && !onCreate() && window.location.pathname !== '/') putTownAway();
    };
  }, [leaveFor]);

  // AN ENTRY OF A TOWN THAT IS GONE (a new load of the tab, a Forward): the screen it was forged from
  useEffect(() => { if (!stands && onCreate() && onTownEntry() && !walkingBack()) backToFirstScreen(['dossier'], () => {}); }, [stands]);

  return { asking, ask, putQuestionAway, discard, putTownAway };
}
