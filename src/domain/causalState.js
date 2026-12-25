/**
 * domain/causalState.js — Unified causal state substrate.
 *
 * Tier 2.4 of the roadmap. Today's settlement state is scattered across
 * a dozen subsystem-specific fields (`economicState.foodSecurity`,
 * `powerStructure.publicLegitimacy`, `safetyProfile.blackMarketCapture`,
 * etc.). Each one reads its own narrow slice and produces its own
 * narrow output. This module unifies the substrate so every subsystem
 * (events, conditions, factions, supply chains, NPCs, AI overlay) can
 * read from one canonical map.
 *
 *   deriveCausalState(settlement) -> {
 *     variables: { food_security: SystemVariable, ... },   // 14 entries
 *     bands:     { food_security: 'adequate', ... },        // flat band map
 *     scores:    { food_security: 65, ... },                // flat 0-100 score map
 *     summary:   { surplus: string[], adequate: [], ... },  // group by band
 *   }
 *
 * Each SystemVariable has structured contributors so consumers can
 * answer "why is food_security strained?" by reading the chain of
 * deltas that produced the score. This is the Phase 7 trace pattern
 * applied at the system-variable level.
 *
 * Relationship to existing code:
 *   - This file does NOT replace `domain/state/deriveSystemState.js`.
 *     That module produces a 4-dimension UI-facing summary
 *     (resilience / volatility / externalThreat / resourcePressure)
 *     deliberately consolidated for DM-facing display. This file
 *     produces the underlying 14-variable substrate the roadmap calls
 *     for. The UI surface can later derive FROM this substrate
 *     (Strangler Fig) without breaking consumers today.
 *   - The 5-band vocabulary (surplus / adequate / strained / critical
 *     / collapsed) matches Tier 5.4's qualitative-banding direction
 *     and is the canonical substrate vocabulary going forward.
 *
 * Inputs the substrate reads from:
 *   - Phase 9  factionProfile.js          — archetype + power
 *   - Phase 10 supplyChainState.js        — canonical chain statuses
 *   - Phase 13 npcProfile.js              — NPC composition
 *   - Phase 16 activeConditions.js        — canonical condition state
 *   - Settlement generator output         — population, prosperity,
 *                                            stressors, defenseProfile,
 *                                            safetyProfile, etc.
 *
 * Pure functions only. No imports from src/lib. No I/O, no state.
 */

import { deriveAllSupplyChainStates } from './supplyChainState.js';
import { liveInstitutions } from './institutions/institutionRoster.js';
import { deriveAllFactionProfiles } from './factionProfile.js';
import { deityLawDirection, DEITY_LAW_TUNING } from './corruption.js';
import { deriveAllActiveConditions } from './activeConditions.js';
import { deriveAllNpcProfiles, normalizeNpcRank } from './npcProfile.js';
import { structuralStandingOf } from './people/membership.js';
import { tradeRouteSemantics } from './tradeRouteSemantics.js';
import { canonStressors } from './canonicalAccessors.js';
import { foodLedger } from './foodLedger.js';
import { institutionIsLawOrder } from './institutionClassify.js';
import { governanceLedger } from './governanceLedger.js';
import { governingFactionOf } from './rulingPower.js';
import { seatFormOf } from './seat/seatRead.js';
import { orderOfLabel } from './seat/formPatterns.js';
import { magicLedger } from './magicLedger.js';
import { healingLedger } from './healingLedger.js';
import { defenseLedger } from './defenseLedger.js';
import { WAR_RECOVERY_CONDITIONS, UPSWING_LIFT_CONDITIONS } from './worldPulse/archetypeCatalog.js';
// W-FAITH F4c — the boon/bane channel term. ⚠ THE CYCLE WAS CHECKED, NOT ASSUMED, in a
// file whose own header records one it had to route around: the binding leaf's import
// closure is EMPTY, so this import can close no cycle at all — least of all the
// causalState > deityEffects > magicProfile > causalState shape the DEITY_RANK_AUTHORITY
// note below exists to avoid.
//
// ⛔⛔ IT READS THE BINDING LEAF, NEVER `faithField.js`, AND THAT IS A FIRST-PAINT
// REQUIREMENT RATHER THAN A STYLE CHOICE (SUBSTRATE coupling wave 6, REC-1). This module
// is EAGER — reachable from `main.jsx` through the store — so a static import here is
// first-paint weight for the WHOLE closure of whatever it names. Pointing it at
// `faithField.js` for two symbols cost 1,054,284 − 1,047,041 = 7,243 B of eager bundle,
// most of it `worldPulse/piety.js` dragged in behind the field, and a lazy chunk pin
// cannot cure it: measured, pinning made the closure 291 B WORSE, because an eager
// importer re-parents its own "lazy" chunk (FP-G17). Re-widening this specifier to
// `./worldPulse/faithField.js` would silently re-spend those bytes with every test green.
import { faithChannelLift, FAITH_CHANNEL_BINDINGS } from './worldPulse/faithChannelBindings.js';
// DEITY_RANK_AUTHORITY is single-sourced in the dependency-free leaf
// domain/deityConstants.js (amended W2b contract): the engine imports the LEAF,
// never display/deityEffects.js — routing through deityEffects would close the
// causalState > deityEffects > magicProfile > causalState cycle (deityEffects
// re-exports magicProfile's deity-magic constants; magicProfile reads
// deriveCausalState), which the shrink-only layer-boundary baseline forbids.
// deityEffects re-exports the same leaf object for display consumers, so the
// major/minor/cult religious-authority lift still has exactly one source.
import { DEITY_RANK_AUTHORITY } from './deityConstants.js';
// X-46 car 2 (3b): the population contributors read the tier stamp's cuts, never a bare figure
// (was 5,000 / 1,000 / 200, written for the old bands): dense/broad >= city, adequate/moderate/
// baseline >= town, thin < village. tests/lint/barePopulationComparison.walker.test.js pins it.
import { TIER_STAMP_CUTS } from '../data/constants.js';
import { weighedRecord } from './seat/governmentRecord.js'; // GOVERNMENT ONE 3: a saved place is weighed as it was born

// Phase 4 W-F4 (piety sites #6/#9): the LOCAL piety amplifier, read straight off
// the projected read-model (config.faithProfile.piety, minted by the pulse at
// tick END and consumed at the next tick's derive — the anti-runaway tick-START
// measurement). A PLAIN FIELD READ, deliberately not a worldPulse import: it keeps
// causalState off the cycle-sensitive layer boundary the header guards, and reads
// 1.0 when absent — so GENERATION (which never projects a piety record) and every
// deity-free settlement stay byte-identical. `localMult` ∈ ~[0.65,1.65] is the raw
// local amplifier (clergy-distorted); `megaphoneLaw` ∈ [0.4,1] is the LAW-channel
// opposed-runner-up dampener (an orderly rival muting a chaotic patron, or vice
// versa) that the law-derived lift (site #9) takes per the per-axis dampener rule.
// ⚠⚠ W-FAITH F4c WIDENED THIS TO RETURN THE FIELD RECORD TOO, AND THE OBSERVED-SHAPE
// RATCHET IS THE REASON IT IS ONE FUNCTION RATHER THAN TWO. `faithProfile on config` is
// a key the GENERATOR never writes — the pulse mints it — so the ratchet caps each file's
// reads of it by identity: this file's frozen ceiling is exactly ONE, and `faithField.js`
// has no row at all (ceiling 0). A second reader here, or the obvious `faithChannelLift
// (settlement, channel)` signature reading the settlement inside the kernel, each cost a
// NEW row the governed re-freeze may not add. So the whole projected faith read-model is
// taken in ONE read and handed down — which is also the better shape: one place in this
// file knows how the pulse's faith record is spelled.
/** @param {CausalSettlementSource | null | undefined} s
 *  @returns {{ localMult: number, megaphoneLaw: number, field: { channels?: Record<string, unknown> } | undefined }} */
function pietyLocalAmp(s) {
  // The projected piety read-model is not declared on CausalSettlementSource.config
  // (it is minted by the pulse), so bridge through `unknown` to a structural read —
  // no `any` (the domain any-ratchet stays flat). Absent record ⇒ 1.0.
  const cfg = /** @type {{ faithProfile?: { piety?: { localMult?: number, dampener?: { megaphoneLaw?: number } }, field?: { channels?: Record<string, unknown> } } } | undefined} */ (
    /** @type {unknown} */ (s?.config));
  const profile = cfg?.faithProfile;
  const p = profile?.piety;
  const localMult = p && Number.isFinite(p.localMult) ? Number(p.localMult) : 1;
  const megaphoneLaw = p && p.dampener && Number.isFinite(p.dampener.megaphoneLaw) ? Number(p.dampener.megaphoneLaw) : 1;
  return { localMult, megaphoneLaw, field: profile?.field };
}

/**
 * ⭐⭐ W-FAITH F4c — THE BOON/BANE CHANNEL TERM, and it is ONE function because the
 * alternative is six.
 *
 * Six derivers below name a channel; this decides what a channel is worth, pushes the
 * receipt, and returns the delta. A seventh binding is therefore a one-line change in
 * `FAITH_CHANNEL_BINDINGS` plus one call — never a seventh opinion about how a divine
 * boon becomes a score.
 *
 * ⭐ DORMANT BY ABSENCE, which is stronger than dormant by flag. `faithChannelLift`
 * answers a literal 0 unless the pulse projected a field record onto this settlement,
 * and the pulse projects one only when some pantheon member carries an authored boon or
 * bane. No deity in the estate does (the authoring surface is `ui:false`), so every
 * settlement takes the `lift === 0` early return and no contributor is pushed — the
 * substrate is byte-identical, and it is identical because there is nothing to add
 * rather than because a small number rounded away.
 *
 * ⚠ THE POLARITY IS LOAD-BEARING. Every bound variable is `higher_is_better`, so a boon
 * ADDS and a bane SUBTRACTS with no per-variable sign table. Binding a channel to
 * `criminal_opportunity` (the estate's one lower-is-better variable) would silently
 * invert the meaning of every boon aimed at it; `faithChannelWiring.test.js` asserts the
 * polarity of every bound variable so that mistake cannot be made quietly.
 *
 * ⭐ THE BOUND VARIABLE IS READ FROM THE REGISTER, never restated at the call site: a
 * deriver names only its channel, and `FAITH_CHANNEL_BINDINGS` is the single place that
 * knows which variable that channel belongs to. A call site that could name its own
 * variable could name the WRONG one, and nothing would ever red.
 *
 * @param {CausalSettlementSource} s
 * @param {string} channel        a `FAITH_CHANNEL_BINDINGS` key
 * @param {CausalContributor[]} contributors
 * @returns {number} the signed integer delta already pushed (0 when the field is silent)
 */
