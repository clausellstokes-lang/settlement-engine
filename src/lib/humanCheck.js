/**
 * lib/humanCheck.js: the one switch of the check that a person is signing in (Cloudflare Turnstile).
 *
 * The check is on when the build carries the widget's public key, VITE_TURNSTILE_SITE_KEY, and off when it does not. A
 * build without the key folds the answer to false, so the widget's code leaves the build with it. Nothing in a browser
 * turns the check on or off. docs/PERIMETER_RUNBOOK.md says how it is switched on and how that is undone.
 */
export const humanCheckOn = () => !!import.meta.env?.VITE_TURNSTILE_SITE_KEY;

/**
 * The pages that take money (BuyThisDossier, SingleDossierSuccessPage) hold a place for the same widget and leave it
 * empty: the check stands on the sign-in roads alone, so neither page asks for the widget's script or sends a token.
 */
export const paymentCheckOn = () => false;
