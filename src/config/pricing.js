/**
 * config/pricing.js — Single source of truth for all pricing data.
 *
 * Everything related to "what costs what" lives here:
 *   - Credit pack catalog (legacy + repriced; flag selects active set)
 *   - AI feature credit costs (legacy + repriced; flag selects active set)
 *   - Subscription tiers (Wanderer / Cartographer / Founder Lifetime)
 *   - Single-dossier microtransaction
 *
 * Why a single file: today the same numbers live in
 *   - src/lib/stripe.js PRODUCTS map (client display)
 *   - src/store/creditsSlice.js CREDIT_COSTS (client pre-flight)
 *   - supabase/functions/create-checkout PRICE_MAP (server billing)
 *   - supabase/functions/generate-narrative cost gate (server enforcement)
 *   - the marketing FAQ
 *
 * Five copies = five places to forget when prices change. This file
 * becomes the one place client code reads. Server functions still need
 * to enforce their own canonical costs (defense in depth), but they
 * should match what this file declares. A `pricing.contract.test.js`
 * keeps the drift visible.
 *
 * Stripe is the ultimate source for actual charged prices — we own the
 * metadata (credits per pack, AI cost per feature) and the display
 * strings; Stripe owns the dollar amounts.
 *
 * The repriced schedules, Founder tier, and single-dossier one-shot all
 * shipped unconditionally — their roll-out flags were removed once soaked.
 * The legacy pack + AI-cost maps are retained below: not as a rollback
 * path, but so historical SKUs still resolve (findPackByKey) and the
 * server contract test can pin both schedules independently.
 */

// ── Credit pack catalogs ──────────────────────────────────────────────────
// Each pack has a stable key (= Stripe product id stub used by the
// edge function), a credit count, a display price, and a discount label.
// `perCredit` is derived for the UI tile.

const LEGACY_PACKS = Object.freeze({
  credits_5:   { key: 'credits_5',   name: '5 credits',   price: '$4.99',  credits: 5,   perCredit: '$1.00', discount: null,      tier: 'starter' },
  credits_15:  { key: 'credits_15',  name: '15 credits',  price: '$9.99',  credits: 15,  perCredit: '$0.67', discount: '33% off', tier: 'value'   },
  credits_40:  { key: 'credits_40',  name: '40 credits',  price: '$19.99', credits: 40,  perCredit: '$0.50', discount: '50% off', tier: 'best'    },
  credits_150: { key: 'credits_150', name: '150 credits', price: '$19.99', credits: 150, perCredit: '$0.13', discount: '33% off', tier: 'best'    },
});

// The packs that are sold, the smallest first: a price in cents and a count. What one credit costs, and what a larger pack saves
// against the smallest, are worked out from the two and never typed.
/** @param {Array<{ credits: number, cents: number, tier: string }>} rows */
function packsOf(rows) {
  const oneOf = (/** @type {{ credits: number, cents: number }} */ row) => row.cents / row.credits / 100;
  return Object.freeze(Object.fromEntries(rows.map((row) => {
    const saved = Math.round((1 - oneOf(row) / oneOf(rows[0])) * 100);
    return [`credits_${row.credits}`, Object.freeze({
      key: `credits_${row.credits}`,
      name: `${row.credits} credits`,
      price: '$' + (row.cents / 100).toFixed(2),
      credits: row.credits,
      perCredit: '$' + oneOf(row).toFixed(2),
      discount: saved > 0 ? `${saved}% off` : null,
      tier: row.tier,
    })];
  })));
}
const NEW_PACKS = packsOf([
  { credits: 25, cents: 499, tier: 'starter' },
  { credits: 60, cents: 999, tier: 'value' },
  { credits: 130, cents: 1999, tier: 'best' },
]);

// ── AI feature cost schedules ─────────────────────────────────────────────
// Mirrored on the server (supabase/functions/generate-narrative/index.ts
// CREDIT_COSTS). Keep server + client in lockstep — a contract test
// catches drift before it ships.

const LEGACY_AI_COSTS = Object.freeze({
  narrative:   8,
  dailyLife:   10,
  progression: 12,
});

const NEW_AI_COSTS = Object.freeze({
  narrative:   5,
  dailyLife:   4,
  progression: 6,
});

