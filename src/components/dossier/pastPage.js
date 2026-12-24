/**
 * dossier/pastPage.js: THE ONE SWITCH OF A PAST PAGE, AND THE ONE DOOR TO WHAT THE STORE HOLDS TODAY (VERSIONS, 2026-12-24).
 *
 * A past page is the maker's own dossier drawn from one state of the settlement (PastDossier.jsx, the one provider): as it stood in a version, or on
 * either side of a change. What it prints comes from that state alone. So every page of the dossier asks for the store's campaigns, its other
 * settlements and its narrated daily life HERE, never of the store itself: on a live page the answer is the store's, on a past page it is the
 * state's own, or nothing. tests/lint/pastPageLiveReads.walker.test.js holds that no page of the dossier reads them past this file.
 *
 * WHAT A PAST PAGE STILL TAKES FROM TODAY: the NAMES of the maker's other settlements, since a state holds their ids alone.
 */
import { createContext, useContext, useEffect, useMemo } from 'react';
import { useStore } from '../../store/index.js';

/**
 * @typedef {object} Past
 * @property {string} of            whose screens the browser's Back walks
 * @property {string} page          the page it opens on; with `bare` the page it draws
 * @property {boolean} bare         one page alone, with nothing round it
 * @property {any} aiSettlement     the narrated copy the state holds, or null
 * @property {any} aiDailyLife      the narrated daily life the state holds, or null
 * @property {boolean} narrated     whether the maker read the narrated text then
 * @property {(page: string | null, pages: string[]) => void} tell  told the page that is drawn, and every page the state has
 */

/** null on every page but a past one */
export const PastPage = createContext(/** @type {Past | null} */ (null));
export const usePastPage = () => useContext(PastPage);

/** The store's campaigns; none for a reader and none on a past page. @param {boolean} [reader] @returns {any} */
export function useLiveCampaigns(reader = false) {
  const none = !!usePastPage() || reader;
  return useStore((s) => (none ? null : s.campaigns));
}

/** The store's saved settlements; on a past page their ids and names alone. @returns {any} */
export function useLiveSaves() {
  const past = !!usePastPage();
  const saves = useStore((s) => s.savedSettlements);
  return useMemo(() => (past && Array.isArray(saves)
    ? saves.map((/** @type {any} */ s) => ({ id: s?.id ?? s?.settlement?.id, name: s?.settlement?.name || s?.name }))
    : saves), [past, saves]);
}

/** The narrated daily life: the store's, or the state's own on a past page; none for a reader. @param {boolean} [reader] @returns {any} */
export function useLiveDailyLife(reader = false) {
  const past = usePastPage();
  const live = useStore((s) => (past || reader ? null : s.aiDailyLife));
  return past && !reader ? past.aiDailyLife : live;
}

/** Stands beside a page's content inside what waits for it, so it is told once the page is drawn and not before. @param {{ page: string | null, pages: string[] }} props */
export function PageDrawn({ page, pages }) {
  const past = usePastPage();
  const list = pages.join('|');
  useEffect(() => { past?.tell(page, list ? list.split('|') : []); }, [past, page, list]);
  return null;
}
