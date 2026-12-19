/**
 * launchGate.js - the one switch that keeps purchases closed until launch.
 *
 * THE OWNER (2026-09-16): "disable all purchase buttons on the website until we are
 * ready to launch. People can make accounts, but temporarily all buttons for purchase,
 * including subscriptions, are to have a pill that says Available at launch."
 *
 * CLOSED UNLESS EXPLICITLY OPENED. Purchases open only when the build carries
 * VITE_PURCHASES_OPEN=true; a missing, empty or misspelled value keeps them closed, so a
 * forgotten environment variable can never take money early. Launch is therefore a
 * Vercel environment change plus a redeploy, with no code change.
 *
 * Two layers read it: every purchase control renders disabled with
 * <AvailableAtLaunchPill /> (components/primitives/AvailableAtLaunchPill.jsx), and
 * startCheckout (lib/stripe.js) refuses while closed, so a control the census missed
 * still cannot start a checkout. The billing portal (startCustomerPortal) is NOT gated:
 * anyone who already holds a subscription must be able to manage or cancel it.
 *
 * No imports and a few hundred bytes: the pill is used on eager surfaces too, and the
 * first-paint budget (tests/build/vendorPdfLazy.test.js) has little headroom.
 */

/** The error code startCheckout throws while purchases are closed. */
export const PURCHASES_CLOSED_CODE = 'purchases_not_open';

/**
 * Whether purchases are open in this build.
 * @param {unknown} [env] the build env, import.meta.env by default (a seam for tests)
 * @returns {boolean}
 */
export function purchasesOpen(env = import.meta.env) {
  const flags = /** @type {{ VITE_PURCHASES_OPEN?: unknown } | null | undefined} */ (env);
  return Boolean(flags) && flags?.VITE_PURCHASES_OPEN === 'true';
}

/**
 * Whether the launch-locked controls are drawn in this build. THE OWNER (2026-12-18): "For now we
 * can hide the purple buttons because that's for launch". So while purchases are closed a control
 * that only launch opens is not drawn, and the launch skin is drawn nowhere, unless the build
 * carries VITE_LAUNCH_CONTROLS_SHOWN=true (a missing, empty or misspelled value hides them). Once
 * purchases are open it hides nothing: at launch the one value of purchasesOpen opens everything.
 * This changes what is drawn and nothing else: purchasesOpen and the checkout's refusal stand.
 * @param {unknown} [env] the build env, import.meta.env by default (a seam for tests)
 * @returns {boolean}
 */
export function launchControlsShown(env = import.meta.env) {
  const flags = /** @type {{ VITE_LAUNCH_CONTROLS_SHOWN?: unknown } | null | undefined} */ (env);
  return purchasesOpen(env) || (Boolean(flags) && flags?.VITE_LAUNCH_CONTROLS_SHOWN === 'true');
}

/**
 * Whether the Compendium's custom content tile and page are drawn in this build. THE OWNER
 * (2026-12-19): "Hide the custom content button and page". Hidden unless the build carries
 * VITE_CUSTOM_CONTENT_SHOWN=true (a missing, empty or misspelled value hides them): no tile on the
 * Compendium's front page, its addresses land on the front page, and a control whose one job is to
 * open it is not drawn. Shown, everything is as it was, its door (lib/underDevelopment.js) included.
 * @param {unknown} [env] the build env, import.meta.env by default (a seam for tests)
 * @returns {boolean}
 */
export function customContentShown(env = import.meta.env) {
  const flags = /** @type {{ VITE_CUSTOM_CONTENT_SHOWN?: unknown } | null | undefined} */ (env);
  return Boolean(flags) && flags?.VITE_CUSTOM_CONTENT_SHOWN === 'true';
}

/**
 * Whether the "Ask the Surveyor" tab at the window's left edge is drawn in this build. THE OWNER
 * (2026-12-19): "Hide the ask the surveyor button for now". Hidden unless the build carries
 * VITE_SURVEYOR_BUTTON_SHOWN=true (a missing, empty or misspelled value hides it); purchases opening
 * does not bring it back: the owner opens it by hand. Only the tab goes; what it opens stands.
 * @param {unknown} [env] the build env, import.meta.env by default (a seam for tests)
 * @returns {boolean}
 */
export function surveyorButtonShown(env = import.meta.env) {
  const flags = /** @type {{ VITE_SURVEYOR_BUTTON_SHOWN?: unknown } | null | undefined} */ (env);
  return Boolean(flags) && flags?.VITE_SURVEYOR_BUTTON_SHOWN === 'true';
}

/**
 * Whether the Gallery's Maps and Campaigns tabs are drawn in this build. THE OWNER (2026-12-19): "Oh in the gallery
 * hide the maps and campaigns tab for the time being". Hidden unless the build carries
 * VITE_GALLERY_MAPS_CAMPAIGNS_SHOWN=true (a missing, empty or misspelled value hides them); purchases opening does not
 * bring them back. Hidden, "Settlements" stands alone in the Gallery's view switch; nothing behind the two tabs is removed.
 * @param {unknown} [env] the build env, import.meta.env by default (a seam for tests)
 * @returns {boolean}
 */
export function galleryMapsCampaignsShown(env = import.meta.env) {
  const flags = /** @type {{ VITE_GALLERY_MAPS_CAMPAIGNS_SHOWN?: unknown } | null | undefined} */ (env);
  return Boolean(flags) && flags?.VITE_GALLERY_MAPS_CAMPAIGNS_SHOWN === 'true';
}

/**
 * The refusal startCheckout throws while purchases are closed.
 * @returns {Error & { code: string }}
 */
export function purchasesClosedError() {
  const error = /** @type {Error & { code: string }} */ (new Error('Purchases open at launch.'));
  error.code = PURCHASES_CLOSED_CODE;
  return error;
}
