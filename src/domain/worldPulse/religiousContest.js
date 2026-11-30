/**
 * domain/worldPulse/religiousContest.js — the religion core (gradual pantheon
 * driver + conversion spread + religious_authority mint).
 *
 * The LIVE driver is `advanceReligionStates` (mounted by pulseKernel): each tick
 * every settlement's per-deity adherent SHARES evolve toward their strengths, a
 * conversion fires only when the PATRON seat actually changes, and a conversion
 * RE-EMBEDS the new patron snapshot onto C's `config.primaryDeitySnapshot` (never
 * customContent; the pulse never reads customContent), stamps a conversion
 * condition, and SEEDS the existing `religious_conversion_fracture` stressor on C
 * so the conversion SPREADS along religious_authority (the stressor already
 * declares `spreadChannels:['religious_authority']`). We do NOT invent a parallel
 * spread. (The original binary winner-take-all `evaluateReligiousContest` driver
 * was superseded by this gradual driver and has been REMOVED — it was mounted
 * nowhere and silently duplicated the mint/carrier/occupation logic below.)
 *
 * TWO-LANE GATE (Phase 4 W-F1) — byte-identical when dormant.
 *   LOCAL lane — per-settlement pantheon evolution (entry-as-cult, share drift,
 *   legitimacy, patron contest/schism, the divine-mandate substrate) runs whenever
 *   isSubsystemActive(snapshot,'religion') holds (≥1 settlement carries an embedded
 *   config.primaryDeitySnapshot OR a DM-imposed cult) — NO rule flag. This is the
 *   owner's standalone-faith contract: a deity-bearing settlement evolves its faith
 *   in place with no campaign toggle.
 *   SPREAD lane — cross-settlement propagation (religious_authority mints, carrier
 *   reach into OTHER settlements, regional prevalence, neighbour recognition,
 *   occupation faith-pull) is opt-in via isFaithSpreadEnabled(rules): the
 *   faithSpreadEnabled flag (default false), tolerant of the legacy
 *   religionDynamicsEnabled alias.
 * If the subsystem gate is false ⇒ pure no-op returning empties ⇒ byte-identical
 * legacy (a no-deity campaign is unchanged even with spread on — the activation
 * gate short-circuits before any fork or mint). Subsystem active but spread OFF ⇒
 * no mints, no reach, no cross-settlement outcomes: each settlement's pantheon
 * evolves as if it were the only faith-bearing settlement in the realm.
 *
 * DETERMINISM CONTRACT (sacred, identical to A1/A2):
 *   - No Date.now / Math.random / argless new Date. Gradual movement needs no RNG;
 *     the seeded patron contest forks the INJECTED pulse PRNG per settlement+tick.
 *   - Every output iteration is over a CODEPOINT-SORTED key list — bearers,
 *     settlements, reaching faiths, mint endpoints. Never insertion order.
 *   - All reads come from the SINGLE pre-tick snapshot. Mints are deterministic
 *     (id derives from type+from+to; `now` injected).
 *   - SAME-TICK multi-spread is a COMMUTATIVE field-merge (union of affected ids,
 *     MAX of severities) so apply order cannot change the result.
 */

import { mintDirectedChannel, stablePart } from '../region/graph.js';
import { clamp01 } from '../region/contestMath.js';
import { isSubsystemActive } from './subsystemActivation.js';
import { isFaithSpreadEnabled } from './simulationRules.js';
import { activeSpatialDigest, mappedDistanceWeight } from '../spatial/distanceRead.js';
import { normalizeStressor } from './stressors.js';
import { PANTHEON_TUNING, deityIdOf } from './pantheon.js';
import { militaryCapacityScalar } from './militaryStrength.js';
import { ensureReligionState, attemptEntry, advanceShares, applyUnaffiliatedSink, selectPatron, resolvePatronContest, patronSnapshot, RELIGION_TUNING, faithMass, neighbourFaithInfluence } from './religionState.js';
import { rulerLens, deityLegitimacyTarget, stepDeityLegitimacy, deityGrowthFavor, chronicleMomentum, institutionBackingOf, governmentLawAffinity, governmentFaithOf, conductFitSignal, RELIGION_LEGITIMACY_TUNING } from './religionLegitimacy.js';
// WF-1a: the typed patron fall. A PURE leaf beside this, its only importer — the placement
// is what keeps scanCrossLayerPairs at zero pairs against two zero-headroom ceilings.
import { classifyPatronFall, recordPatronFall } from './patronFall.js';
// WF-8a: the settlement extinction obituary. A FAITH-layer leaf beside this one (claimed by
// LAYER_PATTERNS.FAITH's `faith` prefix, so no registry row is owed), plus the display-side
// name resolver — `display/` sits outside CENSUS_SCOPE_RE and four worldPulse modules already
// read it, so neither import mints a coupling pair.
import { faithReceipt } from './faithNews.js';
import { deityDisplayNameFromRef } from '../display/deityNames.js';
import { deityTemper, chaos01 } from './deityAxes.js';
import { methodClash, STANCE_TUNING } from './deityStance.js';
// Phase 4 W-F4b — the SPREAD-lane inter-deity stance CONSUMER (betrayal/pact events,
// pair-forked rolls, cooldowns, realm cap). Spread-gated ⇒ inert when off; all-neutral
// realms read zero stance ⇒ no event ⇒ byte-identical.
import { evaluateDeityStanceLane, betrayalCooldownPairs, pactCooldownPairs, footholdCooldownKeys, footholdCooldownKey, footholdOutcome } from './deityStanceLane.js';
import { effectiveStressorSeverity } from './stressorSeverity.js';
import { prosperityRank } from '../../data/constants.js';
// Phase 4 W-F3 — the piety amplifier (§2.3 sites #1/#4/#5) + the clergy lens. All
// reads go through the identity short-circuit (absent record ⇒ 1.0), so every
// deity-free / tick-0 / zero-span path stays byte-identical.
import { pietyMultOf, pietyRecord, devotionOf, amplifierTag, oppositionDampener } from './piety.js';
import { readClergyPlane, targetedFootholds } from './clergyTraitPlane.js';

// Regional-prevalence reinforcement: a deity grows stronger in C for each neighbour
// of C that already holds it as patron (geographic faith clustering), capped.
const PREVALENCE_PER_NEIGHBOUR = 0.06;
const PREVALENCE_MAX = 0.3;

const CHANNEL_TYPE = 'religious_authority';
// The relationship labels that carry a faith — a deity's influence travels with
// alliance, patronage, vassalage, and trade. (Occupation is carried by the
// war_front/military_protection channels enumerated below: "the occupier's faith
// arrives with its garrison" — the existing religiousConversionGate's 1.6× boost.)
const FAITH_CARRIER_RELATIONSHIPS = Object.freeze([
  'allied', 'ally', 'trade_partner', 'patron', 'vassal',
]);
// Channel types that already exist in the graph and along which a deity's
// influence can be projected directly (the occupation/garrison carrier).
const FAITH_CARRIER_CHANNELS = Object.freeze([
  'war_front', 'military_protection', 'political_authority',
]);
// A neighbour deity needs a minimally-real carrier strength to even contest.
const MIN_CARRIER = 0.15;
// Deity rank → base 0..1 strength (major god > minor god > cult). Sourced from the
// zero-import pantheon tuning leaf so the engine and the presentation layer read ONE
// constant; re-exported here for back-compat with the engine's public surface.
export const DEITY_RANK_STRENGTH = PANTHEON_TUNING.DEITY_RANK_STRENGTH;

/** @param {any} a @param {any} b @returns {number} */
const codepoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/**
 * The embedded deity snapshot for a settlement id, or null (never customContent).
 * @param {any} snapshot
 * @param {any} id
 */
function deitySnapshotFor(snapshot, id) {
  const item = snapshot?.byId?.get?.(String(id));
  return item?.settlement?.config?.primaryDeitySnapshot || null;
}

