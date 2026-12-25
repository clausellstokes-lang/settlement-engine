/**
 * lib/forgeFromBar.js: THE SITE BAR'S FORGE, PRESSED ON FORGE (POP-UPS 2, M-ACT (3); the owner's words of 19:43 UTC on 2026-12-20,
 * "Why is edit, start over, and forge again in the action those should be removed entirely", and their "Yes:" of about 19:58 UTC to
 * the chair's line): with "Start over" gone from a made town's Actions, the site bar's Forge (the top bar at a desk and a tablet,
 * the bottom bar on a phone) is the way back to the form. App.jsx sends this event when Forge is pressed while Forge is the page;
 * GenerateWizard.jsx takes Start over's road on it, asking first wherever an unsaved town would be lost, signed in or out.
 * Elsewhere the bar's Forge does what it did. No stored state.
 */
export const FORGE_FROM_BAR = 'sf:forge-from-bar';

/**
 * Called by the site bar's Forge when Forge is already the page.
 * @returns {boolean} false where the page answers the press itself: a town not saved is left by the page's own road, a saved one with work not saved asks first
 */
export function sendForgeFromBar() {
  return typeof window === 'undefined' || window.dispatchEvent(new Event(FORGE_FROM_BAR, { cancelable: true }));
}
