/**
 * worldPulse/institutionLifecycle.js — economic growth/decline of institutions.
 *
 * A settlement whose economy is STABLY healthy over several consecutive ticks
 * has a damped chance to BUILD an institution that fills a missing supply-chain
 * step available at its tier (a smithy with iron deposits but no mine grows a
 * mine; a mine with no downstream works grows the works). A settlement whose
 * economy is stably distressed has a small damped chance to CLOSE an
 * institution — ordered by necessity, so the institutions anchoring the
 * settlement's economic makeup (export anchors, chain processors) close LAST
 * and impaired low-contribution institutions close FIRST. Closures are
 * deliberately uncommon: plausible decay, not collapse.
 *
 * Deliberately DISTINCT from the corruption/criminal loop (which RAMPS when
 * the economy is bad): criminal institutions are excluded from both build and
 * closure here, and the health signal is the causal economy composite — not
 * readCorruptionClimate's crime/security climate — so the two loops never
 * double-count the same downturn.
 *
 * Damping (the no-runaway contract):
 *   • Hysteresis — nothing happens until the SAME direction holds for a
 *     minimum streak of ticks; neutral ticks decay the streak; flips reset it.
 *   • Saturation — builds only target detected gaps, and each build closes its
 *     own gap; closures shield high-contribution institutions multiplicatively
 *     and every prior lifecycle event makes the next one harder.
 *   • Clamps — every probability is clamped to a tuned [min, max] band, rolled
 *     centrally by rollCandidates (volatility-scaled, budget-capped).
 *
 * Pure module: no rng, no store, no Date. Candidates carry their probability;
 * the single roll happens in rollCandidates (the tierResourceDynamics path).
 */

import { clamp01 } from '../../kernel/math.js';
import { SUPPLY_CHAIN_NEEDS } from '../../data/goods/chains.js';
import { RESOURCE_TO_CHAINS } from '../../data/goods/chains.js';
import { canonExports } from '../canonicalAccessors.js';
import { RESOURCE_DATA } from '../../data/goods/identity.js';
import { chainPrintName } from '../display/chainPrintName.js';
import { TIER_ORDER, tierAtLeast } from '../../data/constants.js';
import { computeActiveChains, institutionMatchesProcessor } from '../../generators/computeActiveChains.js'; import { passingRootOf } from '../facts/passingHere.js';
import { isMaterializedCustomContent } from '../content/customContentSemanticAuthority.js';
// The provenance law (domain→domain, no generator edge): `required` is scoped to
// the tier whose catalog declares it, so every read below asks the law instead of
// the raw flag — which is what covers settlements PERSISTED before the cascade fix.
import { hasCascadeProvenance, hasOwnRequiredContract } from '../generationOwnership.js';
import { institutionHasTag, TAG } from '../../lib/entities.js';
import { stablePart } from './worldState.js';
import { pickLine } from './proseSelection.js';
import { withIndefinite } from '../nounNumber.js';
import { institutionSentenceNoun } from '../display/institutionSentenceNoun.js';
import { exactGoodId } from '../region/goodsCatalog.js';
import { normalizeSimulationRules, intensityMultiplier } from './simulationRules.js';
import { entriesForTier, catalogEntryByName, existingInstitutionNames } from './tierResourceDynamics.js';
import { facetOf } from '../spatial/cohesionWeave.js';
// W-F8: the moral/martial abolition applier re-verifies the lean at apply time; the build
// lane tilts martial-gap emergence toward militarized towns (the war-supply birth
// distribution). readinessOf 0 (no martial record) ⇒ tilt 1 ⇒ byte-identical seeding.
import { institutionMoralLean, institutionMartialLean } from './moralMartialLean.js';
import { readinessOf } from './martialReadiness.js';
import { martialEmergenceTilt } from './moralInstitutionPressure.js';
// W-C2: a fresh conquest's loot/captive windfall LIFTS the victor's economy-health
// composite (a bounded, decaying market boom ⇒ likelier builds) and a rented-force upkeep
// drain LOWERS it (guns-vs-butter). Both read from worldState ledgers written last tick
// (read-last/write-next); both 0 when absent ⇒ byte-identical for a no-conquest / no-merc world.
import { conquestProsperityFor } from './conquestFeeds.js';
import { mercProsperityCostOf } from './mercenaryMarket.js';
import { tollProsperityFor } from '../spatial/entrepots.js';
import {
  nativeLifecycleDepletedResources,
  nativeLifecycleResourceList,
} from './institutionLifecycleResourceRead.js';

const clamp = (/** @type {any} */ x, /** @type {any} */ lo, /** @type {any} */ hi) => Math.max(lo, Math.min(hi, x));

// Codepoint tiebreak, NOT localeCompare: these sorts decide WHICH institution
// is built or closed, and default-locale collation can reorder names across
// machines, breaking replay determinism (the seedBetrayalTraitor rule in
// applyWorldPulse.js).
const byCodepoint = (/** @type {any} */ a, /** @type {any} */ b) => {
  const x = String(a);
  const y = String(b);
  return x < y ? -1 : x > y ? 1 : 0;
};

// ── Tuning (every coefficient of the lifecycle in one place) ─────────────────
export const INSTITUTION_LIFECYCLE_TUNING = Object.freeze({
  // Economy-health thresholds on the 0..1 causal composite (0.5 = neutral).
  // The dead band between them is hysteresis: neutral ticks decay streaks.
  thresholds: Object.freeze({ prosperous: 0.62, declining: 0.4 }),
  // Streaks are capped so the dead-band decay window stays bounded: without a
  // cap, a 40-tick decline followed by years in the neutral band would keep
  // the settlement one bad tick away from an instant full-bonus closure —
  // the gate would be satisfied by ancient history, not current stability.
  streakCap: 10,
  // Builds: gated on a prosperity streak; chance grows with the streak and the
  // gap's resource affinity; every institution already built this way makes
  // the next one harder (a settlement does not sprawl unboundedly).
  build: Object.freeze({
    requiredStreak: 3,
    base: 0.1,
    streakStep: 0.05,
    streakBonusMax: 0.15,
    health: 0.15,
    affinity: 0.1,
    priorBuildPenalty: 0.35,
    min: 0.02,
    max: 0.35,
    cooldownTicks: 2,
  }),
  // Closures: longer streak gate and a lower band than builds — plausible but
  // uncommon. Contribution shields multiplicatively (the export-anchor smithy
  // is close to unclosable); impairment boosts; prior closures damp hard.
  close: Object.freeze({
    requiredStreak: 4,
    base: 0.04,
    streakStep: 0.02,
    streakBonusMax: 0.08,
    distress: 0.1,
    impairedBoost: 0.6,
    contributionShield: 2.5,
    priorClosePenalty: 0.6,
    min: 0.01,
    max: 0.15,
    cooldownTicks: 3,
  }),
  // Contribution weights — how much an institution anchors the economic makeup.
  contribution: Object.freeze({ exportAnchor: 0.6, chainProcessor: 0.4, foodAnchor: 0.4 }),
  // Gap affinity by kind: a dedicated extraction site for a worked resource is
  // the most natural growth; generic downstream expansion the least.
  gapAffinity: Object.freeze({ extraction: 0.9, upstream: 0.7, downstream: 0.45 }),
  // instBoost fraction (RESOURCE_DATA) at/above which a fragment counts as the
  // resource's dedicated extraction/refining institution.
  extractionBoostFloor: 2.0,
});

// ── Economy health (causal scores → 0..1, high = good) ──────────────────────
// Mirrors the pressure model's 'economy' composite (pressureModel.js) without
// the inversion: the mean of the four causal economy scores. deriveSystemState
// is display-only (project memory) — sim health comes from causal.scores.
const ECONOMY_SCORE_KEYS = Object.freeze(['trade_connectivity', 'labor_capacity', 'infrastructure_condition', 'food_security']);

