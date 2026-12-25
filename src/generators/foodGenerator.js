/**
 * foodGenerator.js
 * Computes a structured foodSecurity object from settlement inputs.
 *
 * Inputs:  tier, institutions, config (includes _population, tradeRouteAccess,
 *          terrainType, nearbyResources, priorityMagic, magicExists, stressTypes,
 *          monsterThreat, priorityEconomy)
 *
 * Output:  foodSecurity object with label, ratio, source chains, storage,
 *          import dependency, magic supplement, prosperity modifier.
 *
 * This feeds into:
 *   - Prosperity calculation (floor/cap/bonus via prosperityMod)
 *   - Viability warnings (deficit/dependency flags)
 *   - Defense Disasters & Famine score (storageMonths × diversityScore)
 *   - Economics tab UI
 */

import { filterDeclared, lineText } from '../domain/facts/drawDeclared.js';
import { factsOf } from '../domain/facts/factsOf.js';
import { getActiveRng } from '../kernel/rngContext.js';
import { createPRNG } from '../kernel/prng.js';
import { migrationDirectionOfConfig } from '../domain/migrationDirection.js';
import { grainTakenOff } from '../domain/supply/goodsTownInputs.js';
import { FOOD_IMPORT_RATES, SIEGE_PRODUCTION_KEPT } from '../data/foodImportRates.js';
import { FOOD_SECURITY_BANDS, FOOD_SECURITY_CUTS, foodSecurityFlagsOf } from '../data/bandLadders.js';
import { foodKindsGapOf } from '../data/foodKindsTerm.js';
import { deriveFoodRecord, grownShareOf, hinterlandShareOf } from './economy/foodBalance.js';
import { deriveIsolationSupport, isolationFoodImportShareOf } from './isolationSupport.js';
import { CULTURE_PROFILES } from '../data/cultureProfiles.js';
import { composeFoodwaysLine } from '../domain/foodways.js';
import { POPULATION_RANGES } from '../data/constants.js';
import {
  hasTradeRouteConnection,
  isTradeRouteDisconnected,
  SEASONAL_ROUTE_FOOD_IMPORT_RATE,
} from '../domain/tradeRouteSemantics.js';
import { NO_FOOD_CHAINS_LINE, OWN_PLOTS_LINE, foodLandOf, stapleOfLand } from './foodLand.js'; import { firstGrainOf } from './stapleOf.js'; // STAPLE BUILD 13: on this line, so no cited line moves

// ── THE BASE NUMBERS (FOOD-2, chair ruling 2, 2026-11-03; fix shape E) ──────────────
// Per capita and per tier, so the arithmetic holds under any headcount scale. Every place
// is no longer one farm with four in ten in the fields: a household on ordinary land grows
// about its own need, the land moves that share (gently: a place is sized to what its land
// feeds), and towns and larger draw a NORMAL share of their need from a hinterland, which is
// supply, not a gap. The hidden "/1.3 storage buffer" on production is gone: what a place
// stores is its storageMonths, the stores term, and nothing else.
// The shares themselves live beside the record: foodBalance.js :: grownShareOf, hinterlandShareOf.
const PER_CAPITA_NEED   = 2;   // lbs/day per person

// The famine's months of drawing on the stores ("its second failed harvest season": a year since
// the first failure) and the world pulse's own drawdown rule it is drawn by, month by month
// (domain/worldPulse/foodStockpile.js :: STOCKPILE_TUNING: rationFloorPct, maxReleaseFraction,
// reserveTitheDeficitCap, reserveTitheFloorMonths — each pinned equal by
// tests/domain/crisisFactFindings.test.js; kept here so the generation bundle loads no pulse graph).
// Lane RUNG2-F13; see THE STORES A FAMINE LEAVES below.
export const FAMINE_MONTHS_RUN = 12;
/** The smallest value the one-decimal rounding prints (a drawn granary prints 0.1 months, never zero; ODQ §934.105). */
const SMALLEST_ONE_DECIMAL_MONTHS = 0.1;
export const FAMINE_DRAWDOWN = Object.freeze({
  rationFloorPct: 5,
  maxReleaseFraction: 0.5,
  reserveTitheDeficitCap: 25,
  reserveTitheFloorMonths: 1,
});

/**
 * The stores a famine leaves after `months` of the pulse's monthly drawdown: each month releases
 * the gap above the ration floor, at most half of what may be released (a mild gap spares the
 * one-month reserve), so a granary is drawn down and never emptied at a stroke.
 * @param {number} stored months in store before the famine @param {number} gapPct the famine's gap, %
 * @param {number} months @returns {number}
 */
export function famineStoresLeft(stored, gapPct, months) {
  const D = FAMINE_DRAWDOWN;
  let st = Math.max(0, stored);
  if (!(gapPct > D.rationFloorPct)) return st;
  for (let m = 0; m < months; m += 1) {
    const releasable = gapPct < D.reserveTitheDeficitCap ? Math.max(0, st - D.reserveTitheFloorMonths) : st;
    st -= Math.min((gapPct - D.rationFloorPct) / 100, releasable * D.maxReleaseFraction);
  }
  return st;
}

