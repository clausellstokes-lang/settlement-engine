/**
 * generate/useSavedOnCreate.js: WHEN CREATE DRAWS THE SAVED SETTLEMENT'S OWN PAGE (SAVED ON CREATE; the owner's words of 2026-12-25, "when a
 * settlement in create is made and saved, without needing to change to the library view, the edit change and hide and all the other actiosn become
 * avialalble"). Every road that saves on Create stamps the new row's id in the store (`activeSaveId`): the save's line, the save promised before a
 * sign-in or a sign-up. From there:
 *   1. the Library's own read brings the row (store/freshSaveListRead.js; the save's line asks for it too, and the two share one read);
 *   2. the page's code is loaded, the one component the Library opens with "Visit" (SettlementDetail.jsx);
 *   3. the draft stays drawn until both are there and no write of the settlement waits to be sent, then the page takes its place in one turn.
 * Nothing saved, a failed save, a full library: no id, so the draft stays. Signed out: no page, whatever id stands.
 *
 * COMING BACK to Create (generate/createSave.js holds the id): the page stands at once from the row as it now is. A row that is gone from the
 * Library is a settlement deleted there: Create shows its form.
 */
import { useCallback, useEffect, useState } from 'react';
import { useStore } from '../../store/index.js';
import { isSaveActive } from '../../lib/saveAccess.js';
import { writeOfSaveWaiting } from '../../store/evictedSaveMemory.js';
import { sameSettlement } from '../../store/saveUnderWay.js';
import { keepEdge } from '../../lib/edgeTurn.js';
import { forgetCreateSave, keepCreateSave, useCreateSave } from './createSave.js';

/** The page's component once its code is here: kept for the visit, so that coming back draws it at once. @type {import('react').ComponentType<any> | null} */
let loadedPage = null;
const loadPage = () => import('./SavedOnCreate.jsx').then((m) => { loadedPage = m.default; return loadedPage; });

/** What did not come, the row or the page's code, is asked for again after these waits, in ms; then the draft stays, or the failure is said. */
const READ_AGAIN = [2000, 8000];

const wordOf = (/** @type {unknown} */ id) => (id == null ? null : String(id));

/** The saved row by the Library's own rule: the reader's list, that id, active. Where the id is the store's own and not the one kept for coming
 *  back, it must be the settlement in the editor too: no row is ever laid over another settlement. @param {any} s @param {string | null} id @param {boolean} kept */
function rowOf(s, id, kept) {
  if (id === null || wordOf(s.savedSettlementsOwnerId) !== wordOf(s.auth?.user?.id)) return null;
  const row = (s.savedSettlements || []).find((/** @type {any} */ e) => String(e?.id) === id);
  return row && isSaveActive(row) && (kept || sameSettlement(row.settlement, s.settlement)) ? row : null;
}

/**
 * @param {{ busy: boolean }} props busy: something else holds the page (a forge under way, its reveal), and the draft stays till it is done
 * @returns {{ id: string | null, stands: 'draft' | 'opening' | 'failed' | 'page', row: any, Page: import('react').ComponentType<any> | null, switched: boolean }}
 */
