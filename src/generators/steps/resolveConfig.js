/**
 * Step 1: resolveConfig
 *
 * Resolves tier, population, trade route, terrain, culture, magic level,
 * monster threat, and priority sliders from raw user config.
 *
 * Configuration-resolution step for the settlement generation pipeline.
 */

import { registerStep } from '../pipeline.js';
import { TIER_ORDER, POPULATION_RANGES, getMagicLevel, TOWN_PLUS_TIERS, popToTier, rollMetropolisPopulation } from '../../data/constants.js';
import { GOODS_MODIFIERS_BY_TIER } from '../../data/tradeGoodsData.js';
import { MONSTER_THREAT_RANDOM_POOL, normalizeMonsterThreat } from '../../data/monsterThreat.js';
import { getTerrainType } from '../terrainHelpers.js';
import { recordTrace } from '../../domain/trace.js';
import {
  materializeCulturalIdentity,
  resolveCultureProfileKey,
} from '../../domain/cultureProfiles.js';
import {
  allowsGeneratedContent,
  resolveGenerationContentProfile,
} from '../../domain/generationContentProfile.js';
// The world-fact option VALUES have one home (EM-P3). ⛔ THE src/data ADDRESS,
// NEVER the src/domain one: importing the domain leaf from a generator seeds
// vite's ENGINE_SHARED_DOMAIN and drags both modules into the eager first-paint
// closure (measured, 268 -> 270 modules).
import {
  TERRAIN_WEIGHTS as CANONICAL_TERRAIN_WEIGHTS,
  CULTURES as CANONICAL_CULTURES,
  TERRAIN_ROUTE_POOLS,
} from '../../data/worldFactOptions.js';

// Re-exported under their existing names for the gallery facet-alignment
// contract (terrain facet vocabulary) — the list itself is no longer spelled here.
export const TERRAIN_WEIGHTS = CANONICAL_TERRAIN_WEIGHTS;

// Re-exported under its existing name for the gallery facet-alignment contract
// (culture facet vocabulary must match the generator's own list).
export const CULTURES = CANONICAL_CULTURES;

// THE ROUTES A LAND OFFERS (`TERRAIN_ROUTE_POOLS`) stand in data/worldFactOptions.js, beside the lands, since the page
// "Change settlement" reads the same table (domain/townEdit/placeFit.js). The order and the repeats of each row are
// this step's draw: a route named twice is drawn twice as often. The hubs a larger size counts again are below
// (`hubsCountedAgain`).
//
// A road the maker chose is never read against the table here: what they asked for is what they get, and the pages
// that say what does not go together say it.
// (This note stands on the table's own lines: other files cite this one by line.)

