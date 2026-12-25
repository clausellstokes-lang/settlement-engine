/**
 * generate/useLeavingCreate.js: A TOWN IS LEFT (the owner's orders of 2026-12-25). A town forged on Create and not saved is gone once its page is
 * left. Every road away is one of these:
 *   A PRESS that leads to another page of the site, or begins anew here, is held: the question stands in the page (generate/LeaveQuestion.jsx)
 *     with its one answer, "Discard". Saved, or gone on in the town, or Escape: the question goes and nothing has moved.
 *     While a save is out the town is not lost, for the save mostly lands: the press waits for the answer, and the control pressed is busy. Landed,
 *     it goes where it led with no question; failed, or not answered in ten seconds, the question stands.
 *     A sample left as its visit forged it (lib/sampleVisit.js) loses nothing, for the same press opens it again: it is not asked about.
 *   THE BROWSER'S BACK asks nothing. The town's pages are entries of their own over the screen it was forged from (hooks/useScreenSteps.js);
 *     Back from the first of them lands there and the town is gone. An entry of a town that is gone leads back to that same screen.
 *   ANOTHER SITE, and back again: gone. What a new load of the tab finds is said by store/tabDraft.js.
 * A saved settlement standing on Create goes the same way by Back, and stays in the Library.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useStore } from '../../store/index.js';
import { leaveGuardNow, setLeaveGuard, useRoute } from '../../hooks/useRoute.js';
import { backToFirstScreen, nextEntry, onTownEntry, screenHere, walkingBack } from '../../hooks/useScreenSteps.js';
import { resolveLocation } from '../../lib/routes.js';
import { clearDraft, readDraft } from '../../lib/pendingSaveDraft.js';
import { saveWaitsForSignIn, signInTripStands, spendSignInTrip } from '../../store/tabDraft.js';
import { isOut, onOut } from '../../store/saveUnderWay.js';
import { draftKeyOf, useNotesDraft } from '../../store/notesDraft.js';
import { visitedAsForged } from '../../lib/sampleVisit.js';
import { forgetCreateSave, keepCreateSave } from './createSave.js';
import { useGoingOnInTown } from './goingOnInTown.js';

const onCreate = () => window.location.pathname !== '/' && resolveLocation(window.location.pathname + window.location.search).view === 'generate';

/** How long a press waits for a save that is out, in ms. */
const SAVE_WAIT = 10_000;

/** The control being pressed now, which the press may leave without the keyboard's place (Safari). @returns {Element | null} */
const pressedNow = () => {
  const at = typeof window === 'undefined' ? null : window.event?.target;
  return (at instanceof Element ? at.closest('button, a[href], [role="menuitem"]') : null) ?? null;
};

/** The town's first entry, over the screen it was forged from, which is named in its own entry. @param {string} mode */
function enterTown(mode) {
  if (!onCreate() || onTownEntry()) return;
  if (!screenHere('create')) {
    const here = window.history.state;
    window.history.replaceState({ ...here, screens: { ...here?.screens, create: { of: '', at: mode, n: 0 } } }, '');
  }
  window.history.pushState(nextEntry({ town: true }), '');
}

/** A sample's own settlement as its visit forged it, with nothing written on it or to it. */
function leavesNothingBehind() {
  const s = useStore.getState();
  return visitedAsForged(s.settlement) && !s.aiSettlement && !(s.eventLog?.length) && !(s.pendingEditsQueue?.length)
    && !useNotesDraft.getState().drafts[draftKeyOf(s.settlement)];
}

/** The town leaves the store, and the save that waited for a sign-in goes with it. */
function putTownAway() {
  const s = useStore.getState();
  const unsaved = s.settlement && s.activeSaveId == null;
  forgetCreateSave();
  s.clearSettlement?.();
  if (!unsaved || isOut('save')) return; // a save that is out keeps its promise, should it fail
  import('../../lib/authIntents.js').then(({ INTENTS, readPending, clearPending }) => {
    if (readPending()?.type === INTENTS.SAVE_SETTLEMENT) clearPending();
  }).catch(() => { /* none waits */ });
}

/**
 * @param {{ stands: boolean, unsaved: boolean, mode: string, onForm: (mode: string) => void }} page
 *   stands: a town, saved or not, holds the page; unsaved: it would be lost; mode: the form's mode, '' for the forge page;
 *   onForm: told the mode of the screen that an entry of a town that is gone led back to
 */