function applyFaithChannel(s, channel, contributors) {
  const lift = faithChannelLift(pietyLocalAmp(s).field, channel);
  if (lift === 0) return 0;
  const variable = FAITH_CHANNEL_BINDINGS[channel];
  const label = /** @type {Record<string, string>} */ (VARIABLE_LABEL)[variable] || variable;
  push(
    contributors,
    `faith.field.${channel}`,
    lift > 0 ? 'divine_boon' : 'divine_bane',
    lift,
    `The gods' ${lift > 0 ? 'blessing' : 'blight'} falls on ${channel.replace(/_/g, ' ')}, and ${label.toLowerCase()} ${lift > 0 ? 'strengthens' : 'weakens'} with it.`,
  );
  return lift;
}

// ── Local typedefs ───────────────────────────────────────────────────────

/** @typedef {import('./settlement.schema.js').FactionProfile} FactionProfile */
/** @typedef {import('./supplyChainState.js').DerivedSupplyChainState} DerivedSupplyChainState */
/** @typedef {import('./settlement.schema.js').NpcProfile} NpcProfile */
/** @typedef {import('./activeConditions.js').ActiveCondition} ActiveCondition */

/**
 * The 5-band vocabulary (see CAUSAL_BANDS below).
 * @typedef {'surplus'|'adequate'|'strained'|'critical'|'collapsed'} CausalBand
 */

/**
 * An embedded primary-deity snapshot (the embed-on-assign bridge). Self-contained
 * so the derivers never touch customContent. `rankAxis` (major/minor/cult) drives
 * religious_authority; `lawAxis` (lawful/chaotic) drives law_order. A legacy
 * 3-axis deity carries no lawAxis ⇒ dormant law term.
 * @typedef {Object} PrimaryDeitySnapshot
 * @property {string} [rankAxis]
 * @property {string} [lawAxis]
 * @property {string} [name]
 * @property {string} [_deityRef]
 */

/**
 * Settlement shape as the derivers actually read it — the legacy generator
 * fields this substrate consumes. (CanonicalSettlement in
 * settlement.schema.js does not yet declare these generator-era fields;
 * see crossFileNeeds.)
 * @typedef {Object} CausalSettlementSource
 * @property {number | {total?: number} | null} [population]
 * @property {{monsterThreat?: string, tradeRouteAccess?: string, magicLevel?: string,
 *             priorityMagic?: number, magicExists?: boolean, government?: unknown,
 *             primaryDeitySnapshot?: PrimaryDeitySnapshot | null}} [config]
 * @property {string} [tradeRouteAccess]
 * @property {string} [magicLevel]
 * @property {unknown} [stressors]
 * @property {unknown} [stress]
 * @property {unknown} [stresses]
 * @property {{governingName?: string, government?: unknown, publicLegitimacy?: {score?: unknown, label?: unknown} | number | null}} [powerStructure]
 * @property {import('./defenseLedger.js').DefenseLedgerSource['defenseProfile'] & {hasWalls?: boolean} | null} [defenseProfile]
 * @property {{prosperity?: unknown, economicComplexity?: unknown,
 *             safetyProfile?: {blackMarketCapture?: number},
 *             activeChains?: import('./supplyChainState.js').LegacyChain[]}} [economicState]
 * @property {{blackMarketCapture?: number}} [safetyProfile]
 * @property {unknown[]} [institutions]
 */

/**
 * One derived substrate variable with its trace.
 * @typedef {Object} SystemVariable
 * @property {string} variable
 * @property {number} score
 * @property {CausalBand} band
 * @property {CausalContributor[]} contributors
 */

/**
 * Result of a per-variable deriver, before finalization.
 * @typedef {{score: number, contributors: CausalContributor[]}} DeriverResult
 */

/**
 * The full derived substrate.
 * @typedef {Object} CausalState
 * @property {Record<string, SystemVariable>} variables
 * @property {Record<string, CausalBand>} bands
 * @property {Record<string, number>} scores
 * @property {Record<CausalBand, string[]>} summary
 */

/**
 * One entry of the compareCausalState() delta list.
 * @typedef {Object} CausalStateDelta
 * @property {string} variable
 * @property {number} before
 * @property {number} after
 * @property {number} change
 * @property {CausalBand} bandBefore
 * @property {CausalBand} bandAfter
 * @property {'higher_is_better'|'lower_is_better'} polarity
 * @property {string} explanation
 */

// ── Per-settlement derivation memo ───────────────────────────────────────
//
// deriveCausalState runs all 16 derivers against the SAME settlement object, and
// they collectively re-derive deriveAllActiveConditions / deriveAllFactionProfiles
// many times per call — each walking the full roster from scratch. Both depend
// SOLELY on the settlement object, so a WeakMap keyed on the settlement IDENTITY
// yields correct HITS within one deriveCausalState call and correct MISSES when
// the settlement actually changes (copy-on-write ⇒ a changed settlement is a NEW
// object reference). Byte-identical to re-deriving — the cached arrays are READ-
// ONLY at every call site (for-of / find / filter / map, never mutated) — and the
// WeakMap lets entries be GC'd once the settlement object is unreferenced.

/** @type {WeakMap<object, ActiveCondition[]>} */
const activeConditionsMemo = new WeakMap();
/** @type {WeakMap<object, ReturnType<typeof deriveAllFactionProfiles>>} */
const factionProfilesMemo = new WeakMap();

/**
 * Memoized deriveAllActiveConditions, keyed on the settlement identity.
 * Byte-identical to calling deriveAllActiveConditions(s) directly.
 * @param {CausalSettlementSource | null | undefined} s
 * @returns {ActiveCondition[]}
 */
function cachedActiveConditions(s) {
  if (!s || typeof s !== 'object') return deriveAllActiveConditions(s);
  const hit = activeConditionsMemo.get(s);
  if (hit) return hit;
  const derived = deriveAllActiveConditions(s);
  activeConditionsMemo.set(s, derived);
  return derived;
}

/**
 * Memoized deriveAllFactionProfiles, keyed on the settlement identity.
 * Byte-identical to calling deriveAllFactionProfiles(s) directly.
 * @param {CausalSettlementSource | null | undefined} s
 * @returns {ReturnType<typeof deriveAllFactionProfiles>}
 */
function cachedFactionProfiles(s) {
  if (!s || typeof s !== 'object') return deriveAllFactionProfiles(s);
  const hit = factionProfilesMemo.get(s);
  if (hit) return hit;
  const derived = deriveAllFactionProfiles(s);
  factionProfilesMemo.set(s, derived);
  return derived;
}

// ── Condition polarity + wall detection ──────────────────────────────────

// Recovery conditions are LIFTS, not pressures: siege_lifted AND its documented
// polarity clone occupation_lifted (a liberation) both RAISE the systems they
// declare. Sourced from the war-layer archetype catalog so a new recovery
// archetype lands here without re-typing the strings.
// W-LIFECYCLE: steading_tributary is the parent's bounded satellite read — a lift
// (severity-capped at the lazy kernel; planted fully-specified, no catalog template).
const LIFT_ARCHETYPES = new Set([...WAR_RECOVERY_CONDITIONS, ...UPSWING_LIFT_CONDITIONS, 'steading_tributary']);

/** +1 for a recovery/lift condition, -1 for a pressure. @param {ActiveCondition} cond */
function conditionDirection(cond) {
  return LIFT_ARCHETYPES.has(cond?.archetype) ? +1 : -1;
}

/**
 * THE single active-condition scan — the one implementation of the
 * affectedSystems join every deriver used to hand-roll. The polarity bug class
 * (a recovery lift read as a pressure) appeared independently in THREE
 * hand-written copies (food, trade, ruling_authority) before this existed; a
 * deriver that calls this cannot re-create it. causalStateConditionScan.test.js
 * pins that no deriver hand-rolls the join outside this helper.
 *
 * Modes:
 *   'signed' — conditionDirection() signs severity*scale: lifts RAISE the
 *              variable, pressures LOWER it. labels/tails are [positive, negative].
 *   'drain'  — pressure-only: always subtracts (labor, healing, housing…).
 *   'gain'   — pressure RAISES the variable (criminal_opportunity, the
 *              religious-pressure amplifier).
 * Zero-magnitude conditions are skipped uniformly (no phantom zero-delta
 * contributor entries — the old copies disagreed on this).
 *
 * @param {CausalSettlementSource} s
 * @param {CausalContributor[]} contributors
 * @param {string} system  affectedSystems key (must be a SYSTEM_VARIABLES entry)
 * @param {{ scale: number, mode?: 'signed'|'drain'|'gain',
 *           effect: string|[string,string], tail: string|[string,string],
 *           special?: (cond: ActiveCondition) => number|null, ownsArchetype?: string }} spec
 * @returns {number} total score delta applied by this scan
 */
