/**
 * store/pressKept.js: A PRESS KEPT UNTIL THE CHRONICLE'S WRITER HAS IT (CHRONICLE 2). The writer is loaded apart from the page, so between a change that
 * has landed and the first entry of a visit there is a moment with nobody to write it: the site may be closed in it, or the writer's file may not come.
 * What was pressed, with the settlement on both sides, is laid into this browser at once (lib/changesWaiting.js, `pressed`) and taken away when its
 * entry stands there instead; what is left is taken up at the next opening. A press's entry bears the press's own id, so it is never written twice.
 * Once the writer is here nothing is laid: it writes at once.
 *
 * @typedef {{ do: 'change', saveId: string, halves: ReadonlyArray<any>, at: string, by?: 'undo' | 'redo', row: any, stood: any }} Change one press of Save, "Undo" or "Redo"
 * @typedef {{ do: 'act', saveId: string, act: any, said: any }} Told a change told by what it is
 * @typedef {{ do: 'created', saveId: string, from: any, settlement: any, name?: string, at: string }} Created a settlement just saved
 * @typedef {(Change | Told | Created) & { id: string }} Press
 */
import { changeWaiting } from '../lib/changesWaiting.js';
import { viewerOf } from './lastChangeReads.js';

/** @typedef {typeof import('../components/changeLog/changeLogWriter.js')} Writer */
/** @type {Writer | null} */
let here = null;
/** The writer, asked for by the first change or once a settlement is open (ChronicleKeeper.jsx). @returns {Promise<Writer>} */
export const writer = () => import('../components/changeLog/changeLogWriter.js').then((m) => { here = m; return m; });
/** The presses this visit is still handing over: what an earlier visit left is everything else. @type {Set<string>} */
const handing = new Set();
export const inHand = (/** @type {string} */ id) => handing.has(id);

export const newId = () => (globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`).replace(/-/g, '').slice(0, 20);

/** @param {() => any} get @param {Change | Told | Created} pressed @returns {void} */
export function tellWriter(get, pressed) {
  const ownerId = viewerOf(get());
  const press = /** @type {Press} */ ({ ...pressed, id: newId() });
  const keep = () => { changeWaiting('pressed', ownerId, (list) => [...list, press]); };
  if (here && press.do !== 'created') { here.takePress(get, ownerId, press).catch(keep); return; }
  handing.add(press.id);
  keep();
  writer().then((m) => m.takePress(get, ownerId, press)).catch(() => {}).finally(() => handing.delete(press.id));
}
/** For a case: the writer has not come yet, as at a site's opening. */
export const forgetWriter = () => { here = null; handing.clear(); };