// ── Occupation → conversion coupling ─────────────────────────────────────────
// A conquered settlement tends to adopt its occupier's faith — "the creed follows
// the garrison." The pull scales with the SIZE of the occupying force (the
// occupier's military capacity) tempered by how firmly the occupation is held (a
// garrison still fighting resistance converts less), and is amplified when the
// occupier's deity is WARBOUND (warlike temperament — a martial creed spreads at
// the point of a spear). It is COUNTERED by an incumbent faith of opposed nature:
// FULL force lands against a warlike or adjacent (neutral-temperament) creed, but a
// peaceful or alignment-opposed (good↔evil) faith digs in and resists. The lift is
// bounded — it pushes the occupier's claim toward, never past, certainty.
const OCC_CONVERSION_GAIN = 0.5;        // max claim-lift fraction at full control, peaceful occupier deity
const WARBOUND_CONVERSION_MULT = 1.35;  // warlike occupier deity lifts the pull "a little further"
const OCC_CARRIER_FLOOR = 0.5;          // an occupation is itself a strong faith carrier (the garrison path)
// Temperament / alignment axes mapped onto a line so opposition = distance.
// 'peacelike' is deriveTemper's spelling (the tGap read at :226 keys on
// deityTemper); 'peaceful' is the legacy stored spelling — BOTH map to 0 so a
// derived-peacelike deity contrasts correctly with a warlike one instead of
// silently reading neutral (0.5). [worldpulse-religion-trade-1]
const TEMPER_POS = /** @type {Record<string, number>} */ (Object.freeze({ warlike: 1, neutral: 0.5, peaceful: 0, peacelike: 0 }));
const ALIGN_POS = /** @type {Record<string, number>} */ (Object.freeze({ evil: 0, neutral: 0.5, good: 1 }));

// ── CRISIS CONVERSION — "chaos converts in the cracks" (owner, 2026-07-10) ─────
// Each pole converts best in the world that resembles it: law owns the long game
// (tenure/legitimacy), so the SHORT-run counterforce is a CHAOS-SIDE receptivity
// bonus where order is broken. It is ADDITIVE to a newcomer's receptivity (never
// its patron FIT — endogeneity intact), keyed on the deity's chaos coordinate so a
// lawful/neutral creed gets EXACTLY ZERO (asymmetric by design — no lawful mirror
// penalty), and it reads a bounded DISORDER scalar over the owner's five contexts:
// active stressors, war/occupation, the small-tier ladder (strongest at thorp,
// faded by the government's lawfulness), compromise depth, and inverse prosperity.
// DISORDER is 0 in a stable high-tier peaceful settlement ⇒ zero lift ⇒ byte-
// identical (and every deity-free / law-neutral / lawful-patron fixture is untouched).
const CRISIS_CONVERSION_TUNING = Object.freeze({
  W_STRESSOR: 0.35,     // 1. active stressor load/severity on the settlement
  W_WAR: 0.25,          // 2. war/occupation state (the warbound pull folds toward chaos)
  W_TIER: 0.20,         // 3. SMALL_TIERS ladder — strongest at thorp, faded by govt lawfulness
  W_COMPROMISE: 0.25,   // 4. compromise depth (covert+revealed rot is chaos-friendly soil)
  W_PROSPERITY: 0.20,   // 5. inverse prosperity — chaos recruits where law didn't pay
  // SMALL_TIERS chaos ladder (0 for town/city/metropolis — canonical TIER_ORDER).
  TIER_LADDER: /** @type {Record<string, number>} */ (Object.freeze({ thorp: 1, hamlet: 0.6, village: 0.3 })),
  TIER_LAW_FADE: 0.5,   // a fully-lawful government halves the small-tier bonus
  DISORDER_MAX: 1,      // hard cap on the combined disorder scalar
  RECEPTIVITY_MAX: 0.6, // max receptivity lift a fully-chaotic creed gets at max disorder
});

/** @param {number} x @returns {number} */
const pos = (x) => (x > 0 ? x : 0);
/** @param {number} x @param {number} lo @param {number} hi @returns {number} */
const clampTo = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

// Statuses at which a stressor no longer exerts live pressure.
const INERT_STRESSOR_STATUS = /** @type {Set<string>} */ (new Set(['resolved', 'dormant', 'residual']));

/**
 * The 0..1 DISORDER of settlement C — the owner's five crisis contexts combined and
 * capped. This is CHAOS-agnostic (it describes the settlement, not the creed); the
 * chaos-side gating happens in deityLocalStrength. Pure, deterministic, tick-start.
 * @param {{ settlement: { powerStructure?: { government?: string|null, governingName?: string|null }, economicState?: { prosperity?: string|null } } | null,
 *   tier: string, cid: string,
 *   occupations: Record<string, { occupierId?: string|number } | undefined> | null,
 *   lens: { compromise?: number } | null,
 *   worldState: { stressors?: import('../settlement.schema.js').SimStressor[] } | null }} args
 * @returns {number}
 */
function crisisDisorder01({ settlement, tier, cid, occupations, lens, worldState }) {
  const T = CRISIS_CONVERSION_TUNING;
  // 1. active stressor load — summed effective severity of live stressors on C.
  let stressorLoad = 0;
  for (const s of (Array.isArray(worldState?.stressors) ? worldState.stressors : [])) {
    if (INERT_STRESSOR_STATUS.has(String(s?.status))) continue;
    if (!(s?.affectedSettlementIds || []).map(String).includes(String(cid))) continue;
    stressorLoad += effectiveStressorSeverity(s, cid);
  }
  const stressor01 = clamp01(stressorLoad);
  // 2. war/occupation state (siege/war manifest as stressors above; occupation is
  //    the explicit garrison state, folding the warbound pull toward the chaos axis).
  const war01 = occupations?.[String(cid)]?.occupierId ? 1 : 0;
  // 3. small-tier ladder, faded by the government's lawfulness.
  const govLaw = clampTo(governmentLawAffinity(governmentFaithOf(settlement, settlement?.powerStructure?.government ?? settlement?.powerStructure?.governingName)), 0, 1);
  const tier01 = (T.TIER_LADDER[String(tier)] ?? 0) * (1 - T.TIER_LAW_FADE * govLaw);
  // 4. compromise depth (the rulerLens covert+revealed proxy).
  const comp01 = clamp01(Number(lens?.compromise) || 0);
  // 5. inverse prosperity (0 when unknown — a fresh/standalone settlement injects none).
  const rank = prosperityRank(settlement?.economicState?.prosperity);
  const prosperity01 = rank >= 0 ? 1 - rank / 6 : 0;
  return clampTo(
    T.W_STRESSOR * stressor01 + T.W_WAR * war01 + T.W_TIER * tier01 + T.W_COMPROMISE * comp01 + T.W_PROSPERITY * prosperity01,
    0, T.DISORDER_MAX,
  );
}

/**
 * The occupation faith-pull an occupier O exerts on the city C it holds.
 * { control, warbound } or null when O does not occupy C. `control` (0..1) scales
 * with O's military capacity (the occupying-force size) and how firmly the
 * occupation is established (1 − resistance); a present garrison always pulls some.
 * @param {any} snapshot @param {any} occupations @param {any} occupierId @param {any} convertId
 * @returns {{ control: number, warbound: boolean } | null}
 */
function occupationFaithPull(snapshot, occupations, occupierId, convertId) {
  const rec = occupations?.[String(convertId)];
  if (!rec || String(rec.occupierId) !== String(occupierId)) return null;
  const occItem = snapshot?.byId?.get?.(String(occupierId));
  const force = clamp01(militaryCapacityScalar(occItem || {}));            // size of occupying forces
  const established = clamp01(1 - (Number(rec.resistance) || 0));          // garrison in control vs still fighting
  const control = clamp01(force * (0.4 + 0.6 * established));
  const deity = deitySnapshotFor(snapshot, occupierId);
  const warbound = deityTemper(deity) === 'warlike';                       // through the W-F2 shim (stored verbatim)
  return { control, warbound };
}

/**
 * The counter-force (0..1) an INCUMBENT faith mounts against an occupier's creed —
 * 0 = no resistance (full conversion force), 1 = fully countered. Zero when the two
 * creeds are kindred (warlike occupier vs a warlike/adjacent incumbent — "full force
 * against a warlike or adjacent deity"); rises with temperament opposition (a
 * peaceful incumbent) and alignment opposition (good↔evil).
 * @param {any} occDeity @param {any} incDeity
 * @returns {number}
 */
function incumbentCounterForce(occDeity, incDeity) {
  if (!incDeity) return 0;                                                  // no entrenched faith → no resistance
  const tGap = Math.abs((TEMPER_POS[deityTemper(occDeity) ?? 'neutral'] ?? 0.5) - (TEMPER_POS[deityTemper(incDeity) ?? 'neutral'] ?? 0.5)); // 0..1 (temper via the W-F2 shim)
  const aGap = Math.abs((ALIGN_POS[occDeity?.alignmentAxis] ?? 0.5) - (ALIGN_POS[incDeity?.alignmentAxis] ?? 0.5));       // 0..1
  // Adjacent temperament (gap ≤ 0.5) mounts NO temperament resistance; an opposed
  // temperament (warlike↔peaceful, gap = 1) does. Opposed alignment resists too.
  const tempResist = Math.max(0, tGap - 0.5) * 2;                           // 0 at gap ≤ 0.5, 1 at gap = 1
  // W-F2 law-METHOD term: opposed law axes (lawful↔chaotic) add resistance; 0 for
  // any law-neutral/legacy creed ⇒ byte-identical on every existing fixture.
  const methodResist = STANCE_TUNING.LAW_METHOD_COUNTER * methodClash(occDeity, incDeity);
  return clamp01(0.6 * tempResist + 0.6 * aGap + methodResist);             // either opposition alone can substantially counter
}

