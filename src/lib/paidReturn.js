/**
 * paidReturn.js: A PAID RETURN THAT WAITS FOR ITS RIGHT (MEND 1, units (L2) and (O); the twenty-fifth chair's orders of 2026-12-22).
 *
 * A saved settlement's PDF is paid for, the buyer is back, and the right is written a little later by the payment service's own
 * message. While the mark below stands, no page offers that settlement's PDF for sale (they print the words App.jsx says while it
 * waits, and offer to check again once the wait has run out), and an answer of "no" is not kept for the visit (store/authSlice.js).
 * App.jsx alone asks and says; this file only remembers. The mark ends with the right, or where the server says that nothing was paid.
 * It is kept in the tab's own storage, so that the reload the page itself asks for does not lose it, until a second wait has run
 * out: from there Support is the way. The true guard is the server's own refusal (create-checkout).
 */
import { useSyncExternalStore } from 'react';

const MARK = 'sf_paid_return';
const FOR = 'sf_paid_for';
export const WAITS_BEFORE_SUPPORT = 2; // the return's own, and one more: a press of "Check again", or a reload

const keep = (key, value) => { try { if (value == null) window.sessionStorage.removeItem(key); else window.sessionStorage.setItem(key, value); } catch { /* no storage: the mark lives for the page alone */ } };
const kept = (key) => { try { return window.sessionStorage.getItem(key); } catch { return null; } };

/** @typedef {{ sessionId: string|null, saveId: string|null, runs: number, over: boolean, says: string }} PaidReturn */

/** @returns {PaidReturn|null} */
function stored() {
  try {
    const m = JSON.parse(kept(MARK) || 'null');
    return m && typeof m.says === 'string' ? m : null;
  } catch { return null; }
}

/** @type {PaidReturn|null} */
let mark = stored();
const heard = new Set();
const put = (next) => { mark = next; keep(MARK, next && next.runs < WAITS_BEFORE_SUPPORT ? JSON.stringify(next) : null); heard.forEach((fn) => fn()); };

/** The settlement a purchase is started for: the return's address does not name it. */
export const notePaidFor = (saveId) => keep(FOR, saveId ? String(saveId) : null);

export const paidReturn = () => mark;
/** @param {string|null} sessionId @param {string} says */
export function startPaidReturn(sessionId, says) {
  put({ sessionId: sessionId || null, saveId: kept(FOR), runs: 0, over: false, says });
  keep(FOR, null);
}
/** @param {Partial<PaidReturn>} next */
export const tellPaidReturn = (next) => { if (mark) put({ ...mark, ...next }); };
export const endPaidReturn = () => put(null);

/** Does the mark stand over this settlement? One whose settlement is not known stands over all. */
export const paidReturnCovers = (saveId) => !!mark && !!saveId && (mark.saveId == null || mark.saveId === String(saveId));

const listen = (fn) => { heard.add(fn); return () => { heard.delete(fn); }; };
/** The mark over this settlement, or null. @param {string|null|undefined} saveId @returns {PaidReturn|null} */
export const usePaidReturn = (saveId) => useSyncExternalStore(listen, () => (paidReturnCovers(saveId) ? mark : null));

/** One line for the place the purchase stood in. @param {PaidReturn} m */
export const paidReturnLine = (m) => (m.over ? 'The payment is not confirmed yet' : m.says);

let asker = null;
/** App.jsx hands its own wait. */
export const onCheckAgain = (fn) => { asker = fn; };
export const checkAgain = () => asker?.();