const FAST_AI_COSTS = Object.freeze({
  narrative:   2,
  dailyLife:   3,
  progression: 4,
});

// ── The three choices of an enhancement ────────────────────────────────────
// An enhancement (the server's type 'narrative') has no fixed cost: the server works its price out from the settlement itself
// and tells it before the press (generate-narrative, `type: 'quote'`). What stands here is which choices there are and which
// model serves each, mirrored from supabase/functions/_shared/enhancePrice.ts; tests/config/enhancementChoices.test.js holds the
// two together. The schedules above go on naming a cost for 'narrative' because spend_credits (245) still does; no enhancement
// is charged by them. `name` is what a reader knows the choice by, and stands here alone; everywhere else goes the key.
export const ENHANCEMENT_CHOICES = Object.freeze([
  Object.freeze({ key: 'quick', name: 'Apprentice', model: 'claude-sonnet-5-6', modelLabel: 'Claude Sonnet 5.6', effort: 'high' }),
  Object.freeze({ key: 'fine', name: 'Scribe', model: 'claude-opus-5-6', modelLabel: 'Claude Opus 5.6', effort: 'medium' }),
  Object.freeze({ key: 'finest', name: 'Master Scribe', model: 'claude-opus-5-6', modelLabel: 'Claude Opus 5.6', effort: 'high' }),
]);
/**
 * What an enhancement takes in credits, by the size of the settlement and the choice: the lowest and the highest over twenty forged settlements of
 * each size (the engine of src; scripts/enhance-trial/prices.ts reckons them for the engine the server carries). A settlement's own price is its quote, which the server works out; these are for a page that names no settlement.
 */
export const ENHANCEMENT_EXAMPLES = Object.freeze([
  Object.freeze({ size: 'thorp', quick: [6, 6], fine: [7, 8], finest: [8, 9] }),
  Object.freeze({ size: 'hamlet', quick: [6, 7], fine: [7, 9], finest: [9, 12] }),
  Object.freeze({ size: 'village', quick: [7, 12], fine: [9, 15], finest: [11, 18] }),
  Object.freeze({ size: 'town', quick: [10, 18], fine: [12, 24], finest: [15, 29] }),
  Object.freeze({ size: 'city', quick: [16, 31], fine: [21, 42], finest: [25, 52] }),
  Object.freeze({ size: 'metropolis', quick: [27, 33], fine: [37, 45], finest: [45, 56] }),
]);
/** What a press that names no choice is served as. */
export const DEFAULT_ENHANCEMENT_CHOICE = 'fine';

// Runtime quote cache. The server remains the charging authority; this holds the
// last validated get_ai_pricing payload fetched by the lazy live-pricing leaf so
// every synchronous client preflight and label can quote the same schedule.
// It is deliberately session-only and starts null, preserving the shipped
// constants as the offline/undeployed fallback.
let liveAiPricing = null;

/** @internal Called only by config/livePricing.js after a successful RPC read. */
export function _setLiveAiPricing(payload) {
  liveAiPricing = payload && typeof payload === 'object' ? payload : null;
}

/** @internal Test/HMR seam paired with livePricing._resetLivePricingCache(). */
export function _clearLiveAiPricing() {
  liveAiPricing = null;
}

function validLiveAiCost(feature, modelPreference) {
  const profile = normalizeModelPreference(modelPreference || DEFAULT_MODEL_PREFERENCE);
  const value = liveAiPricing?.creditCosts?.[profile]?.[feature];
  return Number.isInteger(value) && value >= 1 && value <= 12 ? value : null;
}

