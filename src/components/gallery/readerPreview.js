/**
 * readerPreview.js: "PREVIEW AS READER" ON THE SETTLEMENT'S OWN PAGE, ITS MEMORY FOR THIS VISIT (EDIT PAGE 6, unit (V); the
 * owner's words of 2026-12-19, ruled by the twenty-third chair as (V1) to (V10)).
 *
 * Held in this tab's memory alone, never in browser storage and never in the store: (1) while the preview stands, the server's
 * answer for the way chosen (`way`, `dossier`: what `fetchSharedPagePreview` returned, mapped by that way's own read function), and
 * nothing of the maker's own save; (2) the Sharing form as the maker left it, which the form takes back once when it stands again
 * after "Exit preview" (and then gives the focus to "Preview as reader"). A reload forgets both.
 */
import { useSyncExternalStore } from 'react';

/** @type {{ saveId: string, way: 'gallery'|'link', dossier: any } | null} */
let shown = null;
/** @type {{ saveId: string, form: Record<string, any> } | null} */
let left = null;
const listeners = new Set();
const emit = () => { for (const l of listeners) l(); };
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };

/** The preview stands for this town: the server's answer, and the form as it was left. */
export function enterPreview({ saveId, way, dossier, form }) {
  left = { saveId: String(saveId), form };
  shown = { saveId: String(saveId), way, dossier };
  emit();
}

/** The preview goes; the form as it was left waits to be taken back. */
export function leavePreview() {
  if (!shown) return;
  shown = null;
  emit();
}

/** The preview standing for this town, or null. */
export function usePreviewShown(saveId) {
  const s = useSyncExternalStore(subscribe, () => shown, () => null);
  return s && saveId != null && s.saveId === String(saveId) ? s : null;
}

/** Whether a form left by "Exit preview" waits for this town (read, not taken). */
export function formWaits(saveId) {
  return !!left && saveId != null && left.saveId === String(saveId);
}

/** The form as it was left, read and not taken (null where none waits for this town). */
export function peekForm(saveId) {
  return formWaits(saveId) ? left.form : null;
}

/** The form as it was left, taken once (null where none waits for this town). */
export function takeForm(saveId) {
  if (!formWaits(saveId)) return null;
  const { form } = left;
  left = null;
  return form;
}