function applyConditions(s, contributors, system, spec) {
  const { scale, mode = 'signed', effect, tail, special = null, ownsArchetype = null } = spec;
  let total = 0;
  for (const cond of cachedActiveConditions(s)) {
    if (special) {
      const consumed = special(cond);
      if (consumed != null) { total += consumed; continue; }
    }
    if (ownsArchetype && cond.archetype === ownsArchetype) continue;
    if (!cond.affectedSystems.includes(system)) continue;
    const base = Math.round(cond.severity * scale);
    if (base === 0) continue;
    if (mode === 'signed') {
      const direction = conditionDirection(cond);
      const magnitude = base * direction;
      const positive = direction > 0;
      total += magnitude;
      push(contributors, cond.id, positive ? effect[0] : effect[1], magnitude,
        `${cond.label} ${positive ? tail[0] : tail[1]}`);
    } else {
      const magnitude = mode === 'gain' ? base : -base;
      total += magnitude;
      push(contributors, cond.id, /** @type {string} */ (effect), magnitude, `${cond.label} ${tail}`);
    }
  }
  return total;
}

/**
 * True when the defense profile carries REAL walls — an explicit hasWalls flag,
 * a non-empty classified walls group (defenseGenerator's institutions.walls), or
 * a legacy non-empty walls descriptor. Deliberately reads the DATA, never a
 * regex over JSON.stringify: the profile always contains the literal key
 * "walls" (even as walls: []), so a stringify match granted every settlement
 * the walled bonus whether or not a single wall stood.
 * @param {{ hasWalls?: unknown, walls?: unknown, institutions?: { walls?: unknown } } | null | undefined} def
 * @returns {boolean}
 */
export function defenseProfileHasWalls(def) {
  if (!def || typeof def !== 'object') return false;
  if (def.hasWalls === true) return true;
  for (const walls of [def.walls, def.institutions?.walls]) {
    if (Array.isArray(walls)) { if (walls.length > 0) return true; continue; }
    if (typeof walls === 'string' && walls.trim() !== '') return true;
    if (walls && typeof walls === 'object' && Object.keys(walls).length > 0) return true;
  }
  return false;
}

// ── Canonical catalog ────────────────────────────────────────────────────

/**
 * The 14 canonical system variables per the roadmap. Frozen so the
 * shape of the substrate is stable; consumers can rely on iterating
 * this array to cover every dimension.
 */
export const SYSTEM_VARIABLES = Object.freeze([
  'food_security',
  'labor_capacity',
  'public_legitimacy',
  'ruling_authority',
  'faction_power',
  'trade_connectivity',
  'healing_capacity',
  'defense_readiness',
  'criminal_opportunity',
  'religious_authority',
  'housing_pressure',
  'infrastructure_condition',
  'magical_stability',
  'social_trust',
  'economic_capacity',
  'law_order',
]);

/**
 * The canonical 5-band vocabulary. Per Tier 5.4 this is the
 * vocabulary user-facing surfaces (PDF / UI / AI) should display
 * instead of raw numeric scores.
 */
export const CAUSAL_BANDS = Object.freeze([
  'surplus',
  'adequate',
  'strained',
  'critical',
  'collapsed',
]);

// ── Score / band conversion ──────────────────────────────────────────────

/**
 * Map a 0..100 score to a band. Boundaries:
 *   ≥75 surplus | ≥50 adequate | ≥30 strained | ≥15 critical | else collapsed
 *
 * 50 is the neutral / no-information score and lands in 'adequate' —
 * the substrate is default-optimistic; surfaces only flag pressure
 * when there's evidence for it.
 *
 * @param {unknown} score
 * @returns {CausalBand}
 */
export function causalBand(score) {
  const s = typeof score === 'number' ? Math.max(0, Math.min(100, score)) : 50;
  if (s >= 75) return 'surplus';
  if (s >= 50) return 'adequate';
  if (s >= 30) return 'strained';
  if (s >= 15) return 'critical';
  return 'collapsed';
}

/**
 * Round-trip: band → numeric center.
 * @param {string} band
 * @returns {number}
 */
export function defaultScoreForCausalBand(band) {
  switch (band) {
    case 'surplus':    return 85;
    case 'adequate':   return 62;
    case 'strained':   return 40;
    case 'critical':   return 22;
    default:           return 7;   // collapsed
  }
}

// ── Contributor helper ───────────────────────────────────────────────────

/**
 * @typedef {Object} CausalContributor
 * @property {string} source   — Stable id of the input ('chain.food_security.x',
 *                                'condition.plague.y', 'faction.merchant_guilds').
 * @property {string} effect   — Short tag ('stable', 'strained', 'pressure', 'lift', ...).
 * @property {number} delta    — Signed integer added to the variable's score.
 * @property {string} reason   — Human-readable explanation.
 */

/**
 * @param {CausalContributor[]} contributors
 * @param {string} source
 * @param {string} effect
 * @param {number} delta
 * @param {string} reason
 * @returns {void}
 */
function push(contributors, source, effect, delta, reason) {
  contributors.push({ source, effect, delta, reason });
}

// ── Population helper ────────────────────────────────────────────────────

/**
 * @param {CausalSettlementSource | null | undefined} settlement
 * @returns {number}
 */
function populationOf(settlement) {
  const pop = settlement?.population;
  if (typeof pop === 'number') return pop;
  if (pop && typeof pop === 'object' && typeof pop.total === 'number') return pop.total;
  return 0;
}

