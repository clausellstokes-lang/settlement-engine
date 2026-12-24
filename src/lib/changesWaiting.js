/**
 * lib/changesWaiting.js: WHAT OF THE CHRONICLE WAITS IN THIS BROWSER (CHRONICLE 2). Four lists, each under a key of its own for each account, so that
 * nothing of one account is read, sent or shown in another's session:
 *   `pressed`    what was pressed before the Chronicle's writer had come (store/pressKept.js)
 *   `sending`    entries whose write has not landed, in the order they came
 *   `reading`    the two states of a change whose pages have not been read yet; taken away when its entry is filled in
 *   `gathering`  the eyes and sharing fields of the last minute, not yet one entry
 * A list this browser has no room for is held in memory for as long as the site stands open. Nothing here is sent anywhere.
 */

/** @typedef {'pressed' | 'sending' | 'reading' | 'gathering'} Box */

const PREFIX = 'sf_chronicle_';
/** @type {Map<string, any[]>} */
const held = new Map();

/** @param {Box} box @param {string | null} ownerId */
const keyOf = (box, ownerId) => `${PREFIX}${box}_v1:${encodeURIComponent(ownerId ?? '')}`;
const room = () => { try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; } };

/** @param {Box} box @param {string | null} ownerId @returns {any[]} */
export function waitingIn(box, ownerId) {
  const key = keyOf(box, ownerId);
  const memory = held.get(key);
  if (memory) return memory;
  try { const v = JSON.parse(room()?.getItem(key) || '[]'); return Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []; } catch { return []; }
}

/** One list read, changed and written back in one breath: two tabs of one browser never stand between. @param {Box} box @param {string | null} ownerId @param {(list: any[]) => any[]} change @returns {any[]} */
export function changeWaiting(box, ownerId, change) {
  const key = keyOf(box, ownerId);
  const next = change(waitingIn(box, ownerId));
  try {
    const place = room();
    if (!place) throw new Error('no storage');
    if (next.length) place.setItem(key, JSON.stringify(next)); else place.removeItem(key);
    held.delete(key);
  } catch { if (next.length) held.set(key, next); else held.delete(key); }
  return next;
}

/** For a case. */
export const forgetHeld = () => held.clear();
