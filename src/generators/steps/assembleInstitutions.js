/**
 * Step 5: assembleInstitutions
 *
 * Iterates the institutional catalog, applies toggles, exclusive groups,
 * probabilistic generation, out-of-tier forced institutions, and upgrade
 * chain deduplication.
 *
 * Institution assembly step for the settlement generation pipeline.
 */

import { chooseOrPin, registerStep } from '../pipeline.js';
import { TIER_ORDER } from '../../data/constants.js';
import {
  institutionalCatalog,
  catalogIdForName,
  institutionRowGuardsPass,
  isFabricRow,
} from '../../data/institutionalCatalog.js';
import { densityFactor, isDensityExempt, scaleChance } from '../../data/institutionBudget.js';
import { INSTITUTION_DESC_VARIANTS, DESC_VARIANT_SIBLINGS } from '../../data/institutionDescVariants.js';
import { INLAND_DESCRIPTIONS } from '../../data/inlandDescriptions.js'; import { resolveSibling } from '../../domain/facts/drawDeclared.js'; import { factsOf, birthFactsOf } from '../../domain/facts/factsOf.js'; import { drawInstitutionDesc } from './institutionDescDraw.js'; // F10, CENSUS-1c, CENSUS-1f: one line, so no cited line moves
import { pickVariant } from '../../kernel/proseHash.js';
import { TERRAIN_DATA } from '../../data/geographyData.js';
import { RESOURCE_DATA } from '../../data/goods/identity.js';
import { getBaseChance } from '../structuralValidator.js';
import { getTerrainType } from '../terrainHelpers.js'; import { landWithholdsHouse } from '../../domain/landWithholding.js'; import { depositWithholdsHouse } from '../../domain/supply/depositWithholding.js'; // B1(i) R24b: one line, so no cited line moves; ENGINE STEP 1 unit 2: the deposits (E-115 point 3 (g)), on the same line
import { recordTrace } from '../../domain/trace.js';
import { customDeps } from '../../lib/dependencyEngine.js';
import { passesTierGate } from '../../domain/customContentSchema.js';
import { byCustomIdentityCodepoint } from '../../domain/deterministicSort.js';
import { projectCustomInstitutionSceneFields } from '../../domain/townScene/customBuildingPresentation.js';
import {
  projectCustomDefinitionIdentity,
} from '../../domain/content/customDefinitionIdentityProjection.js';
import {
  isMaterializedCustomContent,
  nativeSemanticResourceKeys,
} from '../../domain/content/customContentSemanticAuthority.js';
import {
  isProtectedFromCustomSubsumption,
  isProtectedGenerationEntity,
} from '../../domain/generationOwnership.js';
import { isCategoryEnabled as sharedIsCategoryEnabled } from '../categoryToggleReader.js';
import { institutionToggleFor } from '../institutionToggleReader.js';
import { threatDefensePlan } from '../threatDefensePolicy.js';
import { UPGRADE_CHAINS } from '../../data/institutionLadders.js';
/** A description that says a settlement builds, sells or supplies ships, or sells the day's catch (A-11). */
const SHIP_WORD = /\bships?\b|\bday's catch\b|\bfish (?:doesn't|does not|will not) wait\b|\bkeeps no better than a day\b/i;

/**
 * A row's ship-free description where the water fact is 'none' (chair ruling, round 3, 3b): the
 * catalog text and its authored variants (`${tier}|${category}|${name}`), ship-free ones only,
 * picked draw-free by the same hash; a pool with none keeps the row's text. For rows added
 * after the variant pick (the cascade), which never met the pool.
 * @param {{ desc?: unknown, category?: unknown, name?: unknown }} inst
 * @param {string} tier
 * @param {unknown} seed
 * @returns {string|undefined}
 */
export function shipFreeDesc(inst, tier, seed) {
  const desc = typeof inst?.desc === 'string' ? inst.desc : undefined;
  if (!desc || !SHIP_WORD.test(desc)) return desc;
  const variants = INSTITUTION_DESC_VARIANTS[`${tier}|${inst.category}|${inst.name}`] || [];
  const dry = [desc, ...variants].filter((text) => !SHIP_WORD.test(text));
  if (dry.length) return pickVariant(dry, `${seed}:${inst.name}`);
  return INLAND_DESCRIPTIONS[`${tier}|${inst.category}|${inst.name}`] || desc;
}

// Compatibility export: callers historically imported the table from this
// step module. The single writer now lives in the side-effect-free data leaf.
export { UPGRADE_CHAINS } from '../../data/institutionLadders.js';

// ── Trace helpers (Tier 2.1) ────────────────────────────────────────────────
// Each successful institution selection emits a structured trace so the
// PipelineRail / AI overlay / future faction-profile readers can answer
// "why does this institution exist on this settlement?"

function instId(name) {
  return `institution.${String(name).replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase()}`;
}

/** Format the probabilistic roll as a human-readable cause entry. */
function chanceCause(baseChance, resourceMult) {
  const finalChance = Math.min(1, baseChance * resourceMult);
  const pct = Math.round(finalChance * 100);
  if (Math.abs(resourceMult - 1) < 0.01) {
    return {
      source: 'baseChance',
      effect: `${pct}% likelihood`,
      reason: `Base chance for this tier/category was ${Math.round(baseChance * 100)}%.`,
    };
  }
  const lift = resourceMult > 1 ? 'lifted' : 'reduced';
  return {
    source: 'baseChance',
    effect: `${pct}% final likelihood`,
    reason: `Base chance ${Math.round(baseChance * 100)}% ${lift} by ×${resourceMult.toFixed(2)} from nearby resources + terrain.`,
  };
}

/** Downstream effect inferred from institution tags. Light heuristic;
 *  the real version of this lives in Tier 2.4's unified causal state. */
function tagsToDownstream(tags) {
  if (!Array.isArray(tags) || tags.length === 0) return [];
  const effects = [];
  const has = (t) => tags.includes(t);
  if (has('security') || has('law') || has('public_order') || has('military'))
    effects.push({ target: 'publicOrder', effect: 'reinforced' });
  if (has('welfare') || has('healing') || has('religious'))
    effects.push({ target: 'welfareCapacity', effect: 'reinforced' });
  if (has('trade') || has('market') || has('economic'))
    effects.push({ target: 'tradeConnectivity', effect: 'reinforced' });
  if (has('craft') || has('industry'))
    effects.push({ target: 'craftCapacity', effect: 'reinforced' });
  if (has('arcane') || has('magic'))
    effects.push({ target: 'magicCapacity', effect: 'reinforced' });
  if (has('criminal') || has('smuggling') || has('illicit'))
    effects.push({ target: 'publicOrder', effect: 'eroded' });
  return effects;
}

function matchesSubsumptionTarget(institution, target) {
  if (target.source === 'custom') {
    if (!isMaterializedCustomContent(institution)) return false;
    const expected = projectCustomDefinitionIdentity(target.raw);
    const actual = projectCustomDefinitionIdentity(institution);
    if (expected.customDefinitionId) {
      return actual.customDefinitionId === expected.customDefinitionId;
    }
    return Boolean(
      target.raw?.localUid
      && institution.localUid === target.raw.localUid,
    );
  }
  if (target.source === 'prebuilt') {
    return (
      !isMaterializedCustomContent(institution)
      && institution.name === target.name
    );
  }
  return institution.name === target.name;
}

