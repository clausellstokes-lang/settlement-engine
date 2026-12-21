/**
 * settlementDetail/shareOnArrival.js: THE SAVED PAGE'S SHARE PANEL ASKED FOR BY ITS ADDRESS (DRAFT ACTIONS 8, S4; the chair's
 * ruling of 22:17 UTC on 2026-12-15). A made draft's line "Share" (organic/DraftActions.jsx) opens the saved page with
 * `?share=open`. THE PARAM DOES NO MORE THAN ONE PRESS OF THAT PAGE'S OWN "Share" CONTROL: it is read when the page first
 * renders, and taken out of the address once the page stands (no new history entry), so a reload or a return opens nothing. THE
 * READ CHANGES NOTHING (the list's L40, cured on EDIT PAGE 2's lane): a render begun and thrown away before the page stands reads
 * the same answer as the one that stands; the page forgets the ask in an effect (`forgetShareAsk`). It only sets the
 * page's own open flag, and the page draws its panel by its own gate (SettlementDetail.jsx: the panel and the control both stand
 * only where the page has a save id), so where the page does not offer its "Share" control the param opens nothing.
 */

export const SHARE_PARAM = 'share';
export const SHARE_OPEN = 'open';
/** The search a made draft's "Share" hands the saved page's address. */
export const SHARE_ON_ARRIVAL = `?${SHARE_PARAM}=${SHARE_OPEN}`;

/** Whether the address asks for the share panel. A pure read: the address is left as it is (the page forgets the ask once it
 *  stands, by `forgetShareAsk`). */
export function shareAskedOnArrival() {
  if (typeof window === 'undefined') return false;
  return new URL(window.location.href).searchParams.get(SHARE_PARAM) === SHARE_OPEN;
}

/** Takes the ask out of the address, adding no history entry (one press, never two); every other part of the address stays. */
export function forgetShareAsk() {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (url.searchParams.get(SHARE_PARAM) !== SHARE_OPEN) return;
  url.searchParams.delete(SHARE_PARAM);
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
}