// ── Per-variable derivations ─────────────────────────────────────────────
//
// Every deriver takes the settlement and returns:
//   { score: number, contributors: CausalContributor[] }
// The composer finalizes by clamping the score to 0..100 and adding
// the band + the variable name.
//
// Each deriver starts from a neutral 50 baseline and adjusts via
// structured push() calls so the contributors list is the trace of
// exactly how the score got to its final value.

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveFoodSecurity(s) {
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  // ⛔ THE BALANCE AND THE RESERVES, NOT A SUM OF CHAINS (GS-3a, ODQ §934.101). This score
  // used to be 50 plus the SUM of the food chains' statuses: each extra shaky chain cost 8,
  // reserves and imports never counted, and the best-stocked tier read the worst (metropolis
  // 30.2 on the 1000-town sample, 15 months in store). The pulse's food pressure reads this
  // score, so the simulation pushed famine hardest on the best-provisioned towns. It now reads
  // the conserved ledger: the balance after imports and magic, the months in store, famine;
  // the chains move it as a MEAN (each weighted 1/n), so diversifying never lowers it.
  const food = foodLedger(s);
  if (food.present) {
    const net = Math.max(-50, Math.min(50, food.surplusPct - food.deficitPct));
    const balance = Math.round((net * 3) / 5); // three points of score for every five of balance
    if (balance > 0) {
      score += balance; push(contributors, 'economicState.foodSecurity', 'surplus', balance, `${food.surplusPct}% grain surplus.`);
    } else if (balance < 0) {
      score += balance; push(contributors, 'economicState.foodSecurity', 'deficit', balance, `${food.deficitPct}% food deficit.`);
    }
    const reserves = Math.round((Math.min(food.storageMonths, 12) * 3) / 2); // a point and a half per month, a year at most
    if (reserves > 0) {
      score += reserves; push(contributors, 'economicState.foodSecurity.storageMonths', 'reserves', reserves, `${food.storageMonths} months of food in store.`);
    }
    // Famine is the food record's band (FOOD-1, foodBalance.js :: deriveFoodRecord); a save
    // older than the record carries only the flag.
    const fsRead = /** @type {{ hasFamine?: boolean, foodRecord?: { band?: string } } | null | undefined} */ (
      /** @type {{ economicState?: { foodSecurity?: unknown } | null }} */ (s)?.economicState?.foodSecurity);
    if (fsRead?.foodRecord ? fsRead.foodRecord.band === 'famine' : fsRead?.hasFamine) {
      score -= 20; push(contributors, 'economicState.foodSecurity.foodRecord', 'famine', -20, 'Famine grips the settlement.');
    }
  }

  // Supply chain stability for the food_security need, as a mean modifier.
  /** @type {DerivedSupplyChainState[]} */
  const chains = deriveAllSupplyChainStates(s);
  const foodChains = chains.filter(c => c.needKey === 'food_security');
  for (const c of foodChains) {
    const d = c.status === 'stable' ? 8
      : c.status === 'strained' || c.status === 'substituted' ? -8
        : c.status === 'scarce' ? -15
          : c.status === 'blocked' || c.status === 'captured' ? -20
            : c.status === 'collapsing' ? -28 : 0;
    if (!d) continue;
    const share = Math.round(d / foodChains.length);
    if (!share) continue;
    score += share;
    push(contributors, c.id, c.status, share,
      c.status === 'stable' ? `${c.name} runs normally.`
        : c.status === 'scarce' ? `${c.name} produces below normal.`
          : `${c.name} is ${c.status}.`);
  }

  score += applyConditions(s, contributors, 'food_security', {
    scale: 20, effect: ['lift', 'pressure'], tail: ['restores food security.', 'taxes food security.'],
  });

  // W-FAITH F4c — the `harvest` channel. 0 (no contributor) on every world today.
  score += applyFaithChannel(s, 'harvest', contributors);

  return { score, contributors };
}

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveLaborCapacity(s) {
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  // Population scaling
  const pop = populationOf(s);
  if (pop >= TIER_STAMP_CUTS.city) { score += 10; push(contributors, 'population', 'broad', +10, `${pop} people give the place plenty of hands for its work.`); }
  else if (pop >= TIER_STAMP_CUTS.town) { score += 5; push(contributors, 'population', 'adequate', +5, `Population ${pop} carries enough hands.`); }
  else if (pop > 0 && pop < TIER_STAMP_CUTS.village) { score -= 5; push(contributors, 'population', 'thin', -5, `Population ${pop} leaves little slack.`); }

  score += applyConditions(s, contributors, 'labor_capacity', {
    scale: 20, mode: 'drain', effect: 'pressure', tail: 'reduces available labour.',
  });

  return { score, contributors };
}

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function derivePublicLegitimacy(s) {
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  // Read the conserved legitimacy quantity via the governance ledger. This lens IS
  // legitimacy, so it uses the score verbatim (other lenses weight it differently).
  const gov = governanceLedger(s);
  if (gov.present) {
    score = gov.legitimacyScore;
    push(contributors, 'powerStructure.publicLegitimacy', gov.legitimacyLabel || 'measured', 0,
      `Governing legitimacy score: ${gov.legitimacyScore} (${gov.legitimacyLabel || 'unbanded'}).`);
  }

  score += applyConditions(s, contributors, 'public_legitimacy', {
    scale: 15, effect: ['lift', 'pressure'], tail: ['lifts public legitimacy.', 'erodes public legitimacy.'],
  });

  // A monster-plagued region indicts the crown only when the garrison
  // visibly cannot answer it — plagued threat over a weak measured defense
  // reads as "the crown cannot protect us." Small and conservative; a strong
  // garrison under the same threat pays nothing (protection delivered).
  if (s.config?.monsterThreat === 'plagued') {
    const led = defenseLedger(s);
    if (led.present && led.readinessScore < 40) {
      score -= 6;
      push(contributors, 'config.monsterThreat', 'unprotected', -6,
        'Monsters plague the region, and its defences are too weak to answer them. The crown cannot protect its people.');
    }
  }

  return { score, contributors };
}

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveRulingAuthority(s) {
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  // Combination of governing legitimacy + governing faction power. Legitimacy via the
  // conserved governance ledger; this lens weights it 0.5.
  const gov = governanceLedger(s);
  if (gov.present) {
    const c = Math.round((gov.legitimacyScore - 50) * 0.5);
    if (c !== 0) {
      score += c;
      push(contributors, 'powerStructure.publicLegitimacy', gov.legitimacyLabel || 'measured', c,
        `Governing legitimacy ${gov.legitimacyScore} contributes ${c >= 0 ? '+' : ''}${c}.`);
    }
  }

  // Identify the governing faction's power. Match the SAME way the precedent
  // does (timeProgression.js:194/195, factionProfile.js legitimacyFor):
  // governingName is the governing roster faction's EXACT name, so an exact
  // case-insensitive equality against the profile's name is the correct join.
  // The old `lower.includes(firstToken)` matched any faction sharing a leading
  // token — e.g. a "Merchant League" government wrongly drew its authority from
  // a "Merchant Guilds" faction. A whole-word startsWith is kept as a narrow
  // fallback ONLY when no exact name matches, so legacy rosters whose
  // governingName carries a trailing qualifier (e.g. "Merchant Guilds Council"
  // vs a "Merchant Guilds" faction) still resolve — but it is anchored on a
  // word boundary so it can never re-introduce the substring misroute.
  const profiles = cachedFactionProfiles(s);
  const governingName = s.powerStructure?.governingName || '';
  if (governingName && profiles.length) {
    const lower = governingName.toLowerCase();
    let govFaction = profiles.find(p => p.name && p.name.toLowerCase() === lower);
    if (!govFaction) {
      govFaction = profiles.find(p => {
        if (!p.name) return false;
        const pn = p.name.toLowerCase();
        // Whole-word startsWith: governingName begins with the faction name
        // followed by a word boundary (or is exactly it), never mid-token.
        return lower === pn || lower.startsWith(`${pn} `);
      });
    }
    if (govFaction && typeof govFaction.power === 'number') {
      const c = Math.round((govFaction.power - 30) * 0.5);
      if (c !== 0) {
        score += c;
        push(contributors, govFaction.id, 'governing_power', c, `${govFaction.name} commands power ${govFaction.power}.`);
      }
    }
  }

  // Conditions that DECLARE ruling_authority (lift rebuilds, pressure cripples).
  score += applyConditions(s, contributors, 'ruling_authority', {
    scale: 18, effect: ['restored', 'undermined'], tail: ['rebuilds the ability to govern.', 'cripples the ability to govern.'],
  });

  return { score, contributors };
}

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveFactionPower(s) {
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  // Healthy faction system = balance with a clear governing center.
  // We use the power-share spread among profiles.
  const profiles = cachedFactionProfiles(s);
  if (profiles.length === 0) {
    return { score: 50, contributors: [{ source: 'powerStructure', effect: 'neutral', delta: 0, reason: 'No powers to weigh.' }] };
  }
  const powers = profiles.map(p => p.power || 0);
  const total = powers.reduce((a, b) => a + b, 0);
  const top = Math.max(...powers);
  const dominantShare = total > 0 ? top / total : 0;

  if (dominantShare >= 0.55) {
    score += 8;
    push(contributors, 'powerStructure.factions', 'concentrated', +8,
      'The strongest power holds more than half of all the influence here.');
  } else if (dominantShare <= 0.30) {
    score -= 8;
    push(contributors, 'powerStructure.factions', 'fractured', -8,
      'No power clearly leads; the strongest holds less than a third of the influence here.');
  }

  score += applyConditions(s, contributors, 'faction_power', {
    scale: 15, mode: 'drain', effect: 'destabilized', tail: 'unsettles the balance between the powers.',
  });

  return { score, contributors };
}

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveTradeConnectivity(s) {
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  // Trade access from generator config. Canonical semantics map EVERY emitted
  // value (road/river/crossroads/port/coastal/isolated) and the legacy
  // major/minor/standard/none into a tier + score — so river/crossroads/port no
  // longer fall through to a neutral 0 (the bug this fixed).
  const trade = s.config?.tradeRouteAccess || s.tradeRouteAccess;
  const tradeSem = tradeRouteSemantics(trade);
  if (tradeSem.connectivity !== 0) {
    score += tradeSem.connectivity;
    push(contributors, 'config.tradeRouteAccess', tradeSem.tier, tradeSem.connectivity,
      tradeSem.isolated ? 'No trade route reaches the settlement.'
        : tradeSem.tier === 'major' ? `Settlement sits on a major trade route (${trade}).`
        : `Settlement has ${trade} trade access.`);
  }

  // Trade supply chains. The real need-group key is 'trade_entrepot'
  // (supplyChainData.js) — the old 'trade' filter matched nothing, so
  // trade chains never fed connectivity at all (Cohesion Wave 5 #2).
  /** @type {DerivedSupplyChainState[]} */
  const chains = deriveAllSupplyChainStates(s);
  const tradeChains = chains.filter(c => c.needKey === 'trade_entrepot');
  for (const c of tradeChains) {
    if (c.status === 'stable') { score += 5; push(contributors, c.id, 'stable', +5, `${c.name} runs normally.`); }
    // @ts-ignore -- redundant guard (the else-branch already excludes 'stable'); kept byte-identical for the golden master.
    else if (c.status !== 'stable') {
      const m = c.status === 'blocked' || c.status === 'collapsing' ? -18 : -8;
      score += m;
      push(contributors, c.id, c.status, m, `${c.name} is ${c.status}.`);
    }
  }

  // A lifted siege/occupation REOPENS routes (lift restores, pressure cuts).
  score += applyConditions(s, contributors, 'trade_connectivity', {
    scale: 18, effect: ['restored', 'cut'], tail: ['reopens trade flows.', 'disrupts trade flows.'],
  });

  // W-FAITH F4c — the `trade` channel. 0 (no contributor) on every world today.
  score += applyFaithChannel(s, 'trade', contributors);

  return { score, contributors };
}

// economic_capacity — live war-affordability / economic slack. prosperity +
// economicComplexity are generation-frozen, so they seed the BASELINE; active
// conditions (war_drain / vassal_extraction / market_shock / occupation
// extraction) move it live. This — NOT the frozen prosperity string and NOT
// trade_connectivity — is what the war homeostasis loop and the trade-war
// contest read. (See docs/GEOPOLITICAL_WAR_LAYER.md.)
const PROSPERITY_BASE = Object.freeze({
  impoverished: 22, subsistence: 28, struggling: 30, poor: 38, modest: 46,
  moderate: 50, comfortable: 62, prosperous: 74, wealthy: 86, thriving: 88,
});
/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveEconomicCapacity(s) {
  /** @type {CausalContributor[]} */
  const contributors = [];
  const eco = s.economicState;
  const prosperity = String(eco?.prosperity || '').trim();
  const base = /** @type {Record<string, number>} */ (PROSPERITY_BASE)[prosperity.toLowerCase()] ?? 50;
  let score = base;
  push(contributors, 'economicState.prosperity', prosperity || 'unknown', base - 50,
    prosperity ? `Prosperity is ${prosperity}.` : 'Prosperity unrecorded: neutral baseline.');

  // Diversified economies absorb shocks; concentrated/specialized ones are brittle.
  const complexity = String(eco?.economicComplexity || '').toLowerCase();
  if (/diversified/.test(complexity)) {
    score += 6; push(contributors, 'economicState.economicComplexity', 'diversified', +6, 'A diversified economy is resilient.');
  } else if (/concentrated|specialized/.test(complexity)) {
    score -= 6; push(contributors, 'economicState.economicComplexity', 'concentrated', -6, 'A concentrated economy is brittle.');
  }

  // Active conditions move economic capacity live — the war-layer seam.
  // war_spoils is the INVERSE of war_drain/war_exhaustion: the CAPPED benefit a
  // stabilized occupation yields RELIEVES the occupier's war economy rather than
  // draining it — the ONLY economic-capacity condition with a POSITIVE magnitude.
  // The occupation layer HARD-CAPS its severity (anti-snowball), and it rides a
  // lighter scale than the drain (war is never free): occupations soften, never
  // erase, the cost of campaigning. Consumed by the `special` seam BEFORE the
  // affectedSystems filter, preserving the original in-loop interleave order.
  score += applyConditions(s, contributors, 'economic_capacity', {
    scale: 18, mode: 'drain', effect: 'drain', tail: 'drains the war economy.',
    ownsArchetype: 'war_spoils',
    special: (cond) => {
      if (cond.archetype !== 'war_spoils') return null;
      const magnitude = Math.round(cond.severity * 12);
      if (magnitude !== 0) push(contributors, cond.id, 'spoils', +magnitude, `${cond.label} keeps the war economy going.`);
      return magnitude;
    },
  });

  // W-FAITH F4c — the `craft` channel. 0 (no contributor) on every world today.
  score += applyFaithChannel(s, 'craft', contributors);

  return { score, contributors };
}

