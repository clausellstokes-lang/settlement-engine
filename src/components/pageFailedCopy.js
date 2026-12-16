/**
 * components/pageFailedCopy.js: THE WORDS OF THE TWO SCREENS A PAGE THAT FAILS TO DRAW SHOWS (NOT FOUND 1, unit (n4)).
 *
 * The route's boundary in App.jsx and the root boundary in main.jsx both draw components/PageFailed.jsx with these.
 * LITERALS, NOT COPY-REGISTER KEYS, as StaleDeployNotice's are and for its reason: both screens are EAGER (a failed
 * app cannot load a lazy chunk), and the register is a lazy chunk. Set letter for letter by the twenty-first chair; the
 * heading without its full stop and no second line (the chair's ruling of 13:11 UTC on 2026-12-16); "Reload" and "Try
 * again" today's presses. No long dash.
 */
export const PAGE_FAILED_COPY = Object.freeze({
  heading: 'This page could not be shown',
  reload: 'Reload',
  retry: 'Try again',
});
