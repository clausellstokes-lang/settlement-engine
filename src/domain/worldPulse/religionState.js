/**
 * domain/worldPulse/religionState.js — the per-settlement PANTHEON core.
 *
 * The religion rework (see docs/RELIGION_REWORK.md): a settlement holds MULTIPLE
 * deities, each with an adherent SHARE (0..100, summing to 100 like faction power),
 * a NICHE (temperament × alignment — one deity per niche), a STANDING
 * (cult → established → ascendant), and exactly ONE PATRON (the chief creed). Faith
 * grows GRADUALLY: a deity arrives as a cult and climbs by winning adherents,
 * instead of the old binary winner-take-all flip.
 *
 * This module is the PURE state core (no kernel/snapshot deps): it takes the
 * religionState plus strengths/inputs the kernel computes, and returns the evolved
 * state. The kernel (religiousContest / pulseKernel) computes the strengths
 * (global rank + prevalence + carrier + receptivity) and drives this each tick.
 *
 * Determinism: codepoint-sorted iteration everywhere; integer shares via
 * largest-remainder renorm (the faction-power idiom); no RNG / wall-clock here.
 */

import { clamp01 } from './relationshipState.js';
import { popToTier } from '../../data/constants.js';
// The cult-imposition APPLIER + its two small tables moved VERBATIM to the
// dependency-free leaf ./cultImpositionApply.js (W2b byte-budget extraction) so
// the eager IMPOSE_CULT event handler reuses them WITHOUT dragging this module
// (+ relationshipState + the pantheon kernel) into the first-paint closure.
// Imported + re-exported verbatim here — every sim consumer is unchanged, and
// SLOTS_BY_TIER folds back into RELIGION_TUNING below (one source per table).
import { nicheOf, capacityForTier, deityRankStrength, reconcileCultImposition, SLOTS_BY_TIER } from './cultImpositionApply.js';
export { nicheOf, capacityForTier, deityRankStrength, reconcileCultImposition };
// Phase 4 W-F2 — the inter-deity stance leaf. The LOCAL lane consumes the law-METHOD
// terms only (methodClash / lawSign), gated on the law axis so every law-neutral
// legacy fixture stays byte-identical; the good–evil fields are the W-F4 global lane.
import { deityTemper } from './deityAxes.js';
import { methodClash, lawSign, STANCE_TUNING } from './deityStance.js';
// Phase 4 W-F3 — the piety amplifier read helper. pietyMultOf is the identity
// short-circuit reader (absent record ⇒ literal 1.0), so the mandate coupling is
// byte-identical on every deity-free / tick-0 / zero-span fixture.
import { pietyMultOf } from './piety.js';
// W-FAITH F4c — the influence-field projection builder. The import graph stays acyclic:
// faithField imports only kernel/math, piety, cultImpositionApply and magicLedger, none
// of which reaches back here. It answers null for every settlement whose pantheon
// authors no boon or bane, which is every settlement in the estate today.
import { faithFieldProjection } from './faithField.js';
import { governingFactionOf } from '../rulingPower.js';
import { seatFormOf } from '../seat/seatRead.js';
import { faithOf } from '../seat/formPatterns.js';

export const RELIGION_TUNING = Object.freeze({
  SLOTS_BY_TIER,
  CULT_SEED_SHARE: 4,         // an arriving cult's seed share
  SHARE_STEP_MAX: 6,          // max adherent-share a deity gains/loses per tick (gradual)
  PUSH_MARGIN: 1.1,           // same-niche push-out: newcomer claim must beat incumbent share ×this
  EVICTION_MARGIN: 1.5,       // cross-niche eviction (capacity full): harder bar
  STANDING_ESTABLISHED: 15,   // share to be "established"
  STANDING_ASCENDANT: 30,     // share to be "ascendant" (patron-eligible top tier)
  STANDING_HYSTERESIS: 4,     // band to avoid standing flicker
  PATRON_HOLD: 0.35,          // patron's downward-share defense (resists losing share); large enough to register through integer renorm, erodable so not perpetual
  PATRON_HOLD_DECAY: 0.02,    // erosion per tick while seriously contested (not perpetual)
  PATRON_FLIP_MARGIN: 6,      // a challenger must lead the patron by this share…
  PATRON_FLIP_TICKS: 3,       // …for this many consecutive ticks to seize the patron seat
  // Legitimacy seeds (the *rightful claim* axis; dynamics live in religionLegitimacy.js).
  LEGIT_SEED_PATRON: 0.55,    // a founding/legacy patron starts moderately legitimate
  LEGIT_SEED_CULT: 0.08,      // an arriving/imposed cult starts near-illegitimate
  LEGIT_STAIN_IMPOSED: 0.45,  // heresy stain on a force-installed faith (DM impose / occupation)
  // Patron CONTEST (fires when a rival shares the patron's niche — a schism).
  CONTEST_LEGIT_W: 0.78,      // legitimacy DOMINATES the seeded patron roll (rightful > popular)…
  CONTEST_SHARE_W: 0.22,      // …with adherent share only a secondary pull
  CONTEST_PATRON_AMP: 1.7,    // standing patron's roll weight ×(1 + AMP × legitimacy²) — a LEGITIMATE
                              // patron is near-unbeatable, but a discredited one (low legit) keeps almost
                              // no shield, so a more-rightful rival can topple it (e.g. under a rotten regime)
  LEGIT_ORGANIC_CONTEST: 0.3, // below this patron legitimacy the seat is ORGANICALLY contestable — a
                              // discredited patron faces a challenge from any established rival (even
                              // cross-niche), no DM imposition required ("when legitimacy is low, the top
                              // three compete"). A more-rightful rival can then topple it via the roll.
  // ── THE UNAFFILIATED SINK (owner piety-dynamics addendum, 2026-07-10) ──────────
  // A 'none' bucket in the 100-point ledger: adherents drift to indifference under a
  // sustained golden age with a WEAK church (prosperity + stability + LOW religious
  // authority — comfort empties the pews), and flood BACK to the pantheon under crisis
  // (crisisDisorder01 = revival). Completes the historical cycle piety→order→prosperity
  // →secularization→crisis→revival and is a second brake on lawful drift (golden ages
  // quietly empty their own pews). Slow, clamped, BOUNDED (SINK_MAX < 100 ⇒ no atheist
  // collapse — a secular city, never a godless one); 'none' is a SCALAR field, never a
  // deity entry, so it never ranks, contests, or holds the seat. Gated on a measured
  // piety record ⇒ inert (byte-identical) wherever the neutrality theorem holds.
  SINK_MAX: 45,               // hard ceiling on the unaffiliated share (majority-faithful always)
  SINK_SECULAR_RATE: 0.02,    // per-tick fraction of the remaining headroom that leaks to 'none' at full secular pull (slow)
  SINK_REVIVAL_RATE: 0.06,    // per-tick fraction of the current 'none' a full crisis reclaims (revival outpaces drift — the great awakening)
});