/**
 * 0..1 base strength for a deity snapshot from its rank (major>minor>cult).
 * @param {any} deity
 * @returns {number}
 */
function deityRankStrength(deity) {
  if (!deity) return 0;
  return /** @type {Record<string, number>} */ (DEITY_RANK_STRENGTH)[deity.rankAxis] ?? DEITY_RANK_STRENGTH.minor;
}

/**
 * Codepoint-sorted ids of every settlement that has an embedded deity.
 * @param {any} snapshot
 * @returns {string[]}
 */
function deityBearers(snapshot) {
  return (snapshot?.settlements || [])
    .filter((/** @type {any} */ item) => Boolean(item?.settlement?.config?.primaryDeitySnapshot))
    .map((/** @type {any} */ item) => String(item.id))
    .sort(codepoint);
}

/**
 * Codepoint-sorted (a < b) pairs of DEITY-BEARING settlements connected by a
 * relationship edge or graph channel — the global stance lane's input. `positive`
 * marks a COOPERATIVE relationship (allied/trade/patron/vassal — a pact a betrayal
 * could break); channels contribute relatedness only (war_front is not a pact). A
 * pair is deduped and reads positive if ANY connecting edge is cooperative. Pure.
 * @param {{ regionalGraph?: { edges?: Array<Record<string, unknown>>, channels?: Array<Record<string, unknown>> }, relationships?: Array<Record<string, unknown>>, channels?: Array<Record<string, unknown>> }} snapshot
 * @param {string[]} bearers
 * @returns {Array<{ a: string, b: string, positive: boolean }>}
 */
function deityBearerPairs(snapshot, bearers) {
  const bearerSet = new Set(bearers.map(String));
  /** @type {Map<string, { a: string, b: string, positive: boolean }>} */
  const byPair = new Map();
  const note = (/** @type {unknown} */ x, /** @type {unknown} */ y, /** @type {boolean} */ positive) => {
    const p = String(x ?? ''); const q = String(y ?? '');
    if (!p || !q || p === q || !bearerSet.has(p) || !bearerSet.has(q)) return;
    const a = p < q ? p : q;
    const b = p < q ? q : p;
    const key = `${a}::${b}`;
    const prev = byPair.get(key);
    byPair.set(key, { a, b, positive: Boolean(prev?.positive) || positive });
  };
  for (const e of snapshot?.regionalGraph?.edges || snapshot?.relationships || []) {
    const type = String(e?.relationshipType || e?.type || '');
    note(e?.from, e?.to, FAITH_CARRIER_RELATIONSHIPS.includes(type));
  }
  for (const c of snapshot?.regionalGraph?.channels || snapshot?.channels || []) {
    note(c?.from, c?.to, false);
  }
  return [...byPair.keys()].sort(codepoint).map((k) => /** @type {{ a: string, b: string, positive: boolean }} */ (byPair.get(k)));
}

/**
 * The faith-carrier neighbours OUT of a deity-bearing settlement S: every other
 * settlement reachable from S along a faith-carrier relationship edge or a
 * faith-carrier channel. Returns a codepoint-sorted array of
 * `{ to, strength }` — the strongest carrier strength per neighbour.
 * @param {any} snapshot
 * @param {any} fromId
 * @returns {Array<{ to: string, strength: number }>}
 */
export function faithCarriersOut(snapshot, fromId) {
  const id = String(fromId);
  const byTo = new Map();
  const note = (/** @type {any} */ to, /** @type {number} */ strength) => {
    const t = String(to);
    if (!t || t === id) return;
    const prev = byTo.get(t) ?? 0;
    if (strength > prev) byTo.set(t, strength);
  };

  // Faith-carrier RELATIONSHIP edges (allied/trade/patron/vassal). An edge is
  // one-per-pair; faith travels along it in BOTH directions, so we read it from
  // either orientation.
  for (const edge of snapshot?.regionalGraph?.edges || snapshot?.relationships || []) {
    const type = String(edge?.relationshipType || edge?.type || '');
    if (!FAITH_CARRIER_RELATIONSHIPS.includes(type)) continue;
    const a = String(edge?.from ?? '');
    const b = String(edge?.to ?? '');
    if (a === id) note(b, 0.45);
    else if (b === id) note(a, 0.45);
  }

  // Faith-carrier CHANNELS directed OUT of S (war_front/military_protection/
  // political_authority — the occupier/garrison carrier). Confirmed only.
  for (const channel of snapshot?.regionalGraph?.channels || snapshot?.channels || []) {
    if (String(channel?.from) !== id) continue;
    if (!FAITH_CARRIER_CHANNELS.includes(String(channel?.type))) continue;
    if (String(channel?.status || 'confirmed') !== 'confirmed') continue;
    note(channel.to, clamp01(channel.strength ?? channel.severity ?? 0.5));
  }

  return [...byTo.entries()]
    .map(([to, strength]) => ({ to, strength }))
    .sort((x, y) => codepoint(x.to, y.to));
}

/**
 * FAITH-PRESCRIBES REACH (W-C3 item 2b): for each patron-bearing settlement, its plane
 * reaches CONVERT settlements over the SAME faith carriers (faithCarriersOut — this does NOT
 * build a second graph), at MASS-ATTENUATED strength (a metropolis's faith presses a hamlet
 * harder than the reverse — the neighbourFaithInfluence precedent). Returns
 * convertId → Array<{ patron, strength }> with strength bounded 0..1 and deterministically
 * ordered. Deity-free ⇒ empty map ⇒ byte-identical. Consumed by the moral-institution
 * pressure lane to press converts' institutions toward their patron's plane.
 * @param {{ settlements?: Array<{ id?: (string|number), settlement?: { config?: { primaryDeitySnapshot?: { name?: string, alignmentAxis?: string, lawAxis?: string } } } }>, byId?: Map<string, { settlement?: object }>, regionalGraph?: object, relationships?: unknown[], worldState?: { spatialCanonVersion?: number, spatialDigest?: import('../spatial/distanceRead.js').SpatialDigest } }} snapshot
 * @returns {Map<string, Array<{ patron: { name?: string, alignmentAxis?: string, lawAxis?: string }, strength: number }>>}
 */
export function buildFaithReach(snapshot) {
  /** @type {Map<string, Array<{ patron: { name?: string, alignmentAxis?: string, lawAxis?: string }, strength: number }>>} */
  const reach = new Map();
  // SPATIAL (5.5-M item 3): a distant patron's reach into a convert's institutions
  // ATTENUATES with travel distance ("conversion pressure localizes"). digest is
  // null (⇒ dw 1.0, byte-identical) unless the entitled spatial-canon marker is
  // present on the snapshot's worldState.
  const digest = activeSpatialDigest(snapshot?.worldState);
  for (const item of snapshot?.settlements || []) {
    const patron = item?.settlement?.config?.primaryDeitySnapshot;
    if (!patron) continue;
    const bearerMass = faithMass(item.settlement);
    for (const { to, strength } of faithCarriersOut(snapshot, item.id)) {
      const target = snapshot?.byId?.get?.(String(to));
      if (!target) continue;
      const dw = digest ? mappedDistanceWeight(digest, String(item.id), to) : 1;
      const sigma = clamp01(strength * dw * neighbourFaithInfluence(bearerMass, faithMass(target.settlement)));
      if (sigma <= 0) continue;
      const list = reach.get(String(to)) || [];
      list.push({ patron, strength: sigma });
      reach.set(String(to), list);
    }
  }
  for (const [, list] of reach) {
    list.sort((a, b) => codepoint(String(a.patron?.name || ''), String(b.patron?.name || '')) || b.strength - a.strength);
  }
  return reach;
}

/**
 * A probability-1 CONVERSION outcome. It is a STRESSOR outcome that SEEDS the
 * EXISTING `religious_conversion_fracture` stressor on the convert C (so the
 * conversion SPREADS along religious_authority via the stressor's own
 * spreadChannels — we drive that stressor, never a parallel one). The stable id
 * (`world_stressor.religious_conversion_fracture.<C>`) means the crisis is born
 * ONCE per convert and a re-fire merges (the apply-side commutative merge). The
 * outcome ALSO carries `deityReembed` so the apply pass re-embeds the winning
 * neighbour's snapshot onto C's config.primaryDeitySnapshot.
 * @param {{ id: any, targetSaveId: any, severity: any, headline: any, summary: any, reasons: any, tick: any, sourceEventTargetId: any, deityReembed: any, cause?: string, amplifiers?: {localMult:number,realmMult:number}|null }} args
 */
