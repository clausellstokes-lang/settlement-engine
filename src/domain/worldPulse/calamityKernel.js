/**
 * calamityKernel.js — the M11b CALAMITY kernel adapter (Phase 5.5 mover M11b).
 *
 * The pure engine (spatial/calamity.js) owns the frequency law, the terrain type
 * table, the bounded strike selection + subsumption fates, and the bounded death/
 * exodus fractions; THIS adapter supplies the LIVE reads and applies the strike +
 * its EMERGENT tail, then persists the (very rare) mutations:
 *
 *   • THE ANNUAL DRAW — on a YEAR-BOUNDARY crossing, one seeded draw per settlement
 *     (`disaster:${id}:${year}`) against the 1/(HAZARD_YEARS × N) hazard, gated by
 *     the COOLDOWN-VIA-STAMP (the settlement's own calamityHistory is the record).
 *   • THE STRIKE — pick K non-required institutions (codepoint-sorted, seeded);
 *     SUBSUMPTION FIRST demote / collapse / destroy; kill a bounded, tier-scaled
 *     aggregate fraction; mint the NAMED permanent stamp.
 *   • THE EMERGENT TAIL (zero new mechanism): destroyed producers break their
 *     activeChains ⇒ their exclusive exports drop ⇒ M2 severs the downstream links
 *     next tick (starvation risk); the mass exodus rides M4's REALIZED-DEBIT path
 *     (collectRealizedEmigrationEvents → dispatchMigrations) so the conservation
 *     ledger STILL BALANCES through it; population loss demotes the tier via
 *     popToTier (EMERGENT, never forced); a legitimacy-eroding "disaster response"
 *     condition puts the ruler under the EXISTING coup-readable pressure.
 *
 * THE GATE (byte-identity). The mover is gated behind the CL rules flag
 * `disastersEnabled` (calamityEnabled), a TOLERANT read DELIBERATELY absent from
 * DEFAULT_SIMULATION_RULES — absent ⇒ this kernel is a COMPLETE NO-OP (no draw, no
 * fork, no key, no settlement touch) ⇒ byte-identical (aspatial AND spatial
 * goldens). The SPATIAL tails (the M4 spatial exodus) ride the spatial marker; the
 * aspatial world falls back to the existing population-flight term (distributeMigrants).
 *
 * AGGREGATE-ONLY (product boundary): the death toll is a fraction of a COUNT and
 * the exodus a column of anonymous migrants — no named NPC is ever touched.
 * Deterministic: PRNG = seeded forks from stable composite keys; codepoint-sorted
 * mutation; every rate a frozen, documented constant in spatial/calamity.js.
 */

import { popToTier, TIER_ORDER } from '../../data/constants.js';
import { resolveSettlementTerrain } from '../resolveTerrain.js';
import { withActiveCondition } from '../activeConditions.js';
import { stablePart } from './stablePart.js';
import { assertWorldPulseFate } from './worldPulseFates.js';
import { seasonForTick } from './worldState.js';
import { collectRealizedEmigrationEvents, dispatchMigrations } from './migrationKernel.js';
import { migrationActive } from '../spatial/migration.js';
import { distributeMigrants, applyPopulationOutcomeToSettlement } from './populationDynamics.js';
import {
  calamityEnabled, annualHazard, rollStrike, withinCooldown, disasterTypeFor,
  selectStrikeTargets, planInstitutionFate, resolvePopulationLoss, CALAMITY_TUNING,
  exposureMultiplier, normalizeExposure, severityScaleFor, severityKFactorFor,
  DEFAULT_CALAMITY_SEVERITY, CALAMITY_SEVERITY_BANDS,
} from '../spatial/calamity.js';
// The provenance law (domain→domain). A cascade seat carries the SOURCE tier's
// borrowed `required`, so the collapse pool asks the law, never the raw flag.
import { hasOwnRequiredContract } from '../generationOwnership.js';
import { lifecycleStatusOf } from './settlementLifecycleFirstClass.js';
import { pickLine, CALAMITY_TITLES, CALAMITY_SUMMARIES, CALAMITY_REASONS } from './eventProse.js';
// CURE-P1 U2 (FPQ-22): THE TOLL IN THE ESTATE'S OWN NUMBER IDIOM, never a digit. A small count
// reads through THE ONE SPELLING OF A SMALL COUNT; a head count through the Herald's closed
// quantity vocabulary, the words its burial and departure lines already speak.
import { numberWord } from '../display/numberWords.js';
import { quantityWords } from './demographicsHerald.js';
// W-K K3 THE DISASTER BUFFER (docs/DESIGN_MAGIC_ECONOMY.md §5). An EXTENSION of this
// kernel, never a rewrite of it: every buffer read is behind a `buffer` argument that
// is null unless magicEconomyEnabled is lit, and a null buffer leaves every expression
// below term-for-term what it was.
import {
  bufferInputFor, resolveDisasterRelief, drawBufferStores, bufferReceipt,
  writeMagicBufferLedger, readMagicBufferLedger,
} from './magicBufferApply.js';

// ── Kernel-local read shapes (0-hole discipline — no `any` holes) ─────────────
/** @typedef {import('../spatial/distanceRead.js').SpatialDigest} SpatialDigest */
/** @typedef {{ name?: string, required?: boolean, category?: string, status?: string,
 *   processingInstitutions?: string[], [key: string]: unknown }} CalInstitution */
/** @typedef {{ resource?: unknown, dependency?: { resource?: unknown, institution?: string },
 *   processingInstitutions?: string[], outputs?: string[] }} CalChain */
/** @typedef {{ activeChains?: CalChain[], primaryExports?: unknown[] }} CalEconomicState */
/** @typedef {{ population?: number, tier?: string, name?: string, config?: unknown,
 *   institutions?: CalInstitution[], economicState?: CalEconomicState,
 *   populationHistory?: unknown[], calamityHistory?: CalStamp[], activeConditions?: unknown[] }} CalSettlement */
/** @typedef {{ saveId?: (string|number), settlement?: CalSettlement }} CalUpdate */
/** @typedef {{ id?: (string|number), name?: string, settlement?: CalSettlement }} CalSnapItem */
/** @typedef {{ settlements?: CalSnapItem[], regionalGraph?: unknown }} CalSnapshot */
/** @typedef {{ type: string, name: string, year: number, tick: number, deaths: number,
 *   exodus: number, k: number, targets: string[], flavorText?: string }} CalStamp */