// law_order — how lawful / ordered the settlement is. Higher = a strong rule of
// law (courts, watch, an authoritative government, low corruption); lower = an
// anarchic / lawless settlement where crime and corruption run the streets. The
// 16th SYSTEM_VARIABLE, added the same way economic_capacity was — purely
// ADDITIVE: it reads only signals other derivers already read (governance
// ledger, defense ledger's internal-order score, the safetyProfile crime
// signals, the criminal faction, and the institution roster), so the existing
// 15 scores are byte-identical. The lawful/chaotic deity axis couples INTO this.
//
// Government archetypes that concentrate authority (autocracy, military rule,
// theocracy, monarchy/lordship) lift law_order; anarchic / weakly-governed forms
// (communes, free cities, peasant/frontier governance) lower it. A government
// string absent from BOTH lists contributes nothing.
// The two patterns live in seat/formPatterns.js (POINT 124b R8: one home with the writer of a renamed seat's stored form), read
// through orderOfLabel; a renamed governing power answers by its stored `kind.form.order` first.
// (Law-and-order institution classification lives in domain/institutionClassify.js
// as the id-first, rename-proof institutionIsLawOrder — used below.)

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveLawOrder(s) {
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  // Governing legitimacy: a legitimate order can enforce its law; a contested
  // one cannot. Weighted 0.4 (lighter than ruling_authority's 0.5 — legitimacy
  // is necessary but not sufficient for order). Reads the conserved quantity.
  const gov = governanceLedger(s);
  if (gov.present) {
    const c = Math.round((gov.legitimacyScore - 50) * 0.4);
    if (c !== 0) {
      score += c;
      push(contributors, 'powerStructure.publicLegitimacy', gov.legitimacyLabel || 'measured', c,
        `${c > 0 ? 'People accept the government' : 'People doubt the government'}${gov.legitimacyLabel ? ` (${gov.legitimacyLabel.toLowerCase()})` : ''}, so its laws are ${c > 0 ? 'kept' : 'kept loosely'}.`);
    }
  }

  // Government archetype — authoritarian/lawful forms enforce order; anarchic
  // forms cede it. Read the persisted government TYPE string (powerGenerator
  // returns it on powerStructure.government).
  const governmentLabel = String(s?.powerStructure?.government || s?.config?.government || '');
  // R8 (READER 124b; the chair's ruling (3), 20:17 UTC on 2026-11-29): the stored verdict of the old label, else the label's
  const order = seatFormOf(s, governingFactionOf(/** @type {Parameters<typeof governingFactionOf>[0]} */ (s)))?.order ?? orderOfLabel(governmentLabel);
  if (governmentLabel) {
    if (order === 'lawful') {
      score += 8;
      push(contributors, 'powerStructure.government', 'authoritarian', +8,
        `${governmentLabel} concentrates authority and enforces order.`);
    } else if (order === 'anarchic') {
      score -= 8;
      push(contributors, 'powerStructure.government', 'anarchic', -8,
        `${governmentLabel} disperses authority, leaving order loosely held.`);
    }
  }

  // Internal security / public order — the defense ledger's `internal` score is
  // exactly "internal security / public order", so it is the most direct order
  // signal we have. Weighted 0.4 off its 50 baseline.
  const led = defenseLedger(s);
  if (led.present) {
    const c = Math.round((led.internal - 50) * 0.4);
    if (c !== 0) {
      score += c;
      push(contributors, 'defenseProfile.scores.internal', 'public_order', c,
        `Order in the streets is ${c > 0 ? 'well' : 'poorly'} kept.`);
    }
  }

  // Law/order institutions — courts, the watch, magistrates, gaols give the law
  // teeth. Id-first (rename-proof) via institutionClassify; a DM-renamed-but-stamped
  // court still counts. id-match === the old name rule for the current corpus.
  // LIVE roster only — a calamity-razed court/gaol/watch upholds no law (ruin-filter class).
  const institutions = liveInstitutions(s);
  const lawCount = institutions.filter(i => institutionIsLawOrder(/** @type {{ catalogId?: string, name?: string }} */ (i))).length;
  if (lawCount >= 2) {
    score += 10; push(contributors, 'institutions', 'broad', +10, `${lawCount} offices of the law keep order here.`);
  } else if (lawCount === 1) {
    score += 5; push(contributors, 'institutions', 'limited', +5, 'One office of the law keeps the peace here.');
  } else if (institutions.length > 0) {
    score -= 6; push(contributors, 'institutions', 'absent', -6, 'There is no court and no watch; neighbours keep order among themselves.');
  }

  // Criminal / corruption signals erode the rule of law. Black-market capture is
  // a direct measure of how much crime has displaced lawful commerce; a powerful
  // criminal faction means the streets answer to it, not the law.
  const safety = s?.economicState?.safetyProfile || s?.safetyProfile;
  if (safety && typeof safety.blackMarketCapture === 'number' && safety.blackMarketCapture > 0) {
    const c = Math.round(safety.blackMarketCapture * 0.3);
    if (c !== 0) {
      score -= c;
      push(contributors, 'safetyProfile.blackMarketCapture', 'crime', -c,
        'The black market has taken trade from lawful dealers, and the law is weaker for it.');
    }
  }
  const profiles = cachedFactionProfiles(s);
  const criminal = profiles.find(p => p.archetype === 'criminal');
  if (criminal && typeof criminal.power === 'number' && criminal.power > 30) {
    const c = Math.round((criminal.power - 30) * 0.35);
    if (c !== 0) {
      score -= c;
      push(contributors, criminal.id, 'criminal_power', -c, `${criminal.name} is strong enough to rival the law.`);
    }
  }

  // Active conditions move law_order live (the war/religion-layer seam, mirroring
  // deriveEconomicCapacity). corruption_exposed / unrest / occupation-style
  // archetypes that declare law_order press here; signed by the condition's
  // status. [domain-top-state-2] succession_void residual conditions now DECLARE
  // law_order (its stale →criminal_opportunity alias was dropped), so this scan is
  // live for lawless-interregnum settlements; a condition that does NOT declare
  // law_order is still ignored (byte-identical for every other settlement).
  score += applyConditions(s, contributors, 'law_order', {
    scale: 15, effect: ['restored', 'eroded'], tail: ['restores the rule of law.', 'erodes the rule of law.'],
  });

  // Deity term — DORMANT until assigned, exactly like the deity term in
  // deriveReligiousAuthority. Only a settlement with an embedded
  // primaryDeitySnapshot whose lawAxis is lawful/chaotic reads this; a deity-free
  // settlement, a legacy 3-axis deity (no lawAxis ⇒ dir 0), and a law-NEUTRAL
  // deity all see NONE of it ⇒ byte-identical. A lawful patron RAISES order; a
  // chaotic patron LOWERS it. This is the law-axis lever; the good/evil axis
  // touches corruption onset/exposure through a SEPARATE path (corruption.js), so
  // the two never double-count.
  const lawDir = deityLawDirection(s?.config?.primaryDeitySnapshot);
  if (lawDir !== 0) {
    // Site #9 (a LAW-derived site): piety amplifies the law swing, dampened on the
    // LAW channel by an opposed runner-up (megaphoneLaw) — the orderly rival muting
    // a chaotic patron's erosion, or the chaotic rival muting a lawful patron's
    // grip, per the per-axis opposed-runner-up rule. amp = 1.0 (no record) ⇒
    // Math.round(±swing) = the original integer lift, suffix omitted ⇒ byte-identical.
    const { localMult, megaphoneLaw } = pietyLocalAmp(s);
    const amp = localMult * megaphoneLaw;
    const lift = Math.round(lawDir * DEITY_LAW_TUNING.lawOrderSwing * amp);
    score += lift;
    const deity = s.config?.primaryDeitySnapshot;
    push(contributors, deity?._deityRef || 'primaryDeity', lawDir > 0 ? 'lawful_patron' : 'chaotic_patron', lift,
      `${deity?.name || 'The patron deity'} (${deity?.lawAxis}) ${lawDir > 0
        ? 'stands behind the law'
        : 'turns a blind eye to crime and corruption'}.`);
  }

  // W-FAITH F4c — the `order` channel, and it deliberately SITS BESIDE the law-axis term
  // above rather than replacing or modulating it. They are different authored facts about
  // a god: the term above reads its `lawAxis` (what kind of god it IS), this reads its
  // authored `boon`/`bane` (what it DOES for this town). A lawful god that also blesses
  // order legitimately does both, exactly as a lawful god that blesses harvest does one
  // of each. That is coexistence, not the §851 double-count, which was about ONE intent
  // reaching one quantity by two routes — and it is recorded here because "two deity
  // terms on one variable" is the shape that ought to make a reader stop.
  //
  // ⚠ The two are also amplified DIFFERENTLY, on purpose: the law term multiplies by
  // `pietyLocalAmp` because `deityLawDirection` has never met piety, while the channel
  // term arrives with the full composite already folded in by `faithFieldOf`. See
  // `faithChannelLift` — re-amplifying here would square the multiplier.
  score += applyFaithChannel(s, 'order', contributors);

  return { score, contributors };
}

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveHealingCapacity(s) {
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  // Institutions whose names suggest healing capacity (canonical classifier via healingLedger).
  // Offered CARE services rescue the harsh "absent" penalty (informal care; P3.3b Stage 4b):
  // a town providing wound care / medical care / relief is not "no healing", just not robust.
  // ⚠ `careServices`, not `services` — the burial tier ladder had made the rescue near-
  // universal and this deriver's -10 branch UNREACHABLE (0 of 1,680 measured settlements).
  // A graveyard is not informal care (§782.4 E-RES-11, cured in T7/UNITS).
  const heal = healingLedger(/** @type {import('./healingLedger.js').HealingSettlementView} */ (s));
  const healers = heal.healerCount;
  if (healers >= 3) {
    score += 12; push(contributors, 'institutions', 'broad', +12, `${healers} healing-capable institutions present.`);
  } else if (healers >= 1) {
    score += 6; push(contributors, 'institutions', 'limited', +6, `${healers} healing-capable institution(s).`);
  } else if (heal.careServices.length > 0) {
    score -= 2; push(contributors, 'availableServices.healing', 'services_only', -2, `${heal.careServices.length} kinds of healing are on offer, but no house of healing stands here.`);
  } else {
    score -= 10; push(contributors, 'institutions', 'absent', -10, 'No dedicated healing institutions found.');
  }

  score += applyConditions(s, contributors, 'healing_capacity', {
    scale: 20, mode: 'drain', effect: 'overrun', tail: 'overwhelms healing capacity.',
  });

  // W-FAITH F4c — the `healing` channel. 0 (no contributor) on every world today.
  score += applyFaithChannel(s, 'healing', contributors);

  return { score, contributors };
}

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveDefenseReadiness(s) {
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  const def = s.defenseProfile || {};
  // Read the persisted numeric readiness via the conserved defense ledger.
  const led = defenseLedger(s);
  if (led.present) {
    const c = Math.round((led.readinessScore - 50) * 0.6);
    score += c;
    push(contributors, 'defenseProfile.readiness.score', 'measured', c,
      `Defence readiness score: ${Math.round(led.readinessScore)}.`); // whole points on the page; the record may carry tenths (COHERENCE-UPKEEP-5)
  }
  // Walls present — read the classified walls DATA, not a stringify regex
  // (the profile always contains the literal key "walls", so the old regex
  // granted every settlement this bonus).
  if (defenseProfileHasWalls(def)) {
    score += 6;
    push(contributors, 'defenseProfile', 'walled', +6, 'Defensive walls in place.');
  }

  // Active conditions (lift restores, pressure strains)
  score += applyConditions(s, contributors, 'defense_readiness', {
    scale: 12, effect: ['recovering', 'strained'], tail: ['restores defence readiness.', 'taxes defence readiness.'],
  });

  // W-FAITH F4c — the `war_readiness` channel.
  //
  // ⚠⚠ THIS IS THE ONE THE §851 PRECEDENCE LAW EXISTS FOR, and it is safe HERE because
  // the collision was disarmed one car earlier, not because the two sites are far apart.
  // `war_readiness` is both a `DEITY_EFFECT_CHANNELS` key and a `DEITY_DOMAIN_PRESSURE`
  // key, so a deity authored `boon: war_readiness` would otherwise push the war bar
  // through `dispositionProfile.deityPressureOf` AND lift defense readiness here — one
  // intent counted twice. F3c landed the per-deity precedence in `supportedDomainOf`:
  // a deity carrying an authored boon or bane has its legacy `domain` arm go silent FOR
  // THAT DEITY, so the deity feeding this term is by construction not feeding that one.
  // ⭐ The two quantities also differ: `deityPressureOf` moves a war THRESHOLD, this
  // moves the readiness SCORE — but "different quantity" is an argument, and the
  // precedence law is a proof, which is why the proof landed first.
  score += applyFaithChannel(s, 'war_readiness', contributors);

  return { score, contributors };
}

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveCriminalOpportunity(s) {
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  // Direct: blackMarketCapture if available
  const safety = s.economicState?.safetyProfile || s.safetyProfile || {};
  if (typeof safety.blackMarketCapture === 'number') {
    const c = Math.round(safety.blackMarketCapture * 0.4);
    score += c;
    push(contributors, 'safetyProfile.blackMarketCapture', 'capture', c,
      `Black-market capture at ${safety.blackMarketCapture}%.`);
  }

  // Faction power: criminal factions
  const profiles = cachedFactionProfiles(s);
  const criminal = profiles.find(p => p.archetype === 'criminal');
  if (criminal && typeof criminal.power === 'number') {
    const c = Math.round((criminal.power - 20) * 0.4);
    if (c !== 0) {
      score += c;
      push(contributors, criminal.id, 'criminal_power', c, `${criminal.name} influence is ${criminal.power}.`);
    }
  }

  // Active conditions — pressure RAISES criminal opportunity (gain mode).
  score += applyConditions(s, contributors, 'criminal_opportunity', {
    scale: 15, mode: 'gain', effect: 'opening', tail: 'opens new criminal opportunities.',
  });

  return { score, contributors };
}

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveReligiousAuthority(s) {
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  const profiles = cachedFactionProfiles(s);
  const religious = profiles.find(p => p.archetype === 'religious');
  if (religious && typeof religious.power === 'number') {
    const c = Math.round((religious.power - 20) * 0.6);
    score += c;
    push(contributors, religious.id, 'religious_power', c, `${religious.name} carries power ${religious.power}.`);
  } else {
    score -= 5;
    push(contributors, 'powerStructure', 'no_religious', -5, 'No priesthood holds any power here.');
  }

  // Active conditions move religious authority live — the religion-layer seam
  // (mirrors deriveEconomicCapacity's condition scan). regional_religious_pressure
  // now declares `religious_authority`, so a regional spread presses the substrate
  // here. Filtered on the affectedSystems contract like every other deriver;
  // signed by the condition's status.
  score += applyConditions(s, contributors, 'religious_authority', {
    scale: 15, mode: 'gain', effect: 'religious_pressure', tail: 'amplifies religious authority.',
  });

  // Deity term — DORMANT until assigned. Only a settlement with an embedded
  // primaryDeitySnapshot (the embed-on-assign bridge) reads this; a deity-free
  // settlement sees NONE of it, so its score is unchanged except by the condition
  // scan above. Tier-scaled: a major god lifts more than a cult. The snapshot is
  // self-contained — we never touch customContent here. DEITY_RANK_AUTHORITY is
  // imported from the deityConstants.js leaf (the single source; deityEffects.js
  // re-exports the same object for display consumers).
  const deity = s.config?.primaryDeitySnapshot;
  const rankLift = deity ? /** @type {Record<string, number>} */ (DEITY_RANK_AUTHORITY)[String(deity.rankAxis)] : undefined;
  if (deity && rankLift != null) {
    // Site #6: a devout settlement's patron anchors authority harder — the LOCAL
    // piety amplifier (localMult) scales the rank lift, inside the score clamp.
    // localMult = 1.0 (no projected record) ⇒ Math.round(rankLift) = rankLift and
    // the suffix is omitted ⇒ byte-identical for generation / deity-free / tick-0.
    const { localMult } = pietyLocalAmp(s);
    const lift = Math.round(rankLift * localMult);
    score += lift;
    push(contributors, deity._deityRef || 'primaryDeity', 'deity_patronage', lift,
      `${deity.name || 'The patron deity'} (${deity.rankAxis}) gives the priesthood its standing.`);
  }

  return { score, contributors };
}

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveHousingPressure(s) {
  // INVERTED: high score = LOW pressure (consistent with the other vars
  // where higher = better). Variable name kept for roadmap parity.
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  const pop = populationOf(s);
  // Without a real housing dataset, use population×stressors heuristic.
  const stressors = canonStressors(s);
  // 'migration' added: /migrant/ does not substring-match 'mass_migration',
  // so the generation stress type never registered as housing pressure.
  // @ts-ignore -- canonStressors() returns Array<object>: entries are heterogeneous (string | {type} | {name}); String() handles every shape.
  const refugeeStress = stressors.find(st => /refugee|displaced|influx|migrant|migration/i.test(String(st?.type || st?.name || st)));
  if (refugeeStress) {
    score -= 18;
    push(contributors, 'stressors.refugee', 'influx', -18, 'Refugee influx strains available housing.');
  } else {
    // Wave 7: migration that arrives as a CONDITION — a regional spread or an
    // authored migration event produces regional_migration_pressure without
    // any local stressor — must still press housing, modestly (a default-
    // severity wave reads -6 against the local stressor's -18). Skipped when
    // the stressor registered above: promotion mints this same archetype from
    // that stressor, and counting both would double-penalize one crisis.
    // Filtered on the affectedSystems contract like every other deriver, so
    // the explanation/AI surfaces list exactly what the substrate charges.
    score += applyConditions(s, contributors, 'housing_pressure', {
      scale: 12, mode: 'drain', effect: 'influx', tail: 'pushes arrivals into limited housing.',
    });
  }
  if (pop >= TIER_STAMP_CUTS.city) { score -= 4; push(contributors, 'population', 'dense', -4, `Population ${pop} pushes housing demand.`); }
  return { score, contributors };
}

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveInfrastructureCondition(s) {
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  // Anchor infrastructure to the persisted defense scores via the conserved defense ledger:
  // military already folds in walls/fortification-chain health, economic folds in siege
  // logistics, so their mean is a real "built robustness" signal.
  const led = defenseLedger(s);
  if (led.present) {
    const infra = (led.military + led.economic) / 2;
    const c = Math.round((infra - 50) * 0.6);
    score += c;
    push(contributors, 'defenseProfile.scores', 'measured', c,
      `Judging by the defences and supply lines, the roads and buildings are ${c > 0 ? 'well kept' : c < 0 ? 'poorly kept' : 'in middling repair'}.`);
  } else {
    // No defense profile (un-generated / legacy) — infer from LIVE institution count
    // (ruined rows must not inflate inferred infrastructure; ruin-filter class).
    const instCount = liveInstitutions(s).length;
    if (instCount >= 15) { score += 10; push(contributors, 'institutions', 'dense', +10, `${instCount} institutions imply robust infrastructure.`); }
    else if (instCount <= 5) { score -= 6; push(contributors, 'institutions', 'thin', -6, `${instCount} institutions imply thin infrastructure.`); }
  }

  return { score, contributors };
}

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveMagicalStability(s) {
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  // Read via the conserved magic ledger (canonical band vocabulary). Behaviour-preserving:
  // an un-generated settlement keeps the old 'low' default; 'medium'/'none' stay neutral for
  // stability exactly as before, while high lifts and low limits it.
  const m = magicLedger(s);
  const band = m.present ? m.magicLevel : 'low';
  if (band === 'high') { score += 10; push(contributors, 'config.priorityMagic', 'high', +10, 'Magic is practised widely here, and that keeps it steady.'); }
  else if (band === 'low') { score -= 5; push(contributors, 'config.priorityMagic', 'low', -5, 'Little magic is practised here, so there is little to steady it when it goes wrong.'); }

  // Arcane factions present?
  const profiles = cachedFactionProfiles(s);
  const arcane = profiles.find(p => p.archetype === 'arcane');
  if (arcane) {
    score += 5;
    push(contributors, arcane.id, 'arcane_present', +5, `${arcane.name} provides arcane oversight.`);
  }

  // Active conditions that affect magical_stability (the magical_instability
  // archetype the deadzone/instability stressor family promotes to). Until this
  // scan, magical_stability was the one substrate variable no condition reached.
  score += applyConditions(s, contributors, 'magical_stability', {
    scale: 15, mode: 'drain', effect: 'destabilized', tail: 'destabilizes the local weave.',
  });

  return { score, contributors };
}

