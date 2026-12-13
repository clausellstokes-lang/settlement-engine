/**
 * domain/worldPulse/tradeWar.js — the trade-war core.
 *
 * "C's primary trade partner for commodity K" is a CONTESTABLE PRIZE. Incumbent
 * A holds it (derived, never stored — the strongest confirmed supplier channel
 * into C for K); challenger B contests to replace A. The contest math, the
 * incumbency amplifier, the determinism, and the tie-break all live in the
 * shared primitive `contestOverThirdParty`; this module is a thin caller that
 * enumerates contests deterministically and supplies a single blended 0..1
 * `scoreFor` per contender.
 *
 *   scoreFor(X) = supplyCompleteness(X,K) × economicStrength(X) × standing(X↔C)
 *
 * A flip re-points C's primary trade_dependency channel to the winner, stamps a
 * trade-realignment condition, and (confidence-gated) either WINDS the defeated
 * incumbent DOWN (a peaceful cold_war on A↔B) or lets A ESCALATE — A turns
 * the pair hostile and deposits a war intent for the one war opener to judge
 * next tick (conquest path stays open, never automatic).
 *
 * HARD OVERRIDE — vassalage: if C is a vassal of X and the overlord compels the
 * trade, X wins regardless of the roll. The forced commitment is ROUTED THROUGH
 * the coerced vassal's economy: a `vassal_trade_coercion` strain condition is
 * stamped on C so the existing `vassal_rebellion` escape valve stays reachable —
 * a vassal forced into a ruinous trade can still rebel.
 *
 * ANTI-OSCILLATION: the contest primitive amplifies the incumbent + raises the
 * hold ceiling (hysteresis). This module ADDS a caller-side cooldown: after a flip,
 * `lastFlipTick` per prize is stored in `worldState.tradeWarState`. Within the
 * cooldown window a re-flip is suppressed (the prior winner holds).
 *
 * DETERMINISM CONTRACT (sacred, identical to the war layer):
 *   - No Date.now / Math.random / argless new Date. RNG is INJECTED; the contest
 *     forks on the FROZEN contest recipe (`contest:<channelType>:<prizeId>:<tick>`);
 *     the escalation/wind-down decision forks on a stable per-prize key.
 *   - Every output iteration is over a CODEPOINT-SORTED key list — buyers,
 *     commodities, contenders. Never a Map/Set/Object insertion order.
 *   - All reads come from the SINGLE pre-tick snapshot. The cooldown ledger is
 *     read pre-tick and rewritten as a fresh object (never aliased).
 *
 * GATED + byte-identical when OFF: `!rules.warLayerEnabled` ⇒ pure no-op
 * returning empties + the world's existing tradeWarState reference untouched.
 */

import { contestOverThirdParty } from '../region/contestOverThirdParty.js';
import { mintDirectedChannel } from '../region/graph.js';
import { normalizeGood } from '../region/goodsCatalog.js';
// ENGINE STEP 6 unit 2 (a1), the chair's principle (E-141 point 5 (a); N-7): a list's entry is read as its goods, keyed
import { catalogueGoodsOfEntry, catalogueEntryOfId, OWN_GOOD_ID_PREFIX } from '../supply/listEntryGoods.js';
import { clamp01 } from '../region/contestMath.js';
import { supplyCompleteness } from './supplyCompleteness.js';
import {
  settlementStrength,
  buildPressureSummary,
  getRelationshipSettlements,
  relationshipKeyFromEdge,
  normalizeRelationshipEdge,
  ensureRelationshipState,
  relationshipRoles,
} from './relationshipEvolution.js';
import { deriveSettlementPressures, pressureIndex } from './pressureModel.js';
import { stablePart } from './worldState.js';
// W-C3 item 2c EMBARGO AS CONSCIENCE: a buyer whose EFFECTIVE tolerance abhors a supplier's
// active morally-loaded institutions penalizes that supplier's trade score. Absent objection
// ⇒ mult 1 ⇒ byte-identical partner selection (the neutrality interlock the brief names).
import { effectiveToleranceOf, institutionConscience } from './institutionTolerance.js';
import { canonicalRelationshipSeed } from './relationshipEdgeSeed.js';
// TR-1 / CPL-1 TRADE→WAR (couplingRegistryTrade.js). ONE evidence factory, two signs:
// the defeated incumbent's standing commercial case against the winner, and the standing
// partnership that argues against cutting the tie. Absent flag or absent ledger ⇒ both
// read 0 ⇒ byte-identical. One-directional: commercialReasons never imports this module.
import { makeCommercialPressureRead } from './commercialReasons.js';
// STYLE-2 C2 (SW-12): the intro lines below carry variants by vantage, chosen by the house
// idiom — the zero-import selection kernel keyed on the outcome's own stable id (no rng
// draw, so the contest's and the escalation's draws are untouched).
import { pickLine } from './proseSelection.js';
/** The slots a prose line fills (STYLE-2 SW-12). @typedef {Record<string, string>} TradeWarLineSlots */

/**
 * Shared war/trade/occupation sim-shape typedefs (see ./pulseShapes.js).
 * @typedef {import('./pulseShapes.js').PulseSnapshot} PulseSnapshot
 * @typedef {import('./pulseShapes.js').WorldState} WorldState
 * @typedef {import('./pulseShapes.js').RegionGraph} RegionGraph
 * @typedef {import('./pulseShapes.js').PulseOutcome} PulseOutcome
 * @typedef {import('./pulseShapes.js').Rng} Rng
 */

