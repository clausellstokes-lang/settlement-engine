/**
 * paidReturn.js: A PAID RETURN THAT WAITS FOR ITS RIGHT (MEND 1, units (L2) and (O); the twenty-fifth chair's orders of 2026-12-22).
 *
 * A saved settlement's PDF is paid for, the buyer is back, and the right is written a little later by the payment service's own
 * message. While the mark below stands, no page offers that settlement's PDF for sale (they print the words App.jsx says while it
 * waits, and offer to check again once the wait has run out), and an answer of "no" is not kept for the visit (store/authSlice.js).
 * App.jsx alone asks and says; this file only remembers. The mark ends with the right, or where the server says that nothing was paid.
 * It is kept in the tab's own storage, so that the reload the page itself asks for does not lose it. After a second wait Support is
 * the way; where the payment service itself has said "paid" the mark still stays, until the right is there or the person signs out;
 * while its last word is that the payment is on its way the mark stays too, and a final no ends it (PAGES 1, A4);
 * and where it never answered the next load is an ordinary one. The server (create-checkout) refuses a second purchase only once the
 * right is written: until then this mark alone keeps the page from offering one.
 */
import { useSyncExternalStore } from 'react';

const MARK = 'sf_paid_return';
const FOR = 'sf_paid_for';
export const WAITS_BEFORE_SUPPORT = 2; // the return's own, and one more: a press of "Check again", or a reload

const keep = (key, value) => { try { if (value == null) window.sessionStorage.removeItem(key); else window.sessionStorage.setItem(key, value); } catch { /* no storage: the mark lives for the page alone */ } };
const kept = (key) => { try { return window.sessionStorage.getItem(key); } catch { return null; } };

/** @typedef {{ sessionId: string|null, saveId: string|null, runs: number, over: boolean, paid: boolean, onItsWay: boolean, says: string }} PaidReturn */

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
const put = (next) => { mark = next; keep(MARK, next && (next.paid || next.onItsWay || next.runs < WAITS_BEFORE_SUPPORT) ? JSON.stringify(next) : null); heard.forEach((fn) => fn()); };

/** The settlement a purchase is started for: the return's address does not name it. */
export const notePaidFor = (saveId) => keep(FOR, saveId ? String(saveId) : null);

export const paidReturn = () => mark;
/** @param {string|null} sessionId @param {string} says */
export function startPaidReturn(sessionId, says) {
  put({ sessionId: sessionId || null, saveId: kept(FOR), runs: 0, over: false, paid: false, onItsWay: false, says });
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
export const paidReturnLine = (m) => (m.over ? 'Your purchase is not confirmed yet' : m.says);

let asker = null;
/** App.jsx hands its own wait. */
export const onCheckAgain = (fn) => { asker = fn; };
export const checkAgain = () => asker?.();