export function useSavedOnCreate({ busy }) {
  const reader = useStore((s) => wordOf(s.auth?.user?.id));
  const kept = useCreateSave((s) => s.id);
  const active = useStore((s) => wordOf(s.activeSaveId));
  const id = reader === null ? null : kept ?? active;
  const row = useStore((s) => rowOf(s, id, kept !== null));
  const inList = useStore((s) => (s.savedSettlements || []).some((/** @type {any} */ e) => String(e?.id) === id));
  const listed = useStore((s) => s.savedSettlementsLoaded === true && wordOf(s.savedSettlementsOwnerId) === wordOf(s.auth?.user?.id));
  // what stood here as Create was opened: its draft is not drawn again, for the row may have moved on since
  const [cameWith, setCameWith] = useState(id);
  if (cameWith !== null && id !== cameWith) setCameWith(null);
  const came = id !== null && id === cameWith;
  const [Page, setPage] = useState(() => loadedPage);
  const [shown, setShown] = useState(/** @type {string | null} */ (() => (row && loadedPage ? id : null)));
  const [switched, setSwitched] = useState(false);
  const [read, setRead] = useState(/** @type {{ id: string, ok: boolean } | null} */ (null));
  if (shown !== null && shown !== id) { setShown(null); setSwitched(false); }
  const here = id !== null && shown === id;

  // THE PAGE'S CODE
  const [codeFailed, setCodeFailed] = useState(false);
  const codeWanted = id !== null && !Page;
  useEffect(() => {
    if (!codeWanted) return undefined;
    let live = true;
    /** @type {ReturnType<typeof setTimeout> | undefined} */ let again;
    const ask = (/** @type {number} */ turn) => loadPage().then(() => { if (live) { setCodeFailed(false); setPage(() => loadedPage); } }, () => {
      if (!live) return;
      if (turn < READ_AGAIN.length) again = setTimeout(() => ask(turn + 1), READ_AGAIN[turn]);
      else setCodeFailed(true);
    });
    ask(0);
    return () => { live = false; clearTimeout(again); };
  }, [codeWanted]);

  // THE ROW'S READ
  const wanted = id !== null && !row && !here && !(kept && listed);
  useEffect(() => {
    if (!wanted || id === null) return undefined;
    let live = true;
    /** @type {ReturnType<typeof setTimeout> | undefined} */ let again;
    const ask = (/** @type {number} */ turn) => import('../../store/freshSaveListRead.js').then((m) => m.readListAfterFreshSave(id)).catch(() => false).then((ok) => {
      if (!live) return;
      setRead({ id, ok });
      if (!ok && turn < READ_AGAIN.length) again = setTimeout(() => ask(turn + 1), READ_AGAIN[turn]);
    });
    ask(0);
    return () => { live = false; clearTimeout(again); };
  }, [wanted, id]);

  // THE SWITCH
  const hasRow = !!row;
  useEffect(() => {
    if (id === null || !hasRow || !Page || here || busy) return undefined;
    let live = true;
    /** @type {ReturnType<typeof setTimeout> | undefined} */ let later;
    const change = () => {
      if (!live) return;
      // a change of the settlement not yet sent: the row read before it is older than the page
      if (writeOfSaveWaiting(id)) { later = setTimeout(() => { if (live) readAgain().then(change); }, 500); return; }
      if (came) { setShown(id); return; }
      import('./switchInPlace.js').then(({ switchInPlace }) => { if (live) switchInPlace(() => { setShown(id); setSwitched(true); }); }).catch(() => { if (live) setShown(id); });
    };
    const readAgain = () => (writeOfSaveWaiting(id) ? Promise.resolve(false)
      : import('../../store/freshSaveListRead.js').then((m) => m.readListAfterFreshSave(id)).catch(() => false));
    later = setTimeout(change, 0);
    return () => { live = false; clearTimeout(later); };
  }, [id, hasRow, Page, here, busy, came]);
  useEffect(() => { if (here && id !== null) keepCreateSave(id); }, [here, id]);
  // THE EDGE IT WAS FORGED WITH stays while this document is open, in the Library too; from the next load the settlement has its own (EDGES 1)
  useEffect(() => { if (id !== null) keepEdge(id); }, [id]);

  // DELETED IN THE LIBRARY MEANWHILE
  const gone = came && !here && !row && ((!!kept && listed) || (!inList && read?.id === id && read.ok));
  const clear = useCallback(() => { forgetCreateSave(); useStore.getState().clearSettlement(); }, []);
  useEffect(() => { if (gone) clear(); }, [gone, clear]);

  /** @type {'draft' | 'opening' | 'failed' | 'page'} */ let stands = 'draft';
  if (here && Page) stands = 'page';
  else if (came && (kept || row || gone)) stands = (read?.id === id && !read.ok && !row) || (codeFailed && !Page) ? 'failed' : 'opening';
  return { id, stands, row, Page, switched };
}
