/**
 * settlement/versionPreview.js: A VERSION'S PREVIEW, ITS MEMORY FOR THIS VISIT (VERSIONS, 2026-12-24; the reader's preview keeps its own the same way,
 * gallery/readerPreview.js). Held in this tab's memory alone, never in the browser's storage, the store or the address: the version that stands, its
 * copy, and the state the page draws; and, after "Exit preview", which version the page "Versions" takes as chosen. A reload forgets them.
 *
 * @typedef {{ id: string, at: string, kind: 'daily' | 'hand' | 'earlier' | 'before' | 'enhanced', name: string | null, enhancement?: string }} Version
 *   `before` and `enhanced`: the two an enhancement keeps, `enhancement` its id
 * @typedef {{ saveId: string, version: Version, copy: any, state: import('../../domain/versions/wholeState.js').Whole }} Shown
 */
import { useSyncExternalStore } from 'react';

/** @type {Shown | null} */
let shown = null;
/** @type {{ saveId: string, id: string } | null} */
let chosen = null;
/** @type {Set<() => void>} */
const listeners = new Set();
const emit = () => { for (const l of listeners) l(); };
const subscribe = (/** @type {() => void} */ l) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** The preview stands. @param {Shown} what */
export function enterVersion(what) {
  shown = { ...what, saveId: String(what.saveId) };
  chosen = { saveId: shown.saveId, id: shown.version.id };
  emit();
}
/** The preview goes; its version stays the chosen one. */
export function leaveVersion() {
  if (!shown) return;
  shown = null;
  emit();
}
/** The version whose preview stands for this settlement, or null. @param {unknown} saveId @returns {Shown | null} */
export function useVersionShown(saveId) {
  const s = useSyncExternalStore(subscribe, () => shown, () => null);
  return s && saveId != null && s.saveId === String(saveId) ? s : null;
}
/** The version previewed last on this settlement, for the page that stands after "Exit preview". @param {unknown} saveId @returns {string | null} */
export const chosenBefore = (saveId) => (chosen && chosen.saveId === String(saveId) ? chosen.id : null);
/** Another settlement's page, or this one opened afresh, begins at the newest. */
export const forgetChosen = () => { chosen = null; };