/**
 * THE WHOLE POUNDS THE WRITER PUBLISHES (STAPLE BUILD 4; N-11 point 7 (b) (i)): each figure rounded, and where the
 * place grows less than it needs the four add up to the need: the pounds uncovered are the true gap rounded, and
 * what rounding leaves over goes into the largest source (production, then imports, then magic, on a tie). Pure.
 * @param {number} need @param {number} production @param {number} imported @param {number} magic
 * @param {number} uncovered the true gap, in pounds
 * @returns {{ need: number, production: number, imported: number, magic: number, uncovered: number }}
 */
export function wholePoundsOf(need, production, imported, magic, uncovered) {
  const lb = { need: Math.round(need), production: Math.round(production), imported: Math.round(imported), magic: Math.round(magic), uncovered: Math.round(uncovered) };
  if (!(production < need)) return lb;
  const left = lb.need - lb.uncovered - lb.production - lb.imported - lb.magic;
  const largest = production >= imported && production >= magic ? 'production' : imported >= magic ? 'imported' : 'magic';
  lb[largest] += left;
  return lb;
}

// `foodLandOf` and the four custom-content food constants live in the leaf `./foodLand.js` (GREEN-TIP,
// 2026-11-10): isolationSupport.js reads the same figure, and importing it from this file closed the
// foodGenerator <-> isolationSupport import cycle (46459cb16). Re-exported so every caller keeps its import.
export { foodLandOf } from './foodLand.js';