export function useLeavingCreate({ stands, unsaved, mode, onForm }) {
  const [asking, setAsking] = useState(/** @type {{ run: () => void, turn: number } | null} */ (null));
  const page = useRef({ stands, unsaved, mode, onForm });
  useLayoutEffect(() => { page.current = { stands, unsaved, mode, onForm }; });
  useRoute(); // drawn again where the address moves: the way back from a sign-in opens at the site's root and is led here (App.jsx)
  const here = typeof window !== 'undefined' && onCreate();
  const disarm = useRef(() => {});
  const mine = useRef(/** @type {unknown} */ (null));

  // a press made while a save is out: `run` is what "Discard" would do, `onward` where the press leads once the town is saved
  const [waiting, setWaiting] = useState(/** @type {{ run: () => void, onward: () => void, control: Element | null } | null} */ (null));

  const raise = useCallback((/** @type {() => void} */ run) => { setWaiting(null); setAsking((was) => ({ run, turn: (was?.turn ?? 0) + 1 })); }, []);
  /** Raise the question, or wait for a save that is out; `run` is what "Discard" does. */
  const ask = useCallback((/** @type {() => void} */ run, /** @type {() => void} */ onward = run) => {
    if (leavesNothingBehind()) { setAsking(null); run(); return; }
    if (!isOut('save')) { raise(run); return; }
    setAsking(null);
    setWaiting({ run, onward, control: pressedNow() });
  }, [raise]);
  const putQuestionAway = useCallback(() => { setWaiting(null); setAsking(null); }, []);
  useGoingOnInTown(!!waiting, putQuestionAway);
  if (asking && !unsaved) setAsking(null); // saved: the question goes, and nothing asks any more

  /** The town goes, its pages leave the browser's history, and the person goes where they were going. */
  const leaveFor = useCallback((/** @type {() => void} */ go) => backToFirstScreen(['dossier'], () => {
    disarm.current();
    putTownAway();
    go();
  }), []);

  // THE PRESS THAT WAITS
  useEffect(() => {
    if (!waiting) return undefined;
    const { run, onward, control } = waiting;
    if (!unsaved) {
      // landed: which settlement stands here is kept, for one who comes back before its own page took the draft's place
      const s = useStore.getState();
      if (s.auth?.user && s.activeSaveId != null) keepCreateSave(String(s.activeSaveId));
      const go = setTimeout(() => { setWaiting(null); disarm.current(); if (page.current.stands) onward(); }, 0);
      return () => clearTimeout(go);
    }
    const answered = () => { if (!isOut('save') && useStore.getState().activeSaveId == null) raise(run); };
    answered();
    control?.setAttribute('aria-busy', 'true');
    const late = setTimeout(() => raise(run), SAVE_WAIT);
    const off = onOut(answered);
    return () => { clearTimeout(late); off(); control?.removeAttribute('aria-busy'); };
  }, [waiting, unsaved, raise]);

  const discard = useCallback(() => {
    const run = asking?.run;
    setAsking(null);
    // a save of this very town that did not land left a copy behind (lib/pendingSaveDraft.js): discarded, it is not offered again
    const { settlement: town, auth } = useStore.getState();
    if (town && readDraft(auth?.user?.id)?.settlement?.id === town.id) clearDraft();
    run?.();
  }, [asking]);

  // THE TOWN'S OWN ENTRY, before the dossier writes its first screen
  useLayoutEffect(() => { if (stands && here) enterTown(page.current.mode); }, [stands, here]);
  // the sign-in that was gone to is done, refused or given up: the person stands on Create again
  useEffect(() => { if (here) spendSignInTrip(); }, [here]);

  // A PRESS THAT LEADS AWAY
  useEffect(() => {
    if (!unsaved) return undefined;
    /** @type {import('../../hooks/useRoute.js').LeaveGuard} */
    const guard = (go, url) => {
      if (url && new URL(url, window.location.origin).pathname === window.location.pathname) return true;
      ask(() => leaveFor(go), go);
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
      const go = () => window.location.assign(href);
      ask(() => leaveFor(go), go);
    };
    document.addEventListener('click', onClick);
    return () => { clear(); document.removeEventListener('click', onClick); };
  }, [unsaved, ask, leaveFor]);

  // THE BROWSER'S BACK AND FORWARD
  useEffect(() => {
    const onPop = () => {
      if (walkingBack() || !onCreate()) return;
      if (onTownEntry()) {
        if (page.current.stands) putQuestionAway();
        else backToFirstScreen(['dossier'], () => page.current.onForm(screenHere('create')?.at || ''));
        return;
      }
      if (!page.current.stands || !screenHere('create')) return;
      putQuestionAway();
      // work not saved on a page opened in the town, or notes not saved: that page's own question first
      const other = leaveGuardNow();
      if (other && other !== mine.current && other(() => leaveFor(() => {})) === false) { enterTown(page.current.mode); return; }
      disarm.current();
      putTownAway();
    };
    const onShow = (/** @type {PageTransitionEvent} */ e) => {
      if (!e.persisted) return;
      if (page.current.unsaved && !saveWaitsForSignIn() && !signInTripStands()) putTownAway();
      spendSignInTrip();
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('pageshow', onShow);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('pageshow', onShow);
      if (page.current.unsaved && !onCreate() && window.location.pathname !== '/') putTownAway();
    };
  }, [leaveFor, putQuestionAway]);

  // AN ENTRY OF A TOWN THAT IS GONE (a new load of the tab, a Forward): the screen it was forged from
  useEffect(() => { if (!stands && onCreate() && onTownEntry() && !walkingBack()) backToFirstScreen(['dossier'], () => page.current.onForm(screenHere('create')?.at || '')); }, [stands]);

  return { asking, ask, putQuestionAway, discard, putTownAway };
}