/** @typedef {{ get?: (id: string, kind: string) => { score?: number } | undefined } | null | undefined} CalPIndex */
/** @typedef {{ saveId: (string|number), delta: number, reason: string }} CalPopDelta */
/** @typedef {{ id: string, type: string, candidateType: string, ruleId: string, ruleFamily: string,
 *   targetSaveId: string, applyMode: string, populationDeltas: CalPopDelta[],
 *   metadata: { populationKind: string, spatialEmigration?: { loss: number },
 *     transferMode?: string, migrants?: number } }} CalOutcome */

/** @param {unknown} v @param {number} fallback @returns {number} */
function num(v, fallback) {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

// ── The upgrade-chain demotion map (subsumption-first "demote down its chain") ──
// PROVENANCE: generators/steps/assembleInstitutions.UPGRADE_CHAINS (the [lesser,
// greater] scale ladders). Copied here as a frozen data constant so the pure leaf
// (spatial/calamity.js) stays import-free and this adapter needs no generator
// import (which would run assembleInstitutions' registerStep side effect + pull
// the institution catalog into the pulse chunk). Keep in sync with the source.
const UPGRADE_CHAIN_PAIRS = Object.freeze([
  ['Parish church', 'Parish churches (2-5)'], ['Parish church', 'Parish churches (10-30)'],
  ['Parish churches (2-5)', 'Parish churches (10-30)'], ['Wayside shrine', 'Parish church'],
  ['Water source', 'Multiple water sources'], ['Citizen militia', 'Town watch'],
  ['Citizen militia', 'Professional city watch'], ['Town watch', 'Professional city watch'],
  ['Palisade or earthworks', 'Town walls'], ['Town walls', 'City walls and gates'],
  ['Barracks', 'Garrison'], ['Street gang', 'Multiple criminal factions'],
  ['Gambling den', 'Gambling halls'], ['Gambling halls', 'Gambling district'],
  ['Gambling den', 'Gambling district'], ['Traveling performers', 'Theaters'],
  ['Theaters', 'Multiple theaters'], ['Traveling performers', 'Multiple theaters'],
  ['River boatyard', 'Shipyard'], ['Hedge wizard', "Wizard's tower"],
  ['Traveling hedge wizard', 'Hedge wizard'], ['Alchemist shop', 'Alchemist quarter'],
  ["Wizard's tower", "Mages' guild"], ['Town granary', 'City granaries'],
  ['Town hall', 'City hall'], ['Blacksmith', 'Blacksmiths (3-10)'],
  ['Carpenter', 'Carpenters (5-15)'],
  ["Carriers' hiring hall", "Carriers' guild"], ["Carriers' guild", "Caravan masters' exchange"],
  ["Carriers' hiring hall", "Caravan masters' exchange"], ['Small prison/stocks', 'Large prison'],
  ['Courthouse', 'Multiple courthouses'], ['Craft guilds (5-15)', 'Craft guilds (30-80)'],
  ['Merchant guilds (3-8)', 'Merchant guilds (15-40)'],
  ["Adventurers' charter hall", "Multiple adventurers' guilds"],
  ['Bowyers & fletchers (guild)', 'Dungeon delving supply district'],
  ['Apothecary', 'Apothecary (established)'], ['Apothecary (established)', 'Apothecary district'],
  ['Apothecary', 'Apothecary district'], ["Cartographer's workshop", "Cartographer's guild"],
  ['Bowyer & fletcher', 'Bowyers & fletchers (guild)'], ['Small hospital', 'Major hospital'],
  ['Slave market', 'Slave market district'],
]);

// greater(lowercased) → the IMMEDIATE lesser it demotes to. Multi-lesser greaters
// (e.g. Professional city watch ← {Citizen militia, Town watch}) demote to the
// CLOSEST rung — the lesser that is itself a greater of another lesser — else the
// codepoint-first lesser (deterministic tiebreak). Built once at module load.
const DEMOTES_TO = (() => {
  /** @type {Map<string, string[]>} */
  const lessersOf = new Map();
  for (const [lesser, greater] of UPGRADE_CHAIN_PAIRS) {
    const key = greater.toLowerCase();
    const list = lessersOf.get(key) || [];
    if (!list.includes(lesser)) list.push(lesser);
    lessersOf.set(key, list);
  }
  /** @type {Map<string, string>} */
  const out = new Map();
  for (const [greaterLc, lessers] of lessersOf) {
    if (lessers.length === 1) { out.set(greaterLc, lessers[0]); continue; }
    const closest = lessers.find((l) => lessers.some((l2) =>
      l2 !== l && UPGRADE_CHAIN_PAIRS.some(([ll, gg]) => gg.toLowerCase() === l.toLowerCase() && ll === l2)));
    out.set(greaterLc, closest || lessers.slice().sort()[0]);
  }
  return out;
})();

/** The lesser an upgrade-chain greater demotes to (case-insensitive), or null. */
function demotesTo(/** @type {string} */ name) {
  return DEMOTES_TO.get(String(name || '').toLowerCase()) || null;
}

// lesser(lowercased) → the IMMEDIATE greater it PROMOTES to (the calamity demote
// lattice read UP, for W-UPSWING B1 reconstruction's institution upgrade). Multi-
// greater lessers demote-in-reverse to the CLOSEST rung — the greater that is itself a
// lesser of another greater — else the codepoint-first greater (deterministic tiebreak).
const PROMOTES_TO = (() => {
  /** @type {Map<string, string[]>} */
  const greatersOf = new Map();
  for (const [lesser, greater] of UPGRADE_CHAIN_PAIRS) {
    const key = lesser.toLowerCase();
    const list = greatersOf.get(key) || [];
    if (!list.includes(greater)) list.push(greater);
    greatersOf.set(key, list);
  }
  /** @type {Map<string, string>} */
  const out = new Map();
  for (const [lesserLc, greaters] of greatersOf) {
    if (greaters.length === 1) { out.set(lesserLc, greaters[0]); continue; }
    const closest = greaters.find((g) => greaters.some((g2) =>
      g2 !== g && UPGRADE_CHAIN_PAIRS.some(([ll, gg]) => ll.toLowerCase() === g.toLowerCase() && gg === g2)));
    out.set(lesserLc, closest || greaters.slice().sort()[0]);
  }
  return out;
})();

/** The greater an upgrade-chain lesser promotes to (case-insensitive), or null. The
 *  calamity demote lattice read UP — B1 reconstruction's institution upgrade. Pure.
 *  @param {string} name @returns {string|null} */
export function promotesTo(name) {
  return PROMOTES_TO.get(String(name || '').toLowerCase()) || null;
}

/** The tier/density scalar 0..1 (thorp 0 … metropolis 1). @param {CalSettlement|undefined} s */
function density01Of(s) {
  const tier = String(s?.tier || popToTier(num(s?.population, 0)));
  const idx = TIER_ORDER.indexOf(tier);
  return idx < 0 ? 0 : idx / (TIER_ORDER.length - 1);
}

/**
 * The tier-capped strike breadth K (1..4). Unknown tier ⇒ 1 (the smallest strike).
 * The tier READ lives here in the kernel — the spatial leaf (calamity.js) stays
 * tier-blind (the KEYSTONE invariant). @param {string|null|undefined} tier @returns {number}
 */
export function strikeCapForTier(tier) {
  const cap = /** @type {Record<string, number>} */ (CALAMITY_TUNING.STRIKE_K_CAP_BY_TIER)[String(tier || '')];
  return Math.max(1, Math.min(4, Number.isFinite(cap) ? Number(cap) : 1));
}

/** The most recent stamp year for cooldown, or null. @param {CalSettlement|undefined} s */
function lastStampYear(s) {
  const hist = Array.isArray(s?.calamityHistory) ? s.calamityHistory : [];
  let last = null;
  for (const stamp of hist) {
    const y = Number(stamp?.year);
    if (Number.isFinite(y) && (last == null || y > last)) last = y;
  }
  return last;
}

// ── THE PULSE'S RUIN SHAPE, WRITTEN IN EXACTLY ONE PLACE ──────────────────────
/**
 * Ruin an institution the way the world pulse ruins one (ODQ §934.47 addendum 7).
 *
 * THERE IS EXACTLY ONE WRITER OF THIS SHAPE, and this is it. A disaster and a DM's
 * decree must leave the SAME record, differing only in the two words they pass, so
 * the calamity path below calls this and so does the editor's decree.
 *
 * ⛔ THE FIVE ADDED KEYS AND THEIR ORDER ARE LOAD-BEARING. The preset lighting
 * witness is a byte golden that hashes 52 interior one-week ticks of world pulse, so
 * a re-ordered serialization moves a golden that has no capture arm by design; and
 * THE PROMISE makes lived history immutable, so the calamity record must stay
 * byte-identical for a saved world.
 *
 * ⛔ `fate` AND `reason` ARE BOTH REQUIRED AND NEITHER IS DEFAULTED. A defaulted fate
 * would let a caller silently stamp `destroyed_by_disaster` on a record no disaster
 * touched, which is the exact lie this writer exists to make impossible. An absent,
 * empty or non-string argument throws: a pulse writer fails closed, because a
 * silently-wrong history is worse than a crash at the call site (the `rngContext`
 * precedent).
 *
 * Pure: reads no world, draws no random number, reads no clock, and never mutates
 * `inst`.
 *
 * @param {CalInstitution} inst the institution record to ruin
 * @param {{ reason: string, fate: string }} opts
 *   reason — what the roster shows as `remnantReason`
 *   fate — what the roster shows as `worldPulseFate`; the caller's own word
 * @returns {CalInstitution} a NEW record; `inst` is never mutated
 */
export function ruinInstitution(inst, { reason, fate }) {
  if (typeof fate !== 'string' || fate === '') throw new TypeError('ruinInstitution: fate is required and must be a non-empty string. A pulse ruin record never defaults its fate.');
  assertWorldPulseFate(fate, 'ruinInstitution');
  if (typeof reason !== 'string' || reason === '') throw new TypeError('ruinInstitution: reason is required and must be a non-empty string. A pulse ruin record never defaults its cause.');
  return {
    ...inst, status: 'ruined', _worldPulseInactive: true, _worldPulseEconomyClosed: true,
    worldPulseFate: fate, remnantReason: reason,
  };
}

// ── Apply ONE strike's institution fates to a settlement (pure over the roster) ─
/**
 * Apply the subsumption-first fates to the roster: demote a greater to its lesser,
 * collapse a multi-instance category to one survivor, destroy a singleton. Returns
 * the new institutions array + the set of institution NAMES that ceased producing
 * (destroyed or collapsed-away — the demoted institution still stands, renamed).
 * @param {CalInstitution[]} institutions
 * @param {string[]} targets  the selected non-required names (codepoint-sorted)
 * @returns {{ institutions: CalInstitution[], removedNames: string[], fates: import('../spatial/calamity.js').FatePlan[] }}
 */
function applyStrikeToRoster(institutions, targets) {
  const list = institutions.map((i) => ({ ...i }));
  // De-dup guard: a demote must not rename-and-mint a second institution with the
  // same NAME/ID as an existing row of ANY status (e.g. a ruined/remnant lesser
  // from a prior strike) — downstream name/id-indexed passes (institutionLifecycle,
  // calamity's own findIndex-by-name) would become ambiguous. Considering ALL rows,
  // not just active, means a same-name lesser blocks the demote and the greater
  // falls through to collapse/destroy instead. [spatial-engine-6]
  const alreadyStanding = (/** @type {string} */ n) => list.some((i) => String(i.name).toLowerCase() === n.toLowerCase());
  // A sibling listed here can be COLLAPSED AWAY by the strike (planInstitutionFate
  // keeps only the codepoint-first survivor), so this pool carries the same hard
  // "no required institution is destroyed" bound as isStrikeTarget — and asks the
  // same scoped question, so a borrowed cascade flag cannot fake immunity.
  /** @param {string} name @returns {string[]} the OTHER active non-required names sharing this name's category */
  const categoryMembers = (name) => {
    const self = list.find((i) => String(i.name) === name);
    const cat = self ? String(self.category || '') : '';
    if (!cat) return [];
    return list
      .filter((i) => String(i.name) !== name && !hasOwnRequiredContract(i)
        && String(i.status || 'active') === 'active' && String(i.category || '') === cat)
      .map((i) => String(i.name))
      .sort();
  };
  /** @type {string[]} */
  const removedNames = [];
  /** @type {import('../spatial/calamity.js').FatePlan[]} */
  const fates = [];
  for (const name of targets) {
    const idx = list.findIndex((i) => String(i.name) === name && String(i.status || 'active') === 'active');
    if (idx < 0) continue; // already fell (collapsed away by a prior target this strike)
    const plan = planInstitutionFate({ name, demotesTo, alreadyStanding, categoryMembers });
    fates.push(plan);
    if (plan.fate === 'demote' && plan.demotedTo) {
      // The greater falls a rung: rename in place, keeping the slot standing. Drop
      // the GREATER's identity prose + tags — a 'Wizard's tower' must not carry the
      // Mages' guild's description/tags (a dossier-visible incoherence). Description
      // clears to '' (downstream re-infers from the lesser's name); tags clear to [].
      // Category is retained: the lesser shares the greater's domain (arcane→arcane)
      // and it is load-bearing for a later strike's category-collapse read. Re-deriving
      // the lesser's catalog category/tags would require importing the institution
      // catalog the kernel deliberately keeps OUT of the pulse chunk (see the
      // UPGRADE_CHAIN_PAIRS provenance note). [spatial-engine-6]
      list[idx] = {
        ...list[idx], name: plan.demotedTo,
        id: `institution.${stablePart(plan.demotedTo)}`,
        description: '',
        tags: [],
        worldPulseFate: 'demoted_by_disaster',
        demotedFrom: name,
      };
    } else if (plan.fate === 'collapse') {
      // Everyone in the category except the survivor is razed (target included unless
      // it IS the survivor). The survivor is the codepoint-first eligible sibling.
      for (const gone of plan.collapsedAway) {
        const gi = list.findIndex((i) => String(i.name) === gone && String(i.status || 'active') === 'active');
        if (gi >= 0) { list[gi] = ruinInstitution(list[gi], { reason: 'Razed as the district collapsed to a single survivor after the disaster.', fate: 'destroyed_by_disaster' }); removedNames.push(gone); }
      }
    } else {
      // DESTROY — the singleton is razed (hand of god).
      list[idx] = ruinInstitution(list[idx], { reason: 'Destroyed outright by the disaster.', fate: 'destroyed_by_disaster' });
      removedNames.push(name);
    }
  }
  return { institutions: list, removedNames, fates };
}

// ── Reconcile production after the strike (the M2 sever seam) ──────────────────
/**
 * Break the activeChains whose processing institutions were ALL destroyed, and drop
 * from primaryExports the goods no surviving chain still produces. A destroyed
 * producer therefore stops exporting ⇒ M2's next-tick producer index omits it ⇒
 * the downstream consuming links sever (fail over, or drain toward supply_starved).
 * "Broken activeChains re-reconcile the economy." Pure over the economicState.
 * @param {CalEconomicState|undefined} economicState
 * @param {string[]} removedNames  the razed institution names
 * @returns {{ economicState: CalEconomicState, severedExports: string[] }}
 */
function reconcileProductionAfterStrike(economicState, removedNames) {
  if (!economicState || typeof economicState !== 'object') return { economicState: economicState || {}, severedExports: [] };
  const removed = new Set(removedNames.map((n) => n.toLowerCase()));
  if (!removed.size) return { economicState, severedExports: [] };
  const chains = Array.isArray(economicState.activeChains) ? economicState.activeChains : [];
  /** @type {CalChain[]} */
  const surviving = [];
  const brokenOutputs = new Set();
  for (const chain of chains) {
    const procs = (Array.isArray(chain?.processingInstitutions) ? chain.processingInstitutions : []).map(String);
    const allGone = procs.length > 0 && procs.every((p) => removed.has(p.toLowerCase()));
    if (allGone) {
      for (const o of (Array.isArray(chain?.outputs) ? chain.outputs : [])) brokenOutputs.add(String(o).toLowerCase());
    } else {
      surviving.push(chain);
    }
  }
  if (!brokenOutputs.size && surviving.length === chains.length) return { economicState, severedExports: [] };
  // Outputs a SURVIVING chain still produces stay exported (only fully-lost goods drop).
  const stillProduced = new Set();
  for (const chain of surviving) for (const o of (Array.isArray(chain?.outputs) ? chain.outputs : [])) stillProduced.add(String(o).toLowerCase());
  /** @type {string[]} */
  const severedExports = [];
  const exports = Array.isArray(economicState.primaryExports) ? economicState.primaryExports : [];
  const nextExports = exports.filter((exp) => {
    const e = String(exp).toLowerCase();
    const lost = [...brokenOutputs].some((o) => e.includes(o) || o.includes(e));
    const kept = [...stillProduced].some((o) => e.includes(o) || o.includes(e));
    if (lost && !kept) { severedExports.push(String(exp)); return false; }
    return true;
  });
  return {
    economicState: { ...economicState, activeChains: surviving, primaryExports: nextExports },
    severedExports,
  };
}

// ── The "disaster response" legitimacy condition (coup-readable pressure) ──────
/**
 * Attach the disaster-response governance condition — a legitimacy-eroding
 * activeCondition the EXISTING pressure model reads (a custom_crisis carrying
 * public_legitimacy + ruling_authority + social_trust), so the ruler comes under
 * the ordinary coup-readable pressure. No new coup mechanism — the disaster simply
 * feeds the standing legitimacy pressure. Pure.
 * BUCKET-NEUTRAL prose (stage 0): the description names "the calamity", never a
 * disaster kind — the mechanism is type-blind and so is its voice.
 * @param {CalSettlement} settlement @param {number} tick
 * @returns {CalSettlement}
 */
function withDisasterResponseCondition(settlement, tick) {
  return /** @type {CalSettlement} */ (withActiveCondition(settlement, {
    id: `condition.disaster_response.${tick}`,
    archetype: 'custom_crisis',
    label: 'Disaster Response Crisis',
    severity: 0.6,
    affectedSystems: ['public_legitimacy', 'ruling_authority', 'social_trust'],
    description: 'The calamity has overwhelmed the seat of power; the response is contested and legitimacy bleeds.',
  }));
}

// ── The SHARED strike resolution (organic ≡ force at natural severity) ─────────
/**
 * Resolve ONE strike deterministically from the settlement-year seed — the single
 * path the organic annual draw AND FORCE_CALAMITY both run (force ≡ organic by
 * construction at the natural 'moderate' band: severity scale + K factor are both 1).
 * Pure over forkFn; returns the mutated settlement, the bucket-neutral stamp (with the
 * cosmetic flavor hint under `type` + optional DM freetext), the bounded loss, and the
 * roster/production reconcile. The exodus dispatch + persistence stay with the caller
 * (they touch the update array + migration ledger). No prose asserts a disaster kind.
 *
 * THE DISASTER BUFFER (W-K K3, design §5) enters here and ONLY here, so the organic
 * draw and the DM's forced strike are mitigated by the identical path. `buffer` is
 * null unless magicEconomyEnabled is lit, and a null buffer makes the three buffer
 * expressions below the identity: `struckTargets` IS `targets`, `loss` IS `rawLoss`,
 * and the settlement is not re-spread. That is why a dark world is byte-identical.
 *
 * @param {{ settlement: CalSettlement, item: CalSnapItem|undefined, id: string,
 *   year: number, tick: number, forkFn: (k: string) => { random: () => number },
 *   severity?: string|null, flavorText?: string|null,
 *   buffer?: import('./magicBufferApply.js').BufferInput|null }} args
 * @returns {{ settlement: CalSettlement, stamp: CalStamp, loss: { deaths: number, exodus: number },
 *   roster: { removedNames: string[] }, prod: { severedExports: string[] },
 *   flavorHint: string, settlementName: string,
 *   relief: import('./magicBufferApply.js').DisasterRelief|null }}
 */
function resolveStrikeOnSettlement({ settlement, item, id, year, tick, forkFn, severity, flavorText, buffer }) {
  const terrain = resolveSettlementTerrain(item);
  const flavorHint = disasterTypeFor(terrain); // COSMETIC — no mechanic branches on it.
  const density01 = density01Of(settlement);
  const tier = String(settlement.tier || popToTier(num(settlement.population, 0)));
  // K cap, severity-banded WITHIN the tier walls (natural factor 1 ⇒ the organic cap).
  const cap = Math.max(1, Math.min(4, Math.round(strikeCapForTier(tier) * severityKFactorFor(severity))));
  const kRng = forkFn(`disaster:k:${id}:${year}`);
  const k = 1 + Math.floor((typeof kRng.random === 'function' ? kRng.random() : 0) * cap);
  const targets = selectStrikeTargets({
    institutions: /** @type {import('../spatial/calamity.js').StrikeInstitution[]} */ (settlement.institutions || []),
    k: Math.min(k, cap),
    rng: forkFn(`disaster:targets:${id}:${year}`),
  });
  // HARD BOUND: selectStrikeTargets filters `required` out BEFORE any draw.

  // Aggregate population loss (bounded, severity-scaled within the walls). HOISTED
  // above the roster apply so the buffer can weigh the WHOLE strike (buildings and
  // people together) before anything is applied. Stream-safe by construction: this
  // is a fork off its own key (`disaster:pop:*`), independent of every other fork, and
  // the population it reads is untouched by the roster pass that used to precede it.
  const popBefore = Math.max(0, Math.floor(num(settlement.population, 0)));
  const rawLoss = resolvePopulationLoss({
    population: popBefore, density01, rng: forkFn(`disaster:pop:${id}:${year}`), severityScale: severityScaleFor(severity),
  });

  // ── THE DISASTER BUFFER (§5): mitigation CONVERTS damage, it never deletes it ──
  // What the wards hold is billed to named stocks in this same outcome. Null buffer
  // (the lane dark) ⇒ the two constants below are the untouched originals.
  const relief = buffer
    ? resolveDisasterRelief({ settlement, targets, deaths: rawLoss.deaths, exodus: rawLoss.exodus, buffer })
    : null;
  const struckTargets = relief ? relief.struckTargets : targets;
  const loss = relief ? { ...rawLoss, deaths: relief.deaths, exodus: relief.exodus } : rawLoss;

  // Institution fates + production reconcile (the M2 sever seam).
  const roster = applyStrikeToRoster(/** @type {CalInstitution[]} */ (settlement.institutions || []), struckTargets);
  const prod = reconcileProductionAfterStrike(settlement.economicState, roster.removedNames);
  let s = /** @type {CalSettlement} */ ({ ...settlement, institutions: roster.institutions, economicState: prod.economicState });
  // THE GRANARIES PAY, in the same outcome as the wards holding (§5's receipt line).
  if (relief) s = drawBufferStores(s, relief.storesMonthsDrawn);

  const afterDeaths = popBefore - loss.deaths;
  s = {
    ...s,
    population: afterDeaths,
    populationHistory: [
      ...(Array.isArray(s.populationHistory) ? s.populationHistory.slice(-11) : []),
      { tick, population: afterDeaths, delta: -loss.deaths, reason: 'Killed in the calamity.' },
    ].slice(-12),
  };
  // EMERGENT tier demotion via popToTier (never forced): the tier follows the pop.
  const demotedTier = popToTier(afterDeaths - loss.exodus);
  if (TIER_ORDER.indexOf(demotedTier) >= 0 && TIER_ORDER.indexOf(demotedTier) < TIER_ORDER.indexOf(tier)) {
    s = { ...s, tier: demotedTier };
  }

  // The BUCKET-NEUTRAL permanent stamp (also the cooldown record). `type` carries the
  // cosmetic flavor hint (save-shape unchanged); optional DM `flavorText` is freetext.
  const settlementName = String(item?.name || s.name || id);
  const stamp = /** @type {CalStamp} */ ({
    type: flavorHint, name: pickLine(CALAMITY_TITLES, `${settlementName}::${year}`, { name: settlementName, year }), year, tick,
    // The stamp is the PERMANENT record of what actually happened, so it counts the
    // institutions that FELL, not the ones the strike aimed at. Dark buffer ⇒
    // struckTargets IS targets ⇒ the stamp is byte-identical.
    deaths: loss.deaths, exodus: loss.exodus, k: struckTargets.length, targets: struckTargets,
    ...(flavorText ? { flavorText: String(flavorText) } : {}),
  });
  s = {
    ...s,
    calamityHistory: [
      ...(Array.isArray(s.calamityHistory) ? s.calamityHistory.slice(-7) : []),
      stamp,
    ].slice(-8),
  };
  // The legitimacy hit → coup-readable pressure (existing mechanism).
  s = withDisasterResponseCondition(s, tick);
  return { settlement: /** @type {CalSettlement} */ (s), stamp, loss, roster, prod, flavorHint, settlementName, relief };
}

// ── FORCE_CALAMITY — the registrable-shape DM verb (NOT registered; W-COMPOSER-2 lift) ─
/**
 * Resolve a FORCE_CALAMITY through the SAME kernel path as an organic strike (force ≡
 * organic at the natural band). The severity band scales K + death/exodus WITHIN the
 * existing walls; optional flavor freetext is cosmetic-only. Returns the strike result
 * (settlement + stamp + loss + receipt fields); the caller (a future manifest-registered
 * handler) threads the exodus dispatch + persistence through the same buildExodusOutcome
 * path the organic loop uses. Deferred: the actual manifest registration + live handler
 * wiring ride the W-COMPOSER-2 realm-verb lift (this is the registrable SHAPE only).
 * THE BUFFER IS OPTIONAL AND UNWIRED ON THIS PATH, deliberately, and recorded so a
 * later reader finds a deferral rather than an oversight. The parameter exists and is
 * honoured, so a forced strike is mitigated by the identical §5 path the annual draw
 * uses; what is missing is the CALLER. realmVerbExecution's FORCE_CALAMITY case owns
 * that call site, it belongs to another slice's ownership, and lighting it means
 * threading the ward-charge ledger write back out through the verb's patch set. Adding
 * the argument here without touching that file keeps the DM verb byte-identical today
 * and makes wiring it a one-line change when its owner is ready.
 *
 * @param {{ settlement: CalSettlement, item: CalSnapItem|undefined, id: string,
 *   year: number, tick: number, forkFn: (k: string) => { random: () => number },
 *   severity?: string|null, flavorText?: string|null,
 *   buffer?: import('./magicBufferApply.js').BufferInput|null }} args
 */
export function forceCalamityStrike({ settlement, item, id, year, tick, forkFn, severity, flavorText, buffer }) {
  const band = String(severity || DEFAULT_CALAMITY_SEVERITY);
  const result = resolveStrikeOnSettlement({
    settlement, item, id, year, tick, forkFn,
    severity: Object.prototype.hasOwnProperty.call(CALAMITY_SEVERITY_BANDS, band) ? band : DEFAULT_CALAMITY_SEVERITY,
    flavorText, buffer: buffer || null,
  });
  return {
    settlement: result.settlement,
    stamp: result.stamp,
    loss: result.loss,
    relief: result.relief,
    receipt: {
      id, kind: 'strike', forced: true, type: result.stamp.type, severity: band,
      deaths: result.loss.deaths, exodus: result.loss.exodus,
      k: result.stamp.targets.length, targets: result.stamp.targets,
      removed: result.roster.removedNames, severedExports: result.prod.severedExports,
      demotedTier: result.settlement.tier,
      ...(result.relief ? { relief: bufferReceipt(result.relief) } : {}),
    },
  };
}

/**
 * The FORCE_CALAMITY affordance-manifest ENTRY (registrable shape; NOT added to the
 * AFFORDANCE_MANIFEST — that registration rides W-COMPOSER-2). Mirrors the manifest's
 * entry-factory shape: type, family, scope, authority, dials (a severity BAND + a
 * cosmetic flavor freetext), predicate, coversVetoCodes. The severity dial bands K/
 * death/exodus within the existing walls; the flavor field is cosmetic-only. Pure.
 * @returns {Record<string, unknown>}
 */
export function forceCalamityEntry() {
  return Object.freeze({
    type: 'FORCE_CALAMITY', family: 'War', scope: 'settlement', authority: 'dm_direct',
    targetsFrom: null, entityKind: 'settlement', coversVetoCodes: [],
    dials: [
      { key: 'severity', kind: 'band', bandWords: { minor: 0.35, moderate: 0.6, severe: 0.85 }, default: DEFAULT_CALAMITY_SEVERITY, min: 0, max: 1, clampAtCommit: true, label: 'Severity' },
      { key: 'flavor', kind: 'text', default: '', clampAtCommit: false, label: 'Flavour (optional, cosmetic)' },
    ],
    // A settlement can always suffer a calamity (the strike path is total over any roster).
    predicate: () => ({ available: true, reasons: [], unlocks: [] }),
  });
}

// ── The advance ───────────────────────────────────────────────────────────────
/**
 * @typedef {Object} CalamityAdvanceResult
 * @property {CalUpdate[]} settlementUpdates
 * @property {Record<string, unknown>} worldState
 * @property {boolean} changed
 * @property {Array<Record<string, unknown>>} newsEntries
 * @property {Array<Record<string, unknown>>} receipts
 */

/**
 * Advance the calamity layer one tick. DORMANT (flag off) ⇒ everything unchanged,
 * byte-identical. On a YEAR-BOUNDARY crossing with the flag on, roll each mapped
 * settlement's annual draw and, on a strike, apply the bounded shock + its emergent
 * tail. The exodus routes through M4's realized-debit path (spatial) or the existing
 * population-flight term (aspatial); conservation is asserted inside dispatchMigrations.
 * @param {Object} args
 * @param {CalUpdate[]} args.settlementUpdates  this tick's post-apply settlement updates
 * @param {Record<string, unknown>} args.worldState  memoryState (post-apply)
 * @param {CalSnapshot} args.snapshot  postTimeSnapshot (pre-strike reads)
 * @param {SpatialDigest|null|undefined} args.digest
 * @param {{ get?: (id: string, kind: string) => { score?: number } | undefined }|null} args.pIndex
 * @param {Record<string, unknown>|null|undefined} args.rules  simulationRules (the gate)
 * @param {{ fork?: (k: string) => { random: () => number } }|null} args.rng
 * @param {string|null} args.season
 * @param {number} args.prevWeeks  the pre-tick elapsed weeks (year-boundary detection)
 * @param {number} args.weeks  the post-tick elapsed weeks
 * @param {number} args.tick
 * @param {string|null} args.now
 * @returns {CalamityAdvanceResult}
 */
export function advanceCalamity({ settlementUpdates, worldState, snapshot, digest, pIndex, rules, rng, season, prevWeeks, weeks, tick, now }) {
  const updates = Array.isArray(settlementUpdates) ? settlementUpdates : [];
  // GATE: the flag off ⇒ a complete no-op (no draw, no fork, no key) ⇒ byte-identical.
  if (!calamityEnabled(rules)) {
    return { settlementUpdates: updates, worldState, changed: false, newsEntries: [], receipts: [] };
  }
  // Annual cadence: only evaluate on a YEAR-BOUNDARY crossing (one draw per year).
  const prevYear = seasonForTick(Math.max(0, Math.floor(num(prevWeeks, 0)))).year;
  const year = seasonForTick(Math.max(0, Math.floor(num(weeks, 0)))).year;
  if (!(year > prevYear)) {
    return { settlementUpdates: updates, worldState, changed: false, newsEntries: [], receipts: [] };
  }
  const forkFn = rng && typeof rng.fork === 'function' ? rng.fork.bind(rng) : null;
  if (!forkFn) {
    return { settlementUpdates: updates, worldState, changed: false, newsEntries: [], receipts: [] };
  }

  const items = Array.isArray(snapshot?.settlements) ? snapshot.settlements : [];
  const n = items.length;
  const base = annualHazard(n);
  const spatial = migrationActive(worldState);

  // Index the settlement updates by save id (the strike mutates THESE, the persisted set).
  /** @type {Map<string, number>} */
  const updateIndex = new Map();
  updates.forEach((u, i) => updateIndex.set(String(u.saveId), i));
  let nextUpdates = updates.slice();
  let nextWorldState = worldState;
  /** @type {Array<Record<string, unknown>>} */
  const newsEntries = [];
  /** @type {Array<Record<string, unknown>>} */
  const receipts = [];
  let changed = false;
  // THE WARD RESERVES (§5). Read once, folded back once. A dark lane never builds the
  // draft (bufferInputFor answers null for every settlement), so `bufferDraft` stays
  // the empty object, `bufferTouched` stays false, and the ledger write below is never
  // reached: no key materializes behind a dark switch.
  /** @type {import('./magicBufferApply.js').MagicBufferLedger} */
  const bufferDraft = { ...(readMagicBufferLedger(worldState) || {}) };
  let bufferTouched = false;

  // Codepoint-sorted settlement order (deterministic strike sequencing).
  const ordered = items
    .map((it) => String(it.id))
    .sort();

  // ── EXPOSURE LOADING (stage 0): redistribute the fixed realm hazard budget by a
  // NORMALIZED terrain+dwell weight. The per-settlement hazard is base × factor where
  // the factors mean to 1 across the realm ⇒ the realm-mean hazard equals annualHazard
  // (the exposure-normalization pin). PURE, no rng: the `disaster:*` fork order is
  // untouched — only the threshold each draw compares against moves. ──
  const itemById = new Map(items.map((it) => [String(it.id), it]));
  const rawExposure = ordered.map((id) => {
    const it = itemById.get(id);
    const priorStrikes = Array.isArray(it?.settlement?.calamityHistory) ? it.settlement.calamityHistory.length : 0;
    return exposureMultiplier({ terrain: resolveSettlementTerrain(it), priorStrikes });
  });
  const normExposure = normalizeExposure(rawExposure);
  /** @type {Map<string, { hazard: number, factor: number }>} */
  const hazardById = new Map();
  ordered.forEach((id, i) => hazardById.set(id, {
    hazard: Math.min(1, base * (Number.isFinite(normExposure[i]) ? normExposure[i] : 1)),
    factor: Number.isFinite(normExposure[i]) ? normExposure[i] : 1,
  }));

  for (const id of ordered) {
    const item = itemById.get(id);
    const snapSettlement = item?.settlement;
    if (!snapSettlement) continue;
    if (lifecycleStatusOf(snapSettlement)) continue; // MOVERS SKIP REMNANTS (r2 economy-upswing-1): a corpse cannot be re-struck
    // Cooldown-via-stamp: the settlement's own history IS the record.
    if (withinCooldown(lastStampYear(snapSettlement), year)) continue;
    // ONE seeded annual draw against this settlement's EXPOSURE-LOADED hazard. Same
    // year ⇒ same result (idempotent), so a re-run that re-crosses the boundary
    // produces the identical strike.
    const exposure = hazardById.get(id) || { hazard: base, factor: 1 };
    const strikeRng = forkFn(`disaster:${id}:${year}`);
    if (!rollStrike({ rng: strikeRng, hazard: exposure.hazard })) continue;

    const ui = updateIndex.get(id);
    if (ui === undefined) continue; // no persisted update for this settlement (skip safely)
    const settlement0 = /** @type {CalSettlement} */ (nextUpdates[ui].settlement);
    if (!settlement0) continue;

    // ── THE DISASTER BUFFER (§5) — K2's regime reading supplies BOTH the exploitation
    // gate and the economy axis (law 3: this kernel derives neither), and the ward
    // reserve arrives with its banded dwell already applied. Null while the lane is
    // dark, which makes every buffer expression downstream the identity. ──
    const buffer = bufferInputFor({ rules, worldState: nextWorldState, item, id, year });

    // ── Resolve the strike through the SHARED path (organic ≡ force at natural
    // severity). All draws forked off the settlement-year seed; PROSE is bucket-
    // neutral (the mechanism is type-blind, so is its voice). ──
    const struck = resolveStrikeOnSettlement({
      settlement: settlement0, item, id, year, tick, forkFn, severity: null, buffer,
    });
    const { stamp, loss, roster, prod, settlementName, relief } = struck;
    let settlement = struck.settlement;

    // THE RESERVE IS SPENT (§5's second-shock window made durable). Written even when
    // the draw was zero and the recovery moved the number, so the stored year stays
    // the year the reserve was last true; a record that recovered to full is dropped
    // by writeMagicBufferLedger rather than persisted.
    if (buffer) {
      bufferDraft[id] = { charge01: relief ? relief.chargeAfter01 : buffer.charge01, year };
      bufferTouched = true;
    }

    // Write the mutated settlement back into the update set.
    nextUpdates[ui] = { ...nextUpdates[ui], settlement };
    changed = true;

    // ── The mass exodus — route through M4's realized-debit path (conservation). ──
    if (loss.exodus > 0) {
      const exodusOutcome = buildExodusOutcome({
        id, exodus: loss.exodus, spatial, snapshot, pIndex, tick,
      });
      // Debit the origin (+ credit aspatial destinations) via the proven apply path,
      // source FIRST (the realized-fraction guard keys on the negative delta).
      nextUpdates = applyExodusToUpdates(nextUpdates, updateIndex, exodusOutcome, id);
      if (spatial) {
        // SPATIAL: the realized-debit dispatch — collectRealizedEmigrationEvents reads
        // the applied (auto-mode) shed pool; dispatchMigrations enqueues the refugee
        // columns and ASSERTS Σarrivals+Σdeaths==Σdepartures. The RELEASE half lands
        // hopWeeks later via the existing releaseMigrationArrivals (same ledger).
        const events = collectRealizedEmigrationEvents([exodusOutcome]);
        const migration = dispatchMigrations({
          events,
          snapshot: /** @type {import('./migrationKernel.js').MigSnapshot} */ (/** @type {unknown} */ (snapshot)),
          pIndex: /** @type {import('./migrationKernel.js').PressureIndex} */ (/** @type {unknown} */ (pIndex)),
          digest, worldState: nextWorldState, rng, season, tick,
        });
        if (migration.changed) nextWorldState = migration.worldState;
        for (const r of migration.receipts) receipts.push({ id, kind: 'exodus', ...r });
      } else {
        receipts.push({ id, kind: 'exodus', departures: loss.exodus, aspatial: true });
      }
    }

    receipts.push({
      // `type` stays as the COSMETIC flavor hint (a structured display suggestion); the
      // prose and title speak the bucket. `exposure` names the loaded geography, never
      // a disaster kind (the exposure receipts pin).
      id, kind: 'strike', type: stamp.type, exposure: Math.round(exposure.factor * 10000) / 10000,
      deaths: loss.deaths, exodus: loss.exodus,
      k: stamp.targets.length, targets: stamp.targets, removed: roster.removedNames,
      severedExports: prod.severedExports, demotedTier: settlement.tier,
      exposureNote: 'Struck where the geography is most exposed.',
      // §5's receipt: what the wards held, and what paid for it. Absent when the lane
      // is dark or when nothing was absorbed, so a receipt never boasts about a buffer
      // that did nothing.
      ...(relief ? { relief: bufferReceipt(relief) } : {}),
    });
    newsEntries.push(strikeNews(id, settlementName, stamp.name, loss, stamp.targets.length, tick, now));
  }

  // Fold the ward reserves back, DROP-WHEN-EMPTY. Skipped entirely when the lane was
  // dark, so a dormant world is not even offered the chance to grow a key.
  if (bufferTouched) nextWorldState = writeMagicBufferLedger(nextWorldState, bufferDraft);

  return { settlementUpdates: nextUpdates, worldState: nextWorldState, changed, newsEntries, receipts };
}

/**
 * Build the population_emigration outcome for the exodus — shape-identical to the
 * populationDynamics emigration candidate so it rides the EXISTING machinery:
 * spatial ⇒ the spatialEmigration shed marker (M4 dispatch); aspatial ⇒ the
 * distributeMigrants credits (the existing population-flight term). applyMode 'auto'
 * so it passes the realized-debit (never-proposal) guard.
 * @param {{ id: string, exodus: number, spatial: boolean, snapshot: CalSnapshot,
 *   pIndex: CalPIndex, tick: number }} args
 * @returns {CalOutcome}
 */
export function buildExodusOutcome({ id, exodus, spatial, snapshot, pIndex, tick }) {
  /** @type {CalPopDelta[]} */
  const populationDeltas = [{ saveId: id, delta: -exodus, reason: 'Fled the calamity.' }];
  /** @type {CalOutcome['metadata']} */
  const metadata = { populationKind: 'emigration' };
  if (spatial) {
    metadata.spatialEmigration = { loss: exodus };
  } else {
    const migrants = Math.max(0, Math.round(exodus * 0.45));
    const transfer = distributeMigrants({ sourceId: id, migrants, snapshot, pressureIdx: pIndex, mode: 'roll', tick });
    for (const d of transfer.deltas) populationDeltas.push({ saveId: d.saveId, delta: d.delta, reason: String(d.reason || '') });
    metadata.transferMode = transfer.mode;
    metadata.migrants = migrants;
  }
  return {
    id: `calamity.exodus.${stablePart(id)}.${tick}`,
    type: 'population',
    candidateType: 'population_emigration',
    ruleId: 'population_emigration',
    ruleFamily: 'population',
    targetSaveId: id,
    applyMode: 'auto',
    populationDeltas,
    metadata,
  };
}

/**
 * Apply an exodus outcome to the settlement updates via the proven population apply
 * path, SOURCE FIRST (the origin's negative delta records the realized fraction the
 * paired credits scale by). Returns a new updates array.
 * @param {CalUpdate[]} updates @param {Map<string, number>} updateIndex
 * @param {CalOutcome} outcome @param {string} originId
 * @returns {CalUpdate[]}
 */
export function applyExodusToUpdates(updates, updateIndex, outcome, originId) {
  const next = updates.slice();
  const affected = [originId, ...outcome.populationDeltas.map((d) => String(d.saveId))
    .filter((sid) => sid !== originId)];
  const seen = new Set();
  for (const saveId of affected) {
    if (seen.has(saveId)) continue;
    seen.add(saveId);
    const ui = updateIndex.get(saveId);
    if (ui === undefined) continue;
    const settlement = next[ui].settlement;
    if (!settlement) continue;
    const applied = applyPopulationOutcomeToSettlement(
      /** @type {import('../settlement.schema.js').SimSettlement} */ (/** @type {unknown} */ (settlement)),
      outcome, saveId);
    if (applied !== settlement) next[ui] = { ...next[ui], settlement: /** @type {CalSettlement} */ (applied) };
  }
  return next;
}

/**
 * A calamity-strike wizard-news entry (house voice, AGGREGATE — no npc named).
 * BUCKET-NEUTRAL: the prose names "a calamity" / "the exposed land", never a
 * disaster kind (the mechanism is type-blind; the flavor is the DM's slot).
 * @param {string} id @param {string} settlementName @param {string} stampName
 * @param {{ deaths: number, exodus: number }} loss
 * @param {number} k @param {number} tick @param {string|null} now
 * @returns {Record<string, unknown>}
 */
function strikeNews(id, settlementName, stampName, loss, k, tick, now) {
  return {
    id: `wizard_news.${tick}.calamity.${stablePart(id)}`,
    tick,
    createdAt: now,
    scope: 'regional',
    significance: 'major',
    severity: 0.8,
    score: 88,
    headline: stampName,
    summary: pickLine(CALAMITY_SUMMARIES, `${id}::${tick}`, {
      name: settlementName,
      ruin: `${k === 1 ? 'an institution lies' : k > 1 ? `${numberWord(k)} institutions lie` : 'no institution lies'} in ruin`,
      deaths: quantityWords(loss.deaths),
    }),
    kind: 'applied',
    impactKind: 'calamity',
    channelType: 'disaster',
    settlementIds: [id],
    impactIds: [],
    channelIds: [],
    sourceEventId: `calamity.${id}.${tick}`,
    tags: ['world_pulse', 'calamity', 'disaster'],
    reasons: [pickLine(CALAMITY_REASONS, `${id}::${tick}::reason`)],
  };
}

export { CALAMITY_TUNING };