/**
 * @param {CausalSettlementSource} s
 * @returns {DeriverResult}
 */
function deriveSocialTrust(s) {
  let score = 50;
  /** @type {CausalContributor[]} */
  const contributors = [];

  // Strongly downstream of public legitimacy. Read via the conserved governance
  // ledger (like derivePublicLegitimacy / deriveRulingAuthority) so legacy saves
  // that persist a bare numeric legitimacy still move social_trust — previously
  // this lens silently ignored a collapsing government on those saves.
  const gov = governanceLedger(s);
  if (gov.present) {
    const c = Math.round((gov.legitimacyScore - 50) * 0.4);
    score += c;
    push(contributors, 'powerStructure.publicLegitimacy', 'tracks_legitimacy', c,
      `Public legitimacy ${gov.legitimacyScore} colours trust.`);
  }

  // Conditions that affect social_trust
  score += applyConditions(s, contributors, 'social_trust', {
    scale: 15, mode: 'drain', effect: 'erodes', tail: 'erodes communal trust.',
  });

  // Dominant-NPC removal stress
  // @ts-ignore -- deriveAllNpcProfiles (npcProfile.js, owned elsewhere) is still untyped; once it returns NpcProfile[] this ignore is inert.
  const dominantNpcs = deriveAllNpcProfiles(s).filter(p => p.rank === 'dominant');
  // POINT 128 U2 (PAGE-TRUTH): A CARD THAT CARRIES NO RANK IS READ FROM THE STANDING IT SHOWS. The players' record keeps
  // no `structuralRank` (publicSafe.js :: NPC_PUBLIC_KEYS), so every players' grade took the -4 below while the same page
  // printed "Standing first of …". There the rank is read from the card's own memberships, the standing the generator
  // writes the rank from (people/membership.js :: structuralStandingOf: rank 1 = head = 'dominant'). The veil is not
  // widened: a card whose house is veiled shows no membership and leads nothing. A card that carries its rank (every
  // owner's card) is read by it alone, so no owner's grade moves.
  const roster = /** @type {{ npcs?: unknown }} */ (s).npcs;
  const showsAHead = Array.isArray(roster) && roster.some((n) => !!n && typeof n === 'object' && !('structuralRank' in n)
    && normalizeNpcRank(structuralStandingOf(n).standing) === 'dominant');
  if (dominantNpcs.length === 0 && !showsAHead) {
    score -= 4;
    push(contributors, 'npcs', 'no_dominant', -4, 'No one here stands out as a leader people look to.');
  }

  return { score, contributors };
}

