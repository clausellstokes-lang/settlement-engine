/**
 * stripe.js — Client-side Stripe checkout integration.
 *
 * Calls the Supabase Edge Function to create a Checkout session,
 * then redirects to Stripe's hosted checkout page.
 *
 * No Stripe SDK needed on the client — we just redirect to the URL.
 *
 * Catalog data (packs, tiers, single-dossier) lives in
 * `src/config/pricing.js`. This module pulls the active set via
 * `getActivePacks()` so flipping the `packsRepriced` flag rotates the
 * SKUs offered without touching any UI code.
 */

import { supabase, isConfigured } from './supabase.js'; import { sendReason } from '../lib/usageReasons.js'; import { endedAction } from '../lib/usage.js';
import { getActivePacks, findPackByKey, SINGLE_DOSSIER, TIERS } from '../config/pricing.js';
import { fetchCreditBalanceFromLedger, readBalanceOwner } from './creditLedger.js';
import { track, EVENTS, Funnel } from './analytics.js';
import { PURCHASES_CLOSED_CODE, creditsOpen, purchasesClosedError, purchasesOpen } from './launchGate.js';

/** Whether a product is a pack of credits. @param {string | null | undefined} product */
const isPack = (product) => !!product && !!findPackByKey(product);

// PRODUCTS preserves the historical shape (object keyed by product id)
// so existing imports (PurchaseModal, AccountPage) keep working. The
// premium row is added in here since pricing.js stores it in TIERS,
// not in the packs catalog.
//
// ⛔⭐ THE SURVEYOR SKU IS ABSENT HERE ON PURPOSE — DELIBERATE-PENDING-RULING,
// NOT AN OVERSIGHT. Read this before "fixing" it.
//
// THE ASYMMETRY, as it stands today:
//   • SERVER — `surveyor` is a fully ACTIVE checkout SKU. It is in the derived
//     ACTIVE_CHECKOUT_SKUS list (src/config/pricing.js, via SURVEYOR_PLAN), it
//     has a row in create-checkout's ACTIVE PRICE_MAP block
//     (`surveyor: Deno.env.get('STRIPE_PRICE_SURVEYOR')`), and it is a member of
//     that function's SUBSCRIPTION_PRODUCTS set. stripe-webhook carries the whole
//     lifecycle: the `product === 'surveyor'` checkout branch calls
//     `grant_surveyor_entitlement`, the money mirror records `surveyor_start`,
//     renewals are discriminated by line price id into `surveyor_renewal`, and a
//     cancelled subscription hits `revoke_surveyor_entitlement_by_subscription`.
//   • CLIENT — this map has NO `surveyor` row, so `startCheckout('surveyor')`
//     throws `Unknown product: surveyor` at the guard below. There is no client
//     purchase arm and no reconcile arm (src/lib/checkoutReconcile.js's
//     `isPremiumProduct` knows only premium and founder_lifetime).
//
// WHY IT IS LEFT STANDING. The owner's standing ruling #3 is "never a lookalike
// subscription — task-priced + BYOK", and a client Buy button for a $14.99/mo
// Surveyor plan is exactly the shape that ruling forbids. So the missing row may
// be a WALL (correct, and the server SKU exists only to carry BYOK entitlement
// grants for a seat sold some other way) or a GAP (the client arm of WEB-9a,
// re-scoped). That is a paid-surface call: ODQ §839 raised it as FLAG 1 and
// routed it to THE OWNER'S DESK on 2026-09-01, where the handoff cards still
// list it, and it has not been ruled. The chair's own §839 recommendation was
// KEEP ruling #3, RE-SCOPE WEB-9a, and COMMENT this omission — this comment is
// that half, and the only half that needs no ruling.
//
// ⛔ DO NOT ADD A `surveyor` ROW HERE AS A DRIVE-BY. Adding it activates a paid
// surface the owner has not ruled on. If the owner rules GAP, the row lands with
// the reconcile arm, the entitlement read and the pricing surface in one
// deliberate car — and this comment, plus the pin that guards it in
// tests/edgeFunctions/contracts.test.js, comes out in that same commit.
//
// (`premium_annual` is absent for a different and simpler reason: its dial,
// ANNUAL_FACTOR, is 0, so the SKU does not exist on either side yet. Its client
// row is WEB-11, owner-gated behind the annual cadence ruling.)
function buildProductsMap() {
  const packs = getActivePacks();
  return {
    ...packs,
    premium: {
      key:       'premium',
      name:      'Premium Upgrade',
      price:     `$${(TIERS.cartographer.priceCents / 100).toFixed(2)}/mo`,
      credits:   30,
      perCredit: null,
      discount:  null,
    },
    [SINGLE_DOSSIER.key]: {
      key:       SINGLE_DOSSIER.key,
      name:      'Single Dossier',
      price:     SINGLE_DOSSIER.priceLabel,
      credits:   0,
      perCredit: null,
      discount:  null,
    },
    founder_lifetime: {
      key:       'founder_lifetime',
      name:      'Founder Lifetime',
      price:     '$99 one-time',
      credits:   30,
      perCredit: null,
      discount:  null,
    },
  };
}

