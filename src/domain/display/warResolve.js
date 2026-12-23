/**
 * domain/display/warResolve.js — the read-side "War & Resolve" projection: per-settlement
 * morale signals (Resolve, Hope, Supply, Faith relation, war Sentiment, Leadership) for the
 * surfacing tab and the AI narrative / daily-life grounding.
 *
 * PRESENTATION ONLY. Pure — no rng, no wall clock, no mutation, no store/React. Every field
 * is derived from the SAME functions the simulation uses, so the number the DM reads is the
 * number the engine acts on:
 *   - Resolve  → composeDefenderWillScore (the exact will the P4 siege verdict biases by)
 *   - Supply   → resolveBlockadeBypassChannel + the live food ledger (a besieged town with a
 *                non-impaired teleport circle / airship is NOT granary-only — see the food model)
 *   - Sentiment→ computeWarSentiment (the exact pro/anti-war the P2 coup flywheel reads)
 *   - Capacity → deriveMilitaryCapacity (the exact facets the siege contest is built from)
 *
 * DORMANCY. A peaceful, deity-free, ledger-free settlement yields a mostly-null bundle and
 * `atWar:false` — the surface renders "at peace", never throws, and a no-war campaign shows
 * nothing extra (the byte-identical off-state the whole surfacing layer preserves).
 */

import { deriveMilitaryCapacity } from '../worldPulse/militaryStrength.js';
import { printedRuleNameOf } from '../seat/seatRead.js';
import {
  composeDefenderWillScore,
  WILL_CAPITULATE_FLOOR,
  ARMY_DEPLOYED_CAPACITY_PENALTY,
} from '../worldPulse/warDeployment.js';
import { computeWarSentiment } from '../worldPulse/disposition.js';
// W-FAITH F7c (the §866 docket): the temper seam — display reads the derivation,
// never the retired stored temperamentAxis (W-F5 stage 2's own re-plumb, applied
// to the last four display surfaces that still read the mirror).
import { deityTemper } from '../worldPulse/deityAxes.js';
import { resolveBlockadeBypassChannel } from '../worldPulse/foodStockpile.js';
import { settlementWarStatus, settlementWarExhaustion, warExhaustionBand } from './warStatus.js';

/**
 * @typedef {import('../worldPulse/pulseShapes.js').WorldState} WorldState
 * @typedef {import('../worldPulse/pulseShapes.js').RegionGraph} RegionGraph
 * @typedef {import('../settlement.schema.js').SimSettlement} Settlement
 * @typedef {{ id?: string, name?: string, settlement?: Settlement }} SaveItem
 * @typedef {{ currentCapacity?: number, facets?: Record<string, number|undefined> }} CapModel
 * @typedef {{ storageMonths: number|null, deficitPct: number|null, bypassChannel: string|null, besieged: boolean, band: string, note: string|null }} SupplyRead
 * @typedef {{ patron: { name: string|null, alignment: string|null, temper: string|null }, opposed: Array<{ besieger: string, deity: string|null, opposedOn: string[] }> }} FaithRead
 * @typedef {{ government: string|null, governingFaction: { name: string|null, power: number }|null, figures: Array<{ name: string|null, role: string|null, temperament: string|null }> }} LeadershipRead
 * @typedef {{
 *   id: string,
 *   name: string,
 *   atWar: boolean,
 *   besieged: boolean,
 *   besieging: string[],
 *   besiegedBy: string[],
 *   resolve: { willScore: number, band: string, capitulating: boolean },
 *   hope: { odds: number, band: string } | null,
 *   supply: SupplyRead,
 *   faith: FaithRead | null,
 *   sentiment: { value: number, band: string },
 *   warExhaustion: { scar: number, band: string },
 *   leadership: LeadershipRead,
 *   capacity: { offensive: number, homeDefense: number, coalitionOffensive: number },
 * }} WarResolveSignal
 */

/** @param {unknown} a @param {unknown} b @returns {number} */
const codepoint = (a, b) => (String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0);
/** @param {unknown} v @param {number} [fallback] @returns {number} */
const num = (v, fallback = 0) => (Number.isFinite(Number(v)) ? Number(v) : fallback);
/** @param {number} v @param {number} lo @param {number} hi @returns {number} */
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ── Human bands (house voice — plain, unhurried). Each is a pure function of one signal. ──