// ── Composer ─────────────────────────────────────────────────────────────

/** @type {Readonly<Record<string, (s: CausalSettlementSource) => DeriverResult>>} */
const DERIVERS = Object.freeze({
  food_security:           deriveFoodSecurity,
  labor_capacity:          deriveLaborCapacity,
  public_legitimacy:       derivePublicLegitimacy,
  ruling_authority:        deriveRulingAuthority,
  faction_power:           deriveFactionPower,
  trade_connectivity:      deriveTradeConnectivity,
  healing_capacity:        deriveHealingCapacity,
  defense_readiness:       deriveDefenseReadiness,
  criminal_opportunity:    deriveCriminalOpportunity,
  religious_authority:     deriveReligiousAuthority,
  housing_pressure:        deriveHousingPressure,
  infrastructure_condition: deriveInfrastructureCondition,
  magical_stability:       deriveMagicalStability,
  social_trust:            deriveSocialTrust,
  economic_capacity:       deriveEconomicCapacity,
  law_order:               deriveLawOrder,
});

/**
 * Orient a raw 0-100 variable score onto the BAND axis. The band ladder is
 * higher-is-better; a lower_is_better variable therefore walks it from the other
 * end. The single source for that flip, so finalizeVariable and every fallback
 * band computed elsewhere in this file cannot drift apart.
 * @param {string} name
 * @param {number} score
 * @returns {number}
 */
function orientCausalScore(name, score) {
  return variablePolarity(name) === 'lower_is_better' ? 100 - score : score;
}

/**
 * @param {string} name
 * @param {number} raw
 * @param {CausalContributor[]} contributors
 * @returns {SystemVariable}
 */
function finalizeVariable(name, raw, contributors) {
  // A non-finite raw (malformed contributor) would clamp to NaN and poison the
  // band + every downstream delta; fall back to the 50 neutral deriver baseline.
  const safeRaw = Number.isFinite(raw) ? raw : 50;
  const score = Math.max(0, Math.min(100, Math.round(safeRaw)));
  // Band off the polarity-ADJUSTED score. criminal_opportunity is the lone
  // lower-is-better variable: a high score means rampant crime, which must read
  // as a problem band (strained/critical), not "surplus"/Abundant. The raw score
  // is kept as-is — pressureModel and the delta renderers handle polarity via
  // variablePolarity() themselves; only the qualitative band flips here.
  const banded = orientCausalScore(name, score);
  return {
    variable: name,
    score,
    band: causalBand(banded),
    contributors,
  };
}

/**
 * Derive a single named system variable. Useful when a consumer only
 * cares about one dimension (e.g. the AI overlay grounding a claim
 * about food security).
 *
 * @param {string} variable   One of SYSTEM_VARIABLES.
 * @param {CausalSettlementSource | null | undefined} settlement
 * @returns {SystemVariable | null}    SystemVariable, or null for unknown variable.
 */
export function deriveSystemVariable(variable, settlement) {
  if (!variable || !DERIVERS[variable]) return null;
  if (!settlement) return finalizeVariable(variable, 50, []);
  const { score, contributors } = DERIVERS[variable](weighedRecord(settlement));
  return finalizeVariable(variable, score, contributors);
}

/**
 * Derive the full causal substrate.
 *
 * @param {CausalSettlementSource | null | undefined} settlement
 * @returns {CausalState} {
 *   variables: { [name]: SystemVariable },
 *   bands:     { [name]: CausalBand },
 *   scores:    { [name]: number },
 *   summary:   { surplus: string[], adequate: string[], strained: string[],
 *                critical: string[], collapsed: string[] },
 * }
 */
export function deriveCausalState(settlement) {
  /** @type {Record<string, SystemVariable>} */
  const variables = {};
  const weighed = weighedRecord(settlement);
  for (const name of SYSTEM_VARIABLES) {
    if (!weighed) {
      variables[name] = finalizeVariable(name, 50, []);
    } else {
      const { score, contributors } = DERIVERS[name](weighed);
      variables[name] = finalizeVariable(name, score, contributors);
    }
  }
  /** @type {Record<string, CausalBand>} */
  const bands = {};
  /** @type {Record<string, number>} */
  const scores = {};
  /** @type {Record<CausalBand, string[]>} */
  const summary = { surplus: [], adequate: [], strained: [], critical: [], collapsed: [] };
  for (const name of SYSTEM_VARIABLES) {
    const v = variables[name];
    bands[name] = v.band;
    scores[name] = v.score;
    summary[v.band].push(name);
  }
  return { variables, bands, scores, summary };
}

// ── Diagnostic helpers ───────────────────────────────────────────────────

/**
 * Convenience accessor — band for one variable.
 * @param {CausalSettlementSource | null | undefined} settlement
 * @param {string} variable
 * @returns {CausalBand | null}
 */
export function bandForVariable(settlement, variable) {
  const v = deriveSystemVariable(variable, settlement);
  return v ? v.band : null;
}

/**
 * Returns all variables currently at strained/critical/collapsed bands.
 * @param {CausalSettlementSource | null | undefined} settlement
 * @returns {string[]}
 */
export function pressuresOn(settlement) {
  const state = deriveCausalState(settlement);
  return [...state.summary.strained, ...state.summary.critical, ...state.summary.collapsed];
}