// PRODUCTS is a proxy onto the active map so callers always see the
// current flag-driven catalog without hot-reload gymnastics.
const PRODUCTS = new Proxy({}, {
  get(_, key)        { return buildProductsMap()[key]; },
  ownKeys()          { return Object.keys(buildProductsMap()); },
  has(_, key)        { return key in buildProductsMap(); },
  getOwnPropertyDescriptor(_, key) {
    const value = buildProductsMap()[key];
    return value ? { configurable: true, enumerable: true, value } : undefined;
  },
});

/**
 * Create a Stripe Checkout session and redirect.
 *
 * A redeem code (migration 107) is resolved entirely server-side: the edge
 * function reserves it and attaches any discount itself. When the code did not
 * apply, checkout still proceeds and the server sends back a non-fatal
 * `redeemNotice` — returned here so callers can toast it (the redirect to
 * Stripe follows regardless).
 *
 * @param {string} product — A key from the active PRODUCTS catalog or a legacy pack key.
 * @param {{ checkoutToken?: string, settlement?: object, redeemCode?: string, saveId?: string, captchaToken?: string, savePaymentMethod?: boolean, startedFrom?: 'account', returnTo?: string, boughtFrom?: 'page' | 'order', openToMe?: boolean, stillWanted?: () => boolean }} options
 *   For single_dossier, `settlement` is persisted server-side before payment so
 *   the paid dossier survives a lost/overwritten local stash (F21/F23).
 *   `saveId` (single_dossier + signed-in only): binds the durable export right
 *   to that SAVED settlement (migration 108). The server re-verifies ownership;
 *   an anonymous checkout ignores it.
 *   `openToMe` (a pack of credits): the server has said that this account may buy before everybody else. `stillWanted`: asked before the page is left;
 *   a buyer who closed the pop-up meanwhile is taken nowhere.
 *   `boughtFrom` (a pack of credits): where its press stands, 'page' or 'order' (the two pop-ups of the page Enhancement); 'pricing' without it.
 *   `returnTo` (a signed-in credit pack only): the page of this site the checkout comes back to. The server takes its own pages alone.
 * @returns {Promise<{ redeemNotice: string|null }>}
 */