const CHANNEL_TYPE = 'trade_primacy';
const TRADE_CARRIERS = ['trade_dependency', 'trade_route', 'export_market'];
// A challenger needs a minimally-complete supply chain to even contest.
const MIN_CHAIN = 0.2;
// Anti-thrash: after a flip, suppress re-flips for this many ticks (this caller-side
// cooldown — the primitive's hysteresis is the other half).
const FLIP_COOLDOWN_TICKS = 6;
// [worldpulse-religion-trade-2] G1d — a STANDING vassal_trade_coercion re-stamps its
// strain condition every tick the overlord holds the prize. Metronome it: re-emit only
// on a real change of the compelled winner, or once per this renewal window (aligned to
// FLIP_COOLDOWN_TICKS). Rides the EXISTING tradeWarState ledger (a new lastCoercionTick
// field on the per-prize entry — no new top-level worldState key).
const COERCION_RENEWAL_TICKS = 6;
// Escalation gate: only a CONFIDENT defeated incumbent can request a march
// (the one opener still judges it; most losers wind down).
const ESCALATION_CONFIDENCE = 0.5;
// TR-1 THE CASUS COMMERCII SEAM (the ONE trade-war edit that wave makes). How much a
// standing commercial grievance — net of the standing partnership that argues against
// breaking the tie — may move the escalation probability. It moves the PROBABILITY only,
// never the strength short-circuit above it, so the number of rng draws is identical in
// both flag states and a dark world is byte-identical rather than merely similar.
const COMMERCIAL_PRESSURE_W = 0.25;

/** @param {string} a @param {string} b @returns {number} */
const codepoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// STYLE-2 C2 (SW-12) — the realignment and wind-down lines, said as what changed in the
// market and for whom. Every slot is one the writer holds: the buyer, the new supplier,
// the displaced one (or "its old supplier"), the good. Four vantages per intro pool.
const REALIGN_SUMMARY = Object.freeze([
  (/** @type {TradeWarLineSlots} */ x) => `${x.buyer}'s ${x.good} now comes from ${x.winner}; ${x.defeated} has lost the trade.`,
  (/** @type {TradeWarLineSlots} */ x) => `${x.buyer}'s buyers have stopped dealing with ${x.defeated} and buy their ${x.good} from ${x.winner}.`,
  (/** @type {TradeWarLineSlots} */ x) => `${x.buyer} has given its ${x.good} trade to ${x.winner}, and ${x.defeated} has lost a market.`,
  (/** @type {TradeWarLineSlots} */ x) => `The ${x.good} on sale in ${x.buyer} now comes from ${x.winner}, not ${x.defeated}.`,
]);
const WINDDOWN_HEADLINE = Object.freeze([
  (/** @type {TradeWarLineSlots} */ x) => `${x.defeated} loses its ${x.good} trade with ${x.buyer}`,
  (/** @type {TradeWarLineSlots} */ x) => `${x.buyer} stops buying ${x.defeated}'s ${x.good}`,
  (/** @type {TradeWarLineSlots} */ x) => `${x.defeated} loses ${x.buyer}'s ${x.good} trade to ${x.winner}`,
  (/** @type {TradeWarLineSlots} */ x) => `${x.buyer} takes its ${x.good} trade away from ${x.defeated}`,
]);
const WINDDOWN_SUMMARY = Object.freeze([
  (/** @type {TradeWarLineSlots} */ x) => `${x.defeated}'s ${x.good} no longer sells in ${x.buyer}; ${x.winner} has the trade now.`,
  (/** @type {TradeWarLineSlots} */ x) => `${x.defeated}'s rulers have let ${x.buyer}'s ${x.good} market go without a fight.`,
  (/** @type {TradeWarLineSlots} */ x) => `In ${x.defeated} the ${x.good} sellers have lost ${x.buyer}'s custom to ${x.winner}.`,
  (/** @type {TradeWarLineSlots} */ x) => `${x.good[0].toUpperCase()}${x.good.slice(1)} from ${x.defeated} is no longer on sale in ${x.buyer}; ${x.winner}'s has taken its place.`,
]);

/**
 * Canonical good id for a label/object, or null.
 * @param {any} value @returns {string|null}
 */
function goodId(value) {
  if (typeof value === 'string' && value.startsWith(OWN_GOOD_ID_PREFIX)) return value; // a good's own id (N-7) is already its key
  const good = normalizeGood(value);
  return good ? good.id : null;
}

/**
 * Per-settlement economic strength lookup from the SINGLE pre-tick snapshot —
 * the SAME `settlementStrength` over the SAME pressure index the war layer and
 * the relationship contests read, so the trade war's economic term can never
 * diverge from war's confidence gate.
 * @param {PulseSnapshot} snapshot @returns {(id: any) => number}
 */
function buildStrengthLookup(snapshot) {
  const pIndex = pressureIndex(deriveSettlementPressures(snapshot));
  const cache = new Map();
  return (/** @type {any} */ id) => {
    const key = String(id);
    if (cache.has(key)) return cache.get(key);
    const item = snapshot?.byId?.get?.(key);
    const strength = item ? settlementStrength(item, buildPressureSummary(pIndex, key)) : 0;
    cache.set(key, strength);
    return strength;
  };
}

/**
 * The relationship state between two settlements, resolved from the pre-tick
 * edges + relationshipStates. Returns `{ relState, edge, roles }` or null.
 * @param {PulseSnapshot} snapshot @param {any} a @param {any} b
 */