/** @param {number} willScore ∈ [-1, 1] */
function resolveBand(willScore) {
  if (willScore <= WILL_CAPITULATE_FLOOR) return 'capitulating';
  if (willScore <= -0.35) return 'breaking';
  if (willScore < 0.15) return 'wavering';
  if (willScore < 0.5) return 'steady';
  return 'resolute';
}

/** @param {number} odds ∈ [0, 1] — the defender's share of the siege capacity */
function hopeBand(odds) {
  if (odds < 0.2) return 'forlorn';
  if (odds < 0.4) return 'slim';
  if (odds < 0.6) return 'even';
  if (odds < 0.8) return 'favorable';
  return 'commanding';
}

/** @param {number} v ∈ [-1, 1] — pro-war (positive) vs anti-war (negative) */
function sentimentBand(v) {
  if (v <= -0.4) return 'clamouring for peace';
  if (v < -0.1) return 'war-weary';
  if (v < 0.1) return 'divided';
  if (v < 0.4) return 'behind the war';
  return 'hungry for war';
}

// ── Supply — bypass-aware. A siege does not automatically starve a town: a teleportation
// circle is point-to-point (blockade-proof) and an airship dock runs the blockade impaired,
// each keeping the granary partly filled. Reads the live food ledger + the SAME bypass helper
// the stockpile model uses, so the surface never claims a besieged circle-town is starving.

/**
 * @param {Settlement} [settlement]
 * @param {boolean} [besieged]
 * @returns {SupplyRead}
 */
function readSupply(settlement, besieged = false) {
  const fs = settlement?.economicState?.foodSecurity || {};
  const storageMonthsRaw = Number(fs.storageMonths);
  const storageMonths = Number.isFinite(storageMonthsRaw) ? Math.max(0, storageMonthsRaw) : null;
  const deficitRaw = Number(fs?.stockpile?.effectiveDeficitPct ?? fs.deficitPct);
  const deficitPct = Number.isFinite(deficitRaw) ? clamp(deficitRaw, 0, 100) : null;
  const bypassChannel = settlement ? (resolveBlockadeBypassChannel(settlement) || null) : null;
  return {
    storageMonths,
    deficitPct,
    bypassChannel,
    besieged,
    band: supplyBand({ storageMonths, deficitPct, bypassChannel, besieged }),
    note: supplyNote({ storageMonths, bypassChannel, besieged }),
  };
}

/** @param {{ storageMonths: number|null, deficitPct: number|null, bypassChannel: string|null, besieged: boolean }} args */
function supplyBand({ storageMonths, deficitPct, bypassChannel, besieged }) {
  // A blockade-proof circle holds the line regardless of the siege.
  if (besieged && bypassChannel === 'teleport') return 'supplied';
  if (besieged && bypassChannel === 'airship') return 'running the blockade';
  if (deficitPct != null && deficitPct >= 55) return 'starving';
  if (storageMonths != null && storageMonths < 1) return besieged ? 'starving' : 'strained';
  if (storageMonths != null && storageMonths < 3) return 'strained';
  if (deficitPct != null && deficitPct >= 25) return 'strained';
  return 'provisioned';
}

/** @param {{ storageMonths: number|null, bypassChannel: string|null, besieged: boolean }} args */
function supplyNote({ storageMonths, bypassChannel, besieged }) {
  const months = storageMonths == null ? null : Math.round(storageMonths);
  if (besieged) {
    if (bypassChannel === 'teleport') return 'A teleportation circle runs beneath the siege lines. Supplies arrive, and the blockade cannot touch them.';
    if (bypassChannel === 'airship') return 'Airships run the blockade with what they can carry, so the granary drains slowly.';
    if (months != null) return `The granary stands alone against the blockade: roughly ${months} month${months === 1 ? '' : 's'} before famine.`;
    return 'The granary stands alone against the blockade, and the roads are closed.';
  }
  if (bypassChannel === 'teleport') return 'A teleportation circle keeps trade flowing beyond the granary.';
  if (bypassChannel === 'airship') return 'An airship dock keeps trade flowing beyond the granary.';
  return null;
}

// ── Faith relation — the patron deity's temperament / alignment, and (when besieged) whether
// the besiegers' faith stands opposed. A peaceful, good faith set against an evil, warbound
// aggressor is a holy last stand; a shared temperament is a war of like against like.