// ── Surveyor (S1 + S3 + S4–S6) task-priced managed-credit costs ────────────
// The AI control surface's task prices (design §4). The Surveyor SUBSCRIPTION is
// ruled §464.2 (see SURVEYOR_PLAN below); these per-task prices are unchanged by
// that ruling and stay owner-signed. Kept in lockstep with the server-side
// spend_credits CASE (migrations 140 + 149 + 151) by the pricing contract test.
const SURVEYOR_AI_COSTS = Object.freeze({
  analysis:            3,   // one analyst answer (S1)
  brief:               4,   // one AI-prose brief layer (S2)
  interpret:           5,   // one session compile → proposed ops (S3)
  parley:              3,   // one in-character consultation response (S3)
  customContent:       6,   // one homebrew content compile → drafted entries (S4)
  // ⚰ styleOverhaul (3 credits) DE-LISTED HERE — ODQ §763.2, Q-STYLE arm 2. The product
  // no longer sells a bespoke map style, so it no longer quotes a price for one.
  // ⚠ THE SERVER ARM SURVIVES AND CANNOT BE UN-SAID: `when 'styleOverhaul' then 3` is
  // written into SEVEN APPLIED migrations (151/152/153/154/161/174/192), and an applied
  // migration is immutable. That arm is now UNREACHABLE — nothing client-side can name the
  // feature to spend_credits — but it is not gone, and the pricing contract test pins that
  // asymmetry deliberately rather than letting it become invisible residue.
  constructSettlement: 6,   // one intent → generated settlement (S5)
  constructRealm:      8,   // one intent → composed realm (S6)
  autonomy:            4,   // one autonomy compose: stop condition + nudges (S7)
});

// ── Capability-tier multipliers (BUILT, INERT) ─────────────────────────────
// The display half of docs/DESIGN_AI_CAPABILITY_LADDER.md §3 piece 5: a surface
// at journeyman+ may one day request an escalated pass, and an escalated pass
// must quote more than an ordinary one. The charging half is migration
// 192_tier_credit_multiplier.sql, which reads its multipliers from the
// system_config key 'ai_tier_multipliers'.
//
// ⚠ EVERY VALUE HERE IS 1 ON PURPOSE. This map is the ACTIVATION SWITCH for the
// quoted price, and pricing activation is owner-signed (design §5; owner queue
// M5, the pricing-sheet sign-off). While every value is 1, getSurveyorAiCost
// returns exactly what it returned before the tier argument existed, for every
// feature and every tier — pinned by an executed identity test in
// tests/config/pricing.test.js. Changing a number here without the owner's
// signature silently reprices a paid surface.
//
// The tier names are the design's WORKING names (§3 piece 3); the owner has not
// made the taste pick. Nothing derives behaviour from the spelling.
//
// Deliberately NO sane-band fence here, unlike the SQL half: migration 192
// clamps its multiplier to 0.5..3 because system_config is operator-writable at
// runtime, whereas this map is frozen source that moves only through review.
const TIER_MULTIPLIERS = Object.freeze({
  scout:      1,
  journeyman: 1,
  master:     1,
});

export const DEFAULT_MODEL_PREFERENCE = 'anthropic_claude_opus_4_8';

export const AI_MODEL_OPTIONS = Object.freeze([
  {
    key: 'anthropic_claude_opus_4_8',
    label: 'Claude Opus 4.8',
    provider: 'anthropic',
    model: 'claude-opus-4-8',
    speed: 'premium',
    costTier: 'standard',
  },
  {
    key: 'anthropic_claude_sonnet_4_6',
    label: 'Claude Sonnet 4.6',
    provider: 'anthropic',
    model: 'claude-sonnet-4-6',
    speed: 'balanced',
    costTier: 'standard',
  },
  {
    key: 'anthropic_claude_haiku_4_5',
    label: 'Claude Haiku 4.5',
    provider: 'anthropic',
    model: 'claude-haiku-4-5-20251001',
    speed: 'fast',
    costTier: 'fast',
  },
  {
    key: 'openai_gpt_5_2',
    label: 'OpenAI GPT-5.2',
    provider: 'openai',
    model: 'gpt-5.2',
    speed: 'premium',
    costTier: 'standard',
  },
  {
    key: 'openai_gpt_5_mini',
    label: 'OpenAI GPT-5 mini',
    provider: 'openai',
    model: 'gpt-5-mini',
    speed: 'fast',
    costTier: 'fast',
  },
  {
    key: 'openai_gpt_5_nano',
    label: 'OpenAI GPT-5 nano',
    provider: 'openai',
    model: 'gpt-5-nano',
    speed: 'fastest',
    costTier: 'fast',
  },
  {
    key: 'openai_gpt_4_1',
    label: 'OpenAI GPT-4.1',
    provider: 'openai',
    model: 'gpt-4.1',
    speed: 'legacy',
    costTier: 'standard',
  },
  {
    key: 'openai_gpt_4_1_mini',
    label: 'OpenAI GPT-4.1 mini',
    provider: 'openai',
    model: 'gpt-4.1-mini',
    speed: 'legacy-fast',
    costTier: 'fast',
  },
]);