export async function startCheckout(product, options = {}) {
  // Purchases stay closed until launch (lib/launchGate.js). Checked FIRST, so a purchase
  // control the census missed still cannot open a Stripe session before the owner opens sales.
  if (!purchasesOpen() && !(product in getActivePacks() && (creditsOpen() || options.openToMe))) {
    endedAction('checkout', 'refused', { reason: 'closed' }); throw purchasesClosedError();
  }
  if (!isConfigured) {
    throw new Error('Supabase not configured — cannot process payments in local mode');
  }
  // Allow legacy product keys (credits_5/15/40) too, even when the
  // catalog has been rotated, so refund/replay links don't 404.
  if (!PRODUCTS[product] && !findPackByKey(product)) {
    throw new Error(`Unknown product: ${product}`);
  }

  // Tier 7.4 — single-dossier checkout is anonymous-allowed (per
  // pricing.js SINGLE_DOSSIER.requiresAccount=false). All other
  // products still require auth because they grant ongoing account
  // benefits (subscription, founder seat, credit pack) that need a
  // user_id to bind to.
  const isAnonymousProduct = product === 'single_dossier';
  const checkoutToken = options.checkoutToken;
  if (isAnonymousProduct && (typeof checkoutToken !== 'string' || checkoutToken.length < 24)) {
    throw new Error('A secure dossier checkout token is required');
  }

  const { data: { session } } = await supabase.auth.getSession();
  if (!session && !isAnonymousProduct) {
    endedAction('checkout', 'refused', { reason: 'signed_out' }); throw new Error('You must be signed in to purchase');
  }

  // Only send a non-empty trimmed code; the server treats anything else as
  // "no code". Case is preserved — codes are matched exactly server-side.
  const redeemCode = typeof options.redeemCode === 'string' && options.redeemCode.trim()
    ? options.redeemCode.trim()
    : undefined;

  // saveId (durable-rights binding, 108): only meaningful for a SIGNED-IN
  // single_dossier buyer picking one saved settlement to bind the right to. The
  // server verifies ownership and ignores it for anonymous checkouts.
  const saveId = product === 'single_dossier' && typeof options.saveId === 'string' && options.saveId.trim()
    ? options.saveId.trim()
    : undefined;

  // Wave-D human verification (INERT until activated): a Turnstile token minted by
  // the purchase surface's CaptchaGate. ADDITIVE — omitted entirely when absent, so
  // the flag-off body is byte-identical. The edge function's verifyTurnstile is a
  // no-op until the owner sets TURNSTILE_SECRET_KEY. See docs/PERIMETER_RUNBOOK.md.
  const captchaToken = typeof options.captchaToken === 'string' && options.captchaToken
    ? options.captchaToken
    : undefined;

  // Only single_dossier carries a settlement to persist; other products bind to
  // the account server-side and never ship the artifact through checkout.
  const body = {
    product, checkoutToken,
    ...(redeemCode ? { redeemCode } : {}),
    ...(saveId ? { saveId } : {}),
    ...(captchaToken ? { captchaToken } : {}),
    ...(isAnonymousProduct && options.settlement ? { settlement: options.settlement } : {}),
    // Auto-reload consent (§4.2): the server re-gates this to signed-in credit-pack
    // payment sessions before it attaches setup_future_usage. Sending the flag is
    // harmless anywhere else.
    ...(options.savePaymentMethod === true ? { savePaymentMethod: true } : {}),
    // Where a turned-back checkout returns to: Account says so; the server's own default is Pricing.
    ...(options.startedFrom === 'account' ? { startedFrom: 'account' } : {}),
    ...(options.returnTo ? { returnTo: options.returnTo } : {}),
  };

  const { data, error } = await supabase.functions.invoke('create-checkout', { body });

  if (error) {
    // Surface the server's specific message (e.g. the 413 size-guard rejection)
    // instead of the generic "non-2xx" wrapper, so the buyer learns WHY before
    // paying rather than after.
    const classified = await classifyInvokeError(error, 'Checkout failed');
    // The server's own switch (functions/_shared/purchases.ts) is closed: the page's own refusal says it.
    if (classified.message === PURCHASES_CLOSED_CODE) { endedAction('checkout', 'refused', { reason: 'closed' }); throw purchasesClosedError(); }
    endedAction('checkout', 'failed', { reason: sendReason(classified) }); throw classified;
  }
  if (!data?.url) { endedAction('checkout', 'failed', { reason: 'server' }); throw new Error('No checkout URL returned'); }

  if (options.stillWanted && !options.stillWanted()) return { redeemNotice: null };
  if (isPack(product)) track(EVENTS.CREDITS_CHECKOUT_STARTED, { pack: product, from: options.boughtFrom ?? 'pricing' });
  // Redirect to Stripe
  window.location.href = data.url;
  return { redeemNotice: data.redeemNotice ?? null };
}