/**
 * @param {Settlement} [settlement]
 * @param {string[]} [besiegedBy]
 * @param {(id: string) => (Settlement | null | undefined)} [settlementOf]
 * @returns {FaithRead | null}
 */
function readFaith(settlement, besiegedBy, settlementOf) {
  const deity = settlement?.config?.primaryDeitySnapshot;
  if (!deity) return null;
  const patron = {
    name: deity.name || null,
    alignment: deity.alignmentAxis || null,   // good | evil | neutral
    // W-FAITH F7c (the §866 docket): the temper comes from the SAME derivation
    // the engine drives on (deityAxes.deityTemper — authored word wins, else the
    // axes), never the retired stored mirror, so this read-model can no longer
    // print a word the simulation disagrees with. Neutral says nothing — the
    // same spelling the alignment/law fields already use here.
    temper: displayTemper(deity),              // warlike | peacelike | null
  };
  /** @type {Array<{ besieger: string, deity: string|null, opposedOn: string[] }>} */
  const opposed = [];
  for (const bid of besiegedBy || []) {
    const bd = settlementOf?.(bid)?.config?.primaryDeitySnapshot;
    if (!bd) continue;
    const opposedOn = [];
    if (isOpposite(patron.alignment, bd.alignmentAxis, 'good', 'evil')) opposedOn.push('alignment');
    if (isOpposite(patron.temper, displayTemper(bd), 'warlike', 'peacelike')) opposedOn.push('temperament');
    if (opposedOn.length) opposed.push({ besieger: String(bid), deity: bd.name || null, opposedOn });
  }
  return { patron, opposed };
}

/** The engine's temper for a display surface: the derivation's word, with
 *  neutral spelled as null (neutral says nothing — the lawAxis idiom).
 * @param {{ authoredTemper?: string, temperamentAxis?: string, alignmentAxis?: string, lawAxis?: string } | null} [deity]
 * @returns {string|null} */
function displayTemper(deity) {
  const temper = deityTemper(deity);
  return temper && temper !== 'neutral' ? temper : null;
}

/** Are two axis values diametrically opposed (a↔b, either order)? */
/** @param {unknown} x @param {unknown} y @param {string} a @param {string} b @returns {boolean} */
function isOpposite(x, y, a, b) {
  return (x === a && y === b) || (x === b && y === a);
}

// ── Leadership — who holds the seat, and the figures whose temperament colours the resolve.

/** Importance rank: the seat-holder (pillar — Lord Mayor/High Priestess/Kingpin/
 *  Archmagister) ranks above senior staff (key) above notable. (domain-readmodels-3) */
const IMPORTANCE_RANK = /** @type {Readonly<Record<string, number>>} */ ({ pillar: 3, key: 2, notable: 1 });
const INFLUENCE_RANK = /** @type {Readonly<Record<string, number>>} */ ({ high: 3, moderate: 2, low: 1 });

/** @param {{ influence?: unknown } | null | undefined} n @returns {number} */
function npcInfluenceRank(n) {
  return INFLUENCE_RANK[String(n?.influence || '').toLowerCase()] || 0;
}

/** @param {Settlement} [settlement] @returns {LeadershipRead} */
function readLeadership(settlement) {
  const ps = settlement?.powerStructure;
  const government = settlement?.config?.government || printedRuleNameOf(settlement, () => String(ps?.government || '')) || null;
  const factions = Array.isArray(ps?.factions) ? ps.factions : [];
  const gov = factions.find((f) => f?.isGoverning) || null;
  const npcs = Array.isArray(settlement?.npcs) ? settlement.npcs : [];
  // The figures whose temperament colours the resolve. Prefer importance-stamped
  // NPCs ordered pillar > key > notable so the RULER (a 'pillar' seat-holder —
  // previously excluded entirely) leads; when NO npc carries an importance stamp
  // (a plain npcGenerator settlement), fall back to power/influence ranking so
  // such settlements still surface figures rather than an empty list. Stable sort
  // preserves generation order within a rank tier — deterministic, no rng.
  const stamped = npcs.filter((n) => IMPORTANCE_RANK[n?.importance]);
  const pool = stamped.length ? stamped : npcs;
  const figures = pool
    .slice()
    .sort((a, b) => (IMPORTANCE_RANK[b?.importance] || 0) - (IMPORTANCE_RANK[a?.importance] || 0)
      || (num(b?.power, 0) - num(a?.power, 0))
      || (npcInfluenceRank(b) - npcInfluenceRank(a)))
    .slice(0, 3)
    .map((n) => ({ name: n?.name || null, role: officeAsHeld(personShownOf(settlement, n)) || n?.title || null, temperament: n?.temperament || null })); // 127-34: the one print door
  return {
    government: government || null,
    governingFaction: gov ? { name: gov.faction || gov.name || null, power: num(gov.power, 0) } : null,
    figures,
  };
}

