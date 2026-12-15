/**
 * settlementDetail/shareOnArrival.js: THE SAVED PAGE'S SHARE PANEL ASKED FOR BY ITS ADDRESS (DRAFT ACTIONS 8, S4; the chair's
 * ruling of 22:17 UTC on 2026-12-15). A made draft's line "Share" (organic/DraftActions.jsx) opens the saved page with
 * `?share=open`. THE PARAM DOES NO MORE THAN ONE PRESS OF THAT PAGE'S OWN "Share" CONTROL: it is read once, when the page first
 * stands, and taken out of the address at once (no new history entry), so a reload or a return opens nothing; it only sets the
 * page's own open flag, and the page draws its panel by its own gate (SettlementDetail.jsx: the panel and the control both stand
 * only where the page has a save id), so where the page does not offer its "Share" control the param opens nothing.
 */

export const SHARE_PARAM = 'share';
export const SHARE_OPEN = 'open';
/** The search a made draft's "Share" hands the saved page's address. */
export const SHARE_ON_ARRIVAL = `?${SHARE_PARAM}=${SHARE_OPEN}`;

/** Whether the address asks for the share panel; the ask is taken out of the address as it is read (one press, never two). */
export function shareAskedOnArrival() {
  if (typeof window === 'undefined') return false;
  const url = new URL(window.location.href);
  if (url.searchParams.get(SHARE_PARAM) !== SHARE_OPEN) return false;
  url.searchParams.delete(SHARE_PARAM);
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  return true;
}