/**
 * Emit the paid-conversion success events for a completed checkout return
 * (premium / founder_lifetime / credit packs) — the counterpart of the success
 * toast/landing surfaces. Fired at App reconcile OUTCOME.SUCCESS, only once the
 * entitlement is verified server-side (never from the ?checkout=success URL
 * alone). The single-dossier one-shot emits its own event from the landing page
 * after Stripe verification instead. Fire-and-forget: track() never throws.
 *
 * This tree's analytics taxonomy has no dedicated credit-pack success event;
 * the paid-conversion funnel below still counts credit-pack purchases. premium
 * emits PREMIUM_PURCHASED; founder_lifetime is covered by its own tile surface.
 */
export function trackCheckoutSuccess(product) {
  endedAction('checkout', 'done'); if (isPack(product)) track(EVENTS.CREDITS_CHECKOUT_RETURNED, { outcome: 'success', pack: product });
  if (product === 'premium') {
    track(EVENTS.PREMIUM_PURCHASED);
  }
  Funnel.paidAction({
    kind: product === 'premium' ? 'premium'
      : product === 'founder_lifetime' ? 'founder_lifetime'
        : 'credit_pack',
  });
}

/** Create a Stripe Billing Portal session and redirect the signed-in user. */
export async function startCustomerPortal() {
  if (!isConfigured) {
    throw new Error('Supabase not configured - cannot manage billing in local mode');
  }

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('You must be signed in to manage billing');

  const { data, error } = await supabase.functions.invoke('create-customer-portal', {
    body: {},
  });
  // The server's own word (account_inactive) reaches the page, as at the checkout.
  if (error) throw await classifyInvokeError(error, 'Billing portal failed');
  if (!data?.url) throw new Error('No billing portal URL returned');
  window.location.href = data.url;
}

/**
 * Check URL params for post-checkout status (called on app mount).
 * Returns { status, product, sessionId, dossierToken } or null.
 *
 * `dossierToken` (the `dt` param) is present only for a single_dossier return —
 * create-checkout appends it to the success_url so the browser recovers the
 * EXACT one-time token for this purchase (Stripe only fills in session_id). That
 * lets the success page verify precisely its own paid session even when several
 * dossiers were bought in the same browser (F21).
 */
export function checkCheckoutResult() {
  const params = new URLSearchParams(window.location.search);
  const checkout = params.get('checkout');
  const product  = params.get('product');
  const sessionId = params.get('session_id');
  const dossierToken = params.get('dt');

  if (!checkout) return null; if (checkout !== 'success') endedAction('checkout', 'stopped', { reason: 'turned_back' });
  if (checkout === 'cancelled' && isPack(product)) track(EVENTS.CREDITS_CHECKOUT_RETURNED, { outcome: 'cancelled', pack: product });

  // Clean up URL params
  const url = new URL(window.location.href);
  url.searchParams.delete('checkout');
  url.searchParams.delete('product');
  url.searchParams.delete('session_id');
  url.searchParams.delete('dt');
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);

  return { status: checkout, product, sessionId, dossierToken };
}

/**
 * An Error augmented with retryability metadata for checkout/verify callers.
 * @typedef {Error & { transient?: boolean, status?: number }} CheckoutError
 */

/**
 * Normalize a supabase.functions.invoke() error into an Error carrying a
 * `transient` flag and `status`, so callers can offer Retry (429 / 5xx / network)
 * vs. a terminal "contact support" path (4xx). Reads the server's JSON body via
 * the FunctionsHttpError.context Response when available.
 * @returns {Promise<CheckoutError>}
 */
export async function classifyInvokeError(error, fallbackMessage = 'Request failed') {
  let status = 0;
  let bodyMessage = null;
  try {
    const ctx = error?.context;
    if (ctx && typeof ctx.status === 'number') status = ctx.status;
    if (ctx && typeof ctx.clone === 'function') {
      const parsed = await ctx.clone().json().catch(() => null);
      bodyMessage = parsed?.error || null;
    }
  } catch {
    // Non-HTTP error (network / relay) — leave status 0.
  }
  // status 0 => network/relay failure (transient). 429 and 5xx are transient.
  const transient = status === 0 || status === 429 || (status >= 500 && status <= 599);
  const err = /** @type {CheckoutError} */ (new Error(bodyMessage || error?.message || fallbackMessage));
  err.transient = transient;
  err.status = status;
  return err;
}

