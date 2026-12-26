/**
 * _shared/purchases.ts — THE SERVER'S OWN SWITCH FOR PURCHASES.
 *
 * Closed unless the functions' secret PURCHASES_OPEN is exactly `true`: a missing, empty or
 * misspelled value keeps purchases closed, the rule the page's own switch follows
 * (src/lib/launchGate.js, VITE_PURCHASES_OPEN). Read by everything here that can START a purchase:
 * create-checkout, founder-transfer's payment page and the auto-reload charge. What was paid
 * already is not asked: the webhook, refunds, checking a purchase and the billing portal stand.
 *
 * CREDITS HAVE A SWITCH OF THEIR OWN AND ARE OPEN: a pack is sold, and an enhancement can be paid, while the monthly plan, seats,
 * transfers and automatic reloading stay closed. CREDITS_OPEN set to `false` closes them, for a fault; no other value does, and none
 * need be set. Closed, they still stand for an account whose id is in CREDITS_TESTERS (ids with commas between), to try the cure.
 * PURCHASES_OPEN is not asked.
 */

/** The code a closed door answers with (src/lib/launchGate.js :: PURCHASES_CLOSED_CODE). */
export const PURCHASES_CLOSED_CODE = 'purchases_not_open';

/** The code a thing that is not sold (any more) is refused with. */
export const NOT_ON_SALE_CODE = 'not_on_sale';

/** Whether the single PDF is on sale; the page holds the same word (src/config/pricing.js, SINGLE_DOSSIER_ON_SALE). */
export const SINGLE_DOSSIER_ON_SALE: boolean = false;

/** Read at every request, so the secret holds as soon as the function sees it. */
export function purchasesOpen(): boolean {
  return Deno.env.get('PURCHASES_OPEN') === 'true';
}

/** The accounts that may buy credits and spend them while these are closed. */
const testers = () => (Deno.env.get('CREDITS_TESTERS') ?? '').split(',').map((id) => id.trim()).filter(Boolean);

/** Whether a pack of credits may be sold and an enhancement paid: to everybody, or to this account. */
export function creditsOpen(userId?: string | null): boolean {
  return (Deno.env.get('CREDITS_OPEN') ?? '').trim().toLowerCase() !== 'false' || (!!userId && testers().includes(userId));
}

/** Whether anybody at all may buy credits. Where only the named may, a caller is asked who they are before the answer. */
export function creditsOpenToSome(): boolean {
  return creditsOpen() || testers().length > 0;
}