export const AI_MODEL_ALIASES = Object.freeze({
  claude_best: 'anthropic_claude_opus_4_8',
  claude_fast: 'anthropic_claude_haiku_4_5',
  chatgpt_best: 'openai_gpt_5_2',
  chatgpt_fast: 'openai_gpt_5_mini',
});

export function normalizeModelPreference(value) {
  const key = AI_MODEL_ALIASES[value] || value;
  return AI_MODEL_OPTIONS.some(option => option.key === key) ? key : DEFAULT_MODEL_PREFERENCE;
}

/**
 * A model by the name a reader knows it by, from the code a provider's call carries (a code may end in its date). A model that is
 * not in the list is named by its code.
 * @param {string|null|undefined} code
 * @returns {string}
 */
export function modelNameOf(code) {
  const undated = (value) => String(value || '').replace(/-\d{8}$/, '');
  return AI_MODEL_OPTIONS.find((option) => undated(option.model) === undated(code))?.label
    || ENHANCEMENT_CHOICES.find((choice) => choice.model === undated(code))?.modelLabel || String(code || '');
}

export function isFastModelPreference(value) {
  const key = normalizeModelPreference(value);
  const option = AI_MODEL_OPTIONS.find(item => item.key === key);
  return option?.costTier === 'fast';
}

// ── Subscription tiers ────────────────────────────────────────────────────
// The flag layer controls which name renders (tierRenames). The plan
// shape is stable across both naming schemes — only the label changes.

export const TIERS = Object.freeze({
  wanderer: Object.freeze({
    key:          'wanderer',
    legacyKey:    'free',
    stripeProduct: null,                  // no charge
    priceCents:   0,
    billing:      'forever',
    seatLimit:    null,                   // unlimited seats
    saveLimit:    3,
    maxSize:      'capital',              // a free account unlocks every size (anon alone is town-capped)
    features: {
      neighbourhoodSystem: false,
      // ODQ §464.2 O-P3. The TRUTH is src/store/authSlice.js TIER_GATE.free.export
      // === false: a free account does NOT export freely, it buys a durable
      // per-dossier PDF right ($2.99, SINGLE_DOSSIER). This field had drifted true
      // and, having no reader anywhere, lied silently; the tierFacts contract test
      // now pins it to the gate so it cannot drift again.
      pdfExport:           false,
      supplyChainMap:      false,
      founderBadge:        false,
    },
  }),
  cartographer: Object.freeze({
    key:          'cartographer',
    legacyKey:    'premium',
    stripeProduct: 'premium',             // existing premium SKU
    priceCents:   599,                    // $5.99/mo — reconciled to the displayed price (owner sign-off 2026-07-17)
    billing:      'monthly',
    monthlyCredits: 30,
    seatLimit:    null,
    saveLimit:    Infinity,
    maxSize:      'capital',
    features: {
      neighbourhoodSystem: true,
      pdfExport:           true,
      supplyChainMap:      true,
      founderBadge:        false,
    },
  }),
  founder: Object.freeze({
    key:          'founder',
    legacyKey:    'founder',
    // ⛔ INVITATION ONLY — THE TIER IS NOT AN OFFER (the owner, 2026-09-19: "an
    // invitation-only tier does not appear on the public path"). This is the FLAG the
    // public tier lists filter on (`isInvitationOnly` / `getPublicTiers` below), so a
    // surface that lists tiers excludes it by a property of the tier rather than by
    // naming 'founder' — which is what makes the rule survive a fourth tier.
    invitationOnly: true,
    // ⛔ NO SKU (DESIGN_FOUNDERS_HALL §1/§5, ODQ §118). A chair is given, never
    // sold: there is no Stripe price, no PRICE_MAP row, and create-checkout
    // refuses `founder_lifetime` outright via ABOLISHED_PRODUCTS. `null` is the
    // same spelling `wanderer` uses for "no charge".
    stripeProduct: null,
    // The charter's historical price, retained ONLY so the inbound refund/replay
    // path and the purchase history can render what a legacy session was worth.
    // Nothing renders it as an offer; the pricing band shows no price at all.
    priceCents:   9900,
    billing:      'lifetime',
    oneTimeCredits: 30,
    seatLimit:    30,                     // 30 chairs (the Hall's cap)
    saveLimit:    Infinity,
    maxSize:      'capital',
    features: {
      neighbourhoodSystem: true,
      pdfExport:           true,
      supplyChainMap:      true,
      founderBadge:        true,
    },
  }),
});