/** @param {string} a @param {string} b @returns {number} */
const codepoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// (nicheOf / capacityForTier live in ./cultImpositionApply.js — re-exported above.)

// ── Faith MASS: a settlement's weight in PROJECTING and RESISTING cross-settlement
// faith influence. A bigger settlement sways its smaller neighbours strongly and barely
// bends to them; equal-size neighbours pull each other evenly. The mass rides the
// settlement's CURRENT tier — which the tier-drift system (tierResourceDynamics) can
// change over a campaign — so a promoted city starts projecting harder and a demoted one
// fades. Captures the intuition: a village is strongly swayed by a neighbouring city,
// while a city scarcely notices a hamlet's creed.
export const TIER_MASS = /** @type {Record<string, number>} */ (Object.freeze({ thorp: 1, hamlet: 2, village: 4, town: 8, city: 16, metropolis: 32 }));
const MASS_INFLUENCE_MIN = 0.12;   // a far-smaller neighbour's floor (never zero — a creed still leaks across)
const MASS_INFLUENCE_MAX = 4;      // a far-larger neighbour's ceiling (dominant, but bounded)

/** A settlement's faith mass from its CURRENT tier (population-derived fallback). @param {any} settlement @returns {number} */
export function faithMass(settlement) {
  const tier = settlement?.tier || settlement?.config?.tier
    || (Number.isFinite(settlement?.population) ? popToTier(settlement.population) : 'village');
  return TIER_MASS[tier] ?? TIER_MASS.village;
}

/**
 * Asymmetric neighbour→target faith influence = clamp(neighbourMass / targetMass): 1 at
 * equal size, up to MASS_INFLUENCE_MAX when the neighbour dwarfs the target, down to
 * MASS_INFLUENCE_MIN when it is dwarfed. Unknown mass coerces to neutral (1).
 * @param {number} [neighbourMass] @param {number} [targetMass] @returns {number}
 */
export function neighbourFaithInfluence(neighbourMass, targetMass) {
  const r = (Number(neighbourMass) || 1) / Math.max(1e-6, Number(targetMass) || 1);
  return Math.max(MASS_INFLUENCE_MIN, Math.min(MASS_INFLUENCE_MAX, r));
}

// (deityRankStrength lives in ./cultImpositionApply.js — re-exported above.)

/** Active (non-suppressed) deity refs, codepoint-sorted. @param {Record<string, any>} deities */
function activeRefs(deities) {
  return Object.keys(deities).filter((k) => !deities[k].suppressed).sort(codepoint);
}

/**
 * Largest-remainder renorm of ACTIVE deity shares to sum exactly `target` integer points
 * (default 100 — the conserved-pantheon invariant). File-local mirror of powerGenerator's
 * renormalizeFactionPower. `target < 100` is the UNAFFILIATED-SINK case: the faithful
 * occupy (100 − noneShare) and the 'none' bucket holds the rest — proportions preserved,
 * so revival reabsorbs share back into the pantheon.
 * @param {Record<string, any>} deities @param {number} [target]
 */
export function renormShares(deities, target = 100) {
  const keys = activeRefs(deities);
  if (!keys.length) return;
  const T = Math.max(0, Math.round(Number(target) || 0));
  const total = keys.reduce((t, k) => t + Math.max(0, Number(deities[k].share) || 0), 0);
  if (total <= 0) { const even = Math.floor(T / keys.length); keys.forEach((k, i) => { deities[k].share = even + (i < T - even * keys.length ? 1 : 0); }); return; }
  let assigned = 0;
  const rows = keys.map((k) => { const exact = Math.max(0, Number(deities[k].share) || 0) / total * T; const floor = Math.floor(exact); assigned += floor; return { k, floor, rem: exact - floor }; });
  let leftover = T - assigned;
  rows.slice().sort((a, b) => (b.rem - a.rem) || codepoint(a.k, b.k)).forEach((r) => { if (leftover > 0) { r.floor++; leftover--; } });
  for (const r of rows) deities[r.k].share = r.floor;
}

/** Standing from share, with hysteresis against the previous standing. @param {number} share @param {string} prev */
function standingFor(share, prev) {
  const { STANDING_ESTABLISHED: E, STANDING_ASCENDANT: A, STANDING_HYSTERESIS: H } = RELIGION_TUNING;
  if (prev === 'ascendant') return share >= A - H ? 'ascendant' : (share >= E - H ? 'established' : 'cult');
  if (prev === 'established') return share >= A ? 'ascendant' : (share >= E - H ? 'established' : 'cult');
  return share >= A ? 'ascendant' : (share >= E ? 'established' : 'cult');
}

/**
 * Normalize / migrate a settlement's religion state. Seeds from the embedded
 * `primaryDeitySnapshot` (the PATRON, at 100% in its niche) and any DM-imposed
 * `cultDeitySnapshots` (each entering at cult standing in its own free niche,
 * capped by tier capacity) when no state exists yet.
 * @param {any} state @param {import('../settlement.schema.js').SimSettlement} settlement @param {string} tier
 */