function relationshipBetween(snapshot, a, b) {
  const states = snapshot?.worldState?.relationshipStates || {};
  const aId = String(a);
  const bId = String(b);
  for (const rawEdge of snapshot?.regionalGraph?.edges || snapshot?.relationships || []) {
    const edge = normalizeRelationshipEdge(rawEdge);
    const s = getRelationshipSettlements(edge);
    const paired = (String(s.from) === aId && String(s.to) === bId)
      || (String(s.from) === bId && String(s.to) === aId);
    if (!paired) continue;
    const relState = ensureRelationshipState(edge, states[relationshipKeyFromEdge(rawEdge)]);
    return { relState, edge: rawEdge, roles: relationshipRoles(edge, relState) };
  }
  return null;
}

/**
 * Diplomatic standing of supplier X toward buyer C in 0..1. A composite of
 * trust, relationshipType, and (negatively) resentment/fear. A hostile/cold_war
 * tie takes a significant-but-not-fatal demerit (never a hard zero — §3.2).
 * No relationship ⇒ a neutral baseline.
 * @param {PulseSnapshot} snapshot @param {string} supplierId @param {string} buyerId @returns {number}
 */
function diplomaticStanding(snapshot, supplierId, buyerId) {
  const rel = relationshipBetween(snapshot, supplierId, buyerId);
  if (!rel) return 0.5;
  const { relState } = rel;
  const base = clamp01(0.5 + relState.trust * 0.35 - relState.resentment * 0.3 - relState.fear * 0.1);
  const typeBias = /** @type {Record<string, number>} */ ({
    allied: 1.15,
    patron: 1.12,
    vassal: 1.12,
    trade_partner: 1.08,
    neutral: 1,
    rival: 0.8,
    cold_war: 0.6,
    hostile: 0.5,
  })[relState.relationshipType] ?? 1;
  return clamp01(base * typeBias);
}

/**
 * Is C a vassal of X, with the overlord able to compel C's trade? Returns the
 * overlord id when X is C's overlord (the hard-override holder), else null.
 * @param {PulseSnapshot} snapshot @param {string} buyerId @param {string} supplierId
 */
function overlordOver(snapshot, buyerId, supplierId) {
  const rel = relationshipBetween(snapshot, supplierId, buyerId);
  if (!rel) return null;
  if (rel.relState.relationshipType !== 'vassal') return null;
  const { seniorId, juniorId } = rel.roles;
  if (String(juniorId) !== String(buyerId)) return null;
  if (String(seniorId) !== String(supplierId)) return null;
  return { overlordId: seniorId, vassalId: juniorId, relKey: relationshipKeyFromEdge(rel.edge) };
}

/**
 * Confirmed trade carriers INTO buyer C, codepoint-keyed. Each yields the
 * supplier id and channel strength; goods are matched to the commodity.
 * @param {PulseSnapshot} snapshot @param {string} buyerId @param {string} commodityId @returns {Map<string, any>}
 */
function suppliersInto(snapshot, buyerId, commodityId) {
  const id = String(buyerId);
  const channels = snapshot?.regionalGraph?.channels || snapshot?.channels || [];
  const bySupplier = new Map();
  for (const channel of channels) {
    if (String(channel?.to) !== id) continue;
    if (!TRADE_CARRIERS.includes(String(channel?.type))) continue;
    if (String(channel?.status || 'confirmed') !== 'confirmed') continue;
    const goods = Array.isArray(channel?.goods) ? channel.goods : [];
    // A channel with declared goods must include K; a general (goods-less) tie
    // only counts when the supplier actually exports K (checked by eligibility).
    if (goods.length && !goods.some((/** @type {any} */ g) => goodId(g) === commodityId)) continue;
    const supplierId = String(channel.from);
    const strength = clamp01(channel.strength ?? channel.severity ?? 0.45);
    const prev = bySupplier.get(supplierId) || 0;
    if (strength > prev) bySupplier.set(supplierId, strength);
  }
  return bySupplier;
}

/**
 * Codepoint-sorted commodities C imports (primaryImports), as canonical ids.
 * @param {PulseSnapshot} snapshot @param {string} buyerId @returns {string[]}
 */
function importedCommodities(snapshot, buyerId) {
  const entry = snapshot?.byId?.get?.(String(buyerId));
  const eco = entry?.settlement?.economicState || entry?.settlement?.economy || {};
  const imports = eco.primaryImports || eco.imports || [];
  const ids = new Set();
  for (const imp of imports) for (const g of catalogueGoodsOfEntry(imp)) ids.add(g.id);
  return [...ids].sort(codepoint);
}

/**
 * Does supplier X export commodity K (production eligibility, §3.2)?
 * @param {PulseSnapshot} snapshot @param {string} supplierId @param {string} commodityId @returns {boolean}
 */
function exportsCommodity(snapshot, supplierId, commodityId) {
  const entry = snapshot?.byId?.get?.(String(supplierId));
  const eco = entry?.settlement?.economicState || entry?.settlement?.economy || {};
  const exportsList = eco.primaryExports || eco.exports || [];
  for (const e of exportsList) { if (catalogueGoodsOfEntry(e).some((g) => g.id === commodityId)) return true; }
  // Production also counts via supplyCompleteness producing a non-zero score.
  return supplyCompleteness(snapshot, supplierId, commodityId) > 0;
}

/**
 * The DERIVED incumbent: C's current primary supplier for K — the strongest
 * confirmed carrier into C for K, codepoint tie-break. Null when none.
 * @param {any} supplierStrengths @returns {string|null}
 */