export function economyHealthScore(/** @type {any} */ scores = {}) {
  let total = 0;
  for (const key of ECONOMY_SCORE_KEYS) {
    const value = Number(scores?.[key]);
    total += Number.isFinite(value) ? clamp(value, 0, 100) : 50;
  }
  return clamp01(total / ECONOMY_SCORE_KEYS.length / 100);
}

/** 'prosperous' | 'declining' | null (the dead band between thresholds). */
export function classifyEconomyDirection(/** @type {any} */ health) {
  const t = INSTITUTION_LIFECYCLE_TUNING.thresholds;
  if (health >= t.prosperous) return 'prosperous';
  if (health <= t.declining) return 'declining';
  return null;
}

// ── Roster helpers ───────────────────────────────────────────────────────────
function activeInstitutions(/** @type {any} */ settlement) {
  return (settlement?.institutions || []).filter(
    (/** @type {any} */ inst) => inst && inst.status !== 'removed' && inst.status !== 'destroyed' && !inst._worldPulseInactive,
  );
}

function settlementTier(/** @type {any} */ settlement) {
  return TIER_ORDER.includes(settlement?.tier) ? settlement.tier : 'village';
}

function tradeAccess(/** @type {any} */ settlement) {
  return settlement?.economicState?.tradeAccess || settlement?.config?.tradeRouteAccess || 'road';
}

/** Fresh chain derivation — stored economicState.activeChains is generation-
 *  time stale, so the lifecycle recomputes from the live roster every tick. */
export function deriveLifecycleChains(/** @type {any} */ settlement) {
  const tier = settlementTier(settlement);
  const insts = activeInstitutions(settlement);
  return computeActiveChains(
    insts,
    nativeLifecycleResourceList(settlement),
    tier,
    tradeAccess(settlement),
    [],
    nativeLifecycleDepletedResources(settlement),
    Number.isFinite(settlement?.config?.priorityMagic) ? settlement.config.priorityMagic : 50,
    [], passingRootOf(settlement), // what passes through is the settlement's own draw, or what a record without a seed holds
  );
}

// Chains the lifecycle never builds toward: the criminal economy belongs to
// the corruption loop, and arcane chains follow magic priority, not economics.
const EXCLUDED_NEED_KEYS = new Set(['criminal_economy', 'arcane_magical']);

function tierRankOf(/** @type {any} */ tier) {
  const idx = TIER_ORDER.indexOf(tier);
  return idx >= 0 ? idx : TIER_ORDER.indexOf('village');
}

function chainCatalogEntries(/** @type {any} */ innerChainId) {
  const matches = [];
  for (const [needKey, need] of Object.entries(SUPPLY_CHAIN_NEEDS)) {
    if (EXCLUDED_NEED_KEYS.has(needKey)) continue;
    for (const chain of need.chains || []) {
      if (chain.id === innerChainId) matches.push({ needKey, chain });
    }
  }
  return matches;
}

function resourceFeedsChain(/** @type {any} */ localResources, /** @type {any} */ depletedSet, /** @type {any} */ needKey, /** @type {any} */ innerChainId) {
  const composite = `${needKey}.${innerChainId}`;
  return localResources.some((/** @type {any} */ rk) => !depletedSet.has(rk) && (/** @type {any} */ (RESOURCE_TO_CHAINS)[rk] || []).includes(composite));
}

function namesOverlap(/** @type {any} */ a, /** @type {any} */ b) {
  const x = String(a || '').toLowerCase();
  const y = String(b || '').toLowerCase();
  if (!x || !y) return false;
  return x === y || x.includes(y) || y.includes(x);
}

/** The cheap generation gates a candidate entry must pass before the pulse
 *  may erect it: tier-legal, no unverifiable constraints, no roster collision. */
function passesBuildGates(/** @type {any} */ entry, /** @type {any} */ settlement, /** @type {any} */ existingNames) {
  if (!entry) return null;
  const tier = settlementTier(settlement);
  if (entry.nativeTier && !tierAtLeast(tier, entry.nativeTier)) return null;
  if (entry.spec.minTier && !tierAtLeast(tier, entry.spec.minTier)) return null;
  // Conservative gates: skip anything with generation-time constraints the
  // pulse cannot verify (terrain, bespoke exclusion predicates).
  if (entry.spec.terrainRequired || entry.spec.terrainAccess || entry.spec.exclusionConditions) return null;
  const access = tradeAccess(settlement);
  if (Array.isArray(entry.spec.forbiddenTradeRoutes) && entry.spec.forbiddenTradeRoutes.includes(access)) return null;
  if (entry.spec.tradeRouteRequired) {
    const required = Array.isArray(entry.spec.tradeRouteRequired) ? entry.spec.tradeRouteRequired : [entry.spec.tradeRouteRequired];
    if (!required.includes(access)) return null;
  }
  // Substring overlap either way blocks upgrade-chain doubles ('Blacksmith' vs
  // 'Blacksmiths (3-10)') and the external-mill alias trap.
  for (const existing of existingNames) {
    if (namesOverlap(existing, entry.name)) return null;
  }
  if (entry.spec.exclusiveGroup) {
    for (const existing of existingNames) {
      const other = catalogEntryByName(existing);
      if (other?.spec?.exclusiveGroup === entry.spec.exclusiveGroup) return null;
    }
  }
  return entry;
}

/** A catalog entry the settlement could actually erect, by exact name. */
function buildableCatalogEntry(/** @type {any} */ name, /** @type {any} */ settlement, /** @type {any} */ existingNames) {
  return passesBuildGates(catalogEntryByName(name), settlement, existingNames);
}

/**
 * Chain processingInstitutions strings were written for computeActiveChains'
 * fuzzy 12-char-prefix matcher, not as exact catalog names — an exact-name
 * join silently drops the chains whose processor spelling differs from the
 * catalog at that tier ('Barracks (town)' vs 'Barracks'). Resolve them with
 * the same bidirectional prefix idiom the chain code uses for dependencies,
 * then emit the resolved EXACT catalog name (every economic join is
 * name-keyed, so only real catalog names may ever reach a build patch).
 */
function buildableEntryForProcessor(/** @type {any} */ pattern, /** @type {any} */ settlement, /** @type {any} */ existingNames) {
  const exact = buildableCatalogEntry(pattern, settlement, existingNames);
  if (exact) return exact;
  const p = String(pattern || '').toLowerCase();
  if (!p) return null;
  const pSlice = p.slice(0, 12);
  const maxRank = tierRankOf(settlementTier(settlement));
  const matches = [];
  const seen = new Set();
  for (let rank = 0; rank <= maxRank; rank++) {
    const nativeTier = TIER_ORDER[rank];
    for (const entry of entriesForTier(nativeTier)) {
      const n = entry.name.toLowerCase();
      if (seen.has(n)) continue;
      if (n.includes(pSlice) || p.includes(n.slice(0, 12))) {
        seen.add(n);
        matches.push({ ...entry, nativeTier });
      }
    }
  }
  matches.sort((a, b) => byCodepoint(a.name, b.name));
  for (const match of matches) {
    const entry = passesBuildGates(match, settlement, existingNames);
    if (entry) return entry;
  }
  return null;
}

/**
 * Missing supply-chain steps the settlement could plausibly grow at its tier.
 * Three families, all anchored to the LIVE local economy:
 *   extraction — a worked resource with no dedicated extraction/refining site
 *                (the smithy-with-ore-but-no-mine case);
 *   upstream   — an active chain importing an intermediate it could source
 *                locally (chain.upstreamMissing);
 *   downstream — an inactive tier-legal chain fed by an active local chain or
 *                a local resource (the mine-with-no-works case).
 * Returns [{name, category, spec, nativeTier, kind, affinity, reason, context}]
 * sorted best-first, deduped by institution name. Pure + deterministic.
 */