export function ensureReligionState(state, settlement, tier) {
  const capacity = capacityForTier(tier);
  // Clone each deity ENTRY (not just the map) so evolving this tick never mutates the
  // prior tick's state (snapshots are immutable, so sharing the ref is safe).
  /** @type {Record<string, any>} */
  const clonedDeities = {};
  if (state && state.deities) for (const k of Object.keys(state.deities)) clonedDeities[k] = { ...state.deities[k] };
  const s = (state && typeof state === 'object' && state.deities)
    ? { ...state, deities: clonedDeities, capacity }
    : { deities: {}, patronRef: null, patronHeld: 0, patronChallengeTicks: 0, contestedTicks: 0, capacity };
  // First-seed: the embedded patron + imposed cults become the initial pantheon.
  if (!Object.keys(s.deities).length) {
    // legacy migration: a single embedded patron becomes the patron at 100%.
    const legacy = settlement?.config?.primaryDeitySnapshot;
    if (legacy) {
      const ref = String(legacy._deityRef || legacy.name || 'patron');
      s.deities[ref] = { deityRef: ref, snapshot: legacy, niche: nicheOf(legacy), share: 100, standing: 'ascendant', standingHeld: 0, suppressed: false, legitimacy: RELIGION_TUNING.LEGIT_SEED_PATRON, tenure: 0, heresyStain: 0 };
      s.patronRef = ref;
    }
    // DM-imposed cults: each enters at cult standing in its own (free) niche, capped
    // by tier capacity; we then renorm so the patron + cults sum to 100. A settlement
    // with no patron but imposed cults seeds a cult-led pantheon (selectPatron picks
    // the strongest). Absent both, s.deities stays empty (the dormancy oracle).
    const cultSnaps = Array.isArray(settlement?.config?.cultDeitySnapshots) ? settlement.config.cultDeitySnapshots : [];
    const patronNiche = s.patronRef && s.deities[s.patronRef] ? s.deities[s.patronRef].niche : null;
    let seededCult = false;
    for (const cultSnap of cultSnaps) {
      if (!cultSnap) continue;
      const ref = String(cultSnap._deityRef || cultSnap.name || '');
      if (!ref || s.deities[ref]) continue;                                   // skip blanks + dedupe (patron / already seeded)
      const niche = nicheOf(cultSnap);
      // One deity per niche — EXCEPT the patron's niche, which tolerates a single
      // contestant (an imposed cult that challenges the patron in its own domain).
      const nicheCount = Object.values(s.deities).filter((d) => d.niche === niche && !d.suppressed).length;
      if (nicheCount >= (niche === patronNiche ? 2 : 1)) continue;
      if (activeRefs(s.deities).length >= capacity) break;                    // respect tier capacity
      // An imposed cult carries the heresy stain (it rose by DM fiat, not conversion).
      s.deities[ref] = { deityRef: ref, snapshot: cultSnap, niche, share: RELIGION_TUNING.CULT_SEED_SHARE, standing: 'cult', standingHeld: 0, suppressed: false, legitimacy: RELIGION_TUNING.LEGIT_SEED_CULT, tenure: 0, heresyStain: RELIGION_TUNING.LEGIT_STAIN_IMPOSED };
      seededCult = true;
    }
    if (seededCult) {
      // Only when cults were actually seeded do we renorm/refresh — a patron-only
      // settlement stays byte-identical to the pre-cult seed (single deity at 100%).
      renormShares(s.deities);
      for (const k of activeRefs(s.deities)) s.deities[k].standing = standingFor(s.deities[k].share, s.deities[k].standing);
      if (!s.patronRef) selectPatron(s);
    }
  } else {
    // DM RE-ASSIGN authority: SET_PRIMARY_DEITY writes config.primaryDeitySnapshot
    // directly (it cannot see worldState.religionStates). The DM is AUTHORITATIVE over
    // the patron — a re-assign onto an EXISTING pantheon installs the new deity as the
    // DOMINANT patron (more than half the pantheon) so the assignment is never overwritten
    // by the stale patron-mirror on the next advance. In-sync (assigned === patron) is a no-op.
    const legacy = settlement?.config?.primaryDeitySnapshot;
    if (legacy) {
      const ref = String(legacy._deityRef || legacy.name || 'patron');
      if (s.patronRef !== ref) {
        const others = activeRefs(s.deities).filter((k) => k !== ref).reduce((t, k) => t + (Number(s.deities[k].share) || 0), 0);
        const dominantShare = Math.max(60, others + 10);
        const existing = s.deities[ref];
        if (existing) Object.assign(existing, { snapshot: legacy, niche: nicheOf(legacy), suppressed: false, standing: 'ascendant', share: dominantShare });
        else s.deities[ref] = { deityRef: ref, snapshot: legacy, niche: nicheOf(legacy), share: dominantShare, standing: 'ascendant', standingHeld: 0, suppressed: false, legitimacy: RELIGION_TUNING.LEGIT_SEED_PATRON, tenure: 0, heresyStain: 0 };
        s.patronRef = ref;
        s.patronChallengeTicks = 0;
        renormShares(s.deities);          // restore the 100-point share after the override
      }
    }
  }
  return s;
}

// (reconcileCultImposition lives in ./cultImpositionApply.js — re-exported above:
// the IMPOSE_CULT handler and the sim read the SAME single-source applier.)

/**
 * WF-1b ⛔ THE ONE WRITER of `deities[ref].suppressed` and `deities[ref].suppressedAtTick`.
 *
 * Three call sites suppress a creed — the same-niche push-out and the cross-niche eviction in
 * `attemptEntry`, and the siege resolution in `resolvePatronContest` — and every one of them
 * routes here. It performs the IDENTICAL spread those sites performed inline, so the record's
 * existing key order is preserved and `suppressed`/`share`/`standing` keep their positions;
 * `suppressedAtTick` therefore appends LAST, and only when the fold handed down a finite tick.
 *
 * ⛔ UNEXPORTED, on `pruneSuppressed`'s own precedent in this module: all three callers live in
 * this file, and an export would invite a fourth suppression site that the write-site census pin
 * (`tests/domain/patronFall.test.js`) exists to forbid.
 *
 * ⛔ CONDITIONAL MATERIALIZATION, on the `noneShare` idiom `applyUnaffiliatedSink` already uses:
 * with no finite tick the key is never created, so the serialized bytes are unchanged. That is
 * the whole of the dark byte-identity claim at this level, and the fold's `unseating ? tick :
 * null` fork is the SECOND, independent holder of it — neither guard may be assumed to cover
 * for the other.
 *
 * ⭐ DEITY DOCTRINE: the stamp records WHEN THE BELIEVERS' CREED WAS PUT OUT OF THE LIGHT by an
 * eviction, a capacity contest or a siege — three political and social acts. It asserts nothing
 * about a god.
 *
 * ⛔ THE PARAMETER IS TYPED STRUCTURALLY AND NOT AS `any`, DELIBERATELY. The file carries a frozen
 * per-file any-cast allowance (`tests/lint/.domain-any-baseline.json`) that is MONOTONE-DOWN, so a
 * new hole here reds `domainAnyCastBaseline.test.js` — and that ratchet says in terms that neither
 * widening the baseline nor adding a declared-overrun row is the cure. The index signature is what
 * lets the conditional stamp be assigned without a cast.
 *
 * @param {{ deities: Record<string, Record<string, unknown>> }} state
 * @param {string} ref
 * @param {number|null} [tick]
 */
function suppressDeity(state, ref, tick) {
  // The annotation is load-bearing for the STRICT typechecker, not decoration: a spread of an
  // indexed record does NOT carry its index signature onto the result, so without it the
  // conditional stamp below is a TS2339 on a freshly-widened literal.
  /** @type {Record<string, unknown>} */
  const rec = { ...state.deities[ref], suppressed: true, share: 0, standing: 'cult' };
  if (Number.isFinite(tick)) rec.suppressedAtTick = tick;
  state.deities[ref] = rec;
}

/**
 * Attempt to bring a newcomer deity into the settlement this tick. Implements the
 * three entry paths (open niche+free slot → cult; same-niche push-out; capacity-full
 * cross-niche eviction). `newcomerStrength` (0..1) is the kernel-computed local pull;
 * `force` (occupation) bypasses the capacity cap. Returns { entered, path, evicted }.
 * Mutates `state.deities` in place; caller renorms after.
 * @param {any} state @param {any} deity @param {number} newcomerStrength
 * @param {{ force?: boolean, tick?: number|null }} [opts] WF-1b: `tick` joins the EXISTING bag
 *   rather than widening the signature, which is why all fifteen test call sites stay valid
 *   unedited. Absent or non-finite ⇒ the suppression stamp is never materialized.
 */