// Resource multiplier for institution base chances
function getResourceMultiplier(instTags, instName, nearbyResources, instModifiers, tier) {
  let multiplier = 1;
  const name = instName.toLowerCase();

  for (const mod of instModifiers) {
    if ((mod.tags && instTags && mod.tags.some(t => instTags.includes(t))) ||
        (mod.name && name.includes(mod.name.toLowerCase()))) {
      multiplier *= mod.modifier;
    }
  }

  const TIER_SCALE = { thorp: 0.6, hamlet: 0.75, village: 0.9, town: 1.0, city: 1.15, metropolis: 1.3 };
  const tierScale = TIER_SCALE[tier] || 1.0;

  const res = nearbyResources || [];
  res.forEach(resourceKey => {
    const rd = RESOURCE_DATA[resourceKey];
    if (!rd?.instBoosts) return;
    Object.entries(rd.instBoosts).forEach(([boostKey, boostVal]) => {
      if (!name.includes(boostKey)) return;
      const scaledBoost = 1 + (boostVal - 1) * tierScale;
      multiplier *= scaledBoost;
    });
  });

  const EXTRACTION_BOOSTS = {
    'iron_deposits':     { 'mine (open cast)': 2.5, 'mine': 2.0 },
    'stone_quarry':      { 'stone quarry': 2.5, 'stonemason': 1.8 },
    'coal_deposits':     { 'peat cutter': 2.0, 'charcoal burner': 1.8 },
    'precious_metals':   { 'mine (open cast)': 2.2, 'mint': 2.5 },
    'gemstone_deposits': { 'mine (open cast)': 2.0 },
    'fishing_grounds':   { "fisher's landing": 2.0, 'fish market': 1.8, 'fishmonger': 1.8 },
    'river_fish':        { "fisher's landing": 1.8, 'fish market': 1.6, 'fishmonger': 1.5 },
    'managed_forest':    { "woodcutter's camp": 2.0, 'charcoal burner': 1.8 },
    'hunting_grounds':   { "hunter's lodge": 2.5 },
    'deep_harbour':      { 'docks/port': 2.0, 'harbour master': 1.8 },
    'ancient_ruins':     { "adventurers' charter": 1.8, "adventurers' guild": 1.6 },
    'hot_springs':       { 'healer (divine': 1.8 },
    'mountain_timber':   { "woodcutter's camp": 1.8, 'charcoal burner': 1.6 },
  };
  res.forEach(resourceKey => {
    const exactBoosts = EXTRACTION_BOOSTS[resourceKey];
    if (!exactBoosts) return;
    Object.entries(exactBoosts).forEach(([fragment, boost]) => {
      if (name.includes(fragment)) {
        multiplier *= 1 + (boost - 1) * tierScale;
      }
    });
  });

  return Math.min(multiplier, 5);
}

/**
 * Collapse upgrade ladders in place: when both members of an UPGRADE_CHAINS pair
 * are present, the lesser is removed when generation owns it. Required,
 * forced, custom, event-authored, locked, and pinned institutions are protected
 * by the shared generation-ownership law. Used by the main assembly AND by
 * every later addition pass so all rosters obey the same rule.
 *
 * @returns {string[]} the names removed (for trace emission by callers that trace).
 */
export function collapseUpgradeChains(institutions) {
  const removed = [];
  const presentNames = new Set(
    institutions
      .filter(institution => !isMaterializedCustomContent(institution))
      .map(institution => institution.name),
  );
  UPGRADE_CHAINS.forEach(([lesser, greater]) => {
    if (presentNames.has(lesser) && presentNames.has(greater)) {
      const idx = institutions.findIndex(institution => (
        !isMaterializedCustomContent(institution)
        && institution.name === lesser
        && !isProtectedGenerationEntity(institution)
      ));
      if (idx >= 0) {
        institutions.splice(idx, 1);
        presentNames.delete(lesser);
        removed.push(lesser);
      }
    }
  });
  return removed;
}

/**
 * THE UNPINNED SENTINEL. `chooseOrPin` returns the thunk's value only when the key is ABSENT
 * from the bag, so returning this symbol is how the step asks the SHARED primitive whether a
 * chooser is held without re-spelling its own-property rule. It is module-private, so no pin
 * value can ever equal it.
 */
const UNPINNED = Symbol(); // The description was removed to buy the generation worker's bytes back at train EM-T13's terminal (judgment 187); the sentinel's IDENTITY is what the code compares, never its description, which nothing in src or tests reads.

/**
 * The settlement facts a catalog row's roll reads, from the pipeline context — the same reads the
 * step makes, so the expectation below and the draw see one settlement.
 * @typedef {{
 *   tier: string, tierIndex: number, tradeRoute: unknown, terrainType: string,
 *   instModifiers: ReadonlyArray<{ tags?: string[], name?: string, modifier: number }>,
 *   nativeNearbyResources: string[], population: number | null, neighbour: unknown,
 *   effectiveConfig: Record<string, unknown>, goodsToggles: unknown,
 * }} RowEnvironment
 */

/**
 * @param {Record<string, any>} ctx the pipeline context (tier, tradeRoute, effectiveConfig, nearbyResources,
 *   population, neighbourProfile, goodsToggles; importedNeighbour as input)
 * @returns {RowEnvironment}
 */
function rowEnvironment(ctx) {
  const effectiveConfig = ctx.effectiveConfig || {};
  const terrainType = getTerrainType(ctx.tradeRoute, effectiveConfig.terrainOverride || null);
  return {
    tier: ctx.tier,
    tierIndex: TIER_ORDER.indexOf(ctx.tier),
    tradeRoute: ctx.tradeRoute,
    terrainType,
    instModifiers: (TERRAIN_DATA[terrainType] || {}).institutionModifiers || [],
    nativeNearbyResources: nativeSemanticResourceKeys(effectiveConfig, ctx.nearbyResources),
    population: typeof ctx.population === 'number' ? ctx.population : null,
    neighbour: ctx.neighbourProfile || ctx.importedNeighbour || null,
    effectiveConfig,
    goodsToggles: ctx.goodsToggles,
  };
}

/** Rows a place without a road never gets. They still take their draw, at no chance, so no later row's draw moves. */
const DRAWN_THOUGH_SHUT = new Set(['Toll bridge', 'Customs house', "Carriers' guild"]);

/**
 * Can this non-required catalog row roll here, and at what chance? Every gate the roll has
 * always applied, in its order, plus the registry's row guards (a stated population floor,
 * a named prerequisite). A row that cannot roll consumes no draw, but for `DRAWN_THOUGH_SHUT`.
 * @param {RowEnvironment} env
 * @param {string} category @param {string} name @param {Record<string, any>} inst
 * @param {ReadonlyArray<{ name: string }>} institutions the roster so far
 * @param {number} d the density this row rolls at (1 for an exempt row)
 * @returns {{ baseChance: number, resourceMult: number, p: number, drawn: boolean } | null}
 */