/**
 * Verify an anonymous single-dossier payment before releasing the PDF.
 * Returns { verified, sessionId, settlement } — `settlement` is the
 * server-persisted dossier (or null → caller falls back to the local stash).
 * Throws an Error with `.transient` set for retryable failures (429/5xx/network).
 *
 * `captchaToken` (Wave-D, optional): a managed-Turnstile token from the return
 * page's CaptchaGate. ADDITIVE — omitted when absent. This is a POST-PAYMENT
 * verification, so the edge function verifies the token ONLY IF one is present and
 * NEVER blocks a paid buyer on a missing/blocked token (a paying customer must
 * always be able to collect their PDF). See docs/PERIMETER_RUNBOOK.md.
 */
export async function verifySingleDossierPurchase(sessionId, checkoutToken, captchaToken) {
  if (!isConfigured) throw new Error('Payments are not configured');
  if (typeof sessionId !== 'string' || !sessionId.startsWith('cs_')) {
    throw new Error('Missing checkout session');
  }
  if (typeof checkoutToken !== 'string' || checkoutToken.length < 24) {
    throw new Error('Missing dossier checkout token');
  }

  const captcha = typeof captchaToken === 'string' && captchaToken ? captchaToken : undefined;
  const { data, error } = await supabase.functions.invoke('verify-single-dossier', {
    body: { sessionId, checkoutToken, ...(captcha ? { captchaToken: captcha } : {}) },
  });
  if (error) throw await classifyInvokeError(error, 'Purchase verification failed');
  if (!data?.verified) {
    const err = /** @type {CheckoutError} */ (new Error(data?.error || 'Purchase could not be verified'));
    err.transient = false;
    throw err;
  }
  return data;
}

/**
 * Verify an account-bound checkout session (credits / premium / founder) for the
 * signed-in caller. Returns { verified, product, status }. Throws with
 * `.transient` set for retryable failures. Used by the post-checkout
 * reconciliation flow (F23) to confirm the session server-side before polling
 * the entitlement.
 * @returns {Promise<{verified: boolean, product?: string, status?: string, transient?: boolean}>}
 */
export async function verifyCheckoutSession(sessionId) {
  if (!isConfigured) throw new Error('Payments are not configured');
  if (typeof sessionId !== 'string' || !sessionId.startsWith('cs_')) {
    throw new Error('Missing checkout session');
  }
  const { data, error } = await supabase.functions.invoke('verify-checkout-session', {
    body: { sessionId },
  });
  if (error) throw await classifyInvokeError(error, 'Purchase verification failed');
  return data; // { verified, product, status }
}

/** Read the signed-in user's current profile tier fresh from the server. */
export async function fetchProfileTier() {
  if (!isConfigured) return 'anon';
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 'anon';
  const { data, error } = await supabase
    .from('profiles')
    .select('tier')
    .eq('id', user.id)
    .single();
  if (error || !data) return 'free';
  return data.tier || 'free';
}

/**
 * Fetch the user's current credit balance from the server. A FAILED READING IS NEVER A COUNT (row 1015): it throws, and the
 * caller keeps the last count that was read. Nobody signed in is `null`.
 * @returns {Promise<number|null>}
 */
export async function fetchCreditBalance() {
  if (!isConfigured) return 0;

  const user = await readBalanceOwner();
  if (!user) return null;

  try {
    return await fetchCreditBalanceFromLedger();
  } catch {
    // Legacy fallback below.
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('credits')
    .eq('id', user.id)
    .single();

  if (error || !data) {
    console.error('Failed to fetch credits:', error);
    throw error || new Error('The credits could not be read.');
  }
  return data.credits || 0;
}

export { PRODUCTS };