function deriveIncumbent(supplierStrengths) {
  let best = null;
  let bestStrength = -Infinity;
  for (const id of [...supplierStrengths.keys()].sort(codepoint)) {
    const s = supplierStrengths.get(id);
    if (s > bestStrength) { best = id; bestStrength = s; }
  }
  return best;
}

/**
 * The set of prize keys that a LIVE (buyer, imported-commodity) pair could
 * crown this tick — `${stablePart(buyer)}:${stablePart(commodity)}` for every
 * buyer present in the snapshot and every commodity it still imports, built
 * with the SAME key construction the persist step uses. Used to prune the
 * cooldown ledger so a buyer that left the snapshot, or a commodity C no longer
 * imports, can't leave a stale `tradeWarState` entry growing unbounded — the
 * pruneFactionStates/pruneNpcStates hygiene the war/occupation layers already
 * have. Derived purely from the pre-tick snapshot (deterministic).
 * @param {PulseSnapshot} snapshot @param {string[]} buyers @returns {Set<string>}
 */
function liveTradeWarPrizeKeys(snapshot, buyers) {
  const keys = new Set();
  for (const buyerId of buyers) {
    if (!snapshot?.byId?.has?.(String(buyerId))) continue;
    for (const commodityId of importedCommodities(snapshot, buyerId)) {
      keys.add(`${stablePart(buyerId)}:${stablePart(commodityId)}`);
    }
  }
  return keys;
}

/**
 * A probability-1 condition outcome (the §A1 stressor-condition shape).
 * @param {{ id: string, archetype: string, targetSaveId: any, severity: number, headline: string,
 *   summary: string, reasons: string[], tick: number, sourceEventTargetId: any, causes: any[] }} args
 */
function conditionOutcome({ id, archetype, targetSaveId, severity, headline, summary, reasons, tick, sourceEventTargetId, causes }) {
  return {
    id,
    type: 'condition',
    candidateType: archetype,
    ruleId: `trade_war_${archetype}`,
    ruleFamily: 'stressor',
    applyMode: 'auto',
    probability: 1,
    targetSaveId,
    severity,
    headline,
    summary,
    reasons,
    condition: {
      archetype,
      severity,
      triggeredAt: { tick, sourceEventType: 'TRADE_WAR', sourceEventTargetId },
      causes,
    },
  };
}

/**
 * Evaluate the trade war for one tick.
 *
 * @param {Object} args
 * @param {PulseSnapshot} args.snapshot   the SINGLE pre-tick world snapshot
 * @param {WorldState} args.worldState
 * @param {Rng} args.rng
 * @param {number} args.tick
 * @param {string|null} [args.now]
 * @param {{ warLayerEnabled?: boolean, casusCommerciiEnabled?: boolean }} args.rules
 * @returns {{ outcomes: any[], graphChannels: any[], tradeWarState: Record<string, any>, dispositionDeltas: Array<{id:string, outcome:'win'|'loss', magnitude?:number}> }}
 */