export function attemptEntry(state, deity, newcomerStrength, opts = {}) {
  const ref = String(deity?._deityRef || deity?.name || '');
  if (!ref) return { entered: false, path: 'invalid' };
  const deities = state.deities;
  // already present (and active) → no entry (growth handled by advanceShares).
  if (deities[ref] && !deities[ref].suppressed) return { entered: false, path: 'present' };
  const niche = nicheOf(deity);
  const claim = clamp01(newcomerStrength) * 100;
  const seed = (existingShare = 0) => ({ deityRef: ref, snapshot: deity, niche, share: Math.max(RELIGION_TUNING.CULT_SEED_SHARE, Math.round(existingShare * 0.5)), standing: 'cult', standingHeld: 0, suppressed: false, legitimacy: RELIGION_TUNING.LEGIT_SEED_CULT, tenure: 0, heresyStain: opts.force ? RELIGION_TUNING.LEGIT_STAIN_IMPOSED : 0 });
  /** @param {any} rec @param {string} path @param {string|null} [evicted] */
  const enter = (rec, path, evicted = null) => { deities[ref] = rec; return { entered: true, path, evicted }; };

  // a suppressed copy resurging counts as a fresh entry below (we overwrite it).
  const active = activeRefs(deities).filter((k) => k !== ref);

  // 1/2. same-niche incumbent → push-out contest.
  const sameNiche = active.find((k) => deities[k].niche === niche);
  if (sameNiche) {
    if (opts.force || claim > deities[sameNiche].share * RELIGION_TUNING.PUSH_MARGIN) {
      const evictedShare = deities[sameNiche].share;
      suppressDeity(state, sameNiche, opts.tick);
      return enter(seed(evictedShare), 'same_niche_pushout', sameNiche);
    }
    return { entered: false, path: 'niche_held' };
  }

  // niche is open. Is there a free slot?
  if (active.length < state.capacity || opts.force) {
    return enter(seed(), opts.force && active.length >= state.capacity ? 'forced_overflow' : 'open_slot');
  }

  // 3. capacity full, niche open → cross-niche eviction of the WEAKEST active deity (harder bar).
  const weakest = active.slice().sort((a, b) => (deities[a].share - deities[b].share) || codepoint(a, b))[0];
  if (weakest && claim > deities[weakest].share * RELIGION_TUNING.EVICTION_MARGIN) {
    const evictedShare = deities[weakest].share;
    suppressDeity(state, weakest, opts.tick);
    return enter(seed(evictedShare), 'cross_niche_eviction', weakest);
  }
  return { entered: false, path: 'capacity_full' };
}

/**
 * Move every active deity's share toward its target (gradual), apply the patron's
 * erodable downward-defense buffer, renorm to 100, and refresh standings.
 * @param {any} state @param {Record<string, number>} strengthByRef  0..1 per active deity
 * @param {{ narrativePrune?: boolean }} [opts] WF-1b: forwarded to `pruneSuppressed`. The bag is a
 *   defaulted trailing parameter, so the five existing call sites stay valid unedited.
 * @returns {string[]} WF-1b: the refs the prune deleted, empty when it deleted none. This is a
 *   WIDENING, not a change: every existing call site is a bare expression statement, measured.
 */
export function advanceShares(state, strengthByRef, opts = {}) {
  const deities = state.deities;
  const keys = activeRefs(deities);
  if (!keys.length) return [];
  const totalStrength = keys.reduce((t, k) => t + clamp01(strengthByRef[k] ?? 0), 0) || 1;
  // patron buffer erodes while a rival is within striking distance.
  const patronRef = state.patronRef;
  const patronShare = patronRef && deities[patronRef] ? deities[patronRef].share : 0;
  const topRival = keys.filter((k) => k !== patronRef).reduce((m, k) => Math.max(m, deities[k].share), 0);
  // The patron's downward-defense buffer erodes the longer it stays seriously
  // contested (a rival within PATRON_FLIP_MARGIN), so the hold is NOT perpetual.
  const contested = Boolean(patronRef) && (patronShare - topRival) < RELIGION_TUNING.PATRON_FLIP_MARGIN;
  state.contestedTicks = contested ? (state.contestedTicks || 0) + 1 : 0;
  const hold = Math.max(0, RELIGION_TUNING.PATRON_HOLD - RELIGION_TUNING.PATRON_HOLD_DECAY * (state.contestedTicks || 0));

  for (const k of keys) {
    const target = (clamp01(strengthByRef[k] ?? 0) / totalStrength) * 100;
    let delta = target - deities[k].share;
    delta = Math.max(-RELIGION_TUNING.SHARE_STEP_MAX, Math.min(RELIGION_TUNING.SHARE_STEP_MAX, delta));
    if (delta < 0 && k === patronRef) delta *= (1 - hold);                // patron resists the (clamped) loss
    deities[k].share = Math.max(0, deities[k].share + delta);
  }
  renormShares(deities);
  for (const k of keys) deities[k].standing = standingFor(deities[k].share, deities[k].standing);
  return pruneSuppressed(state, opts);
}

/**
 * THE UNAFFILIATED SINK — secularization + revival on a per-settlement religion state.
 * Moves adherent share between the pantheon and a scalar 'none' bucket (part of the same
 * 100-point ledger) and re-normalizes the faithful into (100 − round(noneShare)).
 * `secularPull` (0..1 = prosperity + stability + LOW religious authority — comfort empties
 * the pews) leaks share TO 'none', bounded by SINK_MAX so a secular city never becomes a
 * godless one; `crisisDisorder` (0..1) drains it BACK to the pantheon (revival, faster than
 * the drift). 'none' is a FLOAT accumulator that NEVER enters state.deities — it can never
 * rank, contest, or hold the seat. Standings are recomputed on the secularized shares (the
 * hollow church: deep secularization can demote even the patron). Returns the visible share
 * + trend for the legibility receipt; a no-op (no faith) returns { share: 0, rising: false }.
 * Deterministic, mutates state. Conditional-materialization: the noneShare key is absent
 * once fully faithful again.
 * @param {{ deities: Record<string, { share: number, standing: string, suppressed?: boolean }>, noneShare?: number }} state
 * @param {{ secularPull?: number, crisisDisorder?: number }} [opts]
 * @returns {{ share: number, rising: boolean }}
 */
export function applyUnaffiliatedSink(state, { secularPull = 0, crisisDisorder = 0 } = {}) {
  const T = RELIGION_TUNING;
  const keys = activeRefs(state.deities);
  if (!keys.length) return { share: 0, rising: false };
  const prev = Math.max(0, Math.min(T.SINK_MAX, Number(state.noneShare) || 0));   // float accumulator
  const pull = clamp01(Number(secularPull) || 0);
  const crisis = clamp01(Number(crisisDisorder) || 0);
  const gain = T.SINK_SECULAR_RATE * pull * (T.SINK_MAX - prev);   // approach SINK_MAX under comfort
  const drain = T.SINK_REVIVAL_RATE * crisis * prev;               // revival reclaims the unaffiliated
  const none = Math.max(0, Math.min(T.SINK_MAX, prev + gain - drain));
  const noneInt = Math.round(none);
  renormShares(state.deities, 100 - noneInt);
  for (const k of keys) state.deities[k].standing = standingFor(state.deities[k].share, state.deities[k].standing);
  // Conditional materialization: keep the float while the bucket is VISIBLE (rounds to ≥1)
  // or still ACCRUING (rising sub-visible) — otherwise (fully faithful again) drop the key.
  if (noneInt > 0 || none > prev) state.noneShare = none;
  else if ('noneShare' in state) delete state.noneShare;
  return { share: noneInt, rising: none > prev };
}