function rowRoll(env, category, name, inst, institutions, d) {
  const { tier, tierIndex, tradeRoute, terrainType, nativeNearbyResources, population, neighbour, effectiveConfig, goodsToggles } = env;
  if (inst.minTier && tierIndex < TIER_ORDER.indexOf(inst.minTier)) return null;
  if (inst.exclusionConditions?.some(ex => institutions.some(i => i.name === ex))) return null;
  if (inst.tradeRouteRequired) {
    const routeOk = inst.tradeRouteRequired.includes(tradeRoute);
    const terrainOk = inst.terrainAccess && inst.terrainAccess.includes(terrainType);
    if (!routeOk && !terrainOk) return null;
  }
  const shut = Boolean(inst.forbiddenTradeRoutes && inst.forbiddenTradeRoutes.includes(tradeRoute));
  if (shut && !DRAWN_THOUGH_SHUT.has(name)) return null;
  if (inst.terrainRequired && !inst.terrainRequired.includes(terrainType)) return null;
  // [D6 THE UNDERWAYS] geography-inconsistent-is-impossible: an institution may forbid
  // itself where a named nearby resource makes it physically impossible — the underways
  // cannot exist atop a marsh/floodplain (the tunnels flood). Absent the field ⇒ no-op.
  if (inst.forbiddenResources
      && inst.forbiddenResources.some(
        resource => nativeNearbyResources.includes(resource),
      )) return null;
  if (!institutionRowGuardsPass(tier, name, {
    population,
    presentNames: new Set(institutions.map(i => i.name)),
  })) return null;
  const baseChance = getBaseChance(
    d === 1 ? inst.baseChance : scaleChance(inst.baseChance, d), category, name, effectiveConfig, neighbour, goodsToggles
  );
  const resourceMult = getResourceMultiplier(
    inst.tags || [],
    name,
    nativeNearbyResources,
    env.instModifiers,
    tier,
  );
  // `drawn`: whether the row takes a draw, read at the AUTHORED chance — so a density of zero
  // lowers a chance to nothing but never removes the draw an exclusive group would have taken.
  const drawn = d === 1
    ? baseChance * resourceMult > 0
    : getBaseChance(inst.baseChance, category, name, effectiveConfig, neighbour, goodsToggles) * resourceMult > 0;
  return { baseChance: shut ? 0 : baseChance, resourceMult, p: shut ? 0 : Math.min(1, baseChance * resourceMult), drawn };
}

/**
 * X, THE EXEMPT ROWS' EXPECTED HOUSES (the chair's ruling, 2026-11-04, RUNG1B-F6): Σ, over the tier's
 * non-required, non-fabric, density-exempt rows (route-required, terrain-required, rare) that can
 * stand in THIS settlement, of the chance the draw would give each — the same world-law licence,
 * category and toggle gates as the main roll, then `rowRoll` (route, terrain, resources, row guards;
 * getBaseChance's sliders, neighbour and goods; the resource multiplier) at d = 1. A row the toggles
 * force counts 1. An expectation: no draw is taken and nothing is tabled. The exempt rows carry no
 * exclusive group, exclusion condition or row guard (pinned in tests/generators/institutionBudgetDensity.test.js),
 * so the chance read against the empty roster is the draw's own.
 * @param {Record<string, any>} ctx the pipeline context
 * @returns {number}
 */
export function exemptHouseExpectation(ctx) {
  const { tier } = ctx;
  const catalogForTier = institutionalCatalog[tier] || {};
  const worldLaw = ctx.generationContext?.worldLaw || null;
  const config = ctx.config || {};
  const env = rowEnvironment(ctx);
  let X = 0;
  for (const [category, categoryInsts] of Object.entries(catalogForTier)) {
    for (const [name, inst] of Object.entries(categoryInsts)) {
      if (inst.required || isFabricRow(tier, name) || !isDensityExempt(tier, name)) continue;
      if (inst.minTier && env.tierIndex < TIER_ORDER.indexOf(inst.minTier)) continue;
      const toggle = institutionToggleFor(ctx.institutionToggles, [tier], category, name)
                  || { allow: true, require: false };
      if (worldLaw && !worldLaw.allowsInstitution({
        category, name, ...inst,
        ...(toggle.require ? { source: 'forced', forcedByToggle: true } : {}),
      })) continue;
      if (!sharedIsCategoryEnabled(ctx.categoryToggles, config.settType, tier, category)) continue;
      if (toggle.require) { X += 1; continue; }
      if (!(toggle.allow ?? true)) continue;
      const roll = rowRoll(env, category, name, inst, [], 1);
      if (roll && roll.drawn) X += roll.p;
    }
  }
  return X;
}

/**
 * The settlement's ONE density factor, read the same way by assembleInstitutions, the cascade and
 * the faction pass: `densityFactor(tier, population, exemptHouseExpectation(ctx))`.
 * @param {Record<string, any>} ctx the pipeline context
 * @returns {number}
 */
export function settlementDensity(ctx) {
  const population = typeof ctx.population === 'number' ? ctx.population : null;
  if (population === null) return densityFactor(ctx.tier, population);
  return densityFactor(ctx.tier, population, exemptHouseExpectation(ctx));
}