export function detectInstitutionGaps(/** @type {any} */ settlement, /** @type {any} */ precomputedChains = null, /** @type {{ underwaysFoundingLit?: boolean }} */ options = {}) {
  if (!settlement) return [];
  // D6 THE UNDERWAYS organic founding is dormant behind a virtual flag (default absent): the
  // catalog resolver is now correct, but LIGHTING the clandestine gap shifts same-seed worldPulse
  // goldens for vice-bearing village+ worlds ⇒ owner-gated (rides the G2 + lighting regen). Dark ⇒
  // no clandestine gap emitted ⇒ byte-identical.
  const underwaysFoundingLit = options && options.underwaysFoundingLit === true;
  const chains = precomputedChains || deriveLifecycleChains(settlement);
  const existingNames = existingInstitutionNames(settlement);
  const localResources = nativeLifecycleResourceList(settlement);
  const depletedSet = new Set(
    nativeLifecycleDepletedResources(settlement),
  );
  const tier = settlementTier(settlement);
  const affinityOf = /** @type {any} */ (INSTITUTION_LIFECYCLE_TUNING.gapAffinity);
  const found = new Map();

  const addGap = (/** @type {any} */ entry, /** @type {any} */ kind, /** @type {any} */ reason, /** @type {any} */ context) => {
    if (!entry || found.has(entry.name)) return;
    found.set(entry.name, {
      name: entry.name,
      category: entry.category,
      spec: entry.spec,
      nativeTier: entry.nativeTier,
      kind,
      affinity: affinityOf[kind] ?? 0.5,
      reason,
      context,
    });
  };

  const activeInnerIds = new Set(chains.map((/** @type {any} */ c) => c.chainId));

  // extraction — a non-depleted resource feeding ≥1 active chain, with none of
  // its high-boost institutions present (RESOURCE_DATA.instBoosts is the
  // resource→institution affinity table the generator itself uses).
  for (const rk of localResources) {
    if (depletedSet.has(rk)) continue;
    const data = /** @type {any} */ (RESOURCE_DATA)[rk];
    if (!data?.instBoosts) continue;
    const fedChains = (/** @type {any} */ (RESOURCE_TO_CHAINS)[rk] || []).filter((/** @type {any} */ composite) => {
      const inner = composite.split('.').slice(1).join('.');
      return activeInnerIds.has(inner) && !EXCLUDED_NEED_KEYS.has(composite.split('.')[0]);
    });
    if (!fedChains.length) continue;
    const fragments = Object.entries(data.instBoosts)
      .filter(([, boost]) => boost >= INSTITUTION_LIFECYCLE_TUNING.extractionBoostFloor)
      .sort((a, b) => b[1] - a[1]);
    if (!fragments.length) continue;
    const hasDedicated = fragments.some(([fragment]) => [...existingNames].some(n => n.includes(fragment.toLowerCase())));
    if (hasDedicated) continue;
    for (const [fragment] of fragments) {
      const candidates = entriesForTier(tier)
        .filter(e => e.name.toLowerCase().includes(fragment.toLowerCase()))
        .sort((a, b) => byCodepoint(a.name, b.name));
      // entriesForTier only covers the settlement's own tier table; fall back
      // to the cross-tier catalog scan for lower-tier entries (e.g. a town
      // building the hamlet-tier 'Mine (open cast)').
      const fallback = candidates.length ? candidates : lowerTierEntriesMatching(fragment, tier);
      for (const candidate of fallback) {
        const entry = buildableCatalogEntry(candidate.name, settlement, existingNames);
        if (entry) {
          addGap(entry, 'extraction',
            `${data.label || rk} feeds a working local industry but has no dedicated ${entry.name.toLowerCase()}.`,
            { resource: rk });
          break;
        }
      }
      if ([...found.values()].some(g => g.context?.resource === rk)) break;
    }
  }

  // upstream — an active chain flags upstreamMissing: it imports an
  // intermediate the settlement could produce (resource-fed or resource-free).
  for (const chain of chains) {
    for (const missingId of chain.upstreamMissing || []) {
      const siblings = chainCatalogEntries(missingId);
      for (const { needKey, chain: catalogChain } of siblings) {
        if (tierRankOf(tier) < tierRankOf(catalogChain.minTier || 'thorp')) continue;
        if (catalogChain.resource && !resourceFeedsChain(localResources, depletedSet, needKey, missingId)) continue;
        for (const processor of catalogChain.processingInstitutions || []) {
          const entry = buildableEntryForProcessor(processor, settlement, existingNames);
          if (entry) {
            addGap(entry, 'upstream',
              // printed words: the active chain is named as the page names it (`chainPrintName`)
              `${chainPrintName(chain, settlement).label} currently imports ${catalogChain.label.toLowerCase()} the settlement could produce itself.`,
              { chainId: missingId, needKey, downstreamOf: chain.chainId });
            break;
          }
        }
      }
    }
  }

  // downstream — an inactive tier-legal chain adjacent to the live economy:
  // fed by an active local chain (upstreamChains) or by a local resource.
  for (const [needKey, need] of Object.entries(SUPPLY_CHAIN_NEEDS)) {
    if (EXCLUDED_NEED_KEYS.has(needKey)) continue;
    for (const catalogChain of need.chains || []) {
      if (activeInnerIds.has(catalogChain.id)) continue;
      if (tierRankOf(tier) < tierRankOf(catalogChain.minTier || 'thorp')) continue;
      const upstreamActive = (/** @type {any} */ (catalogChain).upstreamChains || []).some((/** @type {any} */ id) => activeInnerIds.has(id));
      const resourceFed = !!catalogChain.resource
        && resourceFeedsChain(localResources, depletedSet, needKey, catalogChain.id);
      if (!upstreamActive && !resourceFed) continue;
      for (const processor of catalogChain.processingInstitutions || []) {
        const entry = buildableEntryForProcessor(processor, settlement, existingNames);
        if (entry) {
          addGap(entry, 'downstream',
            upstreamActive
              ? `Local production already feeds ${catalogChain.label.toLowerCase()} but nothing works it further.`
              : `The land nearby could supply ${catalogChain.label.toLowerCase()} here.`,
            { chainId: catalogChain.id, needKey });
          break;
        }
      }
    }
  }

  // D6 THE UNDERWAYS (coupling 5 — organic founding): sustained criminal presence at a
  // village+ settlement calls for excavated tunnels (the mine-founds-itself pattern;
  // excavation needs labor, so village+). The engine hook is wired HERE; the G2 catalog
  // entry 'Underground network' now EXISTS on this lineage, so the resolver resolves — the
  // dormancy is now the FLAG (underwaysFoundingLit), not a dead lookup. Dark ⇒ no clandestine
  // gap ⇒ byte-identical; lit (owner, at the G2 + lighting regen) ⇒ it founds. Facet-read
  // (never a name string): a 'vice'-nature institution is the criminal-underground signal;
  // skip if tunnels exist. The catalog lookup is by NAME, so pass the catalog NAME (the prior
  // 'underground_network' SLUG never matched catalogEntryByName's exact-name resolve — dead).
  // ⛔ THE SKIP CONDITION READS BOTH GOVERNED CLANDESTINE SPELLINGS (ODQ §445.3, HK-1): the
  // catalog's own `clandestine` facet kind — which the 'Underground network' rows this hook
  // FOUNDS are the ones that declare — and the custom `institutionFunction: 'clandestine'`
  // spelling. Reading `institutionFunction` alone made the skip ALWAYS FALSE against catalog
  // data, so a lit world would have proposed tunnels at a settlement that already had them.
  // Kept as an inline facetOf pair rather than an import of clandestineFacet.js: that module
  // is a LAZY LEAF (zero eager bytes) and importing it here would move the chunk graph.
  if (underwaysFoundingLit && tierRankOf(tier) >= tierRankOf('village')) {
    const insts = /** @type {ReadonlyArray<unknown>} */ (Array.isArray(settlement.institutions) ? settlement.institutions : []);
    const hasVice = insts.some((i) => facetOf(/** @type {Parameters<typeof facetOf>[0]} */ (i), 'institutionNature') === 'vice');
    const hasUnderways = insts.some((i) => {
      const inst = /** @type {Parameters<typeof facetOf>[0]} */ (i);
      return facetOf(inst, 'clandestine') === 'clandestine'
        || facetOf(inst, 'institutionFunction') === 'clandestine';
    });
    if (hasVice && !hasUnderways) {
      addGap(
        buildableCatalogEntry('Underground network', settlement, existingNames),
        'clandestine',
        'A thriving criminal underground calls for excavated tunnels: smugglers’ warrens and escape ways.',
        { via: 'underways' },
      );
    }
  }

  return [...found.values()].sort((a, b) => b.affinity - a.affinity || byCodepoint(a.name, b.name));
}

