/**
 * store/saveUnderWay.js: A SAVE THAT IS OUT, AND WHETHER ITS SETTLEMENT STILL STANDS WHEN THE ANSWER COMES (SAVED ON CREATE, 2026-12-25). A save may
 * take seconds, and in them the reader may discard the settlement or forge another. The row's id is bound to what stands in the editor, so it is
 * bound only where that is still the settlement the press saved: else the save has landed in the Library and nothing on the page changes.
 *
 * In memory alone, and with no import: store/index.js is in first paint.
 */

/**
 * The mark of the settlement in the editor: whose session, which settlement, which forging of it (two visits to one sample are two). Never its name,
 * which its maker may change; and not the object, which the store replaces at every write.
 * @param {any} state @returns {string | null} null where nothing stands
 */
export function standingMark(state) {
  const town = state?.settlement;
  return town ? [state.auth?.user?.id ?? '', town.id ?? town._seed ?? '', state.generatedAt ?? ''].join('|') : null;
}

/** Whether two records are one settlement: by its id, else its seed, else, where neither has one, its name. @param {any} a @param {any} b */
export function sameSettlement(a, b) {
  if (!a || !b) return false;
  for (const key of ['id', '_seed', 'name']) if (a[key] != null || b[key] != null) return a[key] === b[key];
  return a === b;
}

/** What is out now: a save, or a roll of the people or the history. The one rests while the other is out, for the later would undo it unseen. */
const out = { save: 0, roll: 0 };
/** @type {Set<() => void>} */
const listeners = new Set();
const tell = () => { for (const l of listeners) l(); };

/** Holds `kind` out until the work ends, however it ends. @template T @param {'save' | 'roll'} kind @param {Promise<T>} work @returns {Promise<T>} */
export function outWhile(kind, work) {
  out[kind] += 1;
  tell();
  return work.finally(() => { out[kind] -= 1; tell(); });
}
/** @param {'save' | 'roll'} kind */
export const isOut = (kind) => out[kind] > 0;
/** @param {() => void} l */
export const onOut = (l) => { listeners.add(l); return () => { listeners.delete(l); }; };