export function evaluateTradeWar({ snapshot, worldState, rng, tick = 0, now = null, rules = {} }) {
  const existingState = worldState?.tradeWarState || {};
  // ── Gate: byte-identical no-op when OFF. Return the existing ledger ref. ────
  if (!rules?.warLayerEnabled) {
    return { outcomes: [], graphChannels: [], tradeWarState: existingState, dispositionDeltas: [] };
  }

  // TR-1's gate, read BY NAME with the strict idiom — a flag read only through a frozen
  // list conjunction is invisible to the engine-gated-key census, which is a hole this
  // estate has already been bitten by once. Dark ⇒ null ⇒ the escalation arithmetic below
  // never sees a commercial term and the ledger is never opened.
  const commercialPressure = rules?.casusCommerciiEnabled === true
    ? makeCommercialPressureRead(worldState)
    : null;
  const strengthFor = buildStrengthLookup(snapshot);
  // item 2c: per-settlement effective tolerance (patron conviction + trade drift) + a supplier's
  // standing institutions, for the conscience embargo. Absent ledger ⇒ tolerance is the patron
  // conviction; a neutral buyer or a supplier with no abhorrent institution ⇒ mult 1 (identical).
  const toleranceLedger = worldState?.institutionTolerance || null;
  const toleranceFor = (/** @type {string} */ id) => effectiveToleranceOf(snapshot?.byId?.get?.(String(id))?.settlement || {}, toleranceLedger, id);
  const institutionsFor = (/** @type {string} */ id) => snapshot?.byId?.get?.(String(id))?.settlement?.institutions || [];
  const outcomes = [];
  const graphChannels = [];
  // Disposition write-side: id-stable win/loss attributions from the trade
  // contests that FLIPPED this tick. The winner/defeated ids are derived from
  // primarySupplierInto (channel-strength + codepoint tie-break) and the
  // relationshipRoles vassal override, never raw edge orientation — so a
  // reversed-authored save credits the SAME new primary partner. Empty unless a
  // flip lands; folded into next-tick dispositionStats post-apply by the caller.
  /** @type {Array<{id:string, outcome:'win'|'loss', magnitude?:number}>} */
  const dispositionDeltas = [];
  // Copy the ledger; never mutate the world's record in place.
  const tradeWarState = { ...existingState };

  const nameFor = (/** @type {any} */ id) => {
    const item = snapshot?.byId?.get?.(String(id));
    return item?.name || item?.settlement?.name || String(id);
  };
  const commodityLabelFor = (/** @type {any} */ commodityId) => {
    const good = catalogueEntryOfId(commodityId);
    return good?.label || good?.sourceLabel || commodityId;
  };
  // The good as a word inside a sentence ("iron", "salted fish"); the headline that names
  // it as a title keeps the label's own case.
  const goodWordFor = (/** @type {unknown} */ commodityId) => String(commodityLabelFor(commodityId)).toLowerCase();

  // ── Enumerate contests deterministically: every buyer C (codepoint), every
  //    imported commodity K (codepoint). ──────────────────────────────────────
  const buyers = (snapshot?.settlements || []).map((/** @type {any} */ item) => String(item.id)).sort(codepoint);

  // ── Prune stale prize entries before the contest loop: a buyer that left the
  //    snapshot, or a commodity C no longer imports, can never be re-crowned, so
  //    its cooldown-ledger entry would otherwise grow unbounded (the prune pass
  //    warPosture/occupations already have). Drop any entry whose key isn't a
  //    live (buyer ∈ byId, imported-commodity) prize this tick.
  const livePrizeKeys = liveTradeWarPrizeKeys(snapshot, buyers);
  for (const prizeKey of Object.keys(tradeWarState)) {
    if (!livePrizeKeys.has(prizeKey)) delete tradeWarState[prizeKey];
  }

  for (const buyerId of buyers) {
    // item 2c: the buyer's effective tolerance is fixed across its commodity contests.
    const buyerTol = toleranceFor(buyerId);
    for (const commodityId of importedCommodities(snapshot, buyerId)) {
      // Candidate suppliers = confirmed carriers into C for K whose supplier
      // both exports K and clears the minimum-chain gate.
      const supplierStrengths = suppliersInto(snapshot, buyerId, commodityId);
      const eligible = [...supplierStrengths.keys()]
        .filter(supplierId => supplierId !== buyerId)
        .filter(supplierId => exportsCommodity(snapshot, supplierId, commodityId))
        .filter(supplierId => supplyCompleteness(snapshot, supplierId, commodityId) >= MIN_CHAIN)
        .sort(codepoint);
      if (eligible.length < 2) continue; // need an incumbent + ≥1 challenger

      const prizeId = `${stablePart(buyerId)}:${stablePart(commodityId)}`;
      const incumbentId = deriveIncumbent(
        new Map(eligible.map(id => [id, supplierStrengths.get(id)])),
      );

      // scoreFor(X) = supplyCompleteness × economicStrength × diplomaticStanding,
      // all 0..1, blended as a product into a single 0..1 claim. (The PRIMITIVE
      // takes the log-odds of this — never a raw product across contenders.)
      const contenders = eligible.map(supplierId => {
        const sup = supplyCompleteness(snapshot, supplierId, commodityId);
        const eco = strengthFor(supplierId);
        const dip = diplomaticStanding(snapshot, supplierId, buyerId);
        let scoreFor = clamp01(sup * eco * dip);
        // Allied/vassal supplier bias: a friendly supplier is a stronger claim.
        const rel = relationshipBetween(snapshot, supplierId, buyerId);
        if (rel && ['allied', 'patron', 'vassal'].includes(rel.relState.relationshipType)) {
          scoreFor = clamp01(scoreFor + 0.15);
        }
        // item 2c EMBARGO AS CONSCIENCE: applied LAST so it bites even a friendly supplier —
        // conscience is not free and takes no compensating bonus. mult 1 ⇒ byte-identical.
        const consc = institutionConscience(buyerTol, institutionsFor(supplierId));
        if (consc.mult < 1) scoreFor = clamp01(scoreFor * consc.mult);
        return { id: supplierId, scoreFor, embargo: consc.mult < 1 ? consc : null };
      });

      // ── HARD OVERRIDE: an overlord compels its vassal C's trade. The FIRST
      //    eligible supplier that is C's overlord forces the win (codepoint
      //    order → deterministic). Force its scoreFor → ~1 and pin the winner. ─
      let forcedOverlord = null;
      for (const supplierId of eligible) {
        const over = overlordOver(snapshot, buyerId, supplierId);
        if (over) { forcedOverlord = { supplierId, ...over }; break; }
      }

      let result;
      let coercionEmitted = false;
      if (forcedOverlord) {
        // Deterministic: no rng when forced (probability-1 bypass).
        for (const c of contenders) {
          if (c.id === forcedOverlord.supplierId) c.scoreFor = 1;
        }
        const priorEntryForced = tradeWarState[prizeId];
        const priorWinner = priorEntryForced?.winnerId ?? incumbentId;
        result = {
          prizeId,
          channelType: CHANNEL_TYPE,
          winnerId: forcedOverlord.supplierId,
          incumbentId,
          changed: forcedOverlord.supplierId !== priorWinner,
          contested: true,
          forced: true,
          pHold: 1,
          roll: 0,
          weights: {},
        };
        // [worldpulse-religion-trade-2] G1d — metronome the standing compulsion:
        // re-stamp the strain condition only on a real change of the compelled
        // winner, or once per renewal window. (A newly-compelled prize has no prior
        // coercion stamp ⇒ lastCoercionTick −∞ ⇒ it fires ⇒ byte-identical for a
        // fresh coercion; a HELD compulsion stops re-printing every tick.)
        const lastCoercionTick = Number.isFinite(priorEntryForced?.lastCoercionTick) ? priorEntryForced.lastCoercionTick : -Infinity;
        coercionEmitted = result.changed || (tick - lastCoercionTick >= COERCION_RENEWAL_TICKS);
        // Route the forced commitment through the vassal's ECONOMY PRESSURE so
        // `vassal_rebellion` stays reachable — a coerced ruinous trade strains C.
        if (coercionEmitted) outcomes.push(conditionOutcome({
          id: `world_outcome.vassal_trade_coercion.${prizeId}.${tick}`,
          archetype: 'vassal_trade_coercion',
          targetSaveId: buyerId,
          severity: 0.5,
          headline: `${nameFor(forcedOverlord.overlordId)} dictates ${nameFor(buyerId)}'s ${commodityLabelFor(commodityId)} trade`,
          summary: `${nameFor(forcedOverlord.overlordId)} compels its vassal ${nameFor(buyerId)} to source ${commodityLabelFor(commodityId)} from the overlord's designate, straining the local economy.`,
          reasons: [`Overlord ${nameFor(forcedOverlord.overlordId)} compels the trade. The contest is overridden.`],
          tick,
          sourceEventTargetId: forcedOverlord.overlordId,
          causes: [{ source: forcedOverlord.overlordId, effect: 'vassal_trade_coercion', reason: `${nameFor(forcedOverlord.overlordId)} forces ${nameFor(buyerId)}'s trade allocation.` }],
        }));
      } else {
        // ── Cooldown: within the flip window the prior winner holds (anti-thrash).
        const ledgerEntry = tradeWarState[prizeId];
        const lastFlipTick = Number.isFinite(ledgerEntry?.lastFlipTick) ? ledgerEntry.lastFlipTick : -Infinity;
        const inCooldown = tick - lastFlipTick < FLIP_COOLDOWN_TICKS;
        // The contest's incumbent is the prior WINNER if one is on cooldown,
        // else the derived incumbent. (A held prize keeps its holder.)
        const contestIncumbent = inCooldown
          ? (ledgerEntry?.winnerId ?? incumbentId)
          : incumbentId;

        result = contestOverThirdParty({
          prizeId,
          channelType: CHANNEL_TYPE,
          contenders,
          incumbentId: contestIncumbent,
          rng,
          tick,
        });

        if (inCooldown && result.changed) {
          // Suppress the re-flip: the holder retains the prize this window.
          result = { ...result, winnerId: contestIncumbent, changed: false, suppressed: true };
        }
      }

      // ── Persist the prize state; stamp lastFlipTick only on a real flip. ────
      // buyerId + commodityId are the REAL ids (not the slugged prizeId key) so a
      // public reader can resolve display names without un-slugging the key.
      const priorEntry = tradeWarState[prizeId] || {};
      // [worldpulse-religion-trade-2] G1d — stamp the coercion metronome only when
      // the strain condition actually re-emitted this tick; otherwise carry the
      // prior stamp. CONDITIONALLY MATERIALIZED: a prize that was never coerced
      // carries no lastCoercionTick key ⇒ its tradeWarState entry stays byte-identical.
      const nextCoercionTick = coercionEmitted ? tick : (Number.isFinite(priorEntry.lastCoercionTick) ? priorEntry.lastCoercionTick : null);
      // Preserve every supplier that actually HELD this prize and remains
      // displaced, together with ITS OWN loss tick. A single `incumbentId` is
      // only the most recent loser; a global lastFlipTick would falsely re-date
      // older losses whenever a third supplier later took the crown.
      /** @type {Record<string, number>} */
      const lostSupplierSinceTick = {};
      for (const [id, lostTick] of Object.entries(priorEntry.lostSupplierSinceTick || {})) {
        if (id && Number.isFinite(lostTick) && lostTick >= 0) {
          lostSupplierSinceTick[String(id)] = Number(lostTick);
        }
      }
      // Adopt the short-lived WR-4 draft shape, if one arrived through an
      // in-flight save, using the only clock that shape carried.
      if (Number.isFinite(priorEntry.lastFlipTick)) {
        for (const id of Array.isArray(priorEntry.lostSupplierIds)
          ? priorEntry.lostSupplierIds
          : []) {
          if (id && !Object.hasOwn(lostSupplierSinceTick, String(id))) {
            lostSupplierSinceTick[String(id)] = Number(priorEntry.lastFlipTick);
          }
        }
        // A pre-WR-4 flip row already distinguishes its winner from the
        // displaced incumbent. Migrate that still-readable fact on adoption.
        if (priorEntry.incumbentId
          && priorEntry.winnerId
          && priorEntry.incumbentId !== priorEntry.winnerId
          && !Object.hasOwn(lostSupplierSinceTick, String(priorEntry.incumbentId))) {
          lostSupplierSinceTick[String(priorEntry.incumbentId)] = Number(priorEntry.lastFlipTick);
        }
      }
      if (result.changed && result.incumbentId && result.incumbentId !== result.winnerId) {
        lostSupplierSinceTick[String(result.incumbentId)] = tick;
      }
      delete lostSupplierSinceTick[String(result.winnerId || '')];
      const orderedLostSupplierSinceTick = Object.fromEntries(
        Object.entries(lostSupplierSinceTick).sort(([a], [b]) => codepoint(a, b)),
      );
      tradeWarState[prizeId] = {
        winnerId: result.winnerId,
        incumbentId: result.incumbentId,
        buyerId: String(buyerId),
        commodityId: String(commodityId),
        lastFlipTick: result.changed ? tick : (Number.isFinite(priorEntry.lastFlipTick) ? priorEntry.lastFlipTick : null),
        updatedTick: tick,
        ...(Object.keys(orderedLostSupplierSinceTick).length
          ? { lostSupplierSinceTick: orderedLostSupplierSinceTick }
          : {}),
        ...(nextCoercionTick != null ? { lastCoercionTick: nextCoercionTick } : {}),
      };

      if (!result.changed) continue; // held — no realignment, no escalation.

      // ── FLIP: re-point C's primary trade_dependency channel to the winner. ─
      const winnerId = result.winnerId;
      const defeatedId = result.incumbentId;
      const dispositionSourceEventId = `world_outcome.trade_realignment.${prizeId}.${tick}`;
      // Disposition ratchet: the new primary partner banked a trade WIN; the displaced
      // incumbent a LOSS. (Only on a real flip — a held prize banks nothing.)
      dispositionDeltas.push({
        id: String(winnerId), outcome: 'win', magnitude: 1,
        sourceEventId: dispositionSourceEventId,
      });
      if (defeatedId && defeatedId !== winnerId) {
        dispositionDeltas.push({
          id: String(defeatedId), outcome: 'loss', magnitude: 1,
          sourceEventId: dispositionSourceEventId,
        });
      }
      const winnerStrength = clamp01(0.55 + (contenders.find(c => c.id === winnerId)?.scoreFor || 0) * 0.35);
      // Shared goods set: channelIdFor keys on goods, so the winner-mint and the
      // defeated-demote below MUST carry the identical goods to address the same channel.
      const realignGoods = [{ id: commodityId, label: commodityLabelFor(commodityId) }];
      graphChannels.push(mintDirectedChannel({
        type: 'trade_dependency',
        from: winnerId,
        to: buyerId,
        strength: winnerStrength,
        confidence: 0.8,
        explanation: `${nameFor(buyerId)} realigns its ${commodityLabelFor(commodityId)} trade to ${nameFor(winnerId)}.`,
        relationshipKey: `trade_dependency.${stablePart(winnerId)}.${stablePart(buyerId)}`,
        source: 'trade_war_realign',
        now,
      }));
      // Goods carried on the realigned channel (so the next-tick selector reads K).
      /** @type {any} */ (graphChannels[graphChannels.length - 1]).goods = realignGoods;

      // DEMOTE the defeated incumbent's trade_dependency channel below the winner's. The
      // next tick's deriveIncumbent reads RAW carrier strengths (suppliersInto), so an
      // entrenched prior-flip channel left at full strength would stay stronger than the
      // freshly-minted winner channel and the DERIVED primary would silently disagree with
      // the persisted tradeWarState.winnerId. addRegionalChannels overwrites strength by
      // channel id (type,from,to,goods), so re-minting defeated→buyer with the SAME goods
      // at winnerStrength − 0.2 lowers exactly that channel and re-aligns derived to ledger.
      if (defeatedId && defeatedId !== winnerId) {
        graphChannels.push(mintDirectedChannel({
          type: 'trade_dependency',
          from: defeatedId,
          to: buyerId,
          strength: clamp01(winnerStrength - 0.2),
          confidence: 0.8,
          explanation: `${nameFor(defeatedId)} loses its ${commodityLabelFor(commodityId)} primacy over ${nameFor(buyerId)} to ${nameFor(winnerId)}.`,
          relationshipKey: `trade_dependency.${stablePart(defeatedId)}.${stablePart(buyerId)}`,
          source: 'trade_war_realign',
          now,
        }));
        /** @type {any} */ (graphChannels[graphChannels.length - 1]).goods = realignGoods;
      }

      // item 2c: if the buyer's conscience embargoed the DISPLACED supplier, the flip IS the
      // curtailment — name it in the receipt. Absent embargo ⇒ null ⇒ reasons byte-identical.
      const defeatedEmbargo = contenders.find(c => c.id === defeatedId)?.embargo;
      const embargoReason = defeatedEmbargo && defeatedEmbargo.worst
        ? `${nameFor(buyerId)} will no longer buy from ${nameFor(defeatedId)} while it keeps a ${String(defeatedEmbargo.worst).toLowerCase()}.`
        : null;
      const tradeSlots = {
        buyer: nameFor(buyerId),
        winner: nameFor(winnerId),
        defeated: defeatedId ? nameFor(defeatedId) : 'its old supplier',
        good: goodWordFor(commodityId),
      };
      const flipReason = defeatedId
        ? `${nameFor(defeatedId)} could not keep the trade against ${nameFor(winnerId)}.`
        : `${nameFor(winnerId)} has won the trade.`;
      outcomes.push(conditionOutcome({
        id: dispositionSourceEventId,
        archetype: 'trade_realignment',
        targetSaveId: buyerId,
        severity: 0.4,
        headline: `${nameFor(buyerId)} turns to ${nameFor(winnerId)} for ${commodityLabelFor(commodityId)}`,
        summary: pickLine(REALIGN_SUMMARY, `${dispositionSourceEventId}:summary`, tradeSlots),
        reasons: embargoReason
          ? [flipReason, embargoReason]
          : [flipReason],
        tick,
        sourceEventTargetId: winnerId,
        causes: [
          { source: winnerId, effect: 'trade_realignment', reason: `${nameFor(winnerId)} won the trade contest over ${nameFor(buyerId)}.` },
          ...(embargoReason ? [{ source: buyerId, effect: 'conscience_embargo', reason: embargoReason }] : []),
        ],
      }));

      // ── Wind-down vs conquest escalation for the defeated incumbent A. ──────
      if (defeatedId && defeatedId !== winnerId && snapshot?.byId?.has?.(defeatedId)) {
        const escalationRng = rng.fork(`trade_escalation:${prizeId}:${tick}`);
        const defeatedStrength = strengthFor(defeatedId);
        // TR-1 THE SEVERANCE-MAGNITUDE READ. A court that already holds a typed, receipted
        // grievance against the winner reaches for the sword a little sooner; a court that
        // holds a real partnership with it reaches a little later. Both signs come off the
        // SAME ledger rows, so the pressure and its counterforce can never disagree about
        // what happened. Dark ⇒ severance and restraint are both 0 ⇒ the addend is exactly
        // 0 ⇒ this expression is the pre-TR-1 expression, bit for bit.
        const severance = commercialPressure?.severancePressureOf(defeatedId, winnerId) || null;
        const restraint = commercialPressure?.partnershipRestraintOf(defeatedId, winnerId) || null;
        const commercialTilt = clamp01(severance?.magnitude01 || 0) - clamp01(restraint?.magnitude01 || 0);
        const escalates = defeatedStrength >= ESCALATION_CONFIDENCE
          && escalationRng.random() < clamp01(defeatedStrength - ESCALATION_CONFIDENCE + 0.2
            + commercialTilt * COMMERCIAL_PRESSURE_W);
        if (escalates) {
          // ESCALATE THROUGH THE ONE OPENER. Hostility makes the pair eligible;
          // warIntent names the march the trade loser wants. The apply pass owns
          // both writes and the war layer still decides next tick whether posture,
          // treaty, one-army, and feasibility gates permit a real deployment.
          // When the pair had no authored edge, carry a deterministic seed so the
          // apply pass can establish it before using the ordinary label-change lane.
          const existingRelationship = relationshipBetween(snapshot, defeatedId, winnerId);
          const relationshipSeed = existingRelationship
            ? null
            : canonicalRelationshipSeed(defeatedId, winnerId);
          const relationshipKey = existingRelationship
            ? relationshipKeyFromEdge(existingRelationship.edge)
            : relationshipSeed?.relationshipKey;
          if (!relationshipKey) continue;
          const fromType = existingRelationship?.relState?.relationshipType || 'neutral';
          outcomes.push({
            ...conditionOutcome({
              id: `world_outcome.trade_war_escalation.${prizeId}.${tick}`,
              archetype: 'war_pressure',
              targetSaveId: winnerId,
              severity: clamp01(0.4 + defeatedStrength * 0.2),
              headline: `${nameFor(defeatedId)} turns hostile to ${nameFor(winnerId)} over the ${goodWordFor(commodityId)} trade`,
              summary: `${nameFor(defeatedId)} has lost ${nameFor(buyerId)}'s ${goodWordFor(commodityId)} trade to ${nameFor(winnerId)} and means to take it back by force.`,
              // THE COUPLING'S RECEIPT FIELD (CPL-1.TRADE_TO_WAR.TR-1.severance_pressure).
              // When a commercial grievance moved the gate, the march says which one, in
              // the ledger's own authored words. Dark ⇒ the spread is empty ⇒ this array
              // is the pre-TR-1 array.
              reasons: [
                `${nameFor(defeatedId)} is still strong enough to fight for the trade.`,
                ...(severance?.receipt ? [severance.receipt] : []),
              ],
              tick,
              sourceEventTargetId: defeatedId,
              causes: [{ source: defeatedId, effect: 'war_pressure', reason: `${nameFor(defeatedId)} escalated a lost trade war.` }],
            }),
            affectedSettlementIds: [String(defeatedId), String(winnerId)],
            relationshipKey,
            relationshipPatch: { proposedRelationshipType: 'hostile', trajectory: 'transitioning' },
            proposalPayload: {
              kind: 'relationship_label_change',
              relationshipKey,
              fromType,
              toType: 'hostile',
              reason: `${nameFor(defeatedId)} escalated a lost trade war against ${nameFor(winnerId)}.`,
            },
            metadata: {
              fromSaveId: String(defeatedId),
              toSaveId: String(winnerId),
              fromType,
              toType: 'hostile',
              warIntent: { fromId: String(defeatedId), targetId: String(winnerId) },
              ...(relationshipSeed ? { relationshipSeed } : {}),
            },
          });
        } else {
          // WIND DOWN: a peaceful economic adjustment — a reversible cold_war
          // strain condition on the defeated incumbent (the market loss bites,
          // but no war). A market_shock-flavored economic condition.
          outcomes.push(conditionOutcome({
            id: `world_outcome.trade_war_winddown.${prizeId}.${tick}`,
            archetype: 'market_shock',
            targetSaveId: defeatedId,
            severity: 0.35,
            headline: pickLine(WINDDOWN_HEADLINE, `world_outcome.trade_war_winddown.${prizeId}.${tick}:headline`, tradeSlots),
            summary: pickLine(WINDDOWN_SUMMARY, `world_outcome.trade_war_winddown.${prizeId}.${tick}:summary`, tradeSlots),
            // The two ways a beaten supplier lets a market go, read from the gate above: too
            // weak to fight, or strong enough and the roll said no.
            reasons: [defeatedStrength < ESCALATION_CONFIDENCE
              ? `${nameFor(defeatedId)} is not strong enough to fight for the trade.`
              : `${nameFor(defeatedId)} could fight for the trade, and has chosen not to.`],
            tick,
            sourceEventTargetId: buyerId,
            causes: [{ source: buyerId, effect: 'market_shock', reason: `${nameFor(defeatedId)} lost a primary export market.` }],
          }));
        }
      }
    }
  }

  return { outcomes, graphChannels, tradeWarState, dispositionDeltas };
}