export function generateFoodSecurity(tier, institutions, config, storesShare = 1, cultureKeys = undefined, stapleWithheld = undefined) { // STAPLE BUILD 8, K9: `stapleWithheld`, the rows the staple withheld (in `institutions`, the roster as drawn), read by the foodways sentence alone; // STAPLE BUILD 5, U5's second cut: `cultureKeys`, a blend's two culture keys (`culturalIdentity.sourceKeys`), read by the staple's mix alone
  // Native catalog names remain a compatibility vocabulary for old saves.
  // Current custom names are presentation-only and must not impersonate a
  // granary, mill, market, magical transit node, or religious food anchor.
  // Their registered `foodImpact` declarations enter once through the tally
  // in foodLandOf instead.
  const route         = config.tradeRouteAccess || 'road';
  const terrain       = config.terrainType || 'plains';
  const _threat        = config.monsterThreat || 'heartland';
  const stresses      = config.stressTypes || (config.stressType ? [config.stressType] : []);
  const priorityMagic = config.priorityMagic ?? 0;
  const magicExists   = config.magicExists !== false;
  const population    = config._population || tierDefaultPop(tier);

  // HOW MUCH THE LAND GROWS: one source — the flags, the food sources and the land's capacity are read by
  // foodLandOf above, which the isolation-support receipt reads too (FIX-FOOD-ISOLATION second seat).
  const {
    instNames, hasInst,
    hasMill, hasGranary, hasCityGranary, hasStateGranary,
    hasMarket, hasDruid, hasDivine, hasArcane,
    foodSources, preservedSources, worksOwnLand,
    effectiveAgri, customFoodImpact, customProducerCapacityBonus, customConsumerNeedBonus,
  } = foodLandOf(tier, institutions, config, route);

  // ── Magical transport check (used in chains AND importCoverageRate) ────────
  // Circles and airships are NOT interchangeable: a teleportation circle is
  // point-to-point and a blockade cannot touch it; an airship must fly over
  // the besieger and lands a fraction of its open-sky throughput.
  const hasTeleportCircle = instNames.some(n =>
    n.includes('teleportation') || n.includes('planar') || n.includes('extradimensional')
  );
  const hasAirshipDock = instNames.some(n => n.includes('airship'));
  const hasTeleport = hasTeleportCircle || hasAirshipDock;

  // ── Source chain diversity ────────────────────────────────────────────────
  // Each independent chain is a fallback when others fail.
  // ⛔ ONE FOOD-SOURCE COUNT (WIRING-W0 cause 4b, the chair's R-W7 (c), 2026-11-07). The chains are the food
  // sources' own TYPES (FOOD-3's `foodSources` is the one truth): grain and the mill are one type, grain; herds,
  // fish and game are one each. They were judged by looser tests of their own (any granary, bakery or brewery
  // made a grain chain; a butcher or a tannery a herd chain; an orchard a hunting chain) and counted "Trade &
  // imports" as a source, so the count disagreed with the record's sources on every one of the golden 525. Trade
  // is the import share (`importPct`), never a source of the place's own; its key stays, false, so the shape holds.
  const chains = {
    'Grain & agriculture': foodSources.includes('grain') || foodSources.includes('mill'),
    'Pastoral & livestock': foodSources.includes('livestock'),
    'Fishing & water':      foodSources.includes('fish'),
    'Hunting & foraging':   foodSources.includes('game'),
    'Trade & imports':      false,
  };
  const activeChains      = Object.entries(chains).filter(([,v])=>v).map(([k])=>k);
  const activeChainsCount = activeChains.length;
  const diversityScore    = Math.min(1, activeChainsCount / 3); // 0–1 normalized

  // ── Storage buffer (months of food security) ──────────────────────────────
  const baseStorage = hasStateGranary ? (tier === 'metropolis' ? 12 : 8)
                    : hasCityGranary  ? (tier === 'city' ? 7 : 5)
                    : hasGranary      ? (tier === 'town' ? 5 : tier === 'village' ? 3.5 : 2.5)
                    // 2026-11-04 (T2, the soak 1000 dry run §4, adopted by the chair): a village with no
                    // granary stored 1.0 month to a hamlet's 1.5 (village median 1.3 vs hamlet 1.5 over
                    // 1,000 places; 0 of 167 villages had a granary), so a village now takes the
                    // thorp/hamlet value.
                    : (['thorp','hamlet','village'].includes(tier) ? 1.5 : 1.0);
  // Mill extends storage — flour lasts longer than grain
  // What the granary holds in a good year; an ACTIVE famine has been drawing on it (below).
  // COHERENCE-UPKEEP (the chair's ruling 6 of 2026-11-12): what is laid by is bought, so the full
  // granary keeps `storesShare` of its months — `boughtShare('stores', keepOf(prosperity))`,
  // handed in by the economy's second call AFTER prosperity (economicState.js); 1 when absent. The
  // first call (the one prosperity reads) lays by in full, and prosperity reads no months.
  const storageMonthsFull = Math.round(((hasMill ? baseStorage * 1.25 : baseStorage) + Math.min(3, preservedSources) / 4) * (Number.isFinite(storesShare) ? storesShare : 1) * 10) / 10;

  // ── Import dependency ─────────────────────────────────────────────────────
  // How much of caloric needs can the settlement import, and does it need to?
  // Isolated settlements still receive a trickle through minor routes and
  // sanctioned caravans (0.05); magical transport raises the ceiling to its
  // capped, expensive rate. This nonzero dependency is what lets a siege
  // bite an isolated settlement's granary at tick time (foodStockpile).
  const _isolatedImportCapacity =
    hasTeleport && magicExists
      ? FOOD_IMPORT_RATES.teleport
      : 0.05;
  const _noRouteImportCapacity =
    hasTeleport && magicExists
      ? FOOD_IMPORT_RATES.teleport
      : 0;
  const importCapacity = {
    isolated: _isolatedImportCapacity,
    none: _noRouteImportCapacity,
    road: 0.20,
    river: 0.28,
    crossroads: 0.42,
    port: 0.58,
  }[route] ?? 0;
  const tierImportNeed = hinterlandShareOf(tier); // the hinterland share, one table (FOOD-2)
  // The advance loop's import dial (foodLedger.importDependency: what the trade channel can carry when the
  // world pulse runs), never a share a sentence prints: the ONE import share is `importPct` below (WIRING-W0).
  // A maker who takes grain off the imports has nothing of it brought in: no carts from the country around, no channel, in calm times or in a crisis.
  const grainOff = grainTakenOff(config);
  const importDependency = grainOff ? 0 : Math.min(importCapacity, tierImportNeed + (hasMarket ? 0.04 : 0));

  // ── Magic food supplement ─────────────────────────────────────────────────
  // Tier-scaled: negligible at thorp/hamlet, meaningful at town+, significant at metro
  const magicActive    = magicExists && priorityMagic > 25;
  const magicTierScale = { thorp:0, hamlet:0, village:0.12, town:0.28, city:0.52, metropolis:0.78 }[tier] ?? 0;
  const magicInstMult  = hasDruid ? 1.5 : hasDivine ? 1.1 : hasArcane ? 0.8 : 0.4;
  const magicSupplement = magicActive
    ? Math.min(0.35, Math.max(0, (priorityMagic - 25) / 75) * magicTierScale * magicInstMult)
    : 0;
  // magicSupplement: 0 → 0.35 fraction of food pressure relieved by magic

  // Stress modifiers
  const stressFamine  = stresses.includes('famine');
  const stressSiege   = stresses.includes('under_siege');
  const stressPlague  = stresses.includes('plague_onset');
  const stressOccupied= stresses.includes('occupied');
  let productionMult  = 1;
  let consumptionMult = 1;
  let effectiveRoute  = route;
  // FOOD-3: the famine fails ONE source — the largest, chosen with zero draws — as deep as that
  // source's share of the harvest: a single-source place (or one with none) still loses 65%,
  // two sources lose a half, three a third. The record names it (failedSource).
  const failedSource = stressFamine ? (foodSources[0] ?? null) : null;
  const famineKeeps = foodSources.length >= 2 ? 1 - 1 / foodSources.length : 7 / 20;
  if (stressFamine)   { productionMult  *= famineKeeps; }
  if (stressSiege)    { productionMult  *= SIEGE_PRODUCTION_KEPT; effectiveRoute = 'isolated'; }
  if (stressPlague)   { productionMult  *= 0.75; }
  if (stressOccupied) { consumptionMult *= 1.20; }
  // [generators-domain-1] second-wave stress types whose viabilityNote implies a food
  // impact: wartime conscription thins the agricultural workforce; a slave_revolt disrupts
  // labour-dependent production; mass_migration stresses the food balance (immigration →
  // more mouths). Defense scores stay coupled to these types via the priorityHelpers
  // effective-score multipliers, so there is deliberately NO inline defense penalty (it
  // would double-count). Golden-shifting (G2).
  if (stresses.includes('wartime'))        { productionMult  *= 0.85; }
  if (stresses.includes('slave_revolt'))   { productionMult  *= 0.80; }
  if (stresses.includes('monster_pressure')) { productionMult *= 0.85; } // raids keep people from the outlying ground, as a war does
  // WIRING-W0 (R-W7 e): more mouths only where the record declares ARRIVALS (domain/migrationDirection.js).
  if (stresses.includes('mass_migration') && migrationDirectionOfConfig(config) !== 'departures') { consumptionMult *= 1.15; }

  const baseDailyNeed = population * PER_CAPITA_NEED;
  const dailyNeed = (
    baseDailyNeed * consumptionMult
    + baseDailyNeed * customConsumerNeedBonus
  );
  // Seeded crop-fortune variance (±8%): the SAME config yields a slightly
  // different harvest per seed — good years vs lean years — so re-rolling a
  // settlement varies its food resilience instead of producing an identical
  // number. Forked into an ISOLATED sub-stream so it never perturbs other
  // economy consumers' RNG; deterministic per seed; a flat 1.0 (no jitter) when
  // no seeded RNG is active (non-pipeline callers stay deterministic).
  // One harvest luck a seed: the food record and every later reading of it draw the same luck, on the stream the birth drew it from.
  const _cropRng = config._fortuneSeed != null ? createPRNG(String(config._fortuneSeed)).fork('generateEconomy').fork('food.cropFortune') : getActiveRng()?.fork?.('food.cropFortune') || null;
  const cropFortune = _cropRng ? 1 + (_cropRng.random() * 2 - 1) * 0.08 : 1;
  // What the place grows itself: the share of its own need its fields cover, on the part of
  // its need it feeds itself. The hinterland's share (none for a hamlet, half for a
  // metropolis) is grown by the countryside around it and arrives as ordinary supply below.
  const hinterlandShare = hinterlandShareOf(tier);
  const dailyProduction = baseDailyNeed * (1 - hinterlandShare) * grownShareOf(effectiveAgri)
                          * productionMult * cropFortune;
  const rawSurplus      = dailyProduction - dailyNeed;
  const rawDeficit      = Math.max(0, -rawSurplus);
  // The hinterland's carts: the same harvest (season and stresses alike), cut off by a siege.
  const hinterlandSupply = stressSiege ? 0
    : Math.min(rawDeficit, baseDailyNeed * hinterlandShare * productionMult * cropFortune);
  // Magic trade bypass: isolated settlements with magical transport get import
  // coverage below road level (0.35) — real but expensive, rationed to what is
  // necessary. The channel has its own supply chain: without an arcane
  // maintainer on the roster, throughput halves. Under siege a teleportation
  // circle is untouchable (blockades cannot interdict point-to-point transit);
  // an airship-only settlement runs the blockade at half its magical rate; and
  // the minor-route trickle (sanctioned caravans, pilgrimage traffic, protected
  // convoys) that every isolated town+ otherwise receives is severed entirely.
  // Rates come from the shared channel ladder (data/foodImportRates.js).
  const disconnectedRoute = isTradeRouteDisconnected(effectiveRoute);
  const hasMagicTradeImport =
    disconnectedRoute
    && hasTeleport
    && config.magicExists !== false;
  const _hasArcaneMaintainer = hasArcane || hasInst('alchemist', 'academy');
  const _maintainerMult = _hasArcaneMaintainer ? 1 : 0.5;
  const _magicTradeRate = !hasMagicTradeImport ? 0
    : hasTeleportCircle ? FOOD_IMPORT_RATES.teleport
    : (stressSiege ? FOOD_IMPORT_RATES.airshipBesieged : FOOD_IMPORT_RATES.airship); // airship-only: impaired blockade-running under siege
  const _minorRouteRate = (route === 'isolated' && !stressSiege)
    ? (['town','city','metropolis'].includes(tier) ? FOOD_IMPORT_RATES.minorRoutes
      : tier === 'village' ? FOOD_IMPORT_RATES.minorRoutesVillage : 0)
    : 0;
  // Terrain-aware import coverage: mountain/desert settlements structurally
  // depend on food imports — they import more efficiently (specialized trade infrastructure)
  const _isLowAgriTerrain = ['mountain','desert','hills'].includes(config.terrainType || '');
  const _terrainImportBoost =
    _isLowAgriTerrain && hasTradeRouteConnection(effectiveRoute)
      ? 0.15
      : 0;
  // The mountain_pass rung is the annualized seasonal rate and takes no terrain
  // boost: for a pass town the binding constraint is the winter closure, not
  // the efficiency of its trade infrastructure, and the pass IS that
  // infrastructure. Below road, above the isolated trickle.
  const importCoverageRate = disconnectedRoute
                           ? Math.max(_magicTradeRate * _maintainerMult, _minorRouteRate)
                           : effectiveRoute === 'port'       ? 0.70
                           : effectiveRoute === 'crossroads' ? 0.60
                           : effectiveRoute === 'river'      ? 0.50
                           : effectiveRoute === 'road'
                             ? (0.35 + _terrainImportBoost)
                             : effectiveRoute === 'mountain_pass'
                               ? SEASONAL_ROUTE_FOOD_IMPORT_RATE
                               : 0;
  // Ordinary supply: the hinterland first, then the trade channel carries its share of what
  // remains. Both are imports to the dossier ("+ N imported"); the record keeps them apart.
  const channelGap      = rawDeficit - hinterlandSupply;
  // ⛔ AN ISOLATED PLACE IS FED FROM OUTSIDE ONLY AS FAR AS ITS SUPPORT RECEIPT CARRIES (FIX-FOOD-ISOLATION,
  // the chair's ruling, 2026-11-07). The isolation-support receipt is THE supply-capacity fact for an isolated
  // route: the carts and channel above are bounded by the share of need its import-bearing paths carry
  // (isolationSupport.js :: isolationFoodImportShareOf), the receipt derived from the same roster, route and
  // resources, zero draws. Unbounded, they read 20–50% "imported" on towns the receipt calls untenable (the
  // hinterland's carts the receipt does not credit), and the band read Secure.
  const isolationImportShare = isolationFoodImportShareOf(
    deriveIsolationSupport({ tier, tradeRoute: route, institutions, config }),
  );
  const ordinarySupply  = hinterlandSupply + (channelGap > 0 ? channelGap * importCoverageRate : 0);
  const wouldCome       = isolationImportShare === null
    ? ordinarySupply
    : Math.min(ordinarySupply, dailyNeed * isolationImportShare);
  const importCoverage  = grainOff ? 0 : wouldCome;

  // Magic food offset
  let magicOffset = 0;
  const remaining = rawDeficit - importCoverage;
  if (magicActive && remaining > 0) {
    if (hasDruid  && priorityMagic >= 30) magicOffset = Math.max(magicOffset, remaining * 0.65);
    else if (hasDivine && config.priorityReligion >= 55) magicOffset = Math.max(magicOffset, remaining * 0.40);
    else if (hasArcane && priorityMagic >= 50)          magicOffset = Math.max(magicOffset, remaining * 0.30);
  }

  const deficit       = Math.max(0, rawDeficit - importCoverage - magicOffset);
  // ⛔ THE SHARE IS THE SHARE OF THE POUNDS PUBLISHED (LANDING-7 lane H, STOP-1, 2026-11-06). The
  // card publishes `deficit` and `dailyNeed` as integer pounds, so its per cent is what THOSE pounds
  // are of THAT need, never the unrounded gap's share carried beside them: carried, a gap of a third
  // of a pound on a 32 lb thorp published 0 lb beside 1% (17 golden thorps), the sign broken at the
  // single writer itself, and no view of it could hold both laws. The band, the flags, the
  // prosperity modifier and the food record all read this one figure. No floor.
  const deficitPct    = Math.round(dailyNeed) > 0 ? Math.round(deficit) / Math.round(dailyNeed) * 100 : 0;
  const surplusPct    = dailyNeed > 0 ? Math.max(0, rawSurplus / dailyNeed * 100) : 0;
  // ⛔ THE ONE HOME OF THE FOOD SHARE (STAPLE BUILD 4; the nineteenth chair's N-11 point 7 (b)). The writer publishes
  // whole pounds that add up (the need, each source, and the pounds uncovered, which are its true gap rounded; what
  // rounding leaves over goes into the largest source, never into the uncovered row), and makes the share ONCE from
  // them, at least one where a whole pound is uncovered. The record stores it; the food view prints it and the summary
  // is handed it (they made it again, three makers in 87 of 1,245 places). The band, the flags, the prosperity modifier
  // and the famine's stores still read `deficitPct` above, as they did.
  const pounds   = wholePoundsOf(dailyNeed, dailyProduction, importCoverage, magicOffset, deficit);
  const gapShare = pounds.uncovered > 0 ? Math.max(1, Math.round(pounds.uncovered / pounds.need * 100)) : 0;

  // ── THE STORES A FAMINE LEAVES (lane RUNG2-F13, 2026-11-04; the chair's ruling on rung 2 §3c,
  // soak1k-3605: "Food Deficit — Active Famine. Stores: a granary, 15 months of grain.") ──────
  // A famine reads the stores. The famine's own record says how long it has run: "its second
  // failed harvest season" (stressNarrative.js :: famine), so the stores have been drawn on since
  // the first failure, FAMINE_MONTHS_RUN months, by the world pulse's own monthly drawdown
  // (famineStoresLeft). What is printed is what is in hand. Zero draws; outside a famine the full
  // granary (storageMonthsFull) is untouched.
  // A town worked again whose famine already ran holds what its record says is left (`_storesHeld`, options.held): only a famine that begins is
  // drawn for its year.
  const storageMonths = stressFamine && Number.isFinite(config._storesHeld) ? config._storesHeld : stressFamine
    ? Math.max(SMALLEST_ONE_DECIMAL_MONTHS, Math.round(famineStoresLeft(storageMonthsFull, deficitPct, FAMINE_MONTHS_RUN) * 10) / 10)
    : storageMonthsFull;

  // Normalized food ratio — 1.0 = exactly adequate
  const localRatio    = dailyProduction / Math.max(1, dailyNeed);
  const importedRatio = importCoverage / Math.max(1, dailyNeed);
  const magicRatio    = magicOffset / Math.max(1, dailyNeed);
  const foodRatio     = Math.min(2.0, localRatio + importedRatio + magicRatio);

  // ── Food security label: read from the food record's band, below (STAPLE BUILD 2, unit U4: the band reads the
  // gap and the staple's shortfall, so the label, the flags and the record are cut from one number) ──────

  // ── Prosperity modifier ───────────────────────────────────────────────────
  // Food security floors or caps prosperity before other modifiers apply
  // Magic-trade isolated settlements can import food at extraordinary cost — soften caps to penalties
  // Terrain-structural deficits: mountain/desert settlements import food by economic design.
  // A mountain mining town or desert caravan hub with road trade access is NOT in crisis
  // just because it can't grow grain locally. Treat as structural dependency, not crisis cap.
  const _terrainStructural = (terrain === 'mountain' || terrain === 'desert' || terrain === 'hills')
    && hasTradeRouteConnection(effectiveRoute);
  const hasAnyGranary = hasGranary || hasCityGranary || hasStateGranary;
  const prosperityMod = foodProsperityModOf({
    stressFamine, deficitPct, surplusPct, activeChainsCount,
    terrainStructural: _terrainStructural, magicMitigated: hasMagicTradeImport, hasGranary: hasAnyGranary,
  });

  // ── Descriptive narrative ─────────────────────────────────────────────────
  const diversityNote = activeChainsCount >= 4 ? 'highly diversified diet'
                      : activeChainsCount === 3 ? 'three food source types'
                      : activeChainsCount === 2 ? 'two food source types'
                      : activeChainsCount === 1 ? 'single food source'
                      : worksOwnLand ? OWN_PLOTS_LINE : NO_FOOD_CHAINS_LINE; // COHERENCE-AGREE-3 (Part B (i)): its own plots

  const storageNote = storageMonths >= 8 ? `${storageMonths} months strategic reserve`
                    : storageMonths >= 4 ? `${storageMonths} months buffer`
                    : storageMonths >= 2 ? 'seasonal buffer only'
                    : 'minimal storage: vulnerable to disruption';

  const magicNote = magicSupplement > 0.2 ? 'Significant magical food supplement'
                  : magicSupplement > 0.1 ? 'Modest magical food supplement'
                  : magicSupplement > 0 ? 'Trace magical food contribution'
                  : null;

  // ⛔ ONE IMPORT SHARE (WIRING-W0 cause 4a, the chair's R-W7 (c), 2026-11-07). `importPct` is the writer: the
  // share of the PUBLISHED need that the PUBLISHED ordinary supply carries (the hinterland's carts and the trade
  // channel, `importCoverage`), the same pounds the food record's grown and magic shares are of; the record's
  // `normalImportPct` reads it. It was `importDependency` x 100, a route-capacity figure that disagreed with the
  // record's share on 415 of the golden 525 (a thorp at 0% beside its record's 7%; a town 20% "imported" while
  // growing a surplus).
  const importPct = pounds.need > 0 ? Math.round(Math.max(0, pounds.imported) / pounds.need * 100) : 0;
  const importNote = importPct >= 40 ? `${importPct}% import-dependent: trade disruption = immediate crisis`
                   : importPct >= 20 ? `${importPct}% imported: meaningful external dependency`
                   : importPct >= 5  ? `${importPct}% supplemented by imports`
                   : null;

  // ── THE FOOD RECORD (FOOD-1): derived once, here, from the numbers just published ──
  // THE MAGIC SHARE IS THE SHARE OF THE POUNDS PUBLISHED (RECORD-MEASURE-3 row 4, the chair's ruling R4, candidate c4a),
  // as the gap's is (deficitPct above): the record is handed the rounded `magicOffset` this writer publishes, so 0.4 lb
  // of a 32 lb need, published as 0 lb, is no longer a 1 % share "provided by spell or by prayer" beside a reliance of none.
  const staple = stapleOfLand(tier, institutions, config, route, importPct, effectiveRoute, cultureKeys); // STAPLE BUILD 13: read once, before the foodways line, which names its first grain (THE STAPLE, below)
  // the sources less the rows the staple withheld: a mill that does not stand feeds nobody
  const standing = stapleWithheld?.length ? foodLandOf(tier, institutions.filter((row) => !stapleWithheld.includes(row)), config, route).foodSources : foodSources;
  const liveSources = foodSources.filter((source) => standing.includes(source));
  const foodRecord = deriveFoodRecord({
    dailyNeed: pounds.need, dailyProduction: pounds.production,
    importCoverage: pounds.imported, normalImportPct: importPct, magicOffset: pounds.magic, deficitPct, gapPct: gapShare, surplusPct, stressFamine, storageMonths,
    hasGranary: hasAnyGranary,
    foodSources: foodSources.includes('grain') ? foodSources : liveSources, // as drawn beside grain (the mill grinds it, one source); without grain a withheld mill is none
    failedSource,
    famineCutPct: stressFamine ? Math.round((1 - famineKeeps) * 100) : 0,
    foodwaysLine: composeFoodwaysLine({
      sources: sourcesAFamineLeaves(liveSources, failedSource), // STAPLE BUILD 8, K9 (N-33 point 2 (i)): THE PRINTED SENTENCE NAMES NO WITHHELD HOUSE, composed from the sources less the withheld rows'; UPKEEP-16 (n): the table does not rest on the source the famine failed
      cultureLines: cultureFoodwaysOf(config.cultureProfileKey, { tier, population, institutions, config }), // UPKEEP-9: a declared row is kept only where it holds
      identity: `${tier}|${population}|${terrain}|${route}|${config.cultureProfileKey || ''}`,
      market: hasMarket, // COHERENCE-AGREE-3 (F6): the market home (facts/market.js), read by foodLandOf
      firstGrain: firstGrainOf(staple.mix), // STAPLE BUILD 13 (N-106 point 5 (b)): THE TABLE NAMES NO GRAIN BUT THE ONE THE TOWN EATS FIRST
    }),
    // THE STAPLE (STAPLE BUILD 1, unit U2): the one reader's output, from this writer's own land read (foodLand.js ::
    // stapleOfLand, which the roster step asks too). No import list is handed to it: the lists this writer could see
    // are the stage lists the chains (which read this record) replace, so bought kinds here are a town's hinterland
    // share alone. Trade buys by the route a siege leaves (`effectiveRoute`, isolated under a siege), as the hinterland's
    // carts read it: under a siege nothing is bought by route (E-158 point 4 (a)).
    staple,
  });
  // THE KINDS TERM (STAPLE BUILD 2, unit U4; E-143 point 5 (C)): a place short of the kinds of food its size expects
  // has its band read 5 points of gap lower for each kind it lacks (data/foodKindsTerm.js :: foodKindsGapOf). The label
  // and the flags read the record's band; the pounds and `deficitPct` stand.
  const bandGapPct = deficitPct + foodKindsGapOf(foodRecord.staple);
  const { label, color, bg } = FOOD_SECURITY_BANDS[foodRecord.band];

  return {
    label, color, bg,

    // Core metrics
    foodRatio:       Math.round(foodRatio * 100) / 100,
    deficitPct:      gapShare, // the one share (N-11 point 7 (b)), as the record stores it
    surplusPct:      Math.round(surplusPct),
    dailyNeed:       pounds.need,
    dailyProduction: pounds.production,

    // ── The gap and how it is carried, in lb/day ──────────────────────────────
    // The viability foodBalance (generators/economy/foodBalance.js) is a VIEW of
    // this record, and it used to RECONSTRUCT this split from the rounded
    // deficitPct plus a rate ladder of its own. Two spellings of one split drift,
    // and this one had drifted on two axes: that ladder never took the low-agri
    // terrain boost applied at the importCoverageRate above, and its import gate
    // asked whether the VIEW'S OWN superseded local model saw a gap — so on a
    // connected route whose local model read a surplus, the whole covered portion
    // was credited to magic and the import channel vanished from the dossier.
    // The writer publishes its own split instead of being guessed at.
    // N-11 point 7 (b) (i): the published pounds add up: need = production + imports + magic + deficit, where the place
    // grows less than it needs, and the raw deficit is the need less the production.
    rawDeficit:      Math.max(0, pounds.need - pounds.production),
    importCoverage:  pounds.imported,
    // What came in before the maker took grain off the imports: the account of goods asks how far flour and bread came then (supply/goodsAccount.js).
    ...(grainOff ? { importCut: Math.round(wouldCome) } : {}),
    magicOffset:     pounds.magic,
    deficit:         pounds.uncovered,
    // The multiplier dailyProduction was actually computed with: terrain capacity
    // + the resource/institution bonus + any registered custom producers, capped
    // at 2.0. NOT geographyData's agricultureCapacity, which the view reported
    // beside a production figure that number does not explain (TERRAIN_AGRI above
    // and TERRAIN_DATA.agricultureCapacity are different tables — plains 1.0 vs
    // 1.5, riverside 0.9 vs 1.3, hills 0.6 vs 0.9).
    effectiveAgriculture: effectiveAgri,

    // Source chains
    chains,
    activeChains,
    activeChainsCount,
    diversityNote,

    // Storage
    storageMonths,
    storageNote,

    // Import dependency
    importPct,
    importDependency,
    importNote,
    // Which magical channel (if any) carries isolated/besieged imports —
    // 'teleport' is blockade-proof, 'airship' runs blockades impaired.
    magicTradeChannel: hasMagicTradeImport ? (hasTeleportCircle ? 'teleport' : 'airship') : null,

    // Magic
    magicSupplement: Math.round(magicSupplement * 100),  // as % of pressure
    magicNote,

    // Stress flags
    ...foodSecurityFlagsOf(stressFamine, bandGapPct, surplusPct),
    hasFamine:        stressFamine,
    hasSiege:         stressSiege,

    // Prosperity modifier to apply before base calculation
    prosperityMod,

    // The one answer every food sentence reads (foodBalance.js :: deriveFoodRecord).
    foodRecord,

    // For defense Disasters & Famine score
    resilienceScore: Math.round(
      (storageMonths / 12 * 35)          // storage weight
      + (diversityScore * 30)             // diversity weight
      + (importDependency < 0.2 ? 15 : importDependency < 0.4 ? 8 : 0) // low dependency bonus
      + (deficitPct < 5 ? 20 : deficitPct < 20 ? 10 : 0)               // adequacy bonus
    ),

    // Explain the bounded authored contribution without changing the shape of
    // vanilla settlements. Counts identify what activated; the two normalized
    // values expose the exact modifier the canonical writer applied.
    ...(customFoodImpact.producers > 0 || customFoodImpact.consumers > 0 ? {
      customFoodImpact: {
        producers: customFoodImpact.producers,
        consumers: customFoodImpact.consumers,
        agricultureCapacityBonus: customProducerCapacityBonus,
        dailyNeedBonusPct: Math.round(customConsumerNeedBonus * 100),
      },
    } : {}),
  };
}

