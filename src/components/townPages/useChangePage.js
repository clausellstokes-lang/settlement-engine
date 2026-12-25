import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import { beginTownEdit, cancelTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { tellBroken } from '../../lib/brokenDossier.js';
import { holdsCustomContent } from '../../domain/townEdit/houseWorking.js';
import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';
import { townPageCode } from '../../lib/usageReasons.js';
import { usedTool } from '../../lib/usage.js';

/**
 * townPages/useChangePage.js: WHAT "CHANGE SETTLEMENT" AND "CHANGE RESOURCES" SHARE (the owner's orders 98 and 99 of 2026-12-24): the saved
 * settlement and its working copy, the two lines of the bookmark's Actions, and the question asked on leaving, each as TownAddingPage.jsx
 * has it. It writes nothing itself: what a Save writes is the page's.
 */

/** The store's own reader and writer, as the working copy takes them (immer drafts). */
export const get = () => useStore.getState();
export const set = (/** @type {(fn: any) => void} */ fn) => useStore.setState(/** @type {any} */ (fn));

/** The saved settlement a page changes, and why it may not be changed here. @param {string | number} saveId */
export function useOpenTown(saveId) {
  const row = useStore((s) => (Array.isArray(s.savedSettlements) ? s.savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || null);
  const held = useStore((s) => s[TOWN_EDIT_KEY] || null);
  const [openFault, setOpenFault] = useState(/** @type {null | string} */ (null));
  const closedRef = useRef(false);
  // the settlement as it was when the page opened: a Save writes the row before the page is gone
  const [opened] = useState(row);
  const live = row?.settlement && typeof row.settlement === 'object' ? row.settlement : null;
  const base = opened?.settlement && typeof opened.settlement === 'object' ? opened.settlement : live;
  const custom = useMemo(() => (base ? holdsCustomContent(base) : false), [base]);
  // THE WORKING COPY: begun when the page opens, thrown away when it closes unless Save wrote it
  useEffect(() => {
    const begun = beginTownEdit(get, set, saveId);
    if (!begun.ok) Promise.resolve().then(() => setOpenFault(begun.code));
    const closed = closedRef;
    return () => { if (!closed.current) cancelTownEdit(get, set); };
  }, [saveId]);
  return { row, base, held, closedRef, town: String(base?.name || ''), blocked: openFault || (custom ? 'custom_content_held' : null) };
}

/**
 * The page's actions: Save and Cancel in the bookmark, and the question where something chosen would be lost.
 * @param {{ kind: string, open: ReturnType<typeof useOpenTown>, moved: boolean, working: boolean, ready: boolean, save: () => Promise<{ ok: true } | { ok: false, code: string }>, onClose: () => void, at: unknown }} page
 *   `moved`: something is chosen or typed; `ready`: Save would write it; `at`: what Save would write, so that its press writes what stands
 */
export function useChangeActs({ kind, open, moved, working, ready, save, onClose, at }) {
  const { closedRef, blocked, held } = open;
  const [saveFault, setSaveFault] = useState(/** @type {null | string} */ (null));
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  const close = useCallback(() => { closedRef.current = true; cancelTownEdit(get, set); onClose(); }, [onClose, closedRef]);
  // THE LEAVE GUARD: while a change is taken and not saved, the site's own navigation asks once
  const clearGuard = useRef(() => {});
  useEffect(() => {
    if (!moved || saving) return undefined;
    const clear = setLeaveGuard((/** @type {() => void} */ go) => { setAsking(() => () => { closedRef.current = true; cancelTownEdit(get, set); go(); }); return false; });
    clearGuard.current = clear;
    return clear;
  }, [moved, saving, closedRef]);
  const saveOff = !ready || working || saving || !!blocked;
  const onSave = async () => {
    if (saveOff) return;
    setSaving(true);
    setSaveFault(null);
    try {
      const result = await save();
      if (result.ok === false) { setSaveFault(result.code); return; }
      clearGuard.current();
      usedTool('town_page', 'save', { part: townPageCode(kind) });
      closedRef.current = true;
      onClose();
    } catch (error) {
      setSaveFault('save_failed'); tellBroken('edit.page', error, open.base?._seed);
    } finally { setSaving(false); }
  };
  const onCancel = () => { usedTool('town_page', 'cancel', { part: townPageCode(kind) }); if (moved) setAsking(() => close); else close(); };
  const ask = asking ? {
    key: 'town-leave', tone: 'warning', title: W.leaveTitle, body: W.leaveBody, cancelLabel: W.keep, confirmLabel: W.discard,
    onCancel: () => setAsking(null),
    onConfirm: () => { const go = asking; setAsking(null); clearGuard.current(); go?.(); },
  } : null;
  const acts = useMemo(() => [
    ...(blocked ? [] : [{ id: 'town-page-save', words: saving ? W.saving : W.save, onAction: onSave, disabled: saveOff }]),
    { id: 'town-page-cancel', words: W.cancel, onAction: onCancel, disabled: working || saving, ask },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the handlers read the state these name
  ], [asking, saving, saveOff, working, moved, held, blocked, at]);
  return { acts, ask, saving, saveFault, inRail: useHandRailActions(acts) };
}