/**
 * The full War & Resolve signal for ONE settlement. Pure + tolerant of missing ledgers.
 *
 * @param {Object} args
 * @param {Settlement} [args.settlement]        the settlement object (config/powerStructure/npcs/economicState).
 * @param {string} [args.saveId]                its save id (falls back to settlement.id).
 * @param {WorldState} [args.worldState]        live worldState (deployments / warExhaustion).
 * @param {RegionGraph} [args.regionalGraph]    live regional graph (war_front coalitions).
 * @param {(id: string) => (CapModel | null | undefined)} [args.capacityOf]  id → military-capacity model.
 * @param {(id: string) => (Settlement | null | undefined)} [args.settlementOf]  id → settlement (for besieger faith).
 * @returns {WarResolveSignal} the signal bundle (never null; a peaceful settlement carries atWar:false).
 */
export function warResolveSignal({ settlement, saveId, worldState, regionalGraph, capacityOf, settlementOf } = {}) {
  const id = String(saveId ?? settlement?.id ?? '');
  const cap = capacityOf ? capacityOf(id) : deriveMilitaryCapacity(settlement);
  const facets = cap?.facets;

  const status = settlementWarStatus({ settlementId: id, worldState, regionalGraph });
  const besiegedBy = status?.besiegedBy || [];
  const besieging = status?.besiegingTargets || [];
  const besieged = besiegedBy.length > 0;

  // Strengths mirror the siege's buildCapacityLookup: home defense loses the deployed
  // penalty when THIS settlement is itself fielding an army abroad.
  const offensive = Math.max(0, num(cap?.currentCapacity, 0));
  const homeDefense = Math.max(0, offensive - (besieging.length ? ARMY_DEPLOYED_CAPACITY_PENALTY : 0));
  const coalitionOffensive = besiegedBy.reduce((sum, bid) => {
    const bc = capacityOf ? capacityOf(bid) : null;
    return sum + Math.max(0, num(bc?.currentCapacity, 0));
  }, 0);

  // HOPE — the defender's share of the contested capacity; only meaningful under siege.
  const denom = coalitionOffensive + homeDefense;
  const hopeOdds = besieged ? (denom > 0 ? homeDefense / denom : 0.5) : null;

  // RESOLVE — the SAME will the P4 siege verdict biases by (exact under siege; a latent read
  // otherwise, where the odds term is neutral because there is no coalition pressing).
  const willScore = composeDefenderWillScore({
    willFacet: facets?.will,
    legitimacyScore: settlement?.powerStructure?.publicLegitimacy?.score,
    logisticsFacet: facets?.logistics,
    defenderCurrent: homeDefense,
    coalitionCurrent: coalitionOffensive,
  });

  const scar = settlementWarExhaustion({ settlementId: id, worldState });
  const sentiment = computeWarSentiment(settlement, scar);

  return {
    id,
    name: settlement?.name || id,
    atWar: !!status,
    besieged,
    besieging,
    besiegedBy,
    resolve: { willScore, band: resolveBand(willScore), capitulating: willScore <= WILL_CAPITULATE_FLOOR },
    hope: hopeOdds == null ? null : { odds: hopeOdds, band: hopeBand(hopeOdds) },
    supply: readSupply(settlement, besieged),
    faith: readFaith(settlement, besiegedBy, settlementOf),
    sentiment: { value: sentiment, band: sentimentBand(sentiment) },
    warExhaustion: { scar, band: warExhaustionBand(scar) },
    leadership: readLeadership(settlement),
    capacity: { offensive, homeDefense, coalitionOffensive },
  };
}

