/**
 * store/pressKept.js: A PRESS KEPT UNTIL THE CHRONICLE'S WRITER HAS IT (CHRONICLE 2). The writer is loaded apart from the page, so between a change that
 * has landed and the first entry of a visit there is a moment with nobody to write it: the site may be closed in it, or the writer's file may not come.
 * What was pressed, with the settlement on both sides, is laid into this browser at once (lib/changesWaiting.js, `pressed`) and taken away when its
 * entry stands there instead; what is left is taken up at the next opening. A press's entry bears the press's own id, so it is never written twice.
 * Once the writer is here nothing is laid: it writes at once.
 */
import { changeWaiting } from '../lib/changesWaiting.js';
import { viewerOf } from './lastChangeReads.js';
import { handing, newId } from './pressIds.js';

/** @typedef {import('./pressIds.js').Press} Press */
/** @typedef {typeof import('../components/changeLog/changeLogWriter.js')} Writer */
/** @type {Writer | null} */
let here = null;
/** The writer, asked for by the first change or once a settlement is open (ChronicleKeeper.jsx). @returns {Promise<Writer>} */
export const writer = () => import('../components/changeLog/changeLogWriter.js').then((m) => { here = m; return m; });

/** @param {() => any} get @param {import('./pressIds.js').Change | import('./pressIds.js').Told | import('./pressIds.js').Created} pressed @returns {void} */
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