registerStep('assembleInstitutions', {
  deps: ['buildGenerationContext', 'resolveResources', 'resolveStress', 'resolveNeighbour'],
  reads: ['categoryToggles', 'culturalIdentity', 'effectiveConfig', 'generationContext', 'goodsToggles', 'institutionToggles', 'nearbyResources', 'neighbourProfile', 'population', 'threat', 'tier', 'tradeRoute'], // ctx keys this step consumes that another step produces (A+ generators.3 data-flow contract)
  provides: ['institutions', 'catalogForTier', 'generationRepairs'], scratch: ['_stapleWithheld'], // STAPLE BUILD 6: the rows the staple withholds, as the draw gave them (the chair's ruling of 08:43 UTC on 2026-12-13); transient, never stored
  phase: 'institutions',
}, (ctx, rng) => {
  // THE PIN CONSULT (EM-B2a3, its clone re-homed by EM-R1). All three of this step's choosers are
  // gated through the runner's shared primitive, and `runPipeline` refuses a set that supplies
  // some of them and not others, so they are held together or not at all: a held roster
  // short-circuits the whole production below and none of its draws is taken. A held value is
  // handed back BY REFERENCE, because the bytes are already the runner's: `runPipeline` deep-
  // clones the pin bag on entry, once, per channel (design §22 ruling 6), so nothing returned
  // here can reach an object the caller owns. The LOCAL clone this consult took is retired.
  const pins = ctx.__pins || null;
  const held = {
    institutions: chooseOrPin(pins, 'institutions', () => UNPINNED),
    catalogForTier: chooseOrPin(pins, 'catalogForTier', () => UNPINNED),
    generationRepairs: chooseOrPin(pins, 'generationRepairs', () => UNPINNED),
  };
  if (held.institutions !== UNPINNED) {
    return {
      institutions: held.institutions,
      catalogForTier: held.catalogForTier,
      generationRepairs: held.generationRepairs,
    };
  }

  const {
    tier, tradeRoute, effectiveConfig, nearbyResources,
    institutionToggles, categoryToggles, generationContext,
  } = ctx;
  const { worldLaw } = generationContext;
  const config = ctx.config || {};
  // The resolved roster intentionally mixes native keys with custom display
  // labels for dossier and explicit custom-mechanics consumers. Native catalog
  // selection must see only proven native keys; otherwise naming a custom
  // resource `iron_deposits` silently grants smelter and mine probabilities.
  const nativeNearbyResources = nativeSemanticResourceKeys(
    effectiveConfig,
    nearbyResources,
  );

  // pipeline-4: read the SAME keys the wizard writes. The old reader keyed off the
  // raw settType sentinel ('random::cat'/'custom::cat'), which no writer produces,
  // so category disables were dead for random/custom. Share one predicate with the
  // faction-weighted pass (factionCorrelation) so they can never disagree.
  const isCategoryEnabled = (cat) => sharedIsCategoryEnabled(categoryToggles, config.settType, tier, cat);

  // The tier's catalog block. Every block is COMPLETE since the urban-band registry
  // (2026-09-30): a metropolis lists every city function at metropolis scale itself, so the
  // city block is no longer merged in (the merge put 'Parish churches (10-30)' beside
  // '(50-100+)' in 191 of 200 metropolises, and let the required City walls row hold the
  // defenseLevel group so Massive walls could never roll).
  const catalogForTier = institutionalCatalog[tier] || {};

  const institutions = [];
  const generationRepairs = [];
  const exclusiveGroups = {};
  const tierIndex = TIER_ORDER.indexOf(tier);
  const terrainType = getTerrainType(tradeRoute, effectiveConfig.terrainOverride || null);

  // THE INSTITUTION BUDGET (X-46 car 3, docs/DESIGN_X46_SCALE_TRAIN.md §4): the count follows
  // the population, the tier chooses the kinds. ONE density factor, computed here from the
  // population before the first draw, multiplies every non-required, non-fabric row's authored
  // chance; the guards, exclusive groups, resource multipliers, toggles and priority modifiers
  // apply exactly as before, after it. It never adds, removes or re-orders a draw (THE PROMISE).
  // The route-required rows (a trade route's or a terrain's own houses: the docks, the harbour
  // master) are exempt like the fabric (`isDensityExempt`; the chair's ruling, 2026-11-04).
  // The target is what the anchor leaves above the required rows AND the exempt rows' own expected
  // draws here (`settlementDensity`; the chair's ruling, 2026-11-04, RUNG1B-F6).
  const density = settlementDensity(ctx);
  const densityFor = (name) => (isDensityExempt(tier, name) ? 1 : density);

  const rowEnv = rowEnvironment(ctx);
  /**
   * Can this non-required catalog row roll here, and at what chance? (`rowRoll`, at this row's density.)
   * @returns {{ baseChance: number, resourceMult: number, p: number, drawn: boolean } | null}
   */
  const rollFor = (category, name, inst) => rowRoll(rowEnv, category, name, inst, institutions, densityFor(name)); const withheldLand = { terrainType: rowEnv.terrainType, tradeRoute: /** @type {string | null} */ (rowEnv.tradeRoute), nearbyResources: rowEnv.nativeNearbyResources }; const withheld = (name) => landWithholdsHouse(withheldLand, name) || depositWithholdsHouse(withheldLand, name); // B1(i) R24b: THE LAND WITHHOLDS A HOUSE AFTER ITS DRAW: the roll is made exactly as before (the same draw, the same chance); a house this land withholds here (domain/landWithholding.js) is then not taken, so no other draw shifts (one line, so no cited line moves). ENGINE STEP 1 unit 2 (E-115 point 3 (g)): a house that wins a deposit none of whose grounds the native roster names, in any state, nor a stand-in, is withheld the same way on every terrain (domain/supply/depositWithholding.js)

  // THE WEIGHTED EXCLUSIVE GROUP (2026-09-30). A group used to go to whichever member the
  // catalog happened to list first: the first roll that succeeded took it and every later
  // member was blocked without a draw, so a member's authored chance only meant anything if it
  // was listed first ('City administration' at 0.92 governed 1 city in 100; 'Royal seat',
  // 'Democratic assembly' and 'City-state government' governed none of 200). Now the group
  // resolves ONCE, at its first member: it fills with the probability that ANY member would
  // (1 − Π(1 − pᵢ)), and the seat goes to a member in proportion to its chance. One draw.
  // A group that a required or toggle-forced member will claim never rolls at all.
  // `exclusiveGroupCoexists` members keep their own independent roll (see below).
  const groupMembers = new Map();
  const claimedGroups = new Set();
  Object.entries(catalogForTier).forEach(([category, categoryInsts]) => {
    Object.entries(categoryInsts).forEach(([name, inst]) => {
      const group = inst.exclusiveGroup;
      if (!group) return;
      const toggle = institutionToggleFor(institutionToggles, [tier], category, name)
                  || { allow: true, require: false };
      const claims = (inst.required && toggle.forceExclude !== true)
        || (isCategoryEnabled(category) && toggle.require === true);
      if (claims) {
        if (worldLaw.allowsInstitution({
          category, name, ...inst,
          ...(toggle.require ? { source: 'forced', forcedByToggle: true } : {}),
        })) claimedGroups.add(group);
        return;
      }
      if (inst.exclusiveGroupCoexists) return;
      if (!groupMembers.has(group)) groupMembers.set(group, []);
      groupMembers.get(group).push({ category, name, inst });
    });
  });
  const resolvedGroups = new Set();

  // Main catalog iteration
  Object.entries(catalogForTier).forEach(([category, categoryInsts]) => {
    Object.entries(categoryInsts).forEach(([name, inst]) => {
      if (inst.minTier && tierIndex < TIER_ORDER.indexOf(inst.minTier)) return;
      const toggle = institutionToggleFor(institutionToggles, [tier], category, name)
                  || { allow: true, require: false };
      // World law precedes required/forced/probability handling. A stale
      // priority, second-chance roll, or toggle is never authority to create an
      // institution whose defining function does not exist in this world.
      // The theme-profile half of WorldLaw needs the toggle provenance at this
      // seam: an explicit requirement is authored content, not a generated
      // suggestion. Hard no-magic law is still evaluated by the same predicate.
      if (!worldLaw.allowsInstitution({
        category,
        name,
        ...inst,
        ...(toggle.require
          ? {
              source: 'forced',
              forcedByToggle: true,
            }
          : {}),
      })) return;

      const catEnabled = isCategoryEnabled(category);
      const forceExclude = inst.required && toggle.forceExclude === true;

      // Required or explicitly forced
      if ((inst.required && !forceExclude) || (catEnabled && (toggle.require ?? false))) {
        if (inst.exclusiveGroup && exclusiveGroups[inst.exclusiveGroup]) {
          const existingName = exclusiveGroups[inst.exclusiveGroup];
          const existingIdx = institutions.findIndex(i => i.name === existingName);
          if (
            existingIdx >= 0
            && !isProtectedGenerationEntity(institutions[existingIdx])
          ) {
            institutions.splice(existingIdx, 1);
          }
        }
        if (inst.exclusiveGroup) exclusiveGroups[inst.exclusiveGroup] = name;
        institutions.push({
          category,
          name,
          ...inst,
          source: inst.required ? 'required' : 'forced',
          ...(!inst.required && toggle.require
            ? { forcedByToggle: true }
            : {}),
        });

        // Trace: required / forced selections still warrant a receipt so
        // the rail can answer "why does this town have a watch?" even
        // when the answer is "every town has one."
        recordTrace(ctx, {
          targetType: 'institution',
          targetId:   instId(name),
          step:       'assembleInstitutions',
          result:     inst.required ? 'required' : 'forced',
          causes: [
            inst.required
              ? { source: `tier.${tier}`, effect: 'required', reason: `Every ${tier}-sized settlement has a ${name.toLowerCase()}.` }
              : { source: 'userConfig',   effect: 'forced',   reason: 'Toggled on by user config.' },
          ],
          downstreamEffects: tagsToDownstream(inst.tags),
        });

      } else if (!forceExclude && catEnabled && (toggle.allow ?? true)) {
        const group = inst.exclusiveGroup;
        if (group && !inst.exclusiveGroupCoexists) {
          if (exclusiveGroups[group] || claimedGroups.has(group) || resolvedGroups.has(group)) return;
          resolvedGroups.add(group);
          const candidates = (groupMembers.get(group) || [])
            .filter(member => {
              const memberToggle = institutionToggleFor(institutionToggles, [tier], member.category, member.name)
                                || { allow: true, require: false };
              return memberToggle.allow !== false
                && memberToggle.forceExclude !== true
                && isCategoryEnabled(member.category)
                && worldLaw.allowsInstitution({ category: member.category, name: member.name, ...member.inst });
            })
            .map(member => ({ ...member, roll: rollFor(member.category, member.name, member.inst) }))
            .filter(member => member.roll && member.roll.drawn);
          if (candidates.length === 0) return;
          const weightTotal = candidates.reduce((sum, member) => sum + member.roll.p, 0);
          const fillChance = 1 - candidates.reduce((none, member) => none * (1 - member.roll.p), 1);
          const draw = rng.random();
          if (draw >= fillChance) return;
          let remaining = (draw / fillChance) * weightTotal;
          // The rounding fallback is the last member that can hold the seat (every member, at the
          // authored chances; a density of zero can leave a member drawn at no chance).
          let winner = candidates.filter(member => member.roll.p > 0).pop() || candidates[candidates.length - 1];
          for (const member of candidates) {
            remaining -= member.roll.p;
            if (remaining < 0) { winner = member; break; }
          }
          if (withheld(winner.name)) return; exclusiveGroups[group] = winner.name; // B1(i) R24b: a withheld winner is not taken
          institutions.push({ category: winner.category, name: winner.name, ...winner.inst, source: 'generated' });
          recordTrace(ctx, {
            targetType: 'institution',
            targetId:   instId(winner.name),
            step:       'assembleInstitutions',
            result:     'selected',
            causes: [
              chanceCause(winner.roll.baseChance, winner.roll.resourceMult),
              {
                source: `exclusiveGroup.${group}`,
                effect: 'won the group seat',
                reason: `One ${group} seat: it fills whenever any candidate would have, and goes to one of them in proportion to their chances.`,
              },
            ],
            downstreamEffects: tagsToDownstream(winner.inst.tags),
          });
          return;
        }
        // [CH-3 §3.2, J-CH-3-2 as REVISED by the chair] THE COEXISTENCE AFFORDANCE, AND WHY
        // IT DRAWS FROM A SIDE STREAM.
        //
        // This early return precedes the `rng.chance` draw below, so a suppressed row
        // consumes NO draw. That makes un-suppressing a row far more expensive than it
        // looks: the row starts consuming a draw, every later draw in the settlement
        // shifts, and the whole roster re-rolls. Measured for the two city religious
        // rows: deleting their `exclusiveGroup` outright moves 81 of 420 rosters, of
        // which only ~34 are the intended coexistence and ~47 are draw-sequence
        // collateral — and it also drags a TOWN-tier `Monastery or friary` into 21
        // cities, because `coherenceRepairPass` may then add a same-group dependency it
        // was previously refused.
        //
        // A row that declares `exclusiveGroupCoexists` stays IN its group — so the
        // repair pass still refuses the same-group add, and no out-of-tier row is
        // injected — but the group no longer BLOCKS it. Its chance is drawn from a
        // stream forked off this step's PRNG, so the main sequence stands exactly where
        // it stood when the row was suppressed, and the only rosters that move are the
        // ones that actually gain the row.
        //
        // The fork label is prefixed and fully qualified because `fork('a::b')` and
        // `fork('a').fork('b')` derive the SAME stream (see kernel/prng.js) — nothing
        // else forks `exclusiveCoexist`, so no silent correlation is reachable.
        let drawRng = rng;
        if (group && exclusiveGroups[group]) {
          drawRng = rng.fork(`exclusiveCoexist::${tier}::${category}::${name}`);
        }
        const roll = rollFor(category, name, inst);
        if (!roll) return;
        const { baseChance, resourceMult } = roll;

        if (drawRng.chance(baseChance * resourceMult) && !withheld(name)) {
          // A coexisting row does NOT take the group over: the holder stays whoever won
          // it first, so a third member of the same group is blocked exactly as it was
          // before this affordance existed.
          if (inst.exclusiveGroup && !exclusiveGroups[inst.exclusiveGroup]) {
            exclusiveGroups[inst.exclusiveGroup] = name;
          }
          institutions.push({ category, name, ...inst, source: 'generated' });

          // Trace: the most informative case — the engine actually
          // *decided* to select this one based on probabilistic roll.
          // Cause records the base chance + resource multiplier so a
          // reader can see why it was likely. Downstream records what
          // subsystems this institution feeds back into.
          const causes = [chanceCause(baseChance, resourceMult)];
          if (nativeNearbyResources.length && resourceMult > 1) {
            causes.push({
              source: 'nearbyResources',
              effect: `×${resourceMult.toFixed(2)}`,
              reason: `Nearby resources (${nativeNearbyResources.slice(0, 3).join(', ')}${nativeNearbyResources.length > 3 ? '…' : ''}) shifted the selection odds.`,
            });
          }
          if (terrainType && terrainType !== 'plains') {
            causes.push({
              source: `terrain.${terrainType}`,
              effect: 'context',
              reason: `Selection occurred in a ${terrainType} setting.`,
            });
          }
          recordTrace(ctx, {
            targetType: 'institution',
            targetId:   instId(name),
            step:       'assembleInstitutions',
            result:     'selected',
            causes,
            downstreamEffects: tagsToDownstream(inst.tags),
          });
        }
      }
    });
  });

  // Forced-required from toggles (not in catalog)
  Object.entries(institutionToggles).forEach(([key, toggle]) => {
    if (!toggle?.require) return;
    const parts = key.split('_');
    if (parts.length < 3) return;
    const instName = parts.slice(2).join('_');
    const existing = institutions.find(i => i.name === instName);
    if (existing) {
      // A naturally rolled entity can still be explicitly required. Upgrade
      // its provenance before any collapse pass so the toggle is not lost just
      // because the same seed happened to roll the institution independently.
      if (existing.source !== 'required') {
        existing.source = 'forced';
        existing.forcedByToggle = true;
      }
      return;
    }
    for (const [cat, catInsts] of Object.entries(catalogForTier)) {
      if (catInsts[instName]) {
        const inst = catInsts[instName];
        if (!worldLaw.allowsInstitution({
          category: cat,
          name: instName,
          ...inst,
          source: 'forced',
          forcedByToggle: true,
        })) return;
        if (inst.exclusiveGroup) {
          if (exclusiveGroups[inst.exclusiveGroup]) {
            const existIdx = institutions.findIndex(i => i.name === exclusiveGroups[inst.exclusiveGroup]);
            if (
              existIdx >= 0
              && !isProtectedGenerationEntity(institutions[existIdx])
            ) institutions.splice(existIdx, 1);
          }
          exclusiveGroups[inst.exclusiveGroup] = instName;
        }
        institutions.push({
          category: cat,
          name: instName,
          ...inst,
          source: 'forced',
          forcedByToggle: true,
        });
        break;
      }
    }
  });

  // Out-of-tier forced institutions
  const fullCatalogAllTiers = (() => {
    const all = {};
    // 'metropolis' included: its catalog entries were unreachable for forced
    // out-of-tier overrides (a town could force a city institution but never a
    // metropolis one).
    ['thorp','hamlet','village','town','city','metropolis'].forEach(t => {
      const tc = institutionalCatalog[t] || {};
      Object.entries(tc).forEach(([cat, insts]) => {
        if (!all[cat]) all[cat] = {};
        Object.entries(insts).forEach(([name, def]) => {
          if (!all[cat][name]) all[cat][name] = { ...def, nativeTier: t };
        });
      });
    });
    return all;
  })();

  Object.entries(institutionToggles).forEach(([key, toggle]) => {
    if (!toggle?.require) return;
    const parts = key.split('::');
    if (parts.length < 3) return;
    const [, category, instName] = parts;
    const existing = institutions.find(i => i.name === instName);
    if (existing) {
      if (existing.source !== 'required') {
        existing.source = 'forced';
        existing.forcedByToggle = true;
      }
      return;
    }
    // Toggle category labels are persisted UI vocabulary and may outlive a
    // catalog section rename (for example, legacy "Military" now maps to the
    // "Defense" catalog section). The institution name is the stable authored
    // choice, so fall back to an all-category exact-name lookup.
    const resolvedCategory = fullCatalogAllTiers[category]?.[instName]
      ? category
      : Object.keys(fullCatalogAllTiers).find(
          candidate => fullCatalogAllTiers[candidate]?.[instName],
        );
    const catInsts = resolvedCategory
      ? fullCatalogAllTiers[resolvedCategory]
      : null;
    if (!catInsts || !catInsts[instName]) return;
    const inst = catInsts[instName];
    if (!worldLaw.allowsInstitution({
      category: resolvedCategory,
      name: instName,
      ...inst,
      source: 'forced',
      forcedByToggle: true,
    })) return;
    const isInTier = !!((catalogForTier[resolvedCategory] || {})[instName]);

    if (inst.exclusiveGroup && exclusiveGroups[inst.exclusiveGroup]) {
      const existIdx = institutions.findIndex(i => i.name === exclusiveGroups[inst.exclusiveGroup]);
      if (
        existIdx >= 0
        && !isProtectedGenerationEntity(institutions[existIdx])
      ) {
        institutions.splice(existIdx, 1);
      }
    }
    if (inst.exclusiveGroup) exclusiveGroups[inst.exclusiveGroup] = instName;
    institutions.push({
      category: resolvedCategory,
      name: instName,
      ...inst,
      source: 'forced',
      forcedByToggle: true,
      ...(!isInTier
        ? {
            outOfTier: true,
            nativeTier: inst.nativeTier || 'unknown',
          }
        : {}),
    });
  });

  // §14 — inject the user's CUSTOM institutions into generation. The list is
  // tier-filtered upstream (eligibleCustomContent), but we honour each item's own
  // gate again defensively. Essential ones always appear; the rest roll a modest
  // chance. Marked source:'custom' (the dossier tints these gold) and carrying the
  // real `category` so they land in the right dossier section. Iterated in
  // stable definition-identity order: display names are presentation-only and
  // must not move a definition onto another RNG draw when renamed. The
  // codepoint comparator remains cross-device deterministic. When the user has
  // no custom institutions this loop is a no-op and consumes no rng.
  const customInstitutions = (customDeps.registry().listCustom?.('institutions') || [])
    .slice()
    .sort(byCustomIdentityCodepoint);
  for (const entry of customInstitutions) {
    const item = entry.raw || {};
    const name = entry.name;
    const identity = projectCustomDefinitionIdentity(item);
    const localUid = item.localUid || entry.refId;
    const alreadyMaterialized = institutions.some(institution => (
      isMaterializedCustomContent(institution)
      && (
        identity.customDefinitionId
          ? projectCustomDefinitionIdentity(institution).customDefinitionId
            === identity.customDefinitionId
          : institution.localUid === localUid
      )
    ));
    if (!name || alreadyMaterialized) continue;
    if (!passesTierGate(item, tier)) continue;
    if (!worldLaw.allowsInstitution({
      ...item,
      category: item.category || entry.category || 'Other',
      name,
      source: 'custom',
      isCustom: true,
    })) continue;
    const essential = item.essential === true;
    if (!essential && !rng.chance(0.3)) continue;
    institutions.push({
      category: item.category || entry.category || 'Other',
      name,
      required: essential,
      isCustom: true,
      source: 'custom',
      tags: Array.isArray(item.tags)
        ? item.tags
        : (typeof item.tags === 'string' ? item.tags.split(',').map(s => s.trim()).filter(Boolean) : []),
      description: item.description || '',
      localUid,
      customDefinitionCategory: 'institutions',
      ...identity,
      // Presentation is retained as bounded semantic intent, not raw geometry.
      // TownMap places the institution first; TownScene resolves these registered
      // tokens afterward, so custom visuals cannot perturb the canonical plan.
      ...projectCustomInstitutionSceneFields(item),
    });
  }

  // Dedup upgrade chains
  collapseUpgradeChains(institutions);

  // §14 — custom subsumption: a custom institution can declare it `subsumes`
  // others; when both are present the absorbed one isn't listed separately
  // (mirrors the UPGRADE_CHAINS de-dup; required institutions are protected).
  for (const inst of [...institutions]) {
    const targets = customDeps.subsumptionTargetsFor?.(inst, tier) || [];
    for (const target of targets) {
      const matches = institutions
        .map((candidate, index) => ({ candidate, index }))
        .filter(({ candidate }) => (
          !isProtectedFromCustomSubsumption(candidate, {
            exactTarget: Boolean(target.refId),
          })
          && matchesSubsumptionTarget(candidate, target)
        ));
      // A bare legacy name is not enough authority to choose among multiple
      // identity-distinct entities. Structured targets remain exact.
      if (target.source == null && matches.length !== 1) continue;
      if (matches.length > 0) {
        const [absorbed] = institutions.splice(matches[0].index, 1);
        // Every sibling absorption site (subsumptionPass, cascadePass,
        // factionCorrelationPass, coherenceRepairPass) emits a receipt; this
        // one is the custom-authored mechanism and owes the same. Shape is
        // subsumptionPass's verbatim: the absorbing institution is the cause,
        // the absorbed one is the target, `effect: 'absorbed'`.
        recordTrace(ctx, {
          targetType: 'institution',
          targetId:   instId(absorbed.name),
          step:       'assembleInstitutions',
          result:     'subsumed_by_custom',
          causes: [
            { source: instId(inst.name),
              effect: 'absorbed',
              reason: `"${absorbed.name}" was absorbed into "${inst.name}". The custom definition declares it subsumes this institution.` },
          ],
        });
      }
    }
  }

  // Apply toggle exclusions
  for (let i = institutions.length - 1; i >= 0; i--) {
    const inst = institutions[i];
    const toggle = institutionToggleFor(institutionToggles, [tier], inst.category, inst.name);
    if (!toggle) continue;
    if (toggle.forceExclude === true || (toggle.allow === false && !inst.required && !toggle.require && inst.source !== 'forced')) {
      institutions.splice(i, 1);
    }
  }

  // Threat defenses are structural inputs to governance, legitimacy, and the
  // economy, not a cosmetic patch. Materialize their deterministic minimum
  // before generatePower reads the institution roster. The final coherence
  // pass applies this same policy again as an idempotent safety net after later
  // faction additions, so both boundaries share one policy table.
  const catalogEntries = Object.entries(catalogForTier)
    .flatMap(([category, group]) => Object.entries(group || {}).map(
      ([name, definition]) => ({ category, name, ...definition }),
    ));
  for (const requirement of threatDefensePlan({
    tier,
    threat: ctx.threat,
    institutions,
  })) {
    const candidate = requirement.names
      .map(name => catalogEntries.find(entry => entry.name === name))
      .find((entry) => {
        if (!entry || !isCategoryEnabled(entry.category)) return false;
        const toggle = institutionToggleFor(institutionToggles, [tier], entry.category, entry.name);
        if (
          toggle
          && toggle.require !== true
          && (toggle.forceExclude === true || toggle.allow === false)
        ) return false;
        if (entry.tradeRouteRequired?.length) {
          const routeOk = entry.tradeRouteRequired.includes(tradeRoute);
          const terrainOk = entry.terrainAccess?.includes(terrainType);
          if (!routeOk && !terrainOk) return false;
        }
        if (entry.forbiddenTradeRoutes?.includes(tradeRoute)) return false;
        if (
          entry.terrainRequired?.length
          && !entry.terrainRequired.includes(terrainType)
        ) return false;
        return worldLaw.allowsInstitution(entry);
      });
    if (!candidate) continue;

    institutions.push({
      ...candidate,
      source: 'coherence_repair',
      coherenceRepair: requirement.type,
    });
    const repair = Object.freeze({
      id: `repair.${generationRepairs.length + 1}`,
      type: requirement.type,
      action: 'added',
      subject: candidate.name,
      reason: requirement.reason,
    });
    generationRepairs.push(repair);
    recordTrace(ctx, {
      targetType: 'institution',
      targetId: instId(candidate.name),
      step: 'assembleInstitutions',
      result: 'added',
      causes: [{
        source: `coherence.${requirement.type}`,
        effect: 'added',
        reason: requirement.reason,
      }],
      downstreamEffects: tagsToDownstream(candidate.tags),
    });
  }

  // Wave 8 — stamp catalog identity on every catalog-derived institution.
  // Pure name→id lookup: consumes no rng, changes no other field, so
  // same-seed output is byte-identical except the new catalogId fields
  // (pinned by tests/joins/institutionIdentity.test.js). Custom/DM
  // institutions carry no catalogId; every id-first join falls back to the
  // legacy name matcher for them (and for legacy saves).
  for (const inst of /** @type {any[]} */ (institutions)) {
    if (inst.isCustom || inst.source === 'custom') continue;
    const catalogId = catalogIdForName(inst.name);
    if (catalogId) inst.catalogId = catalogId;
  }

  // CONTENT-GT-DOSSIER: draw-free institution-description variety. For institutions with
  // authored variants, select one desc from [canonicalDesc, ...variants] by a PURE fnv hash
  // of (settlement seed : institution name) — ZERO rng draws, so the generation stream stays
  // byte-identical and only the persisted `desc` string varies (canonical-at-zero: a falsy
  // seed or a name with no variants keeps the catalog desc). The chosen string is written
  // back to the existing scalar `desc` field — no persistence-shape change. Skips custom
  // institutions (they carry `description`, never a catalog key).
  for (const inst of /** @type {any[]} */ (institutions)) {
    if (inst.isCustom || inst.source === 'custom' || !inst.desc) continue;
    const variants = INSTITUTION_DESC_VARIANTS[`${tier}|${inst.category}|${inst.name}`];
    if (variants && variants.length) {
      // A-11 (soak 1000 row 7, chair ruling 4b): where the world law's water fact is 'none',
      // a variant that speaks of ships yields to its pool's ship-free variants; a pool with
      // none keeps every variant (no sentence is authored here). Still draw-free.
      const pool = [inst.desc, ...variants];
      const dry = worldLaw.portKind === 'none' ? pool.filter((desc) => !SHIP_WORD.test(desc)) : pool;
      const inland = dry.length ? null : INLAND_DESCRIPTIONS[`${tier}|${inst.category}|${inst.name}`];
      inst.desc = speakTierNoun(inland ? resolveSibling(inland, DESC_VARIANT_SIBLINGS, { facts: () => factsOf({ institutions }), poolId: 'institutionDescVariants:DESC_VARIANT_SIBLINGS', surface: 'institutions', drawKind: 'H' }) : drawInstitutionDesc(dry.length ? dry : pool, `${ctx._seed}:${inst.name}`, () => birthFactsOf({ institutions, config: { ...config, stressTypes: settledStressTypes(effectiveConfig, config) }, tier }, worldLaw), `${tier}|${inst.category}|${inst.name}`), tierNounFor(tier)); // F10, CENSUS-1c, CENSUS-1f (site 18): the same pick, resolved through drawDeclared against the declaration column and the walls siblings (steps/institutionDescDraw.js), draw-free; W2-FIX-DATA-3 (REVIEW-W2-FIX-DATA F1): the crisis is the one the birth has settled (`settledStressTypes`, below), not the caller's raw config (the app's selectedStresses shape carries no stressTypes)
    }
  }

  // THE MILL ON NEED (STAPLE BUILD 1, unit U3; E-143 point 5 (A) amended, E-144). A required row that works a staple
  // grain (the mill rows, the stand-in among them: institutionalCatalog.js :: worksStapleOf) is kept only where the
  // place's staple need is not a substitute: a thorp, a hamlet or a village that lives on a wild source its land gives,
  // within that source's ceiling, needs no mill (foodLand.js :: stapleOfLand, the food writer's own question). The row
  // was placed in catalogue order as every required row is and is withdrawn here, after every draw of this step, so
  // no draw moves; a required row draws nothing.
  const staple = stapleOfLand(tier, institutions, effectiveConfig, tradeRoute, 0, undefined, ctx.culturalIdentity?.sourceKeys); const stapleWithheld = []; ctx._stapleWithheld = stapleWithheld; // STAPLE BUILD 6: a withdrawn row is kept here as the draw gave it; the cascade, the food writer and the standing read it (A HOUSE THE STAPLE WITHHOLDS TAKES ITS DRAWS AS BEFORE)
  if (staple.need === 'substitute' || !breadIsFirst(staple.mix)) { // U5's third cut (STAPLE BUILD 6, under N-21 point 4): and a place whose bread grain is not the first grain; the blend's keys read
    for (let i = institutions.length - 1; i >= 0; i -= 1) {
      const inst = institutions[i]; if (inst.source === 'forced' || inst.source === 'custom' || (inst.source === 'required' && institutionToggleFor(institutionToggles, [tier], inst.category, inst.name)?.require === true)) continue; // STAPLE BUILD 7 (N-26 point 2 (e)): THE STAPLE WITHHOLDS ONLY A ROW THE DRAW GAVE; a row the maker forced on, or a maker's own row, stands; N-30 point 4 (c): a required row a maker's toggle requires stands (the toggle read where the source reads required)
      const mill = inst.source === 'required' && worksStapleOf(inst.name) === 'bread_grain' && (staple.need === 'substitute' || staple.mix.bread_grain === 0); if (!mill && (worksStapleOf(inst.name) === 'bread_grain' || !stapleWithholdsRow(ctx._seed, staple.mix, inst.name))) continue; // U5's third cut: a mill row where the staple holds no bread grain, and the Bakers unless kept by the bread share
      institutions.splice(i, 1); stapleWithheld.unshift(inst); const cause = stapleWithheldCause(tier, staple); // STAPLE BUILD 6: in roster order. STAPLE BUILD 7 (N-25 point 3 (d), N-26 point 2 (f)): EVERY WITHHELD ROW LEAVES ITS LINE, naming the place's first grain; N-32 point 3: at a tie, rice with maize, one sentence for both rows, so no withheld row is skipped
      recordTrace(ctx, {
        targetType: 'institution',
        targetId:   instId(inst.name),
        step:       'assembleInstitutions',
        result:     'withheld',
        causes: [cause], // U5's third cut, N-10 point 7 (a): what the place lives on (accepted, N-19 point 4 (f)); the sentence from stapleOf.js :: stapleWithheldCause (STAPLE BUILD 7)
      });
    }
  }

  // Structural validation moved to structuralValidationPass (Wave 4b): it
  // must run AFTER the last roster mutation (subsumption / cascade /
  // isolation / factionCorrelation) or the coherence receipt describes a
  // roster that no longer exists.
  return { institutions, catalogForTier, generationRepairs };
});