/**
 * Drop suppressed cults that have fully faded (kept only as latent memory while share 0 a while).
 *
 * WF-1b — THE FLAG-FORKED NARRATIVE PRUNE KEY. Dark, the order is codepoint and the behaviour is
 * the landed one, byte for byte. Lit, the order is NEWEST-SUPPRESSED FIRST, so `slice(KEEP)` drops
 * the LONGEST-DORMANT creed rather than the one whose ref happens to sort last — which is what
 * makes the obituary derivable link by link instead of an accident of the alphabet.
 *
 * ⛔ THE COMPARATOR IS TOTAL, and its tiebreak is load-bearing in two distinct cases. Two entries
 * carrying the SAME stamp subtract to 0 and fall through to codepoint. Two UNSTAMPED entries
 * subtract `-Infinity − -Infinity`, which is `NaN` — falsy — and fall through to codepoint by the
 * same `||`. So legacy records written before this wave, and records written dark, keep exactly
 * today's order among themselves while sorting BELOW every stamped entry. No two entries ever
 * compare equal-and-unordered.
 *
 * ⛔ THE FIRE BAR IS THE EXISTING `KEEP`, READ IN ITS OWN SCOPE (ODQ §308.3 RAISED-4). This wave
 * authors no number at all: the bar DERIVES from the landed constant rather than transcribing its
 * value, so `KEEP` can move without a second site rotting. `KEEP` is also deliberately NOT promoted
 * into `RELIGION_TUNING` — relocating a live constant into a frozen tuning table is owner-signature
 * surface under THE PROMISE and buys nothing this wave needs.
 *
 * @param {any} state
 * @param {{ narrativePrune?: boolean }} [opts]
 * @returns {string[]} the refs deleted, in prune order; empty when nothing was pruned.
 */
function pruneSuppressed(state, opts = {}) {
  // keep at most a few suppressed entries (latent revival memory); prune the rest.
  const supp = Object.keys(state.deities).filter((k) => state.deities[k].suppressed).sort(codepoint);
  const KEEP = 3;
  if (supp.length <= KEEP) return [];
  const dormancy = (/** @type {string} */ k) => state.deities[k].suppressedAtTick ?? -Infinity;
  const order = opts.narrativePrune
    ? supp.slice().sort((a, b) => (dormancy(b) - dormancy(a)) || codepoint(a, b))
    : supp;
  const dropped = order.slice(KEEP);
  for (const k of dropped) delete state.deities[k];
  return dropped;
}

/**
 * Select the patron with the incumbency buffer: the top-share active deity becomes
 * patron, but an incumbent is only displaced by a challenger that leads by
 * PATRON_FLIP_MARGIN for PATRON_FLIP_TICKS consecutive ticks. Returns the patron ref.
 * @param {any} state
 */
export function selectPatron(state) {
  const keys = activeRefs(state.deities);
  if (!keys.length) { state.patronRef = null; return null; }
  // Patron selection is by adherent SHARE — ORGANIC turnover stays popularity-driven, so
  // a clearly-stronger faith consolidates (the world keeps changing). Legitimacy governs
  // the SCHISM contest (resolvePatronContest), not this organic flip: weighting it here
  // froze legitimate incumbents and stalled faith change (validated in religion-soak).
  // Corruption still drives evil to power organically via the GROWTH amplifier (it
  // out-grows weaker patrons), not by overriding adherence.
  const byShare = keys.slice().sort((a, b) => (state.deities[b].share - state.deities[a].share) || codepoint(a, b));
  const top = byShare[0];
  const cur = state.patronRef && state.deities[state.patronRef] && !state.deities[state.patronRef].suppressed ? state.patronRef : null;
  if (!cur) { state.patronRef = top; state.patronChallengeTicks = 0; return top; }
  if (top === cur) { state.patronChallengeTicks = 0; return cur; }
  // a challenger leads — only flips with a decisive, SUSTAINED lead (the buffer).
  const lead = state.deities[top].share - state.deities[cur].share;
  if (lead >= RELIGION_TUNING.PATRON_FLIP_MARGIN) {
    state.patronChallengeTicks = (state.patronChallengeTicks || 0) + 1;
    if (state.patronChallengeTicks >= RELIGION_TUNING.PATRON_FLIP_TICKS) { state.patronRef = top; state.patronChallengeTicks = 0; return top; }
  } else {
    state.patronChallengeTicks = 0;
  }
  return cur; // patron holds (buffered)
}

/** The contest roll weight of a deity: legitimacy (primary) + share (secondary), patron amplified by its own legitimacy. @param {any} state @param {string} k @param {string} patronRef */
function contestWeightOf(state, k, patronRef) {
  const T = RELIGION_TUNING;
  const d = state.deities[k];
  const legit = clamp01(Number(d.legitimacy) || 0);
  let w = T.CONTEST_LEGIT_W * legit + T.CONTEST_SHARE_W * (Math.max(0, Number(d.share) || 0) / 100);
  if (k === patronRef) w *= (1 + T.CONTEST_PATRON_AMP * legit * legit);   // legitimacy² ⇒ a discredited patron loses its shield
  return Math.max(1e-6, w);
}

/** Whether the patron's niche is contested (a rival shares it). @param {any} state @returns {boolean} */
export function patronNicheContested(state) {
  const active = activeRefs(state.deities);
  const patronRef = state.patronRef && state.deities[state.patronRef] && !state.deities[state.patronRef].suppressed ? state.patronRef : null;
  if (!patronRef) return false;
  const niche = state.deities[patronRef].niche;
  return active.some((k) => k !== patronRef && state.deities[k].niche === niche);
}

/**
 * The DETERMINISTIC odds the patron contest would resolve by — the normalized
 * top-three weights (the same weighting resolvePatronContest rolls on). Returns null
 * when the patron niche is NOT contested. This is the "what happens next" forecast a
 * preview surfaces; the seeded roll in the pulse decides the actual outcome.
 * @param {any} state
 * @returns {Array<{ deityRef: string, name: string, odds: number, isPatron: boolean }> | null}
 */
export function patronContestOdds(state) {
  if (!patronNicheContested(state)) return null;
  const active = activeRefs(state.deities);
  const patronRef = state.patronRef;
  const top3 = active.slice().sort((a, b) => (contestWeightOf(state, b, patronRef) - contestWeightOf(state, a, patronRef)) || codepoint(a, b)).slice(0, 3);
  const ws = top3.map((k) => contestWeightOf(state, k, patronRef));
  const total = ws.reduce((s, w) => s + w, 0) || 1;
  return top3.map((k, i) => ({ deityRef: k, name: state.deities[k].snapshot?.name || k, odds: ws[i] / total, isPatron: k === patronRef }));
}