// ── Single-dossier microtransaction ───────────────────────────────────────
/**
 * Whether the single PDF is on sale. It is not: a settlement's PDFs come with its enhancement. The server holds the same word
 * (supabase/functions/_shared/purchases.ts) and refuses a new purchase. A right already bought stands, and with it everything
 * that reads it: the check of a purchase, a claim, a download made again.
 */
export const SINGLE_DOSSIER_ON_SALE = /** @type {boolean} */ (false);

export const SINGLE_DOSSIER = Object.freeze({
  key:           'single_dossier',
  stripeProduct: 'single_dossier',
  priceCents:    299,                     // $2.99
  priceLabel:    '$2.99',
  deliverables:  ['pdf'],
  requiresAccount: false,                 // can be claimed without signup
});

// ── Registrations landed DARK for the W-C train (ODQ §471.1/F1) ───────────
// WEB-8 is the ONLY writer of this file in the paid-surface train, so the two
// stubs its siblings need are registered HERE, behind dials, rather than each
// car re-opening the same change path (the packet validator reserves a path at
// every non-terminal status, which made the split unmintable). Both are
// REGISTRATION-ONLY: nothing imports them yet, and at the dial values below
// neither derives a sellable price or a grantable credit.

/**
 * THE SURVEYOR SUBSCRIPTION (ODQ §464.2 O-P2), landed dark.
 *
 * NOT a `TIERS` key, deliberately. `TIERS` keys are `profiles.tier` shapes, and
 * Surveyor is an ENTITLEMENT (`surveyor_entitlements`, migration 139) rather
 * than a billing tier — the same reason 139 declined to widen the tier CHECK.
 * Keeping it outside `TIERS` is what lets `getVisibleTiers()` stay three-way and
 * leaves every existing TIERS consumer untouched.
 *
 * `monthlyCredits: 0` IS A DIAL, not a price. The allowance is minted by the
 * Stripe webhook, which does not know about this constant yet; WEB-10 flips the
 * dial in the same commit that teaches the webhook to grant. Until then the
 * honest reading of this row is "BYOK only, no managed allowance", and the pins
 * written for it in tests/config/pricing.test.js assert the SHAPE and the
 * DERIVATIONS, never the dial's value.
 */
export const SURVEYOR_PLAN = Object.freeze({
  key:           'surveyor',
  stripeProduct: 'surveyor',
  priceCents:    1499,                    // $14.99/mo (§464.2 ruled the band $14.99–19.99 at its floor)
  billing:       'monthly',
  monthlyCredits: 0,                      // THE DIAL — WEB-10 sets it when the webhook can grant
  byok:          true,
  entitlement:   'surveyor_entitlements',
});

/**
 * THE ANNUAL CARTOGRAPHER PLAN's price shape (§464.2 "gains an ANNUAL plan (two
 * months free)"), landed dark at factor 0.
 *
 * ANNUAL_FACTOR is the number of monthly instalments an annual purchase pays.
 * "Two months free" is therefore 10, and WEB-10 sets it; at 0 this whole object
 * derives to a zero-priced, zero-credit plan that no surface reads and
 * `ACTIVE_CHECKOUT_SKUS` refuses to list. Writing the plan as a DERIVATION
 * rather than as literals is what lets the pins hold identically at both dial
 * values, so the flip is a one-line change with no test edit behind it.
 */
export const ANNUAL_FACTOR = 0;

export const CARTOGRAPHER_ANNUAL = Object.freeze({
  key:           'premium_annual',
  stripeProduct: 'premium_annual',
  priceCents:    TIERS.cartographer.priceCents * ANNUAL_FACTOR,
  billing:       'annual',
  credits:       TIERS.cartographer.monthlyCredits * ANNUAL_FACTOR,
  factor:        ANNUAL_FACTOR,
});