registerStep('resolveConfig', {
  deps: [],
  reads: [], // ctx keys this step consumes that another step produces (A+ generators.3 data-flow contract)
  provides: [
    'tier', 'population', 'tradeRoute', 'terrainType', 'resolvedTerrain',
    'culture', 'culturalIdentity', 'generationContentProfile',
    'magicLevel', 'threat', 'priorityMagicEffective',
    'noMagic', 'townPlus', 'effectiveConfig',
    'institutionToggles', 'categoryToggles', 'goodsToggles', 'servicesToggles',
  ],
  phase: 'config',
}, (ctx, rng) => {
  const config = ctx.config || {};

  // Priority sliders: when the UI's "Random" slider mode is on
  // (config._randomizePriorities, threaded by generateSettlement), roll each
  // priority per generation — deterministic per seed, fresh per regenerate
  // (the wizard mints a new seed each click). The rolls are NEVER written
  // back into the stored UI config: persisting resolved randoms is exactly
  // the bug that pinned 'random' enum settings to their first roll. Guarded
  // so the flag-off path draws no rng (existing seeds reproduce bit-for-bit).
  const rolledPriorities = config._randomizePriorities === true
    ? {
        priorityEconomy: rng.randInt(5, 95),
        priorityMilitary: rng.randInt(5, 95),
        priorityReligion: rng.randInt(5, 95),
        priorityCriminal: rng.randInt(5, 95),
        priorityMagic: rng.randInt(5, 95),
      }
    : null;
  const basePriorityMagic = rolledPriorities ? rolledPriorities.priorityMagic : config.priorityMagic;

  // Magic priority
  const priorityMagicEffective = config.magicExists === false
    ? 0 : (basePriorityMagic ?? 50);

  // Extract toggles
  const institutionToggles = config._institutionToggles || {};
  const categoryToggles    = config._categoryToggles    || {};
  const goodsToggles       = config._goodsToggles       || {};
  const servicesToggles    = config._servicesToggles     || {};

  // Resolve tier
  const tier = config.settType === 'custom'  ? popToTier(config.population)
             : config.settType === 'random'  ? rng.pick(TIER_ORDER)
             : (config.settType || 'village');

  // Population
  const popRange = POPULATION_RANGES[tier];
  // The metropolis roll thins past its body to 1,000,000 (X-46 car 1b): one draw, as before.
  const population = config.settType === 'custom'
    ? config.population
    : tier === 'metropolis'
      ? rollMetropolisPopulation(rng)
      : rng.randInt(popRange.min, popRange.max);

  // Derive noMagic from the already-resolved effective priority so the two can't
  // drift: previously an absent priorityMagic counted as 0 here (noMagic=true) while
  // priorityMagicEffective defaulted to 50, giving contradictory magic signals.
  const noMagic  = priorityMagicEffective === 0;
  const townPlus = TOWN_PLUS_TIERS.includes(tier);
  const canUseMagicalIsolation = !noMagic && priorityMagicEffective >= 66;

  // Random terrain
  const randomTerrain = !config.terrainOverride || config.terrainOverride === 'auto';
  const doRandomTerrain = randomTerrain && config.tradeRouteAccess === 'random_trade';

  let resolvedTerrain = null;
  if (doRandomTerrain) {
    const terrains = TERRAIN_WEIGHTS.map(([t]) => t);
    const weights  = TERRAIN_WEIGHTS.map(([, w]) => w);
    resolvedTerrain = rng.weightedPick(terrains, weights);
  }

  // Trade route
  let routePool = null;
  if (config.tradeRouteAccess === 'random_trade') {
    // THE LAND DECIDES WHICH ROUTES CAN REACH IT, whether it was drawn or chosen.
    let pool = [...(TERRAIN_ROUTE_POOLS[resolvedTerrain || config.terrainOverride] || ['road','road','road','crossroads'])];
    // Random defaults must not mint a town-scale isolation gap. High magic
    // may still roll isolation because the later support model can add a
    // last-resort transit path; low/no magic cannot.
    if (townPlus && !canUseMagicalIsolation) {
      pool = pool.filter(r => r !== 'isolated');
    }
    if (pool.length === 0) pool = ['road'];
    routePool = hubsCountedAgain(pool, tier);
  }

  const rawRoute = routePool
    ? rng.pick(routePool)
    : (config.tradeRouteAccess || 'road');

  // Explicit contradictions are authored premises, not values to rewrite
  // behind the user's back. Random generation is repaired by the route pool
  // above; an explicit isolated town survives and receives a support receipt.
  const tradeRoute = rawRoute;

  // Derived values
  const magicLevel = getMagicLevel(priorityMagicEffective);

  const threat = (() => {
    let mt = config.monsterThreat;
    if (mt === 'random_threat') {
      mt = rng.pick([...MONSTER_THREAT_RANDOM_POOL]);
    }
    // Delegate the alias→canonical resolution to the ONE normalizer (the
    // data-contract chokepoint); byte-identical to the prior inline logic.
    return normalizeMonsterThreat(mt);
  })();

  const rawCulture = (config.culture === 'random_culture' || !config.culture)
    ? cultureLeftToChance(rng.random())
    : config.culture;
  // The old `mediterranean` fixture token fell through NPC naming and arrival
  // prose to the Germanic fallback. Canonicalize legacy/unknown tokens once:
  // mediterranean → latin; an unknown authored value → mixed rather than
  // silently claiming a specific culture. The identity draws ride a named
  // child stream so adding a profile variant cannot shift any other decision.
  const culture = resolveCultureProfileKey(rawCulture);
  const culturalIdentity = materializeCulturalIdentity(
    culture,
    rng.fork('cultural-identity'), knownAtResolve(tier, getTerrainType(tradeRoute, resolvedTerrain || config.terrainOverride || null)), // W2-FIX-DATA-2 item 4: the tier and the terrain, the facts a culture line declares that are answered here
  );
  // Keep the authored boundary object explicit at the deterministic seam. It is
  // generation input in its own right, not merely metadata attached to a named
  // profile, and the UI-writer → pipeline-reader contract audits that handoff.
  const generationContentProfile = resolveGenerationContentProfile({
    ...config,
    contentBoundaries: config.contentBoundaries,
  });

  const terrainType = getTerrainType(tradeRoute, resolvedTerrain || config.terrainOverride || null);

  // Military floor for plagued settlements
  const militaryFloor = threat === 'plagued'
    && ((rolledPriorities?.priorityMilitary ?? config.priorityMilitary) ?? 50) < 25 ? 25 : null;

  const effectiveConfig = {
    priorityEconomy:  50,
    priorityMilitary: 50,
    priorityReligion: 50,
    priorityCriminal: 50,
    ...config,
    ...(rolledPriorities || {}),
    tier,
    priorityMagic: priorityMagicEffective,
    tradeRouteAccess: tradeRoute,
    _routeIntent: config.tradeRouteAccess === 'random_trade' ? 'random' : 'explicit',
    magicLevel,
    monsterThreat: threat,
    culture,
    cultureProfileKey: culturalIdentity.key,
    contentProfile: generationContentProfile.id,
    contentBoundaries: { ...generationContentProfile.boundaries },
    terrainType,
    terrainOverride: resolvedTerrain || config.terrainOverride || null,
    ...(militaryFloor ? { priorityMilitary: militaryFloor } : {}),
  };

  // Causal traces — record the *decisions* this step made (vs. the
  // values it simply passed through). The "why" on each trace makes
  // it possible for the PipelineRail and AI-grounding layers to
  // explain how a settlement got its scaling.
  recordTrace(ctx, {
    targetType: 'condition',
    targetId: `tier.${tier}`,
    step: 'resolveConfig',
    result: 'selected',
    causes: [{
      source: config.settType === 'random' ? 'config.settType=random' :
              config.settType === 'custom' ? `config.population=${config.population}` :
              `config.settType=${config.settType}`,
      reason: config.settType === 'random'
        ? `Randomly picked from ${TIER_ORDER.join(', ')}.`
        : config.settType === 'custom'
          ? `Tier derived from population ${config.population}.`
          : 'Tier set directly by user choice.',
    }],
    downstreamEffects: [
      { target: 'population', effect: tier === 'metropolis' ? `range ${popRange.min}+` : `range ${popRange.min}–${popRange.max}` },
      { target: 'institutionPool', effect: 'scaling tier' },
    ],
  });

  if (resolvedTerrain) {
    recordTrace(ctx, {
      targetType: 'condition',
      targetId: `terrain.${resolvedTerrain}`,
      step: 'resolveConfig',
      result: 'rolled',
      causes: [{
        source: 'config.terrainOverride=auto',
        reason: 'Terrain not pinned: weighted-rolled from regional pool.',
      }],
      downstreamEffects: [
        { target: 'tradeRoutePool', effect: 'terrain-constrained' },
        { target: 'resourcePool',   effect: 'terrain-biased' },
      ],
    });
  } else if (randomTerrain) {
    // pipeline-7: terrain left on 'auto' with an EXPLICIT trade route is derived
    // deterministically from that route (getTerrainType's route→terrain mapping),
    // not rolled. This is disclosed, intended design ("Auto (from route)"), but the
    // decision previously left no receipt — emit one so the lock is legible instead
    // of invisible. Trace-only; generation output is unchanged.
    recordTrace(ctx, {
      targetType: 'condition',
      targetId: `terrain.${terrainType}`,
      step: 'resolveConfig',
      result: 'derived',
      causes: [{
        source: `config.tradeRouteAccess=${config.tradeRouteAccess || 'road'}`,
        reason: `Terrain left on 'auto' with an explicit trade route: derived from the route (${config.tradeRouteAccess || 'road'} → ${terrainType}). Pick a terrain override or 'random_trade' for a weighted terrain roll.`,
      }],
      downstreamEffects: [
        { target: 'resourcePool', effect: 'terrain-biased' },
      ],
    });
  }

  if (routePool) {
    recordTrace(ctx, {
      targetType: 'condition',
      targetId: `tradeRoute.${tradeRoute}`,
      step: 'resolveConfig',
      result: 'rolled',
      causes: [{
        source: `terrain.${resolvedTerrain || config.terrainOverride}`,
        reason: `Picked from coherence-safe pool: ${routePool.join(', ')}.`,
      }],
      downstreamEffects: [
        { target: 'economicViability', effect: 'trade-access input' },
      ],
    });
  }

  // An explicit isolated town+ is preserved. Record that authored tension so
  // the later isolation-support receipt is read as intentional rather than a
  // hidden generator accident.
  if (!routePool && tradeRoute === 'isolated' && townPlus) {
    recordTrace(ctx, {
      targetType: 'condition',
      targetId: 'tradeRoute.isolated',
      step: 'resolveConfig',
      result: 'selected',
      causes: [{
        source: 'config.tradeRouteAccess=isolated',
        reason: `Explicit isolation preserved for a ${tier}; the support model will certify its local foodshed, reserves, seasonal access, patronage, and any functional magic.`,
      }],
      downstreamEffects: [
        { target: 'isolationSupport', effect: 'requires certification' },
      ],
    });
  }

  if (config.monsterThreat === 'random_threat') {
    recordTrace(ctx, {
      targetType: 'threat',
      targetId: `monsterThreat.${threat}`,
      step: 'resolveConfig',
      result: 'rolled',
      causes: [{
        source: 'config.monsterThreat=random_threat',
        reason: 'Picked from frontier-weighted threat distribution.',
      }],
      downstreamEffects: [
        { target: 'defenseProfile', effect: 'threat-tier input' },
        // Only claim the floor when it actually bound — this used to assert
        // 'floored to 25' for every plagued roll, even when the user's
        // priorityMilitary was already ≥ 25 and nothing changed.
        ...(militaryFloor ? [{ target: 'priorityMilitary', effect: 'floored to 25' }] : []),
      ],
    });
  }

  // The plagued military floor (above) also fires on an EXPLICIT
  // monsterThreat choice ('plagued', or 'high' which normalizes to it) —
  // that path used to floor the user's priority silently. Same trace shape
  // as the rolled path; emitted only when the floor actually bound.
  if (config.monsterThreat !== 'random_threat' && militaryFloor) {
    recordTrace(ctx, {
      targetType: 'threat',
      targetId: `monsterThreat.${threat}`,
      step: 'resolveConfig',
      result: 'overridden',
      causes: [{
        source: `config.monsterThreat=${config.monsterThreat}`,
        reason: 'Explicit plagued-tier threat with priorityMilitary below 25. A settlement under that pressure cannot field less than a skeleton garrison.',
      }],
      downstreamEffects: [
        { target: 'priorityMilitary', effect: 'floored to 25' },
      ],
    });
  }

  if (config.culture === 'random_culture' || !config.culture) {
    recordTrace(ctx, {
      targetType: 'condition',
      targetId: `culture.${culture}`,
      step: 'resolveConfig',
      result: 'rolled',
      causes: [{
        source: config.culture ? `config.culture=${config.culture}` : 'config.culture=null',
        reason: 'Culture not pinned: picked from every culture of the catalog.',
      }],
      downstreamEffects: [
        { target: 'namePool',          effect: 'culture-scoped' },
        { target: 'institutionFlavor', effect: 'culture-scoped' },
      ],
    });
  }

  return {
    tier, population, tradeRoute, terrainType, resolvedTerrain,
    culture, culturalIdentity, generationContentProfile,
    magicLevel, threat, priorityMagicEffective,
    noMagic, townPlus, effectiveConfig,
    institutionToggles, categoryToggles, goodsToggles: forcesOfTheme(goodsToggles, generationContentProfile), servicesToggles,
  };
});