/**
 * Resolve a CONTESTED patron niche — a rival shares the patron's niche (e.g. a
 * DM-imposed cult planted in the patron's own domain, a schism). The top-three
 * faiths re-contest the patron seat via a SEEDED weighted roll: weight = legitimacy
 * (primary) blended with adherent share (secondary), the standing patron amplified
 * by its OWN legitimacy (a commanding patron almost always holds; a shaky one faces
 * a real fight). A decisive winner must take the roll for PATRON_FLIP_TICKS ticks
 * running (the siege) before it resolves — then it holds the patron seat and the
 * losing same-niche rival(s) are suppressed, clearing the schism. Until then the
 * patron seat holds and the rival keeps climbing. Mutates state.
 *
 * Returns true if it OWNED the patron seat this tick (caller skips selectPatron);
 * false when the niche is uncontested (caller runs the deterministic flip).
 * @param {any} state
 * @param {{ weightedPick: (items: any[], weights: number[]) => any }} rng
 * @param {number|null} [tick] WF-1b: a DEFAULTED TRAILING parameter, so every existing call site —
 *   the fold, the two `scripts/audit/religion-balance.mjs` sites and the seven test sites — stays
 *   valid unedited. Non-finite ⇒ the siege suppresses exactly as before and stamps nothing.
 */
export function resolvePatronContest(state, rng, tick = null) {
  const T = RELIGION_TUNING;
  const active = activeRefs(state.deities);
  const patronRef = state.patronRef && state.deities[state.patronRef] && !state.deities[state.patronRef].suppressed ? state.patronRef : null;
  const patronNiche = patronRef ? state.deities[patronRef].niche : null;
  // A SCHISM: a rival shares the patron's own niche (e.g. an imposed cult).
  const sameNiche = Boolean(patronRef) && active.some((k) => k !== patronRef && state.deities[k].niche === patronNiche);
  // ORGANIC upheaval: a DISCREDITED patron (legitimacy below the floor) can be
  // challenged by any ESTABLISHED rival that out-weighs its (now-shieldless) roll —
  // even across niches, with no DM imposition. This is the "top three compete when
  // legitimacy is low" rule: a rotten regime's patron is toppled by a more-rightful faith.
  const patronLegit = patronRef ? clamp01(Number(state.deities[patronRef].legitimacy) || 0) : 1;
  // W-F2 LOCAL lane: a rival whose METHOD opposes the patron's (lawful↔chaotic)
  // destabilizes the seat — it raises the legitimacy floor at which the patron
  // becomes organically contestable. methodClash is 0 for every law-neutral/legacy
  // pair, so this threshold is unchanged (byte-identical) on existing fixtures.
  const patronDeity = patronRef ? state.deities[patronRef].snapshot : null;
  let methodPressure = 0;
  if (patronRef) for (const k of active) {
    if (k !== patronRef) methodPressure = Math.max(methodPressure, methodClash(patronDeity, state.deities[k].snapshot));
  }
  const organicFloor = T.LEGIT_ORGANIC_CONTEST + STANCE_TUNING.CONTEST_METHOD * methodPressure;
  const organic = Boolean(patronRef) && patronLegit < organicFloor
    && active.some((k) => k !== patronRef && state.deities[k].standing !== 'cult'
         && contestWeightOf(state, k, patronRef) > contestWeightOf(state, patronRef, patronRef));
  const contested = sameNiche || organic;
  if (!contested) { state.patronSiegeRef = null; state.patronSiegeTicks = 0; return false; }

  const weightOf = (/** @type {string} */ k) => contestWeightOf(state, k, patronRef);
  const top3 = active.slice().sort((a, b) => (weightOf(b) - weightOf(a)) || codepoint(a, b)).slice(0, 3);
  const winner = String(rng.weightedPick(top3, top3.map(weightOf)));

  // Siege hysteresis: a faith must win the roll PATRON_FLIP_TICKS ticks running.
  if (winner === state.patronSiegeRef) state.patronSiegeTicks = (state.patronSiegeTicks || 0) + 1;
  else { state.patronSiegeRef = winner; state.patronSiegeTicks = 1; }

  if (state.patronSiegeTicks >= T.PATRON_FLIP_TICKS) {
    // Resolve: the winner holds its niche; same-niche rivals are suppressed (latent).
    const winnerNiche = state.deities[winner].niche;
    for (const k of active) {
      if (k !== winner && state.deities[k].niche === winnerNiche) {
        suppressDeity(state, k, tick);
      }
    }
    state.patronRef = winner;
    state.patronChallengeTicks = 0;
    state.patronSiegeRef = null;
    state.patronSiegeTicks = 0;
    renormShares(state.deities);
    for (const k of activeRefs(state.deities)) state.deities[k].standing = standingFor(state.deities[k].share, state.deities[k].standing);
  }
  return true;
}

/** The patron deity's snapshot, for the derived `primaryDeitySnapshot` compat mirror. @param {any} state */
export function patronSnapshot(state) {
  const ref = state?.patronRef;
  return ref && state.deities?.[ref] ? state.deities[ref].snapshot : null;
}

/**
 * Project the live per-settlement pantheon onto `config.faithProfile` — a share-sorted
 * read-model (patron flagged, contested flag, patronSecurity) that the dossier and the
 * divine-mandate coupling read. patronSecurity is LEGITIMACY-driven (this branch's
 * rightful-claim axis, which folds in the compromise chain), blended with share
 * dominance and damped when contested. Identity no-op when the settlement has no state.
 * @param {import('../settlement.schema.js').SimSettlement} settlement @param {Record<string, any>} religionStates @param {string} saveId
 * @param {Record<string, import('./piety.js').PietyRecord>|null} [pietyByCid] W-F3: the
 *   tick's piety read-model per settlement (from advanceReligionStates). Attached to
 *   faithProfile.piety so next tick's amplified sites read it (tick-START measurement);
 *   absent ⇒ no piety key ⇒ deity-free / pre-amplifier byte-identity under the oracle.
 * @param {Record<string, import('./martialReadiness.js').MartialRecord>|null} [martialByCid]
 *   W-F8: the tick's martial-readiness/experience read-model per settlement. Attached to
 *   faithProfile.martial (conditional) so next tick's expression sites read it; absent for
 *   a war-free faith settlement ⇒ no martial key ⇒ byte-identical under the oracle.
 * @param {Record<string, unknown>|null} [simulationRules] WF-1E: the tick's normalized rules,
 *   read ONLY for the virtual `faithUnseatingEnabled` gate. The fence is the FLAG AND the ring,
 *   never the ring alone: the ring is HISTORY and immutable under THE PROMISE, so a world lit
 *   once and then darkened keeps it forever — gating on the ring would render a fall in a dark
 *   world. Absent / false ⇒ no patronFall key ⇒ byte-identical under the dormancy oracle, and
 *   because the projection is re-derived every tick the fence SELF-HEALS on the first dark tick.
 */