/**
 * Every checkout SKU the platform currently OFFERS — the one list `.env.example`
 * is walked against, so a sellable product can never go undocumented and an
 * abolished one can never be documented back into existence.
 *
 * DERIVED, never hand-listed: the active pack keys plus the standing
 * products (the single PDF only while it is on sale), plus `premium_annual` IF AND ONLY IF its dial is lit. That last
 * clause is why WEB-10 needs no second edit here — flipping ANNUAL_FACTOR adds
 * the SKU to this list, to `.env.example`'s walker and to the two-way parity
 * scan against create-checkout's active PRICE_MAP block in one motion.
 *
 * ⛔ `founder_lifetime` is NOT here and must never be: create-checkout refuses
 * it outright (ABOLISHED_PRODUCTS, ODQ §118). A chair is given, never sold.
 */
export const ACTIVE_CHECKOUT_SKUS = Object.freeze([
  ...Object.keys(NEW_PACKS),
  'premium',
  ...(SINGLE_DOSSIER_ON_SALE ? [SINGLE_DOSSIER.key] : []),
  SURVEYOR_PLAN.key,
  ...(ANNUAL_FACTOR > 0 ? [CARTOGRAPHER_ANNUAL.key] : []),
]);

// ── Active-set selectors ───────────────────────────────────────────────────
// Components and slices call these — they never reach for the raw maps.
// The roll-out flags were removed once soaked; the selectors now return
// the shipped (repriced) set unconditionally. Legacy maps are kept only
// for historical SKU resolution + the server contract test.

// Tier display-name map. Matches the UI Redesign PDF. Accepts both the
// legacy stored keys ('free' / 'premium') and the redesigned keys so the
// helper resolves regardless of how a row was written.
const TIER_LABELS_REDESIGN = Object.freeze({
  free:         'Wanderer',
  wanderer:     'Wanderer',
  premium:      'Cartographer',
  cartographer: 'Cartographer',
  founder:      'Founder',
});

/**
 * Pretty display name for a stored tier value. Accepts both the legacy
 * stored values ('free' / 'premium') and the redesigned names so the
 * helper works regardless of how the row got written.
 */
export function getTierDisplayName(rawTier) {
  if (!rawTier) return '';
  return TIER_LABELS_REDESIGN[String(rawTier).toLowerCase()] ?? String(rawTier);
}

/** Active credit pack catalog (the repriced set). */
export function getActivePacks() {
  return NEW_PACKS;
}

/** Active AI cost schedule (the repriced set). */
export function getActiveAiCosts() {
  return NEW_AI_COSTS;
}

/** Cost in credits for a specific AI feature. */
export function getAiCost(feature) {
  return validLiveAiCost(feature, DEFAULT_MODEL_PREFERENCE)
    ?? getActiveAiCosts()[feature]
    ?? 0;
}

/**
 * Multiplier for a capability tier. Unknown, absent, and null tiers all resolve
 * to 1, mirroring migration 192's forward-compatible rule: an unrecognized tier
 * degrades to the ordinary price instead of throwing, because the tier names are
 * still an open owner taste pick and a client that ran ahead of the server must
 * never fail a quote over a spelling.
 */
export function getTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1;
}

/**
 * Cost in credits for a Surveyor task-priced feature ('analysis' | 'brief').
 *
 * The optional `tier` scales the price by TIER_MULTIPLIERS, mirroring what
 * migration 192's spend_credits does server-side so the quote can never disagree
 * with the charge. INERT TODAY: every multiplier is 1, so the identity fast path
 * below returns the base cost for every feature and every tier, and no caller
 * passes a tier yet. The argument exists so the panels can render a per-user
 * price the moment the owner signs the pricing sheet.
 */