/**
 * THE PROSPERITY MODIFIER FOOD IMPOSES, cut at the band's own points (FOOD-1: one set of
 * cut-offs; this ladder was a private 8 / 20 / 40).
 * @param {{ stressFamine: boolean, deficitPct: number, surplusPct: number, activeChainsCount: number,
 *   terrainStructural: boolean, magicMitigated: boolean, hasGranary: boolean }} f
 * @returns {{ type: 'cap'|'penalty'|'bonus', value: number, reason: string } | null}
 */
export function foodProsperityModOf(f) {
  if (f.stressFamine) {
    return { type: 'cap', value: 0, reason: 'Active famine: food production collapsed, prosperity cannot exceed Struggling' };
  }
  if (f.deficitPct > FOOD_SECURITY_CUTS.deficit) {
    // Mountain/desert: severe deficit is normal — penalty not hard cap, imports cover it
    if (f.terrainStructural) return { type: 'penalty', value: -1, reason: 'Terrain requires significant food imports: structural dependency, not crisis' };
    if (f.magicMitigated) return { type: 'cap', value: 2, reason: 'Severe food deficit mitigated by magical imports: prosperity capped at Moderate' };
    return { type: 'cap', value: 1, reason: 'Severe structural food deficit caps prosperity at Poor' };
  }
  if (f.deficitPct > FOOD_SECURITY_CUTS.importDependent) {
    // Structural import is priced into the economy for these terrains: no modifier.
    if (f.terrainStructural) return null;
    if (f.magicMitigated) return { type: 'penalty', value: -1, reason: 'Food imports via magical infrastructure are reliable but costly' };
    return { type: 'cap', value: 1, reason: 'Food deficit caps prosperity at Poor' };
  }
  if (f.deficitPct > FOOD_SECURITY_CUTS.pressured) {
    return { type: 'penalty', value: -1, reason: 'Food pressure reduces prosperity by one level' };
  }
  if (f.surplusPct > FOOD_SECURITY_CUTS.surplus && f.activeChainsCount >= 3 && f.hasGranary) {
    return { type: 'bonus', value: 0.4, reason: 'Agricultural surplus with reserves provides modest prosperity bonus' };
  }
  return null;
}