export function projectReligionStateOntoSettlement(settlement, religionStates, saveId, pietyByCid = null, martialByCid = null, simulationRules = null) {
  const state = religionStates?.[String(saveId)];
  if (!state || !state.deities) return settlement;
  const active = activeRefs(state.deities);
  if (!active.length) return settlement;
  const deities = active
    .map((ref) => { const d = state.deities[ref]; return { deityRef: ref, name: d.snapshot?.name || ref, niche: d.niche, share: d.share, standing: d.standing, legitimacy: clamp01(Number(d.legitimacy) || 0), isPatron: ref === state.patronRef }; })
    .sort((a, b) => (b.share - a.share) || codepoint(a.deityRef, b.deityRef));
  const patron = state.patronRef && state.deities[state.patronRef] ? state.deities[state.patronRef] : null;
  const patronShare = patron ? (Number(patron.share) || 0) : 0;
  const patronLegit = patron ? clamp01(Number(patron.legitimacy) || 0) : 0;
  const topRival = active.filter((r) => r !== state.patronRef).reduce((m, r) => Math.max(m, state.deities[r].share), 0);
  const contested = active.length > 1 && (patronShare - topRival) < RELIGION_TUNING.PATRON_FLIP_MARGIN;
  // Security = the patron's rightful claim (legitimacy, primary) + its share dominance,
  // damped when a rival presses. This is what props or fails the throne (applyDivineMandate).
  const patronSecurity = clamp01((0.7 * patronLegit + 0.3 * (patronShare / 100)) * (contested ? 0.65 : 1));
  const snap = patronSnapshot(state);
  // W-F3: attach the piety read-model (derived-never-stored) when the tick computed one
  // for this settlement — the tick-START source next tick's amplified sites read. Absent
  // ⇒ no piety key ⇒ deity-free / pre-amplifier byte-identity under the dormancy oracle.
  const piety = pietyByCid ? pietyByCid[String(saveId)] : null;
  // W-F8: the martial read-model (readiness / experience), conditional — absent for a
  // war-free faith settlement ⇒ no martial key ⇒ byte-identical under the dormancy oracle.
  const martial = martialByCid ? martialByCid[String(saveId)] : null;
  // The UNAFFILIATED SINK bucket (W-F5.5): the % of the town that keeps no god, surfaced
  // for the faith panel. Conditional — absent (byte-identical) wherever the sink never ran.
  const unaffiliated = Math.round(Number(state.noneShare) || 0);
  const faithProfile = {
    patron: snap ? { name: snap.name, deityRef: state.patronRef, share: patronShare, legitimacy: patronLegit } : null,
    deities, contested, patronSecurity,
    ...(unaffiliated > 0 ? { unaffiliated } : {}),
    ...(piety ? { piety } : {}),
    ...(martial ? { martial } : {}),
    // WF-1E: the NEWEST patron fall, verbatim from the ring (recordPatronFall prepends), for
    // the faith panel's cause-chain line. FLAG AND RING — see the simulationRules param note.
    ...(simulationRules?.faithUnseatingEnabled === true && Array.isArray(state.patronFalls) && state.patronFalls.length ? { patronFall: state.patronFalls[0] } : {}),
  };
  // W-FAITH F4c: the influence-field read-model — the THIRD conditional derived record
  // beside `piety` (W-F3) and `martial` (W-F8), and it carries their whole discipline.
  // It is what lets `causalState` reach the field at all: `deriveCausalState` takes only
  // a settlement, and every one of its callers holds no religion state (F3c's M2).
  //
  // ⭐ COMPUTED AGAINST THE SETTLEMENT THAT ALREADY CARRIES **THIS** TICK'S PIETY, not
  // the one that still carries last tick's. `faithFieldOf` folds `pietyMultOf` into every
  // term, and `pietyMultOf` reads `config.faithProfile.piety` — so building the field
  // before the attach would mint a record whose `field` and whose `piety` disagreed by
  // one tick while sitting in the same object. One record, one tick's truth. The
  // consumption side is unchanged and is where the anti-runaway seam lives: the causal
  // reader sees this at the NEXT tick's start, so this tick's field can never re-enter
  // this tick's piety.
  //
  // ABSENT unless some deity authors a boon or bane (`faithFieldProjection` answers null
  // when every bound channel's total is exactly 0) ⇒ no key ⇒ byte-identical under the
  // dormancy oracle, on every world in the estate today.
  const withPiety = { ...settlement, config: { ...settlement.config, faithProfile } };
  const field = faithFieldProjection(withPiety, state);
  if (!field) return withPiety;
  return { ...settlement, config: { ...settlement.config, faithProfile: { ...faithProfile, field } } };
}

// ── Divine-mandate legitimacy coupling ───────────────────────────────────────
// Royal / authoritative regimes lean on the patron deity: a secure, kindred patron PROPS
// publicLegitimacy; a contested or DISCREDITED one (low legitimacy) ERODES it → feeds the
// coup cluster. Because patronSecurity rides legitimacy (which folds in the compromise
// chain), a corrupt regime's good church loses its claim AND drags the throne down with
// it. Bounded + self-limiting per tick; scoped by government class.
const MANDATE_GOV_WEIGHT = Object.freeze({ theocracy: 1, royal: 0.45 });
/** POINT 124b: the governing row's stored faith verdict where the DM renamed it, else the label as handed (religionLegitimacy.js ::
 *  governmentFaithOf's reading; that module imports this one, so it is spelled here). @param {unknown} settlement @param {unknown} label */
const governmentFaith = (settlement, label) => seatFormOf(settlement, governingFactionOf(/** @type {Parameters<typeof governingFactionOf>[0]} */ (settlement)))?.faith ?? label;
const MANDATE_RANGE = 30;   // target swing from neutral (50) at the security extremes
const MANDATE_PULL = 0.15;  // fraction of the gap to target closed per tick (gentle)
const MANDATE_STEP = 2;     // hard per-tick clamp

/** Government class → mandate dependence. @param {any} government @returns {number} */
function mandateGovWeight(government) {
  // POINT 124b: the classes live in seat/formPatterns.js (faithOf: a label, or a renamed seat's stored faith verdict)
  const { mandate } = faithOf(government);
  if (mandate === 'theocracy') return MANDATE_GOV_WEIGHT.theocracy;
  if (mandate === 'royal') return MANDATE_GOV_WEIGHT.royal;
  return 0;  // merchant / council / republic / oligarchy / confederation — no divine mandate
}