function conversionOutcome({ id, targetSaveId, severity, headline, summary, reasons, tick, sourceEventTargetId, deityReembed, cause = 'contest', amplifiers = null }) {
  const stressor = normalizeStressor({
    type: 'religious_conversion_fracture',
    originSettlementId: targetSaveId,
    severity,
    affectedSettlementIds: [targetSaveId],
  });
  return {
    id,
    type: 'stressor',
    candidateType: 'stressor_birth_religious_conversion_fracture',
    ruleId: 'religious_contest_conversion',
    ruleFamily: 'stressor',
    applyMode: 'auto',
    probability: 1,
    targetSaveId,
    severity,
    headline,
    summary,
    reasons,
    stressor,
    metadata: {
      lifecycleStage: stressor.lifecycleStage,
      durationPolicy: stressor.durationPolicy,
      spreadChannels: stressor.spreadChannels,
      conversionCause: cause,
      // W-F3: name both piety multipliers on the receipt (owner: "name both
      // multipliers with causes"). Omitted entirely when no piety was measured, so a
      // legacy/deity-free conversion outcome is byte-identical.
      ...(amplifiers ? { amplifiers } : {}),
    },
    // The embed bridge: the apply pass re-embeds this winning-neighbour snapshot
    // onto the convert's config.primaryDeitySnapshot (copied from the neighbour's
    // EXISTING embedded snapshot, never customContent).
    deityReembed,
    // A conversion condition for the dossier/news surfaces.
    condition: {
      archetype: 'religious_conversion_fracture',
      severity,
      triggeredAt: { tick, sourceEventType: 'RELIGIOUS_CONVERSION', sourceEventTargetId },
      // The cause reads the outcome's own reader sentence, never the two raw ids (A1·69).
      causes: [{ source: sourceEventTargetId, effect: 'religious_conversion_fracture', reason: summary || 'The town has taken a new patron creed.' }],
    },
    conflictTags: [`stressor:religious_conversion_fracture:${targetSaveId}`, `settlement:${targetSaveId}:stressor_birth`],
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// GRADUAL PANTHEON DRIVER (religion rework — see docs/RELIGION_REWORK.md). Replaces
// the binary winner-take-all flip: each tick every settlement's per-deity adherent
// SHARES evolve toward their strengths (global rank + carrier reach + regional
// prevalence + receptivity), faiths ENTER as cults and climb, the patron is held with
// an erodable incumbency buffer, and a conversion outcome (re-embed) fires only when
// the CHIEF actually changes. Returns the evolved per-settlement religionStates for
// the kernel to persist as a CONDITIONAL worldState ledger (absent ⇒ byte-identical
// dormant), plus patron-change outcomes and the religious_authority mints.
// Deterministic — gradual movement needs no RNG.
// ─────────────────────────────────────────────────────────────────────────────

/** Neighbour ids of C across relationship edges + graph channels (codepoint-sorted). @param {any} snapshot @param {string} id */
function neighbourIdsOf(snapshot, id) {
  const set = new Set();
  for (const e of snapshot?.regionalGraph?.edges || []) {
    if (String(e?.from) === id) set.add(String(e.to));
    else if (String(e?.to) === id) set.add(String(e.from));
  }
  for (const c of snapshot?.regionalGraph?.channels || []) {
    if (String(c?.from) === id) set.add(String(c.to));
    else if (String(c?.to) === id) set.add(String(c.from));
  }
  set.delete(id);
  return [...set].sort(codepoint);
}

/**
 * Capped prevalence bonus: neighbours whose embedded patron faith IS this deity, each
 * weighted by THEIR deity rank AND by the SIZE ASYMMETRY between that neighbour and this
 * settlement — a neighbouring metropolis's creed presses hard on a village, while a
 * hamlet's barely registers on a city (via neighbourFaithInfluence on faith mass).
 * SPATIAL (5.5-M item 3): each contributing neighbour's influence is attenuated by
 * travel distance from C when the spatial-canon digest is present — a distant co-
 * adherent's prevalence presses less. spatialDigest null ⇒ dw 1.0 ⇒ byte-identical.
 * @param {any} snapshot @param {string[]} neighbourIds @param {string} deityRef @param {number} [targetMass] @param {string} [cid] @param {import('../spatial/distanceRead.js').SpatialDigest|null} [spatialDigest]
 */
function prevalenceBonus(snapshot, neighbourIds, deityRef, targetMass, cid, spatialDigest = null, rankStrengthOf = deityRankStrength) {
  let acc = 0;
  for (const nid of neighbourIds) {
    const snap = deitySnapshotFor(snapshot, nid);
    if (!snap || String(snap._deityRef || snap.name) !== String(deityRef)) continue;
    const nItem = snapshot?.byId?.get?.(String(nid))?.settlement;
    const influence = neighbourFaithInfluence(faithMass(nItem), targetMass);   // bigger neighbour ⇒ stronger pull
    const dw = spatialDigest && cid ? mappedDistanceWeight(spatialDigest, cid, nid) : 1;
    // [worldpulse-religion-trade-4] G1d — a neighbour's EARNED pantheon tier lends more
    // prevalence pull (rankStrengthOf blends snapshot rank with the pantheon tier).
    acc += PREVALENCE_PER_NEIGHBOUR * (0.5 + 0.5 * rankStrengthOf(snap)) * influence * dw;
  }
  return Math.min(PREVALENCE_MAX, acc);
}

/**
 * A deity's 0..1 local GROWTH strength in settlement C — how fast it converts: global
 * rank + carrier reach + regional prevalence (count × avg neighbour rank), modulated by
 * receptivity (fit with C's current mood), by growth favour (the ruling power's leaning
 * + corruption climate), AND by the CHRONICLE — recent settlement events that match the
 * faith's character spike its conversion (action-alignment, temporal + fading).
 * Occupation force-pull is layered on by the caller.
 * @param {{ snapshot: any, deity: any, deityRef: string, neighbourIds: string[], carrier: number, moodDeity: any, lens?: any, worldState?: any, cid?: string, targetMass?: number, crisisDisorder?: number, spatialDigest?: import('../spatial/distanceRead.js').SpatialDigest|null, rankStrengthOf?: (deity: unknown) => number }} args
 */
function deityLocalStrength({ snapshot, deity, deityRef, neighbourIds, carrier, moodDeity, lens, worldState, cid, targetMass, crisisDisorder = 0, spatialDigest = null, rankStrengthOf = deityRankStrength }) {
  // [worldpulse-religion-trade-4] G1d — the converting deity's EARNED pantheon tier
  // (rankStrengthOf) drives its local growth strength AND the neighbour-prevalence pull.
  const base = clamp01(0.45 * rankStrengthOf(deity) + 0.3 * clamp01(carrier) + prevalenceBonus(snapshot, neighbourIds, deityRef, targetMass, cid, spatialDigest, rankStrengthOf));
  // Receptivity: the settlement's mood resists alien creeds — but a COMPROMISED populace
  // resists LESS (frayed moral fabric), so deeper corruption opens the door wider.
  const counter = moodDeity ? incumbentCounterForce(deity, moodDeity) * (1 - RELIGION_LEGITIMACY_TUNING.COMPROMISE_MOOD_EROSION * clamp01(Number(lens?.compromise) || 0)) : 0;
  // Crisis conversion (chaos converts in the cracks): a CHAOS-SIDE creed reads extra
  // receptivity where order is broken, ADDITIVE to fit and proportional to the deity's
  // chaos coordinate × the settlement's disorder. EXACTLY 0 for a lawful/neutral creed
  // (no mirror penalty) or a stable-peace settlement (crisisDisorder 0) ⇒ byte-identical.
  const chaosSide = pos(2 * chaos01(deity) - 1);   // 0 lawful/neutral … 1 chaotic
  const crisisLift = chaosSide * clamp01(crisisDisorder) * CRISIS_CONVERSION_TUNING.RECEPTIVITY_MAX;
  const fit = 1 - counter + crisisLift;
  // Growth favour: who holds power + the corruption climate speed or slow conversion.
  const growth = lens ? deityGrowthFavor(deity, lens) : 0.5;
  // Chronicle: recent events whose character matches this faith spike its growth (and
  // clashing events slow it) — a temporal, fading action-alignment pull. ~0 when the
  // settlement's recent history is quiet or absent (e.g. a fresh standalone settlement).
  const chronicle = (worldState && cid && lens) ? chronicleMomentum(worldState, cid, deity, lens) : 0;
  const chronMult = 1 + RELIGION_LEGITIMACY_TUNING.CHRONICLE_GROWTH_AMP * chronicle;
  return clamp01(base * (0.7 + 0.3 * fit) * (0.7 + 0.6 * growth) * chronMult);
}

/**
 * @param {Object} args
 * @param {any} args.snapshot @param {any} [args.worldState]
 * @param {number} [args.tick] @param {string|null} [args.now] @param {any} args.rules
 * @param {any} [args.rng]  the pulse PRNG (DI'd, not imported — keeps the domain off
 *   the generators layer). The patron contest forks it per settlement; forking is
 *   consumption-independent, so it never perturbs the rest of the pulse's RNG stream.
 * @param {number} [args.realmMult]  W-F3: the realm-piety multiplier g, computed at tick
 *   START by the kernel (1.0 when spread is off / no campaign). Amplifies the spread-lane
 *   mints (site #5) and composes into each settlement's composite; 1.0 ⇒ byte-identical.
 * @returns {{ religionStates: Record<string, any>|null, outcomes: any[], graphChannels: any[], pietyByCid: Record<string, import('./piety.js').PietyRecord> }}
 */
export function advanceReligionStates({ snapshot, worldState = null, tick = 0, now = null, rules = {}, rng = null, realmMult = 1 }) {
  // LOCAL lane gate: deity presence alone (no rule flag). Deity-free ⇒ byte-identical
  // (short-circuit before any fork/mint/state).
  if (!isSubsystemActive(snapshot, 'religion')) return { religionStates: null, outcomes: [], graphChannels: [], pietyByCid: {} };
  // SPREAD lane gate: cross-settlement propagation is opt-in (faithSpreadEnabled,
  // tolerant of the legacy religionDynamicsEnabled). When off, steps 1-2 (mints +
  // carrier reach) and every cross-settlement read (prevalence + neighbour
  // recognition via neighbourIds, occupation faith-pull) are skipped; step 3 evolves
  // each settlement's pantheon in isolation.
  const spread = isFaithSpreadEnabled(rules);
  // SPATIAL (5.5-M item 3): only lit when spread is ON *and* the entitled spatial-
  // canon marker is present. Null ⇒ every distanceWeight below is 1.0 ⇒ the faith
  // spread lane is byte-identical to the aspatial path (distant co-adherents count
  // full). When present, carrier reach + regional prevalence attenuate by travel
  // distance — conversion pressure localizes.
  const spatialDigest = spread ? activeSpatialDigest(worldState) : null;

  /** @param {any} id */
  const nameFor = (id) => { const it = snapshot?.byId?.get?.(String(id)); return it?.name || it?.settlement?.name || String(id); };
  const occupations = worldState?.occupations && typeof worldState.occupations === 'object' ? worldState.occupations : null;
  const prior = worldState?.religionStates && typeof worldState.religionStates === 'object' ? worldState.religionStates : {};
  // [worldpulse-religion-trade-4] G1d — the earned pantheon tier feeds conversion
  // strength. A deity's effective rank is the MAX of its static snapshot rank and its
  // EARNED pantheon tier (a cult that won 6 seats converts as the 'major' it became;
  // a fallen major keeps its snapshot rank). Bounded by the same DEITY_RANK_STRENGTH
  // table (keyed identically for rankAxis and tier), so a seat-won major matters
  // without steamrolling. CONDITIONALLY GATED: absent a pantheon (religion dormant /
  // deity-free) the tier term is 0 ⇒ rankStrengthOf === the base rank ⇒ byte-identical.
  const pantheon = worldState?.pantheon && typeof worldState.pantheon === 'object' ? worldState.pantheon : null;
  /** @param {unknown} deity @returns {number} */
  const pantheonTierStrength = (deity) => {
    if (!deity || !pantheon) return 0;
    const pid = deityIdOf(deity);
    const tier = pid ? pantheon[pid]?.tier : null;
    return tier ? (/** @type {Record<string, number>} */ (DEITY_RANK_STRENGTH)[tier] ?? 0) : 0;
  };
  /** @param {unknown} deity @returns {number} */
  const rankStrengthOf = (deity) => Math.max(deityRankStrength(deity), pantheonTierStrength(deity));
  const outcomes = [];
  const graphChannels = [];
  /** @type {Record<string, any>} */
  const religionStates = {};
  // W-F3: the per-settlement piety read-model (derived, NOT persisted into
  // religionStates) — the kernel projects it onto faithProfile.piety, and next tick's
  // amplified sites read it (tick-START measurement). Empty ⇒ no faithProfile.piety.
  /** @type {Record<string, import('./piety.js').PietyRecord>} */
  const pietyByCid = {};
  const bearers = deityBearers(snapshot);
  // convertId → Map(deityRef → { deity, carrier, occupied }). SPREAD-lane only; it
  // stays EMPTY when spread is off, so every reach lookup in step 3 yields undefined
  // and each settlement evolves in isolation (no carrier entries, no cross-settlement
  // faith crossing a boundary).
  const reach = new Map();

  if (spread) {
    // 1. Mint religious_authority channels along faith carriers (deity-gated, directed).
    for (const fromId of bearers) {
      const deity = deitySnapshotFor(snapshot, fromId);
      // [worldpulse-religion-trade-4] G1d — a higher EARNED pantheon tier projects
      // religious authority harder (the mint strength reads the blended rank).
      const rankStrength = rankStrengthOf(deity);
      for (const { to, strength } of faithCarriersOut(snapshot, fromId)) {
        if (strength < MIN_CARRIER) continue;
        // W-F3 site #5: the realm-piety multiplier amplifies the mint strength (a very
        // religious realm projects authority harder). Spread-lane-only by construction;
        // realmMult is 1.0 (byte-identical) whenever spread is off / no campaign.
        const mintStrength = clamp01((0.35 + strength * 0.4 + rankStrength * 0.25) * realmMult);
        graphChannels.push(mintDirectedChannel({
          type: CHANNEL_TYPE, from: fromId, to, strength: mintStrength, confidence: 0.75,
          explanation: `${deity?.name || nameFor(fromId)} projects religious authority from ${nameFor(fromId)} to ${nameFor(to)}.`,
          relationshipKey: `${CHANNEL_TYPE}.${stablePart(fromId)}.${stablePart(to)}`,
          source: 'religious_authority_mint', now,
        }));
      }
    }

    // 2. Carrier reach.
    /** @param {any} to @param {any} deity @param {number} carrier @param {boolean} [occupied] */
    const note = (to, deity, carrier, occupied = false) => {
      const t = String(to); const dref = String(deity?._deityRef || deity?.name || '');
      if (!t || !dref) return;
      if (!reach.has(t)) reach.set(t, new Map());
      const m = reach.get(t); const prev = m.get(dref);
      m.set(dref, { deity, carrier: Math.max(prev?.carrier ?? 0, carrier), occupied: occupied || Boolean(prev?.occupied) });
    };
    for (const fromId of bearers) {
      const deity = deitySnapshotFor(snapshot, fromId);
      if (!deity) continue;
      // A faith's REACH (its primary entry/spread channel) scales with the SOURCE's size
      // relative to the TARGET: a metropolis's creed spreads strongly to a small neighbour,
      // a hamlet's barely reaches a city. The link must still clear MIN_CARRIER on its RAW
      // strength to exist at all (the gate) — only the effective pull is size-weighted.
      const sourceMass = faithMass(snapshot?.byId?.get?.(String(fromId))?.settlement);
      for (const { to, strength } of faithCarriersOut(snapshot, fromId)) {
        if (strength < MIN_CARRIER) continue;
        const targetMass = faithMass(snapshot?.byId?.get?.(String(to))?.settlement);
        // SPATIAL item 3: the effective carrier PULL (not the MIN_CARRIER existence
        // gate above) attenuates with travel distance — a distant creed presses less.
        const dw = spatialDigest ? mappedDistanceWeight(spatialDigest, fromId, to) : 1;
        note(to, deity, clamp01(strength * dw * neighbourFaithInfluence(sourceMass, targetMass)));
      }
    }
    if (occupations) {
      for (const cid of Object.keys(occupations).sort(codepoint)) {
        const occId = occupations[cid]?.occupierId ? String(occupations[cid].occupierId) : null;
        if (!occId || occId === cid) continue;
        const deity = deitySnapshotFor(snapshot, occId);
        if (deity) note(cid, deity, OCC_CARRIER_FLOOR, true);
      }
    }

    // Global inter-deity STANCE lane (W-F4b, item 1): over the codepoint-sorted
    // deity-bearing RELATED pairs, fire seeded, cooldown-and-cap-gated BETRAYAL / PACT
    // events, each composed with the ACTING settlement's tick-START piety composite
    // (pietyMultOf) and cause-chained. Spread-gated (this branch) ⇒ inert when off; an
    // all-True-Neutral / legacy realm reads zero stance ⇒ no event ⇒ byte-identical.
    // Its outcomes thread the deterministic apply set exactly like conversion outcomes.
    const stancePairs = deityBearerPairs(snapshot, bearers);
    if (stancePairs.length) {
      const stance = evaluateDeityStanceLane({
        pairs: stancePairs,
        deityOf: (/** @type {string} */ id) => deitySnapshotFor(snapshot, id),
        pietyMultOf: (/** @type {string} */ id) => pietyMultOf(snapshot?.byId?.get?.(String(id))?.settlement),
        nameFor,
        tick,
        rng,
        cooldownPairs: betrayalCooldownPairs(worldState, tick),
        pactCooldown: pactCooldownPairs(worldState, tick),
      });
      for (const o of stance.outcomes) outcomes.push(o);
    }
  }

  // [worldpulse-religion-trade-2] G1d — the (cid,rival,minister) triples on
  // foothold-reannounce cooldown, read once from pulseHistory (spread-gated; null
  // when spread is off ⇒ the block below never consults it). First detection of a
  // foothold is never on cooldown ⇒ byte-identical for a fresh recruitment.
  const footholdCooldownSet = spread ? footholdCooldownKeys(worldState, tick) : null;

  // ── WF-1b · THE FLAG IS READ HERE, BY NAME, ONCE, AND NEVER ENTERS religionState.js ─────
  // ⛔ The BY-NAME spelling is load-bearing: a read reached only through a frozen-list `.every()`
  // is a computed member access, attributes to NO key, and would hide a fully wired flag from the
  // engine-gated-key census. Strict `=== true`, exactly as WF-1a's gate below.
  // `religionState.js` has no `worldState` in any signature and this wave does not give it one —
  // the TICK'S PRESENCE is the fork. Dark, `stampTick` is null, `suppressDeity` never
  // materializes its key, and the serialized bytes are the landed ones. That holds TWICE over:
  // this fold also returns at its head on `isSubsystemActive(snapshot, 'religion')` — deity
  // PRESENCE, not config — so a deity-free world is unchanged even LIT.
  const unseating = worldState?.simulationRules?.faithUnseatingEnabled === true;
  const stampTick = unseating ? tick : null;

  // 3. Evolve each settlement's pantheon (codepoint-sorted ⇒ deterministic).
  const ids = (snapshot?.settlements || []).map((/** @type {any} */ it) => String(it.id)).sort(codepoint);
  for (const cid of ids) {
    const settlement = snapshot?.byId?.get?.(cid)?.settlement;
    if (!settlement) continue;
    const reaching = reach.get(cid);
    const hasState = Boolean(prior[cid]?.deities && Object.keys(prior[cid].deities).length);
    // A settlement carries faith if it has an embedded patron OR any DM-imposed cult.
    // WF-8a: the imposed-cult list is HOISTED rather than re-read. It is consulted twice now —
    // here for the dormancy gate and at the extinction fence below — and the observed-shape
    // reader ratchet addresses debt by finding IDENTITY, so a second `config.cultDeitySnapshots`
    // site would raise this file's frozen ceiling for a value it already had in hand.
    const cultSnaps = settlement.config?.cultDeitySnapshots || [];
    const hasDeity = Boolean(deitySnapshotFor(snapshot, cid)) || cultSnaps.length > 0;
    if (!hasDeity && !hasState && !reaching) continue;     // dormancy: untouched ⇒ no state

    const tier = settlement.tier || settlement.config?.tier || 'village';
    // WF-1a ⛔ CAPTURE ORDER IS THE WHOLE CURE. `prevPatron` below is read AFTER
    // ensureReligionState, whose DM RE-ASSIGN branch has already written `s.patronRef` — so a
    // SET_PRIMARY_DEITY flip satisfies `state.patronRef === prevPatron` and is INVISIBLE to it.
    // The fall classifier therefore keys on `priorPatron`, read off the PRIOR tick's state
    // before the ensure call. `prevPatron` is left exactly as it was: it is the conversion
    // outcome block's own input at 3c and moving it would shift that receipt.
    const priorPatron = prior[cid]?.patronRef ?? null;
    const state = ensureReligionState(prior[cid], settlement, tier);
    const prevPatron = state.patronRef;
    // The DM's lever, read at the ONE instant it is legible: any seat motion across the
    // ensure call is the re-assign branch, because nothing else has run yet this tick.
    const dmReassigned = Boolean(priorPatron) && state.patronRef !== priorPatron;
    // Latched across 3a's entry loop: the ref attemptEntry reported evicting. A later
    // eviction naming the OUTGOING patron takes precedence over an earlier unrelated one,
    // so the order deities reach a settlement cannot hide a suppression.
    let evictedRef = null;
    // SPREAD-lane cross-settlement reads: neighbourIds feeds regional prevalence
    // (deityLocalStrength) and neighbour recognition (deityLegitimacyTarget). With
    // spread OFF the settlement recognizes no neighbours' faiths ⇒ both terms are
    // zero ⇒ its shares/legitimacy evolve identically whether or not OTHER members
    // carry deities (the settlementFaithStandalone contract).
    const neighbourIds = spread ? neighbourIdsOf(snapshot, cid) : [];
    const moodDeity = patronSnapshot(state);
    // The ruling power as a character lens — drives both growth favour (here) and the
    // legitimacy target (below). Computed once per settlement per tick (deterministic).
    const lens = rulerLens(settlement);
    // Religious-institution backing (0..1): temples lend creed-agnostic legitimacy to
    // whatever faith holds the seat. Computed once per settlement (read off institutions).
    const institutionBacking = institutionBackingOf(settlement);
    // The clergy plane (W-F3 leaf) — WHO ministers, distinct from who governs. Computed
    // ONCE per settlement and shared by the legitimacy target (W-F4 scandal drag) and the
    // piety record (W-F3 bleed-through). Zero on every field for an unflawed / no-clergy
    // priesthood ⇒ byte-identical.
    const clergyPlane = readClergyPlane(settlement);
    // This settlement's faith mass (by current tier) — scales how hard neighbouring
    // faiths press on it: a small settlement is swayed strongly by a big neighbour.
    const targetMass = faithMass(settlement);
    // W-F3: the TICK-START piety composite for this settlement, read off LAST tick's
    // projected faithProfile.piety (the anti-runaway seam — this tick's amplified
    // effects cannot re-enter this tick's piety). 1.0 (byte-identical) on tick-0 /
    // deity-free / zero-span. `pietySynergy` is the same value but NULL when there is
    // no measured piety, so the legitimacy synergy stays exactly 0 on those fixtures.
    const pietyMult = pietyMultOf(settlement);
    const priorPiety = settlement?.config?.faithProfile?.piety;
    const pietySynergy = priorPiety ? pietyMult : null;
    // W-F5.5 DEVOTIONAL MOMENTUM: last tick's LAGGED reading is the anchor this tick's
    // piety approaches. Null on the FIRST measurement (deity-free / tick-0 / no-piety) ⇒
    // the record seeds AT target ⇒ byte-identical. The single tick-start gate (priorPiety
    // present) arms momentum, conduct drift, AND the unaffiliated sink together.
    const priorLocal01 = priorPiety && Number.isFinite(priorPiety.local01) ? clamp01(Number(priorPiety.local01)) : null;
    // Crisis conversion: the settlement's DISORDER (owner's five contexts), computed once
    // per settlement per tick. Chaos-side newcomers read extra receptivity from it inside
    // deityLocalStrength; a stable high-tier peaceful settlement reads 0 (byte-identical).
    const crisisDisorder = crisisDisorder01({ settlement, tier, cid, occupations, lens, worldState });

    // 3a. entries — faiths reaching C not yet present (or resurging from suppression).
    if (reaching) {
      for (const dref of [...reaching.keys()].sort(codepoint)) {
        const { deity, carrier, occupied } = reaching.get(dref);
        const cur = state.deities[dref];
        if (cur && !cur.suppressed) continue;
        // Site #1 (conversion pressure): amplify the target-side local strength — a
        // devout town is a fiercer battleground both to hold and to take. The
        // occupation lift (#2) inherits via this amplified strength (not double-counted).
        let strength = clamp01(pietyMult * deityLocalStrength({ snapshot, deity, deityRef: dref, neighbourIds, carrier, moodDeity, lens, worldState, cid, targetMass, crisisDisorder, spatialDigest, rankStrengthOf }));
        if (occupied) {
          const pull = occupationFaithPull(snapshot, occupations, String(occupations[cid].occupierId), cid);
          if (pull) {
            const lift = clamp01(OCC_CONVERSION_GAIN * pull.control * (pull.warbound ? WARBOUND_CONVERSION_MULT : 1) * (1 - incumbentCounterForce(deity, moodDeity)));
            strength = clamp01(strength + lift * (1 - strength));
          }
        }
        // WF-1a: the return was already computed and DISCARDED here; assigning it is what makes
        // the `suppressed` arm derivable with no signature change to attemptEntry.
        const entered = attemptEntry(state, deity, strength, { force: Boolean(occupied), tick: stampTick });
        // ⚠ `evicted` is present only on the ENTERED arms of attemptEntry's union return —
        // the refusal arms omit the key entirely — so the read is narrowed with `in` rather
        // than cast. religionState.js is WF-1b's file and is deliberately not touched here,
        // and a cast would owe an any-baseline row for a union the caller can narrow itself.
        const ousted = 'evicted' in entered ? entered.evicted : null;
        if (ousted && (evictedRef === null || ousted === priorPatron)) evictedRef = String(ousted);
      }
    }

    // 3b. advance shares for all present (active) deities toward their strengths.
    /** @type {Record<string, number>} */
    const strengthByRef = {};
    for (const dref of Object.keys(state.deities)) {
      if (state.deities[dref].suppressed) continue;
      const carrier = reaching?.get(dref)?.carrier ?? (dref === state.patronRef ? 0.5 : 0.25);   // home faith keeps innate footing
      // Site #1 (share targets): the SAME target-side piety amplification on every
      // present faith's growth toward its strength (hold AND take, symmetric).
      strengthByRef[dref] = clamp01(pietyMult * deityLocalStrength({ snapshot, deity: state.deities[dref].snapshot, deityRef: dref, neighbourIds, carrier, moodDeity, lens, worldState, cid, targetMass, crisisDisorder, spatialDigest, rankStrengthOf }));
    }
    // ── WF-8a · THE SETTLEMENT EXTINCTION OBITUARY ───────────────────────────────────
    // ⛔ THE NAMES ARE READ BEFORE THE CALL OR THEY ARE UNREADABLE. `pruneSuppressed` DELETES
    // the entries it drops, so a creed's authored snapshot name exists only on this side of
    // the seam; reading it afterwards would find the key gone and quietly name every extinct
    // creed by its slug. Behind the SAME hoisted `unseating` local WF-1b lit — no second flag
    // read, no new key, and dark the map is never built.
    const dyingNames = unseating
      ? new Map(Object.keys(state.deities).filter((k) => state.deities[k].suppressed)
        .map((k) => [k, String(state.deities[k].snapshot?.name || '')]))
      : null;
    // WF-1b's landed return, consumed at last: the refs the prune deleted, in prune order. The
    // bar is `pruneSuppressed`'s own `KEEP`, so no number is authored here or read from here.
    const prunedRefs = advanceShares(state, strengthByRef, { narrativePrune: unseating });
    if (unseating) {
      // ⛔⛔ THE ROADS BACK, AND BOTH WERE FOUND BY RUNNING THE FIXTURE RATHER THAN BY READING.
      // `pruneSuppressed` deletes an entry the moment the suppressed set outgrows KEEP, but a
      // deletion is not an EXTINCTION: a creed with a road back re-enters next tick, is
      // re-suppressed, and is deleted again, so a bare per-deletion mint announces the same
      // town's last altar every tick for as long as the road holds. The obituary says "none
      // there now keep the rite", and that has to be true past the tick that says it.
      //
      // ROAD ONE — A CARRIER. A neighbour still projecting the creed re-enters it at 3a.
      // Measured: sixteen ticks of one ringed village produced TWENTY-FIVE obituaries for THREE
      // creeds; with this road closed, exactly the creeds that never came back are named.
      //
      // ROAD TWO — THE SETTLEMENT'S OWN EMBEDDED SNAPSHOTS. `ensureReligionState`'s DM-re-assign
      // branch re-installs `config.primaryDeitySnapshot` as the DOMINANT patron whenever state
      // and config disagree, and the cult snapshots re-seed on an emptied pantheon. Measured
      // through the REAL pulse: a village announced its own patron extinct at tick 4, had it
      // reinstalled at tick 5, and announced it again at tick 9. This road is the stronger of
      // the two and it is invisible to `reaching` entirely.
      // ⛔ READ THROUGH THE ESTATE'S OWN ACCESSOR AND THE HOISTED LIST, never a second poke at
      // `settlement.config`. The reader-with-no-writer ratchet caught the first spelling: it
      // added a NEW `primaryDeityRef` identity (frozen ceiling zero) and pushed two more over
      // their ceilings, and its guidance is exactly right — `deitySnapshotFor` resolves the SAME
      // embedded snapshot through `snapshot.byId`, which is where `settlement` itself came from,
      // so this is the identical value read at a site the estate already accounts for. The
      // denormalized `primaryDeityRef` was redundant with the snapshot's own `_deityRef` and is
      // simply gone.
      const embedded = new Set([
        String(deitySnapshotFor(snapshot, cid)?._deityRef || ''),
        // ⚠ THE PARAMETER IS TYPED STRUCTURALLY AND NOT AS `any`, DELIBERATELY: this file carries
        // a frozen per-file any-cast allowance that is MONOTONE-DOWN, so a new hole here reds
        // `domainAnyCastBaseline.test.js` — and that ratchet says in terms that widening the
        // baseline is not the cure. The snapshot shape is all this read needs.
        ...cultSnaps.map((/** @type {{_deityRef?: string, name?: string}} */ d) => String(d?._deityRef || d?.name || '')),
      ].filter(Boolean));
      for (const deadRef of prunedRefs) {
        if (reaching?.has(deadRef) || embedded.has(deadRef)) continue;
        outcomes.push(faithReceipt({
          cid,
          settlementName: nameFor(cid),
          ref: deadRef,
          // The authored name, else the estate's converged resolver for an uncarried ref — and
          // an extinct creed is definitionally uncarried.
          creedName: dyingNames?.get(deadRef) || deityDisplayNameFromRef(deadRef),
          tick,
        }));
      }
    }
    // Legitimacy: each active faith drifts (slowly) toward its rightful-claim target —
    // ruler endorsement + neighbour recognition + tenure + chronicle momentum, minus
    // the heresy stain and corruption rot. Distinct from share; it LAGS conversion.
    for (const dref of Object.keys(state.deities)) {
      const entry = state.deities[dref];
      if (entry.suppressed) continue;
      const target = deityLegitimacyTarget({ settlement, snapshot, worldState, cid, deity: entry.snapshot, deityRef: dref, neighbourIds, entry, lens, institutionBacking, deitySnapshotFor, government: settlement?.powerStructure?.government ?? settlement?.powerStructure?.governingName, pietyMult: pietySynergy, clergy: clergyPlane, rankStrengthOf });
      stepDeityLegitimacy(entry, target);
    }
    // Patron seat: a CONTESTED niche (a rival in the patron's own niche — e.g. an
    // imposed cult) is decided by a SEEDED, legitimacy-weighted top-three contest;
    // an uncontested pantheon (or an absent PRNG) uses the deterministic share-based
    // flip. The PRNG is forked per settlement+tick ⇒ reproducible, never Math.random.
    const contestRng = rng?.fork ? rng.fork(`religion-contest::${tick}::${cid}`) : null;
    // D3 SEAM (DELIBERATELY DEFERRED — DESIGN_SIM_DEPTH_R2 D3, pin 2 second clause "a committed
    // crown discounts unrest counter-evidence"): a crown holding a doctrine:<patronRef> course
    // (commitmentStockOf(worldState, cid, courseKeyOf({kind:'doctrine', target: state.patronRef}),
    // tick)) should AMPLIFY the patron's contestWeight here (the committed crown fights harder to
    // hold its imposed faith) — the loaded-dice weight the strategy chooser reads, applied to the
    // religion contest. NOT wired this wave: it AND-requires momentum ∧ beliefs ∧ faith lit + an
    // imposed cult + a live contest, and biasing this SEEDED (rng-forked) roll shifts the lit-path
    // religion goldens — a golden-shifting change owner-gated to the tuning-window regen. The
    // doctrine COURSE exists and is readable via commitmentStockOf when the seam is closed.
    // WF-1a: the boolean this condition ALREADY computed, captured into a local instead of
    // discarded inside the test. Short-circuit order is preserved exactly — an absent
    // contestRng still means resolvePatronContest is never called — so this is a rename, not
    // a behaviour change. It is what separates `discredited` from `displaced`.
    const contestOwned = Boolean(contestRng) && resolvePatronContest(state, contestRng, stampTick);
    if (!contestOwned) selectPatron(state);

    // ── WF-1a · THE TYPED PATRON FALL ────────────────────────────────────────────────
    // Flag-gated BY NAME. ⛔ The by-name spelling is load-bearing: a read reached only
    // through a frozen-list `.every()` is a computed member access, attributes to NO key,
    // and would hide a fully wired flag from the engine-gated-key census entirely.
    // It ANDs with the LOCAL-lane deity gate this fold passed at its head
    // (isSubsystemActive(snapshot,'religion')), so a deity-free world is byte-identical
    // even lit. The outgoing seat is priorPatron — NEVER prevPatron (see the capture note
    // above) — and a settlement whose seat is being filled for the FIRST time has a null
    // priorPatron, so a first seed records nothing: nothing fell.
    // WF-1b: the by-name read moved to ONE hoisted local above the settlement loop; this block
    // now reads it. A rename, not a behaviour change — the short-circuit order is preserved
    // exactly, and the read is still the literal token, still strict `=== true`.
    if (unseating
      && priorPatron && state.patronRef !== priorPatron) {
      recordPatronFall(state, {
        ref: priorPatron,
        cause: classifyPatronFall({ occupied: Boolean(occupations?.[cid]?.occupierId), dmReassigned, evictedRef, priorPatron, contestOwned }),
        atTick: tick,
      });
    }

    // W-F3 authority reading (tick-start causal religious_authority score, rank fallback) —
    // shared by the unaffiliated sink (its LOW-authority term) and the piety record below.
    const causalAuthority = snapshot?.byId?.get?.(cid)?.causal?.scores?.religious_authority;
    const authority01 = Number.isFinite(causalAuthority)
      ? clamp01(Number(causalAuthority) / 100)
      : clamp01(0.3 + 0.4 * rankStrengthOf(patronSnapshot(state)));

    // W-F5.5 THE UNAFFILIATED SINK: comfort empties the pews, crisis calls them home. Runs
    // AFTER the pantheon machinery (entries/shares/legitimacy/patron all decided on the full
    // 100-point faithful pool — byte-identical logic) as a terminal secular skim. Gated on a
    // MEASURED tick-start piety record (priorPiety) ⇒ inert (no 'none' bucket, deities stay
    // at 100) on every deity-free / tick-0 / no-piety fixture. secularPull = CALM
    // (1 − crisisDisorder: prosperity + stability + peace) × LOW religious authority.
    let sink = { share: 0, rising: false };
    if (priorPiety) {
      const secularPull = clamp01((1 - crisisDisorder) * (1 - authority01));
      sink = applyUnaffiliatedSink(state, { secularPull, crisisDisorder });
    }
    religionStates[cid] = state;

    // W-F3/W-F5.5: derive THIS tick's piety read-model from the EVOLVED (secularized) state.
    // DEVOTIONAL MOMENTUM lags local01 toward its structural target from priorLocal01;
    // CONDUCT DRIFT feeds that target the patron's endogenous conduct fit (W-F4a's signal,
    // REUSED via conductFitSignal — never recomputed), asymmetric per the loss-aversion
    // ruling. Both are 0/seed-at-target on the first measurement ⇒ byte-identical. The kernel
    // projects the record onto faithProfile.piety; NEXT tick's amplified sites read it.
    const conductFit = priorPiety
      ? conductFitSignal(patronSnapshot(state), lens, governmentFaithOf(settlement, settlement?.powerStructure?.government ?? settlement?.powerStructure?.governingName))
      : 0;
    const rec = pietyRecord({
      authority01,
      institutionBacking,
      devotion01: devotionOf(state),
      clergy: clergyPlane,
      realmMult,
      dampener: oppositionDampener(state),
      priorLocal01,
      conductFit,
    });
    // Legibility law: name the secular/revival driver on the record ('complacency drains the
    // pews' / 'crisis calls the faithful home'), keyed for the W-F6 chronicle renderer.
    if (sink.share > 0) rec.causes.push({ source: sink.rising ? 'secularization' : 'revival', value: clamp01(sink.share / 100) });
    pietyByCid[cid] = rec;

    // Item 3 — TARGETED FOOTHOLDS (spread-gated; rides item 1's outcome plumbing). A
    // present RIVAL creed recruits the SPECIFIC influential minister whose authored
    // traits lean toward IT and away from the patron (the owner's clergy-lens
    // refinement — usurpation named + narratable). A trait-neutral priesthood / no
    // rival ⇒ no match ⇒ no outcome ⇒ byte-identical. Cause-chained per the legibility
    // law; composed with the acting settlement's piety on the receipt.
    if (spread && state.patronRef) {
      const patronForFoothold = patronSnapshot(state);
      const rivals = Object.keys(state.deities)
        .filter((k) => k !== state.patronRef && !state.deities[k].suppressed && state.deities[k].snapshot)
        .map((k) => ({ ref: k, snapshot: state.deities[k].snapshot }));
      for (const f of targetedFootholds(settlement, patronForFoothold, rivals)) {
        // [worldpulse-religion-trade-2] G1d — metronome: this foothold already
        // announced within FOOTHOLD_COOLDOWN_TICKS does not re-print every tick.
        if (footholdCooldownSet && footholdCooldownSet.has(footholdCooldownKey(cid, f.rivalRef, f.npcId))) continue;
        const reasons = [
          `${f.npcName} sits among ${nameFor(cid)}'s ministers, so the faith of ${f.rivalName} now has a voice in the town's government.`,
        ];
        if (pietyMult > 1) reasons.push(`${nameFor(cid)}'s people hold hard to their faith, so the quarrel is loud in the streets.`);
        outcomes.push(footholdOutcome({
          cid,
          cityName: nameFor(cid),
          npcId: f.npcId,
          npcName: f.npcName,
          rivalRef: f.rivalRef,
          rivalName: f.rivalName,
          patronName: patronForFoothold?.name || 'the patron',
          tick,
          reasons,
          amplifiers: pietyMult !== 1 ? { localMult: pietyMult, realmMult } : null,
        }));
      }
    }

    // 3c. patron change → a gradual conversion outcome (re-embed the new patron).
    if (state.patronRef && state.patronRef !== prevPatron) {
      // An occupation-DRIVEN patron flip stains the new patron: a faith that took the
      // seat under the garrison (not by earned devotion) carries the heresy stain even
      // if it had already entered un-forced → low legitimacy → brittle. Covers the
      // share-flip case that attemptEntry's force-stain (entry-only) misses.
      if (occupations?.[cid]?.occupierId && state.deities[state.patronRef]) {
        const e = state.deities[state.patronRef];
        e.heresyStain = Math.max(Number(e.heresyStain) || 0, RELIGION_TUNING.LEGIT_STAIN_IMPOSED);
      }
      const newPatron = patronSnapshot(state);
      // Site #4 (contest stakes): a devout city's conversion is a bigger crisis — the
      // severity scales with the target's piety (0.5 exactly when no record). The
      // amplifier tag (localMult/realmMult) rides the receipt for legibility.
      const amplifiers = amplifierTag(settlement);
      const prevPatronName = state.deities?.[prevPatron]?.snapshot?.name || '';
      const reasons = [prevPatronName
        ? `${prevPatronName} has lost its hold on ${nameFor(cid)}, and ${newPatron?.name || 'a rising faith'} now has the most followers there.`
        : `${newPatron?.name || 'A rising faith'} now has the most followers in ${nameFor(cid)}.`];
      if (amplifiers && pietyMult !== 1) reasons.push(`${nameFor(cid)} is a devout town, so the change of creed cuts deep.`);
      if (newPatron) outcomes.push(conversionOutcome({
        cause: occupations?.[cid]?.occupierId ? 'occupation' : 'contest',
        id: `world_stressor.religious_conversion_fracture.${stablePart(cid)}`,
        targetSaveId: cid,
        severity: clamp01(0.5 * pietyMult),
        headline: `${nameFor(cid)} turns to the faith of ${newPatron.name || 'a new creed'}`,
        summary: `After a long contest of devotion, ${newPatron.name || 'a rising faith'} has become the patron creed of ${nameFor(cid)}.`,
        reasons,
        tick,
        sourceEventTargetId: cid,
        deityReembed: { snapshot: newPatron, fromSettlementId: cid },
        amplifiers,
      }));
    }
  }

  return { religionStates, outcomes, graphChannels, pietyByCid };
}
