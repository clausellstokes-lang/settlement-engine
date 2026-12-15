/**
 * components/auth/passwordSetNotice.js: the one-shot word that a new password was just set, carried from the
 * set-new-password page to the sign-in (SITE-PAGE SIGNIN 9, the owner's word, 2026-12-09).
 *
 * Held in this module's memory alone: no local storage, no cookie, no history state, nothing that outlives the page.
 * The set-new-password page notes it just before `navigate('signin')`; the sign-in reads it as it mounts and clears it
 * once it has shown, so a later visit to the sign-in prints nothing.
 */
let pending = false;

/** The set-new-password page: the password is set, and the person is on the way to the sign-in. */
export function notePasswordSet() { pending = true; }

/** The sign-in, as it renders: is the line owed? (Read only; a render may run twice.) */
export function passwordSetNoticePending() { return pending; }

/** The sign-in, once mounted: the line is shown; spend it. */
export function clearPasswordSetNotice() { pending = false; }