export function getSurveyorAiCost(feature, tier) {
  const base = SURVEYOR_AI_COSTS[feature] ?? 0;
  const multiplier = getTierMultiplier(tier);
  // Identity fast path, mirroring the SQL's `v_mult <> 1` skip. The `base === 0`
  // half matters for inertness: an unknown feature quotes 0, and clamping that
  // up to the 1-credit floor would make a tiered call disagree with an untiered
  // one on the exact input the existing contract test pins at 0.
  if (multiplier === 1 || base === 0) return base;
  // Same hard 1..12 band the SQL clamps to. Math.round and Postgres round() agree
  // on positive numbers (both go half away from zero), and costs are positive.
  return Math.max(1, Math.min(12, Math.round(base * multiplier)));
}

/** Cost in credits for a feature under the selected AI model preference. */
export function getAiCostForModel(feature, modelPreference) {
  const live = validLiveAiCost(feature, modelPreference);
  if (live != null) return live;
  const schedule = isFastModelPreference(modelPreference) ? FAST_AI_COSTS : getActiveAiCosts();
  return schedule[feature] ?? getAiCost(feature);
}

/** Which tiers should appear in pricing UI. */
export function getVisibleTiers() {
  return [TIERS.wanderer, TIERS.cartographer, TIERS.founder];
}

/**
 * Is this tier come by INVITATION ONLY — never chosen by the reader, never sold?
 *
 * ⛔ THE PREDICATE IS A PROPERTY OF THE TIER, NOT A NAME (the owner, 2026-09-19). The
 * Create page's at-cap teaser walked `getVisibleTiers()` whole and drew a Founder card
 * at an anonymous visitor — a tier they cannot buy, cannot choose, and can only be given.
 * The pricing page had always dropped it from its row, but it did so with
 * `tier.key !== 'founder'`, which is a fact about one spelling: a fourth tier of the same
 * kind would have to be remembered at every call site. This is the fact itself.
 *
 * ⚠ THE PARAMETER IS `unknown` ON PURPOSE, AND IT IS NOT LAZINESS. `{ invitationOnly?:
 * boolean }` is a WEAK TYPE — every property optional — so TypeScript requires a
 * candidate to share at least one property with it, and the two tiers that DO NOT carry
 * the flag (which is exactly the answer "no") shared none: the predicate could not be
 * asked about the tiers it exists to answer no for. It is also asked about shapes from
 * outside the catalogue — a stale record, a hand-rolled `{ key: 'founder' }` — and must
 * answer no rather than throw, which is what the census drives it with.
 *
 * @param {unknown} tier
 * @returns {boolean}
 */
export function isInvitationOnly(tier) {
  return Boolean(tier && /** @type {{ invitationOnly?: boolean }} */ (tier).invitationOnly);
}

/**
 * THE TIERS A PUBLIC SURFACE MAY LIST: every visible tier that is not invitation-only.
 *
 * Every surface that draws the tier catalogue as a CHOICE reads this — the Create page's
 * at-cap teaser and the pricing page's card row. The Founders' Hall, the pricing page's
 * charter band and a founder's own account state are not listings of an offer and are
 * unaffected; they are where the owner invites.
 *
 * @returns {ReadonlyArray<typeof TIERS[keyof typeof TIERS]>}
 */
export function getPublicTiers() {
  return getVisibleTiers().filter((tier) => !isInvitationOnly(tier));
}

/** Whether the single-dossier microtransaction is offered. */
export function singleDossierEnabled() {
  return SINGLE_DOSSIER_ON_SALE;
}

// ── Stripe product → catalog reverse lookup ───────────────────────────────
// Edge functions key by Stripe product id; the client sometimes needs to
// map back (e.g., webhook handler describing a purchase in the UI).

/**
 * Look up a pack by its stripe key in EITHER catalog (so historical
 * webhooks for legacy SKUs still resolve to a display row).
 */
export function findPackByKey(key) {
  return LEGACY_PACKS[key] || NEW_PACKS[key] || null;
}

// ── Raw maps (testing + admin tooling only) ───────────────────────────────
// Product code should use the selectors above. Exposing the raw maps
// lets the contract test verify both schedules independently and lets
// the admin panel show "all SKUs ever sold" without reaching through
// flags.
export const _internal = Object.freeze({
  LEGACY_PACKS, NEW_PACKS, LEGACY_AI_COSTS, NEW_AI_COSTS, FAST_AI_COSTS, SURVEYOR_AI_COSTS, AI_MODEL_ALIASES,
  TIER_MULTIPLIERS,
});