/**
 * Compact a full signal into the AI grounding digest — the small, prose-oriented shape the
 * narrative + daily-life prompts read (bands and the supply sentence, not raw capacities).
 * Returns null for a settlement with nothing war-relevant to say (at peace, provisioned,
 * unscarred, undivided) so a quiet town's prompt gains no block. `nameOf` resolves besieger
 * ids to names for the prose; it defaults to the id.
 *
 * @param {WarResolveSignal | null} signal   a warResolveSignal bundle (or null).
 * @param {(id: string) => string} [nameOf]  id → display name.
 * @returns {Record<string, unknown> | null}
 */
export function buildWarMoraleContext(signal, nameOf = (id) => String(id)) {
  if (!signal) return null;
  const notable = signal.atWar
    || (signal.supply?.band && signal.supply.band !== 'provisioned')
    || (signal.warExhaustion?.scar || 0) > 0
    || (signal.sentiment?.band && signal.sentiment.band !== 'divided');
  if (!notable) return null;

  /** @type {Record<string, unknown>} */
  const ctx = { name: signal.name, atWar: !!signal.atWar, besieged: !!signal.besieged };
  if (signal.resolve?.band) ctx.resolve = signal.resolve.band;
  if (signal.hope?.band) ctx.hope = signal.hope.band;
  if (signal.supply?.band) ctx.supply = signal.supply.band;
  if (signal.supply?.note) ctx.supplyNote = signal.supply.note;
  if (signal.supply?.bypassChannel) ctx.supplyChannel = signal.supply.bypassChannel;
  if (signal.sentiment?.band) ctx.sentiment = signal.sentiment.band;
  if ((signal.warExhaustion?.scar || 0) > 0 && signal.warExhaustion?.band) ctx.warWeariness = signal.warExhaustion.band;
  if (Array.isArray(signal.besiegedBy) && signal.besiegedBy.length) ctx.besiegedBy = signal.besiegedBy.map(nameOf);
  if (Array.isArray(signal.besieging) && signal.besieging.length) ctx.besieging = signal.besieging.map(nameOf);
  if (signal.faith?.patron?.name) {
    ctx.faith = { patron: signal.faith.patron.name, alignment: signal.faith.patron.alignment || null, temper: signal.faith.patron.temper || null };
    const opposed = (signal.faith.opposed || []).map((o) => o.deity || nameOf(o.besieger)).filter(Boolean);
    if (opposed.length) /** @type {{ opposedBy?: string[] }} */ (ctx.faith).opposedBy = opposed;
  }
  return ctx;
}

/**
 * The War & Resolve signals for a whole realm, codepoint-sorted by id. Builds ONE cached
 * capacity lookup across the roster (so a besieged town can read its besiegers' strength)
 * and a settlement lookup (for besieger faith). Pure; tolerant of an empty roster.
 *
 * @param {Object} args
 * @param {SaveItem[]} [args.saves]  the settlement saves/snapshot items.
 * @param {WorldState} [args.worldState]
 * @param {RegionGraph} [args.regionalGraph]
 * @returns {WarResolveSignal[]} one signal bundle per settlement, codepoint-sorted.
 */
export function realmResolveSignals({ saves, worldState, regionalGraph } = {}) {
  const items = Array.isArray(saves) ? saves : [];
  /** @type {Map<string, Settlement>} */
  const byId = new Map();
  for (const item of items) {
    const id = item?.id != null ? String(item.id) : (item?.settlement?.id != null ? String(item.settlement.id) : null);
    if (id) byId.set(id, item?.settlement || item);
  }
  /** @type {Map<string, CapModel>} */
  const capCache = new Map();
  /** @param {string} rawId @returns {CapModel} */
  const capacityOf = (rawId) => {
    const key = String(rawId);
    const cached = capCache.get(key);
    if (cached) return cached;
    const st = byId.get(key);
    const model = st ? deriveMilitaryCapacity(st) : { currentCapacity: 0, facets: {} };
    capCache.set(key, model);
    return model;
  };
  /** @param {string} rawId @returns {Settlement | null} */
  const settlementOf = (rawId) => byId.get(String(rawId)) || null;

  return [...byId.keys()].sort(codepoint).map(id =>
    warResolveSignal({ settlement: byId.get(id), saveId: id, worldState, regionalGraph, capacityOf, settlementOf }),
  );
}
import { officeAsHeld } from '../../data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-34): the one print door of a person's office; at the end of the file, so no cited line moves
import { personShownOf } from '../../domain/seat/rulerTitleShown.js'; // R90: the ruler by the official title, never by the trade