/** Regime↔patron alignment fit (0..1): kindred props more, mismatch less. The
 * temper is read through the W-F2 shim, and a bounded LAW term folds in the axis the
 * mandate was blind to: a lawful patron props traditional rule harder, a chaotic
 * patron props it less. The law term is 0 for a law-neutral/legacy patron (lawSign 0).
 *
 * ⚠⚠ THE `'peaceful'` SPELLING WAS A TYPO AND BOTH ITS SITES WERE DEAD (ODQ §866
 * docket row 1, WIDENED by F3c's measurement). `deityTemper` answers only
 * `TEMPER_WORDS` — `warlike | peacelike | neutral` — on BOTH arms: the authored arm
 * guards on that set, and the derived arm is `deriveTemper`, whose declared range is
 * those same three. The retired stored `temperamentAxis`, which IS where the legacy
 * `'peaceful'` spelling lives, is consulted by NEITHER. So `temper === 'peaceful'`
 * could never be true here, and the two branches below were unreachable.
 *
 * ⚠ AND IT WAS LIVE, NOT LATENT — the docket row understated this. `deityTemper`
 * DERIVES `'peacelike'` for a good deity carrying no authored word at all, so the dead
 * branches were being skipped for deities that exist on seeds TODAY, not merely for
 * authored ones that do not exist yet.
 *
 * MEASURED SHIFT, and the matrix is NAMED so the figure can be reproduced rather than
 * taken on trust: sweeping 17 governments × alignmentAxis{good,neutral,evil,absent} ×
 * lawAxis{lawful,neutral,chaotic,absent} × authoredTemper{warlike,peacelike,neutral,
 * absent} = **1,088 rows, of which 199 move**. Every moved row carries temper
 * `peacelike` and sits in the despot family (20 per government) or the monarchy family
 * (17 per government); theocracies and mandate-free governments are untouched. A
 * peacelike patron now takes the −0.25 under a despotate and the +0.1 under a monarchy,
 * as this function always meant it to.
 *
 * ⚠⚠ AND THE CLAMP HIDES THE CURE ON ONE WHOLE CLASS. A good/LAWFUL patron under a
 * monarchy scores raw 1.02 uncured and 1.12 cured — `clamp01` sends both to 1.0, so its
 * legitimacy equilibrium is 55 either way. That is why the monarchy family moves 17 rows
 * and not 20, and it is a live trap for anyone pinning this cure: the obvious witness
 * deity cannot see it. `mandateTemperReach.test.js` uses a good/CHAOTIC patron (53 → 54)
 * for that branch and pins the saturated case separately so the 55 is never misread.
 *
 * ⛔ ONE SPELLING, NOT BOTH — deliberately unlike `religionLegitimacy.js:56` and
 * `religiousContest.js:132`, which map `peaceful` AND `peacelike` and call the former
 * "the legacy stored spelling". Those two read a RAW STORED AXIS, where a legacy save
 * really can carry `'peaceful'`. This site reads `deityTemper`'s OUTPUT, whose
 * vocabulary is closed at the wall. A both-spellings arm here would be dead code
 * wearing a legacy-compatibility comment — the same false-claim-with-a-passing-status
 * this cure exists to remove. Pinned by `mandateTemperReach.test.js`.
 * @param {any} deity @param {any} government */
function mandateAlignmentFit(deity, government) {
  const { rule } = faithOf(government);                             // POINT 124b: seat/formPatterns.js's branches
  if (rule === 'theocracy') return 1;                               // a theocracy IS its patron's faith
  const temper = deityTemper(deity), align = deity?.alignmentAxis;
  const law = lawSign(deity);                                       // +1 lawful · −1 chaotic · 0 neutral/legacy
  let fit = 0.75;
  if (rule === 'despot') {                                          // martial / authoritarian
    if (temper === 'warlike') fit += 0.25; if (align === 'evil') fit += 0.1;
    if (temper === 'peacelike') fit -= 0.25; if (align === 'good') fit -= 0.1;
    fit -= STANCE_TUNING.MANDATE_LAW * Math.max(0, -law);           // a chaotic patron props despots-by-fear LESS
  } else if (rule === 'traditional') {                              // traditional order
    if (align === 'good' || align === 'neutral') fit += 0.15;
    if (temper === 'peacelike' || temper === 'neutral') fit += 0.1;
    if (align === 'evil') fit -= 0.15;
    fit += STANCE_TUNING.MANDATE_LAW * law;                         // a lawful patron props traditional monarchy harder
  }
  return clamp01(fit);
}

/**
 * Apply the divine-mandate legitimacy term (reads config.faithProfile + primaryDeitySnapshot
 * + powerStructure.government). A secure, kindred patron PROPS publicLegitimacy; a weak,
 * contested, or discredited one ERODES it (feeding coups). The mandate pulls toward a
 * bounded TARGET, so a persistently-contested patron WITHDRAWS its prop rather than crashing
 * the throne to zero — other forces still move legitimacy freely. Identity no-op for
 * non-royal/theocratic governments or absent faithProfile. @param {import('../settlement.schema.js').SimSettlement} settlement
 */
export function applyDivineMandate(settlement) {
  const profile = settlement?.config?.faithProfile;
  const leg = settlement?.powerStructure?.publicLegitimacy;
  if (!profile || !leg || typeof leg !== 'object' || typeof leg.score !== 'number') return settlement;
  const government = governmentFaith(settlement, settlement?.powerStructure?.government || settlement?.powerStructure?.governingName);
  const weight = mandateGovWeight(government);
  if (weight <= 0) return settlement;
  const fit = mandateAlignmentFit(settlement?.config?.primaryDeitySnapshot, government);
  const security = clamp01(Number(profile.patronSecurity) || 0);
  const base = security - 0.45;                  // >0 props, <0 erodes
  const fitFactor = base >= 0 ? fit : 1;         // a mismatched patron props LESS; erosion is fit-agnostic
  // W-F3 site #3: the piety amplifier scales the mandate TARGET swing (a devout city's
  // divine mandate swings harder in both directions) — the per-tick MANDATE_STEP clamp
  // below is UNCHANGED, so per-tick boundedness holds. 1.0 (byte-identical) with no
  // projected piety record (deity-free / tick-0 / zero-span).
  const pietyMult = pietyMultOf(settlement);
  const target = 50 + weight * base * MANDATE_RANGE * fitFactor * pietyMult;
  const delta = Math.max(-MANDATE_STEP, Math.min(MANDATE_STEP, (target - leg.score) * MANDATE_PULL));
  const nextScore = Math.round(Math.max(0, Math.min(100, leg.score + delta)));
  if (nextScore === leg.score) return settlement;
  return { ...settlement, powerStructure: { ...settlement.powerStructure, publicLegitimacy: { ...leg, score: nextScore } } };
}

/** Player-safe display read-model for the divine mandate (the faith panel). @param {import('../settlement.schema.js').SimSettlement} settlement @returns {{ propping: boolean, phrase: string } | null} */
export function divineMandateStatus(settlement) {
  const profile = settlement?.config?.faithProfile;
  if (!profile) return null;
  if (mandateGovWeight(governmentFaith(settlement, settlement?.powerStructure?.government || settlement?.powerStructure?.governingName)) <= 0) return null;
  const security = clamp01(Number(profile.patronSecurity) || 0);
  if (profile.contested || security < 0.4) return { propping: false, phrase: 'A contested faith weakens the ruler’s divine mandate.' };
  if (security > 0.6) return { propping: true, phrase: 'A dominant church shores up the ruler’s divine mandate.' };
  return { propping: true, phrase: 'The faith lends the ruler a measure of divine mandate.' };
}