/**
 * THE THEME OUTRANKS A FORCED GOOD (MEND 1 (F6); the twenty-fifth chair's order of 2026-12-21): the Forge page offers only the
 * exports the chosen theme allows, and a force set under another theme, or by a stored config, is not carried past the theme.
 * The catalogue's goods alone: a good the maker wrote themselves is theirs. The bag itself is returned where nothing is refused.
 * @param {Record<string, any>} goodsToggles keyed `<tier>_good_<good>`
 * @param {ReturnType<typeof resolveGenerationContentProfile>} theme
 */
function forcesOfTheme(goodsToggles, theme) {
  const refused = Object.keys(goodsToggles).filter((key) => {
    const [tier, good] = key.split('_good_');
    return good && GOODS_MODIFIERS_BY_TIER[tier]?.[good] !== undefined && goodsToggles[key]?.force === true && !allowsGeneratedContent(theme, good);
  });
  if (!refused.length) return goodsToggles;
  return Object.fromEntries(Object.entries(goodsToggles).filter(([key]) => !refused.includes(key)));
}

/**
 * W2-FIX-DATA-2 item 4 (2026-11-13; the REVIEW-W2B cold list, rows 2, 17, 253, 268, 298): WHAT THE CONFIGURATION
 * ANSWERS when the culture is materialized. The roster does not exist yet, so of the atoms a culture line declares only
 * the TIER and the TERRAIN are answered here: a row is refused where one of its atoms is ANSWERED false by them (read by the
 * vocabulary's own reader, `factVocabulary.js :: atomHolds`). Walls, a market, a house, the water: unanswered here, so
 * never a refusal here; the print side reads them (the arrival scene's redraw honours the whole declaration). Draw-free.
 * @param {string} tier the resolved tier @param {string} terrain the terrain the record will print
 * @returns {{ refuses: (row: unknown) => boolean }}
 */