// ─── The drawn description speaks the place's own noun (lane TIER-NOUN-POOLS, 2026-11-04) ────
// ⚠ AT THE END OF THE FILE ON PURPOSE (imports hoist): the fork census keys the variant draw
// above by LINE (`generationForkCensus.test.js`, site `assembleInstitutions.js:863`), so nothing
// is inserted above it. The variants were written with 'town' for the tiers that reuse a town's
// pair, so a city's chandler read "The town depends on it for lighting" (SOAK_1000_2026-11-03
// §2 row 4: 205 of 1,000 places, every one a city or metropolis). The drawn string passes
// through the dossier kernel's own `speakTierNoun`, as SIZE ruling 2 does for the history record
// (`historyGenerator.js :: speakRecord`): a town is identity, a kept comparison stays, nothing
// draws, and no pool byte moves. @enforced-by tests/generators/tierNounPoolDraws.test.js
import { speakTierNoun } from '../../domain/display/stateProse/stateProseKernel.js';
import { tierNounFor } from '../../domain/display/stateProse/weaveBlock.js';
import { stapleOfLand } from '../foodLand.js'; // STAPLE BUILD 1 U3: at the end of the file with the others (imports hoist), so no cited line moves
import { worksStapleOf } from '../../data/institutionalCatalog.js'; import { BREAD_SHARE_ROWS, breadIsFirst, keptByBreadShare, stapleWithheldCause } from '../stapleOf.js'; import { createPRNG } from '../../kernel/prng.js'; // U5's third cut (STAPLE BUILD 6): on the last import line, so no cited line moves