/**
 * THE CULTURE'S FOODWAYS LINES, READ WHERE THE LINE IS CHOSEN (UPKEEP-9, step 2(a)): a declared row (`{ text, needs }`,
 * cultureProfiles.js) is kept only where the place makes its declaration true (`filterDeclared`, the one reading of a
 * declaration), then gives back its text; the composer picks among what is left, as it did. It used to hand every row's
 * bare text on (`textOf`), so "… support dense populations." (`population: ≥ middling`) printed in thorps, hamlets
 * and villages. Pure: no draw.
 * @param {unknown} key the culture profile's key @param {object} record the fields the facts read (tier, population,
 *   roster, config) @returns {string[] | null}
 */
function cultureFoodwaysOf(key, record) {
  const rows = CULTURE_PROFILES[/** @type {keyof typeof CULTURE_PROFILES} */ (key)]?.foodways;
  if (!rows) return null;
  return filterDeclared([...rows], { facts: () => factsOf(record), poolId: `cultureProfiles:${String(key)}.foodways`, surface: 'economy', drawKind: 'A' })
    .map((row) => String(lineText(row)));
}

/** The middle of the tier's band in the one population table (constants.js :: POPULATION_RANGES). */
function tierDefaultPop(tier) {
  const range = POPULATION_RANGES[/** @type {keyof typeof POPULATION_RANGES} */ (tier)];
  return range ? Math.round((range.min + range.max) / 2) : POPULATION_RANGES.village.min;
}

/**
 * THE SOURCES A FAMINE LEAVES THE TABLE (UPKEEP-16; the chair's ruling (n) of 2026-11-14): the stored foodways line is
 * composed from the place's own sources, and under a famine it was handed the very source the famine failed, so a
 * famine town's table "rested on" the harvest that had failed (66 of the capacity reader's 972). The composer is
 * handed the sources less the failed one; grain and the mill fail together (the mill grinds the grain). A famine that
 * fails a place's only source leaves none, and the composer's own no-source sentence speaks. Pure; no draw.
 * @param {ReadonlyArray<string>} sources the food record's sources @param {string | null} failed its `failedSource`
 * @returns {string[]}
 */
function sourcesAFamineLeaves(sources, failed) {
  if (!failed) return [...sources];
  const lost = failed === 'grain' || failed === 'mill' ? ['grain', 'mill'] : [failed];
  return sources.filter((s) => !lost.includes(s));
}