function knownAtResolve(tier, terrain) {
  const facts = { tier, terrain };
  return {
    refuses: (row) => {
      const d = declarationOf(row);
      return d.needs.some((a) => atomHolds(a, facts) === false) || d.excludes.some((a) => atomHolds(a, facts) === true);
    },
  };
}

// W2-FIX-DATA-6 (REVIEW-W2-FIX-DATA-34520a697 H1): written at the end of the file, as the lane's other imports are
// (historyGenerator.js, assembleInstitutions.js), so the three writes the prose census cites by line above
// (tradeRouteAccess, monsterThreat, terrainType) stay where it reads them. ES imports are hoisted.
import { atomHolds, declarationOf } from '../../domain/facts/factVocabulary.js';

// At the end of the file on purpose: other files cite this one by line.
/**
 * WHERE GREAT ROADS AND WATERS MEET, THERE IS A CITY: the ports, rivers and crossroads a land offers count once more
 * for a city and three times more for a metropolis. A land that offers none (the mountains) stays as it was, and the
 * route is still one draw.
 * @param {string[]} pool the routes the land offers @param {string} tier @returns {string[]}
 */
function hubsCountedAgain(pool, tier) { // HUB_ROUTES stands at the file's end
  const hubs = pool.filter(r => HUB_ROUTES.has(r));
  const times = tier === 'metropolis' ? 3 : tier === 'city' ? 1 : 0;
  return [...pool, ...Array.from({ length: times }, () => hubs).flat()];
}
import { CHOSEN_ONLY_CULTURES } from '../../data/cultureProfiles.js';

/**
 * A CULTURE LEFT TO CHANCE is any a maker may choose, each as often as another, in one draw. The two that came last take an equal part of
 * every older one's share, so a seed whose draw lies outside that part keeps the culture it had.
 * @param {number} u the draw, 0 to 1 @returns {string}
 */
export function cultureLeftToChance(u) {
  const slot = u * CULTURES.length;
  const part = (slot % 1) * (CULTURES.length + CHOSEN_ONLY_CULTURES.length) - CULTURES.length;
  return part < 0 ? CULTURES[Math.floor(slot)] : CHOSEN_ONLY_CULTURES[Math.floor(part)];
}

/** The routes that meet at a hub: where goods change hands on their way. */
const HUB_ROUTES = new Set(['port', 'river', 'crossroads']);
