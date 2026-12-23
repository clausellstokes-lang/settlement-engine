/**
 * _shared/purchases.ts — THE SERVER'S OWN SWITCH FOR PURCHASES.
 *
 * Closed unless the functions' secret PURCHASES_OPEN is exactly `true`: a missing, empty or
 * misspelled value keeps purchases closed, the rule the page's own switch follows
 * (src/lib/launchGate.js, VITE_PURCHASES_OPEN). Read by everything here that can START a purchase:
 * create-checkout, founder-transfer's payment page and the auto-reload charge. What was paid
 * already is not asked: the webhook, refunds, checking a purchase and the billing portal stand.
 */

/** The code a closed door answers with (src/lib/launchGate.js :: PURCHASES_CLOSED_CODE). */
export const PURCHASES_CLOSED_CODE = 'purchases_not_open';

/** Read at every request, so the secret holds as soon as the function sees it. */
export function purchasesOpen(): boolean {
  return Deno.env.get('PURCHASES_OPEN') === 'true';
}