// THE LOWER-IS-BETTER LADDER — the display word for every band a lower_is_better
// variable can carry, worst to best. Their band is computed off the INVERTED
// score, so the raw band word says the opposite of the truth at BOTH ends:
//   • a 'collapsed'/'critical' band means the underlying value (e.g.
//     criminal_opportunity) is HIGH, and "Collapsed: criminal_opportunity" reads
//     as a positive (crime collapsed = good) when it means rampant crime;
//   • a benign 'adequate'/'surplus' band means the value is LOW, and the pill
//     "Criminal opportunity · ADEQUATE" reads as the crime being adequate.
// The first three words closed the problem end. The benign two close the other,
// so no band can reach a reader carrying the raw word. The ladder is total over
// CAUSAL_BANDS by construction, and the walker
// (tests/lint/bandPolaritySingleSourceScan.test.js) holds it that way.
const LOWER_IS_BETTER_BAND_TERM = Object.freeze({
  collapsed: 'Rampant',
  critical:  'Acute',
  strained:  'Elevated',
  adequate:  'Contained',
  surplus:   'Negligible',
});

/**
 * Polarity-correct display word for a variable's band — the SINGLE source every
 * renderer, summarizeCausalState and the simulation causal view route through, so
 * the lower_is_better inversion lives in exactly one place. Higher-is-better bands
 * read the raw word; a lower_is_better band is computed off the INVERTED score
 * (finalizeVariable) and is re-worded at both ends of the ladder: 'collapsed' is
 * crime RAMPANT rather than gone, and 'adequate' is crime CONTAINED rather than
 * crime being an adequate amount.
 * @param {string} name  substrate variable name
 * @param {string} band  surplus/adequate/strained/critical/collapsed
 * @returns {string}
 */
export function causalBandWord(name, band) {
  if (variablePolarity(name) === 'lower_is_better') {
    return /** @type {Record<string, string>} */ (LOWER_IS_BETTER_BAND_TERM)[band] || band;
  }
  return band;
}

/**
 * THE WORD THE FOUNDATIONS PRINT (NEW WORDS 6, row 503): the highest mark is "Strong" on every row, for "surplus" reads as a
 * count of goods; food keeps its own word. The inside band stays.
 * @param {string} name @param {string} band @returns {string}
 */
export function foundationWord(name, band) {
  return band === 'surplus' && name !== 'food_security' && variablePolarity(name) !== 'lower_is_better' ? 'strong' : causalBandWord(name, band);
}

/**
 * Human-readable summary of what's wrong (or right) with the settlement
 * right now. Returns an array of single-line strings.
 * @param {CausalSettlementSource | null | undefined} settlement
 * @returns {string[]}
 */
export function summarizeCausalState(settlement) {
  const state = deriveCausalState(settlement);
  /** @type {string[]} */
  const out = [];
  const cap = (/** @type {string} */ w) => w.charAt(0).toUpperCase() + w.slice(1);
  const isLower = (/** @type {string} */ name) => variablePolarity(name) === 'lower_is_better';
  // Higher-is-better problems first (raw word), then lower_is_better (problem
  // terms) — every line's word comes from causalBandWord, one place for polarity.
  /** @type {((n: string) => boolean)[]} */
  const orderings = [(n) => !isLower(n), isLower];
  for (const only of orderings) {
    for (const band of /** @type {CausalBand[]} */ (['collapsed', 'critical', 'strained'])) {
      const names = state.summary[band].filter(only);
      if (names.length) out.push(`${cap(causalBandWord(names[0], band))}: ${names.join(', ')}.`);
    }
  }
  // Surplus lists only higher-is-better vars: a lower_is_better var in 'surplus'
  // means the problem is ABSENT (crime contained) — not worth a misleading line.
  const surplus = state.summary.surplus.filter((/** @type {string} */ n) => !isLower(n));
  if (surplus.length) out.push(`Surplus: ${surplus.join(', ')}.`);
  if (out.length === 0) out.push('All variables are within the adequate band.');
  return out;
}

/** Catalog accessor for tests + drift detectors + UI affordances. */
export function supportedSystemVariables() {
  return [...SYSTEM_VARIABLES];
}

// ── Variable polarity ────────────────────────────────────────────────────
// Most substrate variables are "higher is better." Two are inverted by
// name semantics — declared explicitly so consumers can render the
// right sign in deltas. (housing_pressure was deliberately inverted in
// the derivation so it matches the higher-is-better convention; the
// name is kept for roadmap parity.)

const HIGHER_IS_BETTER = new Set([
  'food_security', 'labor_capacity', 'public_legitimacy', 'ruling_authority',
  'faction_power', 'trade_connectivity', 'healing_capacity', 'defense_readiness',
  'religious_authority', 'housing_pressure', 'infrastructure_condition',
  'magical_stability', 'social_trust', 'economic_capacity', 'law_order',
]);

const LOWER_IS_BETTER = new Set([
  'criminal_opportunity',
]);

/**
 * @param {string} variable
 * @returns {'higher_is_better'|'lower_is_better'}
 */
export function variablePolarity(variable) {
  if (HIGHER_IS_BETTER.has(variable)) return 'higher_is_better';
  if (LOWER_IS_BETTER.has(variable))  return 'lower_is_better';
  return 'higher_is_better';
}

// ── compareCausalState ──────────────────────────────────────────────────
//
// Returns a structured delta list for two CausalState snapshots. Used
// by the Phase 18 event pipeline so the substrate-layer delta is
// reported alongside the legacy 4-dimension delta. Mirrors the shape of
// compareSystemState so consumers can render the two side-by-side.

/**
 * Authored, human-readable label for each substrate variable. The single source
 * of the spaced display name (the public Compendium's Living-World tab reads this
 * through gen:compendium-data rather than splitting the snake_case id at render
 * time). Every SYSTEM_VARIABLES entry must have a label here.
 * @type {Readonly<Record<string, string>>}
 */
export const VARIABLE_LABEL = Object.freeze({
  food_security:           'Food security',
  labor_capacity:          'Labour capacity',
  public_legitimacy:       'Public legitimacy',
  ruling_authority:        'Ruling authority',
  faction_power:           'Order among the powers',
  trade_connectivity:      'Trade connectivity',
  healing_capacity:        'Healing capacity',
  defense_readiness:       'Defence readiness',
  criminal_opportunity:    'Criminal opportunity',
  religious_authority:     'Religious authority',
  housing_pressure:        'Housing',
  infrastructure_condition: 'Infrastructure condition',
  magical_stability:       'Magical stability',
  social_trust:            'Social trust',
  economic_capacity:       'Economic capacity',
  law_order:               'Law and order',
});

/**
 * @param {string} variable
 * @param {number} before
 * @param {number} after
 * @param {number} change
 * @param {CausalBand} bandBefore
 * @param {CausalBand} bandAfter
 * @returns {string}
 */
function explainCausalDelta(variable, before, after, change, bandBefore, bandAfter) {
  const label = VARIABLE_LABEL[variable] || variable;
  const polar = variablePolarity(variable);
  const dir = change > 0 ? 'rose' : 'fell';
  const mag = Math.abs(change) >= 15 ? 'sharply' : Math.abs(change) >= 7 ? 'noticeably' : 'slightly';
  const better = (polar === 'higher_is_better' && change > 0) ||
                 (polar === 'lower_is_better'  && change < 0);
  // Band WORDS, not raw bands: a lower_is_better variable's band is computed off
  // the inverted score, so the raw pair reads backwards in a sentence ("Criminal
  // opportunity rose sharply (adequate → collapsed)" says crime collapsed while
  // it in fact became rampant). causalBandWord is the one place that re-phrasing
  // lives; the other 15 variables are byte-unchanged.
  // Lower-cased for sentence context: the raw band vocabulary is already
  // lower-case, so this only touches the three problem terms and leaves the
  // fifteen higher-is-better variables byte-identical.
  if (bandBefore !== bandAfter) {
    const wordBefore = causalBandWord(variable, bandBefore).toLowerCase();
    const wordAfter  = causalBandWord(variable, bandAfter).toLowerCase();
    return `${label} ${dir} ${mag} (${wordBefore} → ${wordAfter})${better ? '' : '. Pressure increased'}`;
  }
  return `${label} ${dir} ${mag}${better ? '' : '. Pressure increased'}`;
}

/**
 * Diff two CausalState snapshots. Returns a structured delta entry per
 * variable that changed, sorted by absolute change descending.
 *
 * Each entry:
 *   { variable, before, after, change, bandBefore, bandAfter,
 *     polarity, explanation }
 *
 * @param {CausalState | null | undefined} before
 * @param {CausalState | null | undefined} after
 * @returns {CausalStateDelta[]}
 */
export function compareCausalState(before, after) {
  if (!before || !after) return [];
  /** @type {CausalStateDelta[]} */
  const out = [];
  for (const name of SYSTEM_VARIABLES) {
    const b = before.scores?.[name];
    const a = after.scores?.[name];
    if (typeof b !== 'number' || typeof a !== 'number') continue;
    const change = a - b;
    if (change === 0) continue;
    // The fallbacks orient the score exactly as finalizeVariable does; banding a
    // lower_is_better score raw here would have produced the inverse of the band
    // the model itself carries whenever a snapshot arrived without `bands`.
    const bandBefore = before.bands?.[name] || causalBand(orientCausalScore(name, b));
    const bandAfter  = after.bands?.[name]  || causalBand(orientCausalScore(name, a));
    out.push({
      variable: name,
      before: b,
      after: a,
      change,
      bandBefore,
      bandAfter,
      polarity: variablePolarity(name),
      explanation: explainCausalDelta(name, b, a, change, bandBefore, bandAfter),
    });
  }
  out.sort((x, y) => Math.abs(y.change) - Math.abs(x.change));
  return out;
}