/**
 * THE CRISES A DESCRIPTION DRAWN HERE MAY READ (W2-FIX-DATA-3, REVIEW-W2-FIX-DATA F1). The draw above
 * runs before `stressConfirmPass`, which may still DROP an emergent crisis against the real roster (a
 * granary halves a famine's odds, walls cut a siege's). So the draw reads only the crises resolveStress
 * threaded into `effectiveConfig` that the confirm pass can never drop: its own forced set (the
 * caller's `stressTypes`/`stressType` as `intendedStressTypes`, the panel's `selectedStresses` with
 * random off, an editor's `stressorEdits.added`; `stressConfirmPass.js`). Measured on the census's 720:
 * handing the draw every threaded crisis printed a famine or siege twin in four towns whose crisis the
 * confirm pass then dropped. An emergent crisis that survives is read by no description drawn here.
 * @param {Record<string, any>} effectiveConfig @param {Record<string, any>} config
 * @returns {string[]}
 */
export function settledStressTypes(effectiveConfig, config) {
  const forced = new Set([
    ...(effectiveConfig.intendedStressTypes || []),
    ...(config.selectedStressesRandom === false ? (config.selectedStresses || []) : []),
    ...((config.stressorEdits?.added || []).map((/** @type {any} */ e) => e?.type).filter(Boolean)),
  ]);
  return (effectiveConfig.stressTypes || []).filter((/** @type {string} */ type) => forced.has(type));
}

/**
 * DOES THE STAPLE WITHHOLD THIS DRAWN ROW (U5's third cut, STAPLE BUILD 6, under N-21 point 4)? A mill row where the
 * staple holds no bread grain; the Bakers where bread grain is not the first grain, unless kept at the bread share by a
 * draw on a stream of their own, keyed by the town's seed and the house and never the main stream. The roster step asks
 * it after every draw and the cascade after its own draw (steps/cascadePass.js), so both ask one stream.
 * @param {unknown} seed the town's seed (`ctx._seed`) @param {import('../stapleOf.js').StapleMix} mix @param {string} name
 * @returns {boolean}
 */
export function stapleWithholdsRow(seed, mix, name) {
  if (worksStapleOf(name) === 'bread_grain') return mix.bread_grain === 0;
  if (!BREAD_SHARE_ROWS.includes(name)) return false;
  return !keptByBreadShare(name, mix, createPRNG(`${String(seed)}::staple.keep::${name}`).random());
}