function lowerTierEntriesMatching(/** @type {any} */ fragment, /** @type {any} */ tier) {
  const needle = fragment.toLowerCase();
  const maxRank = tierRankOf(tier);
  const out = [];
  for (let rank = 0; rank <= maxRank; rank++) {
    for (const entry of entriesForTier(TIER_ORDER[rank])) {
      if (entry.name.toLowerCase().includes(needle)) out.push(entry);
    }
  }
  return out.sort((a, b) => byCodepoint(a.name, b.name));
}

// ── Contribution + closure eligibility ──────────────────────────────────────
function tokenOverlap(/** @type {any} */ a, /** @type {any} */ b) {
  const tokens = String(a || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(/\s+/).filter(t => t.length >= 4);
  const haystack = String(b || '').toLowerCase();
  return tokens.some(t => haystack.includes(t));
}

// The 12-char-prefix PROCESSOR_MATCH moved into the shared id-first
// join (institutionMatchesProcessor) — stamped institutions compare by
// catalogId, unstamped ones keep the legacy fuzzy name match.

const FOOD_ANCHOR_RE = /granary|mill|farm|fishery|fishing|bakehouse|brewery|orchard|pasture/;
// Sawmills / lumber mills cut wood, not flour — the same carve-out the events
// path makes (mutate.js isFoodAnchorInstitution); 'mill' alone must not
// food-shield timber industry in the closure ranking.
const NOT_FOOD_RE = /saw|lumber|timber/;

/**
 * 0..1 — how much this institution anchors the settlement's economic makeup.
 * Export anchors (chain whose outputs/resource appear in primaryExports) score
 * highest, then live chain processors, then food anchors. Drives the closure
 * shield: the smithy a smithed-goods economy rests on closes last.
 */
export function institutionContribution(/** @type {any} */ settlement, /** @type {any} */ inst, /** @type {any} */ precomputedChains = null) {
  if (!settlement || !inst) return 0;
  const chains = precomputedChains || deriveLifecycleChains(settlement);
  const weights = INSTITUTION_LIFECYCLE_TUNING.contribution;
  // canonExports (not economicState.primaryExports directly) so a legacy `exports`-
  // aliased save still scores its export-anchor institutions instead of reading empty.
  const exportsList = canonExports(settlement);
  const exportsText = exportsList.join(' ');
  // Canonical good ids alongside the token check: subsumption renames within
  // a good ('Boots and shoes' surviving as 'Leather goods') share no >=4-char
  // token, but the id still matches — the closure shield must not drop its
  // exportAnchor weight over a label spelling.
  const exportIds = new Set(exportsList.map(exactGoodId).filter(Boolean));
  let score = 0;
  const memberOf = chains.filter((/** @type {any} */ chain) =>
    (chain.processingInstitutions || []).some((/** @type {any} */ p) => institutionMatchesProcessor(inst, p)));
  if (memberOf.length) {
    score += weights.chainProcessor;
    const anchorsExports = memberOf.some((/** @type {any} */ chain) =>
      (chain.outputs || []).some((/** @type {any} */ o) => { const id = exactGoodId(o); return id != null && exportIds.has(id); }) ||
      (exportsText && tokenOverlap(`${(chain.outputs || []).join(' ')} ${chain.label || ''} ${chain.resource || ''}`, exportsText)));
    if (anchorsExports) score += weights.exportAnchor;
    if (memberOf.some((/** @type {any} */ chain) => chain.needKey === 'food_security')) score += weights.foodAnchor;
  }
  if (!memberOf.length && exportsText && tokenOverlap(inst.name, exportsText)) {
    score += weights.exportAnchor;
  }
  const nameLower = String(inst.name || '').toLowerCase();
  if (FOOD_ANCHOR_RE.test(nameLower) && !NOT_FOOD_RE.test(nameLower) && !memberOf.some((/** @type {any} */ c) => c.needKey === 'food_security')) {
    score += weights.foodAnchor;
  }
  return clamp01(score);
}

/** 0..1 — compounded impairment load (impaired institutions close first). */
export function institutionImpairmentLoad(/** @type {any} */ inst) {
  let load = 0;
  if (inst?.status === 'impaired' || inst?.status === 'critical') load = 0.3;
  const impairments = Array.isArray(inst?.impairments) ? inst.impairments : [];
  if (impairments.length) {
    const compounded = 1 - impairments.reduce((/** @type {any} */ acc, /** @type {any} */ imp) => acc * (1 - clamp01(Number(imp?.severity) || 0)), 1);
    load = Math.max(load, compounded);
  }
  return clamp01(load);
}

/**
 * Whether economic decline may close this institution at all. Required
 * institutions, criminal institutions (the corruption loop's domain),
 * essentials, governments, and DM-authored customs are never candidates.
 * Pass the settlement so tier-required names are caught even when the
 * instance lacks the generation-time `required` flag (legacy/imported
 * rosters): catalogEntryByName alone returns the LOWEST tier's spec, and
 * e.g. 'Weekly market' is optional at village but required at town.
 *
 * THE THREE `required` READS ARE NOT THE SAME QUESTION (2026-07-26):
 *   1. the INSTANCE flag — asked through hasOwnRequiredContract, because a
 *      cascade seat carries the SOURCE tier's borrowed flag and a settlement
 *      saved before the producer fix still has that lie on disk;
 *   2. the NAME-KEYED CATALOG rescue (catalogEntryByName → the LOWEST tier that
 *      declares the name) — the legacy/imported backstop above, and the reason
 *      ~68 borrowed names stayed un-closable even once the instance flag told
 *      the truth. It is skipped for a record with full cascade provenance: that
 *      record can answer from its own stamps, so it needs no rescue;
 *   3. the SETTLEMENT'S OWN TIER (entriesForTier below) — deliberately NOT
 *      provenance-scoped. It asks whether this name is a contract at the tier
 *      the settlement is standing at right now, which is the correct answer
 *      regardless of how the record got here (a demoted city's cascade seat may
 *      genuinely be required at its new tier).
 */
export function isClosableInstitution(/** @type {any} */ inst, /** @type {any} */ settlement = null) {
  if (!inst || !inst.name) return false;
  if (inst.status === 'removed' || inst.status === 'destroyed' || inst._worldPulseInactive) return false;
  if (hasOwnRequiredContract(inst) || inst.requiredForTier) return false;
  if (isMaterializedCustomContent(inst)) return false;
  if (/criminal/i.test(String(inst.category || '')) || institutionHasTag(inst, TAG.CRIMINAL)) return false;
  const tags = Array.isArray(inst.tags) ? inst.tags : [];
  if (tags.includes('essential')) return false;
  const entry = catalogEntryByName(inst.name);
  if (entry) {
    if (entry.spec.required && !hasCascadeProvenance(inst)) return false;
    if ((entry.spec.tags || []).includes('essential')) return false;
    if (['government', 'waterSupply'].includes(entry.spec.exclusiveGroup)) return false;
  }
  if (settlement) {
    const needle = String(inst.name).toLowerCase();
    const tierEntry = entriesForTier(settlementTier(settlement)).find(e => e.name.toLowerCase() === needle);
    if (tierEntry?.spec?.required) return false;
  }
  return true;
}

// ── coherence-12: the political-control read (dark behind institutionPoliticalControlEnabled) ──
// A faction-CONTROLLED institution resists closure (its patron shields it); a SUPPRESSED one closes
// first (starved of support). Multiplicative on the vulnerability sort-key; 1 (identity) for any
// institution neither list touches, so a settlement without control writes is byte-identical. Vetoable.
const CONTROLLED_CLOSE_SHIELD = 0.5;
const SUPPRESSED_CLOSE_EXPOSE = 1.5;
/**
 * The union of faction-CONTROLLED and faction-SUPPRESSED institution slugs on a settlement, read from
 * the powerStructure.factions arrays factionCompetition writes (stablePart(id) slugs — the SAME slug
 * `stablePart(inst.id || inst.name)` resolves to on the read side). Pure.
 * @param {{ powerStructure?: ({ factions?: Array<Record<string, unknown>> }|null) }|null|undefined} settlement
 * @returns {{ controlled: Set<string>, suppressed: Set<string> }}
 */
function factionControlSets(settlement) {
  /** @type {Set<string>} */ const controlled = new Set();
  /** @type {Set<string>} */ const suppressed = new Set();
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  for (const f of factions) {
    for (const id of (Array.isArray(f?.controlledInstitutions) ? f.controlledInstitutions : [])) controlled.add(String(id));
    for (const id of (Array.isArray(f?.suppressedInstitutions) ? f.suppressedInstitutions : [])) suppressed.add(String(id));
  }
  return { controlled, suppressed };
}

// ── Damped chances ───────────────────────────────────────────────────────────
export function buildChance({ streak = 0, health = 0.5, affinity = 0.5, priorBuilds = 0 } = {}) {
  const t = INSTITUTION_LIFECYCLE_TUNING.build;
  if (streak < t.requiredStreak) return 0;
  let p = t.base
    + Math.min(t.streakBonusMax, (streak - t.requiredStreak) * t.streakStep)
    + clamp01(health) * t.health
    + clamp01(affinity) * t.affinity;
  p /= 1 + t.priorBuildPenalty * Math.max(0, priorBuilds);
  return clamp(p, t.min, t.max);
}

export function closeChance({ streak = 0, distress = 0.5, contribution = 0, impairment = 0, priorCloses = 0 } = {}) {
  const t = INSTITUTION_LIFECYCLE_TUNING.close;
  if (streak < t.requiredStreak) return 0;
  let p = t.base
    + Math.min(t.streakBonusMax, (streak - t.requiredStreak) * t.streakStep)
    + clamp01(distress) * t.distress;
  p *= 1 + t.impairedBoost * clamp01(impairment);
  p /= 1 + t.contributionShield * clamp01(contribution);
  p /= 1 + t.priorClosePenalty * Math.max(0, priorCloses);
  return clamp(p, t.min, t.max);
}

// ── Evaluator (the world-pulse phase) ────────────────────────────────────────
const LIFECYCLE_BUILD_FATES = new Set(['built', 'reopened']);
const LIFECYCLE_CLOSE_FATES = new Set(['shuttered', 'bankrupt', 'closed_for_want_of_custom']);

// Damping counters come from institutionHistory rather than instance booleans:
// booleans saturate after one close/reopen cycle, which would let a settlement
// flapping across the thresholds churn the same institution with no added
// damping. The history cap (24) means only RECENT events damp — amnesty for
// ancient history is the right shape for an equilibrium, not a ratchet.
function priorLifecycleCounts(/** @type {any} */ settlement) {
  let builds = 0;
  let closes = 0;
  for (const entry of settlement?.institutionHistory || []) {
    if (LIFECYCLE_BUILD_FATES.has(entry?.fate)) builds += 1;
    else if (LIFECYCLE_CLOSE_FATES.has(entry?.fate)) closes += 1;
  }
  return { builds, closes };
}

function closureFateForInstitution(/** @type {any} */ inst) {
  const text = `${inst?.name || ''} ${(inst?.tags || []).join(' ')} ${inst?.category || ''}`.toLowerCase();
  if (/market|shop|tavern|inn|bath|theater|theatre|gambl|festival/.test(text)) return 'shuttered';
  if (/guild|craft|smith|mill|works|yard|forge|tannery|weaver/.test(text)) return 'bankrupt';
  return 'closed_for_want_of_custom';
}

/**
 * Per-tick evaluator. Tracks an economyDrift streak per settlement (alongside
 * tierDrift in worldState.settlementTickStates) and emits at most ONE
 * lifecycle candidate per settlement per tick — a build under a sustained
 * prosperous streak, a closure under a sustained declining streak. Candidates
 * flow through rollCandidates (volatility + budgets) like tier/resource drift.
 * Pure + deterministic: no rng here; the probability rides on the candidate.
 */
export function evaluateInstitutionLifecycle(/** @type {any} */ worldState, /** @type {any} */ snapshot, /** @type {any} */ pressureIdx, /** @type {any} */ context = {}) {
  const rules = normalizeSimulationRules(context.simulationRules || worldState?.simulationRules);
  const tick = Number.isFinite(context.tick) ? context.tick : worldState?.tick || 0;
  if (!rules.institutionLifecycleEnabled) return { worldState, candidates: [] };
  // D6 underways organic founding — a virtual flag read defensively from the RAW rules (absent from
  // DEFAULT_SIMULATION_RULES; the thirdPartyRansomEnabled idiom). Dark ⇒ no clandestine gap.
  const underwaysFoundingLit = (context.simulationRules || worldState?.simulationRules || {}).underwaysOrganicFoundingEnabled === true;
  // coherence-12 institution political control — a virtual flag read defensively from the RAW rules
  // (absent from DEFAULT_SIMULATION_RULES; the underwaysFoundingLit idiom). Dark ⇒ closure ranking
  // ignores controlled/suppressed ⇒ byte-identical (institutionLifecycleEnabled is default-true).
  const politicalControlLit = (context.simulationRules || worldState?.simulationRules || {}).institutionPoliticalControlEnabled === true;

  const settlementTickStates = { ...(worldState?.settlementTickStates || {}) };
  const candidates = [];
  const multiplier = intensityMultiplier(rules);
  // W-C2 economy pulses (read-last/write-next): the victor's conquest-feed prosperity boom
  // and the rented-force upkeep drain. Absent ledger ⇒ 0 everywhere ⇒ byte-identical.
  const conquestLedger = worldState?.conquestFeeds || null;
  const mercLedger = worldState?.mercenaryMarket || null;

  for (const item of snapshot?.settlements || []) {
    const settlement = item.settlement || {};
    const previous = settlementTickStates[item.id] || {};
    const prior = previous.economyDrift || null;
    // W-C2: fold the conquest-loot/captive windfall (+) and mercenary upkeep drain (−) into
    // the economy-health composite the build/close gate reads. Both 0 when their ledgers are
    // absent ⇒ health is exactly economyHealthScore ⇒ byte-identical.
    // M6b: the entrepôt's toll income (+, net of upkeep) is the third pulse — a settlement
    // trade flows THROUGH grows transshipment institutions sooner. 0 when the entrepôt layer
    // is dormant ⇒ byte-identical.
    const prosperityPulse = conquestProsperityFor(conquestLedger, item.id);
    const mercCost = mercProsperityCostOf(mercLedger, item.id);
    const tollPulse = tollProsperityFor(worldState, item.id);
    const health = (prosperityPulse || mercCost || tollPulse)
      ? clamp01(economyHealthScore(item.causal?.scores) + prosperityPulse - mercCost + tollPulse)
      : economyHealthScore(item.causal?.scores);
    const direction = classifyEconomyDirection(health);

    let drift;
    if (direction) {
      drift = {
        direction,
        health,
        streak: Math.min(
          prior?.direction === direction ? (prior.streak || 0) + 1 : 1,
          INSTITUTION_LIFECYCLE_TUNING.streakCap,
        ),
        lastEvaluatedTick: tick,
        lastCandidateTick: prior?.lastCandidateTick ?? null,
      };
    } else if (prior) {
      // Dead band: decay rather than reset, so a single soft tick doesn't
      // erase a long stable run (hysteresis, not amnesia).
      drift = { ...prior, streak: Math.max(0, (prior.streak || 0) - 1), lastEvaluatedTick: tick };
    } else {
      drift = null;
    }
    settlementTickStates[item.id] = { ...previous, economyDrift: drift };
    if (!drift || !direction) continue;

    const { builds: priorBuilds, closes: priorCloses } = priorLifecycleCounts(settlement);

    if (direction === 'prosperous') {
      const t = INSTITUTION_LIFECYCLE_TUNING.build;
      if (drift.streak < t.requiredStreak) continue;
      if (drift.lastCandidateTick != null && tick - drift.lastCandidateTick < t.cooldownTicks) continue;
      const chains = deriveLifecycleChains(settlement);
      const gaps = detectInstitutionGaps(settlement, chains, { underwaysFoundingLit });
      if (!gaps.length) continue;
      // W-F8 EMERGENCE WEIGHTING: a militarized town seeds MARTIAL institutions sooner
      // (garrison/armoury — the war-supply birth distribution). Lift the affinity of any
      // martial gap by the readiness tilt and re-sort; readiness 0 ⇒ tilt 1 ⇒ byte-identical
      // ordering. (Full moral-institution founding joins Phase 5 with the catalog coding.)
      const martialReadiness01 = readinessOf(settlement);
      if (martialReadiness01 > 0) {
        const tilt = martialEmergenceTilt(martialReadiness01);
        for (const g of gaps) {
          if (institutionMartialLean({ name: g.name, category: g.category, tags: g.spec?.tags })) {
            g.affinity = Math.min(1, (Number(g.affinity) || 0) * tilt);
          }
        }
        gaps.sort((a, b) => b.affinity - a.affinity || (String(a.name) < String(b.name) ? -1 : String(a.name) > String(b.name) ? 1 : 0));
      }
      const gap = gaps[0];
      const probability = buildChance({ streak: drift.streak, health, affinity: gap.affinity, priorBuilds });
      if (probability <= 0) continue;
      const severity = clamp01(0.34 + gap.affinity * 0.18 + multiplier * 0.1);
      // Cooldown is stamped on EMISSION, not application: a candidate that
      // loses its roll (or the maxAuto budget) still burns the cooldown. The
      // error direction is conservative — realized rates undershoot the raw
      // chance in busy ticks, never overshoot — so balance passes should
      // measure realized build/close rates, not these chances in isolation.
      drift.lastCandidateTick = tick;
      settlementTickStates[item.id] = { ...previous, economyDrift: drift };
      candidates.push({
        id: `candidate.institution.build.${stablePart(item.id)}.${stablePart(gap.name)}.${tick}`,
        type: 'institution',
        candidateType: 'institution_build',
        ruleId: `institution_build_${gap.kind}`,
        ruleFamily: 'institution_lifecycle',
        targetSaveId: item.id,
        severity,
        probability,
        applyMode: rules.majorChangesRequireProposal && severity >= 0.78 ? 'proposal' : 'auto',
        // ⛔ THE HERALD SPEAKS IN DEEDS (owner, 2026-10-02: "Updates like these need to reflect actions not to potential"): under way, then done.
        headline: `${item.name || item.id} is raising ${withIndefinite(institutionSentenceNoun(gap.name))}`,
        appliedHeadline: `${item.name || item.id} raises ${withIndefinite(institutionSentenceNoun(gap.name))}`,
        // STYLE-2 C2 (SW-12 third seat, A2·173, ·175): the summary names the deed in four vantages
        // and leaves the gap's reason to its pill (it printed twice); the streak in words without
        // the minimum; the odds line struck. Seeded by identity, never the tick (a drift outcome).
        // The pools sit inline because this file is at its 800-line ceiling with zero slack.
        summary: pickLine([`Good years have given {name} the coin to build {inst}.`, `{name} has done well enough of late to afford {inst} of its own.`, `Builders are at work in {name}: the good years are paying for {inst}.`, `With times good, {name}'s rulers have found the money for {inst}.`], `${stablePart(item.id)}:${stablePart(gap.name)}`).replace(/\{(name|inst)\}/g, (_, k) => (k === 'name' ? String(item.name || item.id) : withIndefinite(institutionSentenceNoun(gap.name)))),
        reasons: [gap.reason, pickLine([`{name} has prospered for {n} running.`, `Times have been good in {name} for {n} in a row.`, `For {n} now, {name} has done well.`], `${stablePart(item.id)}:build`).replace(/\{(name|n)\}/g, (_, k) => (k === 'name' ? String(item.name || item.id) : `${drift.streak} ${drift.streak === 1 ? 'pulse' : 'pulses'}`))],
        institutionPatch: {
          saveId: item.id,
          action: 'build',
          name: gap.name,
          category: gap.category,
          description: gap.spec?.desc || '',
          tags: Array.isArray(gap.spec?.tags) ? [...gap.spec.tags] : [],
          gapKind: gap.kind,
          chainContext: gap.context || null,
          reason: gap.reason,
        },
        proposalPayload: { kind: 'institution_build', saveId: item.id, name: gap.name, category: gap.category },
        metadata: { health, streak: drift.streak, gapKind: gap.kind, affinity: gap.affinity, priorBuilds },
        conflictTags: [`${item.id}:institution:${stablePart(gap.name)}`, `${item.id}:institution:lifecycle`],
      });
    } else {
      const t = INSTITUTION_LIFECYCLE_TUNING.close;
      if (drift.streak < t.requiredStreak) continue;
      if (drift.lastCandidateTick != null && tick - drift.lastCandidateTick < t.cooldownTicks) continue;
      const chains = deriveLifecycleChains(settlement);
      const closable = activeInstitutions(settlement).filter((/** @type {any} */ inst) => isClosableInstitution(inst, settlement));
      if (!closable.length) continue;
      // Most vulnerable first: contributing least and impaired most.
      // coherence-12: when lit, a faction-controlled institution resists closure and a suppressed one
      // closes first (multiplicative on the sort-key). Null sets when dark ⇒ factor 1 ⇒ byte-identical.
      const controlSets = politicalControlLit ? factionControlSets(settlement) : null;
      const ranked = closable
        .map((/** @type {any} */ inst) => {
          const contribution = institutionContribution(settlement, inst, chains);
          const impairment = institutionImpairmentLoad(inst);
          let vulnerability = (1 - contribution) * 0.6 + impairment * 0.4;
          if (controlSets) {
            const slug = stablePart(inst.id || inst.name);
            if (controlSets.controlled.has(slug)) vulnerability *= CONTROLLED_CLOSE_SHIELD;
            else if (controlSets.suppressed.has(slug)) vulnerability *= SUPPRESSED_CLOSE_EXPOSE;
          }
          return { inst, contribution, impairment, vulnerability };
        })
        .sort((/** @type {any} */ a, /** @type {any} */ b) => b.vulnerability - a.vulnerability || byCodepoint(a.inst.name, b.inst.name));
      const target = ranked[0];
      const distress = 1 - health;
      const probability = closeChance({
        streak: drift.streak,
        distress,
        contribution: target.contribution,
        impairment: target.impairment,
        priorCloses,
      });
      if (probability <= 0) continue;
      const severity = clamp01(0.3 + target.contribution * 0.35 + distress * 0.15);
      drift.lastCandidateTick = tick;
      settlementTickStates[item.id] = { ...previous, economyDrift: drift };
      // One spelling of what is lost, read once, for both aspects of the deed.
      const closing = institutionSentenceNoun(target.inst.name);
      candidates.push({
        id: `candidate.institution.close.${stablePart(item.id)}.${stablePart(target.inst.name)}.${tick}`,
        type: 'institution',
        candidateType: 'institution_closure',
        ruleId: 'institution_closure',
        ruleFamily: 'institution_lifecycle',
        targetSaveId: item.id,
        severity,
        probability,
        applyMode: rules.majorChangesRequireProposal && severity >= 0.78 ? 'proposal' : 'auto',
        headline: `${item.name || item.id} is losing its ${closing}`, appliedHeadline: `${item.name || item.id} loses its ${closing}`,
        summary: `Times have been bad for so long that ${item.name || item.id} can no longer keep what it needs least.`,
        reasons: [
          pickLine([`{name} has struggled for {n} running.`, `Times have been hard in {name} for {n} in a row.`, `For {n} now, {name} has done badly.`], `${stablePart(item.id)}:close`).replace(/\{(name|n)\}/g, (_, k) => (k === 'name' ? String(item.name || item.id) : `${drift.streak} ${drift.streak === 1 ? 'pulse' : 'pulses'}`)),
          target.impairment > target.contribution ? 'It costs the settlement more than it returns.' : 'It still returns something, but not enough to be missed.',
        ],
        institutionPatch: {
          saveId: item.id,
          action: 'close',
          name: target.inst.name,
          category: target.inst.category || null,
          fate: closureFateForInstitution(target.inst),
          contribution: target.contribution,
          impairment: target.impairment,
          reason: 'Sustained economic decline; lowest-necessity institution.',
        },
        proposalPayload: { kind: 'institution_closure', saveId: item.id, name: target.inst.name, category: target.inst.category || null },
        metadata: { health, streak: drift.streak, contribution: target.contribution, impairment: target.impairment, priorCloses },
        conflictTags: [`${item.id}:institution:${stablePart(target.inst.name)}`, `${item.id}:institution:lifecycle`],
      });
    }
  }

  return { worldState: { ...worldState, settlementTickStates }, candidates };
}

// ── Outcome application ──────────────────────────────────────────────────────
/**
 * MF-T2Q — the dated stamp, read from the calendar the CALLER holds.
 *
 * This seam takes no worldState, so it cannot see the calendar itself; the applier
 * (applyWorldPulse.js) passes `{ year, tick }` on BOTH apply paths — the immediate
 * outcome and the stored proposal re-applied possibly ticks later — so the year a
 * founding carries is the year it ACTUALLY came to stand, never the year it was
 * proposed. Absent or malformed context ⇒ null ⇒ nothing is stamped and every
 * pre-existing caller stays byte-identical. ⛔ Never invents: a missing calendar
 * yields no date rather than a guessed one.
 *
 * `year` is the display calendar year, `tick` the pulse counter — the same two-clock
 * pair calamityHistory stamps carry, and deliberately not the same clock.
 *
 * ⚠ TYPED, NOT `any`, DELIBERATELY. `src/domain/**` carries a monotone-DOWN any-cast
 * ledger (tests/lint/domainAnyCastBaseline.test.js) whose only lawful cure is a real
 * type — widening the baseline and declaring an overrun are both refused. The two
 * typedefs below are what let this member land inside that ceiling.
 *
 * @typedef {{ year?: unknown, tick?: unknown } | null | undefined} FoundingCalendarContext
 * @typedef {{ year: number, tick: number } | null} FoundingStamp
 *
 * @param {FoundingCalendarContext} context
 * @returns {FoundingStamp}
 */
function foundingStampFrom(context) {
  const year = Number(context?.year);
  const tick = Number(context?.tick);
  if (!Number.isFinite(year) || !Number.isFinite(tick)) return null;
  if (year < 1 || tick < 0) return null;
  return { year: Math.floor(year), tick: Math.floor(tick) };
}

/**
 * institutionHistory is an ENGINE INPUT, not a journal: priorLifecycleCounts damps
 * build/close probability off these entries' `fate` and NOTHING else, which is exactly
 * why a dating key may ride along here without moving a single seeded-advance decision
 * (the boundary is pinned structurally in
 * tests/lint/provenanceStampSingleWriter.walker.test.js). No stamp ⇒ the entry is
 * written unchanged.
 */
function appendInstitutionHistory(/** @type {any} */ settlement, /** @type {any} */ entry, /** @type {FoundingStamp} */ stamp = null) {
  return [
    ...(Array.isArray(settlement.institutionHistory) ? settlement.institutionHistory.slice(-23) : []),
    stamp ? { ...entry, ...stamp } : entry,
  ].slice(-24);
}

/**
 * Applies a build/close institutionPatch to the settlement. Same-reference
 * no-op when nothing changes (the house contract). Self-contained: proposals
 * re-apply this from the stored outcome alone, possibly ticks later, so every
 * guard re-checks against the CURRENT settlement.
 *
 * MF-T2Q: `context` carries the world calendar as `{ year, tick }`. WRITE-ONCE — the
 * two constructions that create a NEW institution stamp `foundedAt`; the two that
 * RE-ACTIVATE an existing record (reopen, re-found) preserve whatever it already
 * carries and never write one, because an institution's founding is its FIRST
 * founding. The re-founding itself is a real dated event and lands, dated, in
 * institutionHistory.
 */
export function applyInstitutionLifecycleOutcome(/** @type {any} */ settlement, /** @type {any} */ outcome, /** @type {FoundingCalendarContext} */ context = {}) {
  const stamp = foundingStampFrom(context);
  const patch = outcome?.institutionPatch;
  if (!settlement || !patch?.name) return settlement;
  const institutions = Array.isArray(settlement.institutions) ? settlement.institutions : [];
  const needle = String(patch.name).toLowerCase();
  // Lifecycle patches are built-in simulation actions. Current custom
  // definitions are exact owners, not name aliases: a custom "Smelter" cannot
  // block, receive, or be reopened by the native Smelter patch. Unstamped
  // legacy rows intentionally retain the historical name-only behavior.
  const index = institutions.findIndex((/** @type {any} */ inst) => (
    !isMaterializedCustomContent(inst)
    && String(inst?.name || '').toLowerCase() === needle
  ));

  if (patch.action === 'build') {
    if (index >= 0) {
      const existing = institutions[index];
      const inactive = existing.status === 'removed' || existing._worldPulseInactive;
      if (!inactive) return settlement; // idempotent: already standing
      // Reopening clears economic wear but NOT corruption scandals — those
      // belong to the reform loop (advanceInstitutionReform), and a close →
      // reopen cycle must not launder them for free.
      const keptImpairments = (Array.isArray(existing.impairments) ? existing.impairments : [])
        .filter((/** @type {any} */ imp) => imp?.type === 'corruption' || String(imp?.causeEventId || '').startsWith('corruption:'));
      const restored = {
        ...existing,
        status: 'active',
        impairments: keptImpairments,
        _worldPulseInactive: false,
        _worldPulseEconomyClosed: false,
        worldPulseFate: null,
        _worldPulseEconomyBuilt: true,
        reopenedByWorldPulseOutcomeId: outcome.id || null,
      };
      const next = [...institutions];
      next[index] = restored;
      return {
        ...settlement,
        institutions: next,
        institutionHistory: appendInstitutionHistory(settlement, {
          name: existing.name,
          category: existing.category || patch.category || null,
          fate: 'reopened',
          tier: settlement.tier || null,
          outcomeId: outcome.id || null,
          reason: patch.reason || 'Rebuilt during sustained prosperity.',
        }, stamp),
      };
    }
    const built = {
      id: `institution.${stablePart(patch.name)}`,
      name: patch.name,
      category: patch.category || 'civic',
      status: 'active',
      description: patch.description || '',
      tags: Array.isArray(patch.tags) ? [...patch.tags] : [],
      required: false,
      _worldPulseEconomyBuilt: true,
      createdByWorldPulseOutcomeId: outcome.id || null,
      builtReason: patch.reason || null,
      // MF-T2Q: a NEW institution — this tick is its founding.
      ...(stamp ? { foundedAt: stamp } : {}),
    };
    return {
      ...settlement,
      institutions: [...institutions, built],
      institutionHistory: appendInstitutionHistory(settlement, {
        name: built.name,
        category: built.category,
        fate: 'built',
        tier: settlement.tier || null,
        outcomeId: outcome.id || null,
        reason: patch.reason || 'Built during sustained prosperity.',
      }, stamp),
    };
  }

  if (patch.action === 'close') {
    if (index < 0) return settlement;
    const target = institutions[index];
    // Re-verify at apply time — the settlement may have changed since the
    // candidate (or proposal) was created, and required/criminal/essential
    // institutions must never fall to economic closure.
    if (!isClosableInstitution(target, settlement)) return settlement;
    const fate = patch.fate || closureFateForInstitution(target);
    const closed = {
      ...target,
      status: 'remnant',
      _worldPulseInactive: true,
      _worldPulseEconomyClosed: true,
      worldPulseFate: fate,
      closedByWorldPulseOutcomeId: outcome.id || null,
      remnantReason: `Closed after sustained economic decline (${fate.replace(/_/g, ' ')}).`,
    };
    const next = [...institutions];
    next[index] = closed;
    return {
      ...settlement,
      institutions: next,
      institutionHistory: appendInstitutionHistory(settlement, {
        name: target.name,
        category: target.category || null,
        fate,
        tier: settlement.tier || null,
        outcomeId: outcome.id || null,
        reason: patch.reason || 'Sustained economic decline.',
      }, stamp),
    };
  }

  // W-F8 MORAL/MARTIAL ABOLITION — the faith seat tears down a morally-loaded (or a
  // lapsed martial) institution. Distinct from economic 'close': it is driven by patron
  // conduct, so it does NOT gate on the criminal-syndicate exemption (the owner deems
  // these morally-loaded-but-NON-criminal). Re-verifies at apply time (self-contained,
  // proposal-safe): the institution must STILL be present, morally-coded or martial, and
  // NOT required/essential/tier-required (a patron cannot abolish the town's granary).
  // The required read is SCOPED (hasOwnRequiredContract): a cascade seat's flag is the
  // source tier's, borrowed, so it never buys immunity here — including on a settlement
  // persisted before the producer fix, which still carries required:true on disk.
  if (patch.action === 'abolish') {
    if (index < 0) return settlement;
    const target = institutions[index];
    if (target._worldPulseInactive || ['removed', 'destroyed', 'remnant'].includes(String(target.status || '').toLowerCase())) return settlement;
    if (hasOwnRequiredContract(target) || target.requiredForTier) return settlement;
    const stillLoaded = institutionMoralLean(target) || institutionMartialLean(target);
    if (!stillLoaded) return settlement;
    const fate = patch.fate || 'abolished';
    const abolished = {
      ...target,
      status: 'remnant',
      _worldPulseInactive: true,
      _worldPulseMorallyAbolished: true,
      worldPulseFate: fate,
      closedByWorldPulseOutcomeId: outcome.id || null,
      remnantReason: patch.reason || `${fate === 'disbanded' ? 'Disbanded' : 'Abolished'} by the settlement's patron.`,
    };
    const next = [...institutions];
    next[index] = abolished;
    return {
      ...settlement,
      institutions: next,
      institutionHistory: appendInstitutionHistory(settlement, {
        name: target.name,
        category: target.category || null,
        fate,
        tier: settlement.tier || null,
        outcomeId: outcome.id || null,
        reason: patch.reason || 'Abolished by the patron seat.',
      }, stamp),
    };
  }

  // W-C3 item 1: the MORAL FOUNDING lane RAISES a new benevolent/exploitative
  // institution under the patron seat. Distinct from economic 'build' (a supply-chain
  // gap): it stamps the founding-catalog moral lean onto the instance so the ecology
  // (faith-prescribes abolition, conduct) can later recognize a lifecycle-only
  // institution the frozen name/tag leaf does not. Self-contained + proposal-safe:
  // idempotent when a same-name institution already STANDS; re-raises a shuttered
  // remnant of the same name (a good patron rebuilds the almshouse it once let close).
  if (patch.action === 'found') {
    const moralLean = patch.moralLean && Number.isFinite(patch.moralLean.cruelty) && Number.isFinite(patch.moralLean.disorder)
      ? { cruelty: patch.moralLean.cruelty, disorder: patch.moralLean.disorder }
      : null;
    if (index >= 0) {
      const existing = institutions[index];
      const standing = existing.status !== 'removed' && existing.status !== 'destroyed'
        && existing.status !== 'remnant' && existing.status !== 'ruined' && !existing._worldPulseInactive;
      if (standing) return settlement; // already stands ⇒ idempotent
      const raised = {
        ...existing,
        status: 'active',
        _worldPulseInactive: false,
        _worldPulseEconomyClosed: false,
        _worldPulseMorallyAbolished: false,
        worldPulseFate: null,
        _worldPulseFounded: true,
        _worldPulseFoundingSet: patch.set || existing._worldPulseFoundingSet || null,
        ...(moralLean ? { moralLean } : {}),
        foundedByWorldPulseOutcomeId: outcome.id || null,
        builtReason: patch.reason || existing.builtReason || null,
      };
      const next = [...institutions];
      next[index] = raised;
      return {
        ...settlement,
        institutions: next,
        institutionHistory: appendInstitutionHistory(settlement, {
          name: existing.name,
          category: existing.category || patch.category || null,
          fate: 'founded',
          tier: settlement.tier || null,
          outcomeId: outcome.id || null,
          reason: patch.reason || 'Re-founded by the patron seat.',
        }, stamp),
      };
    }
    const founded = {
      id: `institution.${stablePart(patch.name)}`,
      name: patch.name,
      category: patch.category || 'civic',
      status: 'active',
      description: patch.description || '',
      tags: Array.isArray(patch.tags) ? [...patch.tags] : [],
      required: false,
      ...(moralLean ? { moralLean } : {}),
      _worldPulseFounded: true,
      _worldPulseFoundingSet: patch.set || null,
      foundedByWorldPulseOutcomeId: outcome.id || null,
      builtReason: patch.reason || null,
      // MF-T2Q: a NEW institution — this tick is its founding.
      ...(stamp ? { foundedAt: stamp } : {}),
    };
    return {
      ...settlement,
      institutions: [...institutions, founded],
      institutionHistory: appendInstitutionHistory(settlement, {
        name: founded.name,
        category: founded.category,
        fate: 'founded',
        tier: settlement.tier || null,
        outcomeId: outcome.id || null,
        reason: patch.reason || 'Founded by the patron seat.',
      }, stamp),
    };
  }

  return settlement;
}
