/**
 * narrativeGenerator.js
 * Arrival scenes, pressure sentences, settlement summaries, and coherence notes.
 *
 * Exports consumed by the settlement generation pipeline:
 *  - generateSettlementReason  — why the settlement exists (trade/founding reason)
 *  - generatePressureSentence  — one-liner describing the current political pressure
 *  - generateArrivalScene      — vivid first-impression paragraph for DMs
 *  - generateCoherence         — cross-tab contradiction notes
 *
 * Internal helpers used only within this file:
 *  - STRESS_DESCS              — per-stress-type arrival vignettes (exported for UI)
 *  - genSettSummary            — structured summary of key settlement facts
 *  - genArrivalDetail          — full founding + arrival context object
 *  - genPressureDetail         — structured pressure context object
 *  - genCoherence              — coherence note array
 *  - getSettReason             — safety label → flavour sentence
 *  - generateSiegeCapability   — history → tension string
 *
 * Shared with the history REROLL path, so they live in ./narrative/historyCoherence.js
 * rather than here (see that module's header):
 *  - buildStressProfile        — history-pattern → character string
 *  - historySiegeNarrative     — the stored-form siege sentence
 */

import { bornNameOf } from '../data/basePowerNames.js'; // POWER LAW 5: a base power's new name reads as its old name
import { textOf } from '../domain/facts/textOf.js';
import { defenseWordsFindings } from '../domain/coherence/defenseWordsFindings.js'; import { factsOf } from '../domain/facts/factsOf.js'; import { legitimacyCrisisOf } from '../domain/facts/legitimacyCrisis.js'; import { declarationAdmits, declarationOf } from '../domain/facts/factVocabulary.js'; // F11, CENSUS-1c, R2-CODE-A P1: one line
import {
  clearActiveRng,
  getActiveRng,
  random as _rng,
  setActiveRng,
} from '../kernel/rngContext.js';
import { finishCast, landMemberships, rankPowers } from './people/castPowers.js'; import { boundReflexives } from '../data/people/personMention.js'; import { dealingLinesOfTown } from './people/dealingLinesOfTown.js'; // E8b (WORDS-1, G20): the bound card lines' reflexive, resolved once the cards are final; E13b (G39): each pair's dealing lines in turn
import { assignHandlers, dealAllegiances, leaveAllegianceReceipts, payrollMisfitOf } from '../domain/people/allegiance.js';
import { hallCaptureOf, writeHallCapture } from '../domain/people/hallCapture.js';
import { captureClimateOf } from './power/rulingStructure.js'; import { captureSafetyRatioOf } from './economy/criminalPower.js'; // CRIME 4, step (vi): the rungs read the new sum
import { withCaptureRelations } from './factionDynamics.js';
import { cardInstitutionVeilOf } from '../domain/people/cardPowers.js';
import { drawTies } from './people/ties.js';
import { dealGoals, refuseWantsBesideSecrets } from './people/goals.js'; // GOALS-2: the want refused beside the secret, a post-pass (twice)
import { dealRareSecrets } from './people/rareSecrets.js'; // SECRETS-1: the very rare secrets, beside the goals
import { pickVariant } from '../kernel/proseHash.js';
import { selectOriginBody, supportChannelsOf } from './narrative/settlementOriginProse.js'; import { FOUNDER_ADMITS, FOUNDING_REASON_ADMITS, NAMES_A_FOUNDER, admittedRow, foundingStateOf, founderForOrigin, oneFounderRow } from './narrative/foundingRowAdmits.js'; // R2-CODE-A-5: one line, so no cited line moves
import { resolvePrimaryStress } from './stressPriority.js'; import { wartimeGoesWell } from './stressNarrative.js'; // BAR2-PLACES (PL6)
import { migrationDirectionOfStress, migrationDirectionOfConfig } from '../domain/migrationDirection.js';
import { pick, pickRandom, pickRandom2, random01 } from './helpers.js'; import { powerNameWithArticle, withPowerVerb } from '../domain/display/powerSentenceName.js'; // NAMES-1 (CN1, the seventh chair's ruling of 2026-11-20, vetoable by the owner): a coherence note names a power with its article; one line, so no cited line moves
import { resolveTerrain } from '../domain/resolveTerrain.js';
import { deriveTradeCommodity } from './tradeCommodity.js'; import { defenseFactsOf } from '../domain/defense/defenseFacts.js'; // R2-CODE-A-7: the roster's courthouses (record 422), read from the defence home (R2-CODE-A-10)

import {
  TERRAIN_NARRATIVE_HOOKS,
  STRESS_DESCS,
  STRESS_NOTES,
  MASS_MIGRATION_DEPARTURE_NOTES,
} from '../data/narrativeData.js';
// The runner's ONE pin primitive (EM-B2a2's landed export). This module consults a pin
// through it and nowhere else: no local clone (EM-R1 clones the bag on entry at the runner)
// and no second spelling of the own-property rule.
import { chooseOrPin } from './pipeline.js';

// Re-export: STRESS_DESCS' public import path stays THIS module (tests + UI import it
// from here); the table itself now lives in the data leaf.
export { STRESS_DESCS };
// PRESSURE_SENTENCES + POLITICAL_FLAVOR hold render-time rng/pickRandom2 closures,
// so they live in the generators layer (A+ Track H data-schema.3), not src/data.
// POLITICAL_FLAVOR is read by the history-coherence leaf now, not here.
import { PRESSURE_SENTENCES } from './narrativeText.js'; import { SMALL_PLACE_PRESSURES } from '../data/smallPlacePressures.js';
import { composeArrivalScene, ROUTE_TO_SCENE } from './narrative/arrivalScene.js';
import { genRelNarrative, genSuccessionNarr } from './powerGenerator.js';
import { printedRuleNameOf, seatOfRecord } from '../domain/seat/seatRead.js';
import { mergeNPCLists } from './npcGenerator.js';
import { enrichNPCsWithStructure } from './npcStructure.js';
import { generateCrimeLevel, getStressHistory } from './npcGenerator.js'; import { heldByOthers } from './hookVariety.js'; import { settleMisfitSecrets, withoutMarketWords } from './npc/factionLeaderSecret.js'; import { hasMarketInstitution } from '../domain/facts/market.js'; /* S9 (PAGE-6) */ // REVIEW-INTAKE-4, one line so no cited line moves
import { generateSiegeCapability } from './narrative/siegeCapability.js';
// The history half of the coherence tail. Extracted so the history REROLL runs
// the same derivations assembly runs instead of shipping generateHistory's raw
// shape — the enrichNpcCoherence precedent [generators-domain-3]. This module
// is the single source; generateCoherence below reads it rather than owning a
// second copy.
import { buildStressProfile, historySiegeNarrative } from './narrative/historyCoherence.js';
import { resolveGenerationWorldLaw } from './generationContext.js';
import { deriveHistoryChallengeRoute } from './history/historyRouteContext.js'; import { sharesSentence } from '../domain/display/sharedSentence.js'; // CENSUS-4 (factsOf: imported on line 26 by CENSUS-1c); BIRTH-1 D2b: the one sentence test, the Overview's own (one line, so no cited line moves)

// Keep the established public import path while the implementation lives with
// the other extracted narrative policies.
export { generateSiegeCapability };

// ─── buildTradeNarrative ─────────────────────────────────────────────────────
// RETIRED 2026-10-02 (the Voice Program wave 3). It produced the arrival scene's
// tier template, one sentence shared by every settlement of a tier ("A proper
// village, large enough to have a market…"), and a magic line keyed only to the
// magic slider ("A magelight lamp post marks the main gate"). The scene is now
// composed beat by beat in ./narrative/arrivalScene.js, every beat keyed on a
// fact the settlement holds; the culture's built detail survives as its SIGHT.

// ─── buildStressProfile ───────────────────────────────────────────────────────
// Moved to ./narrative/historyCoherence.js (max-lines leaf rule, the STRESS_DESCS
// precedent below) so the reroll path can read the SAME derivation instead of a
// second copy. Imported above; still reached through this module by its existing
// consumers.

// ─── STRESS_DESCS ─────────────────────────────────────────────────────────────
/**
 * Per-stress-type arrival scene vignettes.
 * Each key maps to an array of template functions: (settlementName) => string.
 * Exported for use by UI components that want to preview stress descriptions.
 */
// STRESS_DESCS moved to src/data/narrativeData.js (max-lines leaf rule; Charge 4
// grew every pool 4→6). Imported above and re-exported below so every existing
// consumer import path keeps working.

// ─── genSettSummary ───────────────────────────────────────────────────────────
/** The government a line about the town's own council names: under an occupation the one the town goes back to, else the one that governs. @param {any} settlement @param {any[]} factions */
const townsRulersOf = (settlement, factions) => {
  const beneath = seatOfRecord(settlement)?.standing?.government?.name;
  return beneath || printedRuleNameOf(settlement, () => factions.find(f => f.isGoverning)?.faction || '');
};

/**
 * Extract key settlement facts into a structured summary object used by
 * genArrivalDetail, genPressureDetail, and buildPoliticalNarrative.
 */
export const genSettSummary = settlement => { // TOWN PEOPLE 2 (T9): exported so the town editor's removal can call the secret's own writer alone; nothing else changes
  const {
    name,
    tier,
    config = {},
    economicState = {},
    powerStructure = {},
    npcs = [],
    history = {},
    stress,
    _institutions = [],
  } = settlement;

  const stresses = (stress ? (Array.isArray(stress) ? stress : [stress]) : []).map(s => s.type);
  const primaryStress = resolvePrimaryStress(stresses);

  const factions = powerStructure.factions || [];
  const govFaction = // the government's name where it stands apart from the power in the seat; else the marked row's
    townsRulersOf(settlement, factions) ||
    (tier === 'thorp'
      ? 'the household heads'
      : tier === 'hamlet' || tier === 'village'
        ? 'the village elders'
        : tier === 'town'
          ? 'the town council'
          : tier === 'city'
            ? 'the city council'
            : tier === 'metropolis'
              ? 'the grand council'
              : 'the council');
  const topFaction = powersStrongestFirst(factions)[0]?.faction || 'the dominant power'; // D4 (RULING G2): the strongest, not the first stored row

  const crimFaction =
    factions.find(
      f =>
        bornNameOf(f.faction)?.toLowerCase().includes('thieves') ||
        bornNameOf(f.faction)?.toLowerCase().includes('criminal') ||
        (bornNameOf(f.faction)?.toLowerCase().includes('guild') && bornNameOf(f.faction)?.toLowerCase().includes('black')),
    )?.faction || null;

  const milFaction =
    factions.find(
      f =>
        bornNameOf(f.faction)?.toLowerCase().includes('military') ||
        bornNameOf(f.faction)?.toLowerCase().includes('guard') ||
        bornNameOf(f.faction)?.toLowerCase().includes('war council'),
    )?.faction || null;

  const relFaction =
    factions.find(
      f =>
        bornNameOf(f.faction)?.toLowerCase().includes('religious') ||
        governmentMatchName(f.faction).toLowerCase().includes('church') ||
        bornNameOf(f.faction)?.toLowerCase().includes('quarantine'),
    )?.faction || null;

  // Primary commodity — unified scan (tradeCommodity.js). 'trade goods' fallback:
  // this feeds replaceTokens, which leaves the literal "{commodity}" in prose on
  // a falsy substitution, so the result must never be empty.
  const commodity = deriveTradeCommodity(economicState, { firstWordFallback: true, fallback: 'trade goods' });

  return {
    name,
    tier,
    stressType: primaryStress,
    stressTypes: stresses,
    commodity,
    // F3 FOOD-WORDS: the food record, so a stress secret's food claim reads the one home.
    foodRecord: economicState?.foodSecurity?.foodRecord ?? null,
    // WIRING-W0 (R-W7 e): the migration direction the record declares, so a crisis secret reads it.
    migrationDirection: migrationDirectionOfStress(stress),
    prosperity: economicState.prosperity || 'Moderate',
    stability: powerStructure.stability || 'Stable',
    govFaction,
    topFaction,
    crimFaction,
    milFaction,
    relFaction,
    age: history.age || 100,
    access: config.tradeRouteAccess || 'road',
    npcNames: npcs.slice(0, 6).map(n => ({ name: n.name, role: officeAsHeld(personShownOf({ powerStructure, npcs }, n)) })), // 127-35: as printed
    pickNPC: (exclude = -1) => {
      const pool = npcs.slice(0, 6).filter((_, i) => i !== exclude);
      return pool.length > 0 ? pickRandom2(pool) : null;
    },
    factionCount: factions.length,
  };
};

// ─── genArrivalDetail ─────────────────────────────────────────────────────────
/**
 * Build the full founding + arrival context object.
 * Used by historyGenerator (genArrivalDetail import) and internally.
 */
/**
 * The founding stress notes the place's defence record licenses (F1, rung 1B): a note that names
 * walls, a garrison or soldiers the record lacks is not drawn; the pool's other notes stand, and a
 * caller with no roster keeps the whole pool.
 * @param {ReadonlyArray<string> | undefined} notes
 * @param {unknown} institutions
 * @returns {ReadonlyArray<string> | undefined}
 */
const licensedNotes = (notes, institutions) => {
  if (!Array.isArray(notes) || !Array.isArray(institutions)) return notes;
  const kept = notes.filter((note) => defenseWordsFindings({ institutions }, note).length === 0);
  return kept.length ? kept : notes;
};

export const genArrivalDetail = (
  config,
  economicContext = null,
  generationContext = null,
) => {
  const route = config?.tradeRouteAccess || 'road';
  const worldLaw = resolveGenerationWorldLaw(generationContext, config);
  const commodity = economicContext?.tradeCommodity || null;
  const prosperity = economicContext?.prosperity || 'Moderate';
  const stresses = config?.stressTypes?.length ? config.stressTypes : config?.stressType ? [config.stressType] : [];
  const primaryStress = resolvePrimaryStress(stresses);

  const tier = config?.tier || config?.settType || 'town';

  // Terrain narrative hooks (why the settlement is here). TERRAIN_NARRATIVE_HOOKS
  // mixes terrain keys (mountain/forest/plains) with route keys (port/road/isolated),
  // but the lookup only ever used `route` — so the 18 terrain-specific founding hooks
  // never fired (a mountain settlement got generic road/port reasons instead of its
  // "rich mineral deposits" / "strategic pass" ones). Prefer the settlement's resolved
  // terrain, fall back to route, then isolated.
  const terrain = resolveTerrain(config);
  const terrainHookKey = terrain === 'riverside'
    ? 'river'
    : terrain === 'coastal'
      ? 'port'
      : terrain;
  let reasonPool = TERRAIN_NARRATIVE_HOOKS[terrainHookKey]
    || TERRAIN_NARRATIVE_HOOKS[route]
    || TERRAIN_NARRATIVE_HOOKS.isolated;

  // Add commodity-specific reasons
  if (commodity) {
    const COMMODITY_HOOKS = {
      timber: [
        'grew from a single logging camp whose owner would not leave when the contract ended',
        'was founded when foresters discovered three times as much timber here as the maps showed',
      ],
      grain: [
        'began when a failed soldier received a land grant and the soil turned out to be good',
        'was established on farmland that three generations of the same family refused to sell, and eventually others settled around them',
      ],
      fish: terrain === 'riverside'
        ? [
            'started as a seasonal camp beside a dependable river fishery and became permanent when traders began stopping there',
            'grew around fishing weirs and a sheltered barge landing where the river catch could be salted and sold',
          ]
        : [
            'started as a seasonal camp for deep-water fishers who stopped bothering to go home between seasons',
            'grew around a natural harbour that fish seemed to prefer, though nobody knows why',
          ],
      iron: [
        'was founded the week someone hit iron three feet below the surface and word reached the nearest city',
        'grew around a company of iron-workers who found unusually pure ore nearby and would not say where',
      ],
      stone: [
        'began when quarry workers sent to cut stone for a distant cathedral decided to keep the site for themselves',
        "was established because the local stone cuts cleanly and doesn't crack in frost",
      ],
      gems: [
        "was founded the day a shepherd's child found a stone in a streambed that turned out to be worth more than the flock",
        "grew from a prospectors' camp into something permanent when the gems didn't run out as quickly as expected",
      ],
      wool: [
        'began when a merchant realized the local sheep produced finer wool than anything available on the open market',
        'grew around a sheep run whose owner built a mill and a market as well',
      ],
      livestock: [
        'developed where two droving roads crossed, because animals needed water and drovers needed ale',
        'grew around the inn that someone built where cattle traders met in the season',
      ],
      salt: [
        'was established to control a salt deposit that the local lord thought worth more than all the farmland round it',
        'grew around salt workings',
      ],
      alchemy: [
        "grew because ingredients for alchemy were found here and nowhere else within three days' travel",
        'began when a wandering alchemist settled here for the plants that grow along the river',
      ],
      crafts: [
        'was founded when a group of skilled artisans pooled their money to build a workshop district out of reach of the guilds',
        "grew because the clay and water here made the finest ceramic work in the region, known before the settlement had a name",
      ],
    };
    const commodityHooks = COMMODITY_HOOKS[commodity] || [];
    if (commodityHooks.length) reasonPool = [...reasonPool, ...commodityHooks];
  }

  // Who founded the settlement
  const FOUNDERS_BY_TIER = {
    thorp: [
      'a single extended family who came and never left',
      'a pair of siblings who disagreed about which direction to keep walking',
      'a discharged soldier who liked the view and had nowhere better to be',
      'a healer who stopped to treat a traveller and stayed',
    ],
    hamlet: [
      'three or four families who agreed to try wintering together and never stopped',
      // R2-CODE-A-3 (the increment's ww-53): it read "a miller who built a mill and found customers before they found customers", garbled, in hamlets that hold no mill; the founder is picked with no roster in reach, so the line names no house
      'a household that settled here first and was followed by others',
      'a retired tradesperson whose skills other people came for',
      'a small religious community whose members gave up the religious life within two generations',
    ],
    village: [
      'a group of settlers looking for a better living',
      'refugees from war or persecution, who thought the place could be defended',
      'a noble given land by the crown on condition of settling it',
      'escaped serfs who wanted to be out of their masters\' reach',
      'a community of tradespeople who left a larger settlement after a dispute',
    ],
    town: [
      'merchants who saw before anyone else that there was money to be made here',
      'a noble given land by the crown, with the money to build on it',
      'military veterans who were granted land here and brought their skills with them',
      'a merchant consortium that needed a stopping place of its own',
      'religious authorities, as a centre for the region',
    ],
    city: [
      'a powerful noble house that wanted to trade without going through its rivals',
      'an alliance of merchants that had grown too large for the town it started in',
      'a military command that built fortifications here and was followed by civilians',
      'royal decree, and a century of money forced into the place',
    ],
    metropolis: [
      'imperial decree, which moved skilled people here by force',
      'a dynasty that chose this crossroads as the centre of its realm',
      'three smaller settlements that slowly grew together and came under a single administration',
      'a great trade house that outgrew every other settlement in the region',
    ],
  };

  // Initial challenges
  const CHALLENGES_BY_ROUTE = {
    port: [
      'storms that destroyed the first harbour',
      'piracy and coastal raids',
      'disease from sailors',
      'disputes over docking rights',
    ],
    river: [
      'seasonal flooding that destroyed early buildings',
      'disputes over water rights',
      'dangerous water upriver',
      'river bandits',
    ],
    crossroads: [
      'rival claimants to the toll rights',
      'competition from nearby markets',
      'bandits on all four roads',
      'pressure from the neighbouring lords',
    ],
    road: [
      'local people who did not want them there',
      'rival claimants to the land',
      'harassment by a nearby lord',
      'poor early harvests',
    ],
    isolated: [
      'a harsh climate',
      'the want of goods from outside',
      'dangerous animals all around',
      'disease and hardship in the early winters',
    ],
  };
  const challengeRoute = deriveHistoryChallengeRoute(route, worldLaw);

  // How it was overcome
  const OVERCOMING_BY_PROSPERITY = {
    Wealthy: [
      'by ruthless trading',
      'by getting an exclusive charter before its rivals could',
      'by outlasting every rival',
    ],
    Prosperous: [
      'by hard work and sound government',
      'by attracting the right people at the right time',
      'partly by good decisions and partly by luck',
    ],
    Moderate: [
      'by sticking at it and helping one another',
      'by getting more things right than wrong',
      'with help from allies when it was most needed',
    ],
    Poor: [
      'at a high cost',
      'with more trouble than anyone admitted at the time',
      'by giving up more than the founders intended',
    ],
  };

  // Stress context note. CONTENT-GT-FINAL (Charge 4): each note is now a variant pool
  // (index 0 = the pre-existing canonical string). The lookup was a 0-draw deterministic
  // object read MID-history-stream, so variety here must ALSO draw zero: pickVariant
  // (pure fnv, kernel/proseHash) keyed on the settlement's config._seed — stamped by
  // generateHistory's callers. A seedless caller (or an unknown stress) renders the
  // canonical index-0 note, byte-identical to the old behaviour.
  // STRESS_NOTES (now variant pools, canonical-at-zero) lives in src/data/narrativeData.js.

  const foundingState = foundingStateOf(config, economicContext, worldLaw), founders = FOUNDERS_BY_TIER[tier] || FOUNDERS_BY_TIER.village, drawnReason = pick(reasonPool), admittedReason = admittedRow(reasonPool, drawnReason, FOUNDING_REASON_ADMITS, foundingState, NAMES_A_FOUNDER), foundedBy = founderForOrigin(founders, admittedRow(founders, pick(founders), FOUNDER_ADMITS, foundingState), admittedReason, foundingState); return { // FB (ruling N17): the founder resolves draw-free to one the Origin row agrees with, before FA moves the row // R2-CODE-A-5 (#488 #594 #845, #571/#916): a refused row resolves draw-free to the next admitted one; R2-CODE-A-13: the two picks in their order
    age: null, // filled in by historyGenerator
    reason: oneFounderRow(reasonPool, admittedReason, foundedBy, FOUNDING_REASON_ADMITS, foundingState), // R2-CODE-A-9: a refused row resolves onto no second founder; R2-CODE-A-13 (ruling (4)): a founder row stands only beside its own founder
    foundedBy,
    initialChallenge: pick(
      CHALLENGES_BY_ROUTE[challengeRoute] || CHALLENGES_BY_ROUTE.road,
    ),
    overcoming: pick(OVERCOMING_BY_PROSPERITY[prosperity] || OVERCOMING_BY_PROSPERITY.Moderate),
    stressNote: primaryStress
      ? pickVariant(
        licensedNotes(
          // R-W7 (e), W5 HIS 2026-11-07: the migration note reads the declared direction; a
          // departures town draws the departures set, never the arrivals one.
          primaryStress === 'mass_migration' && migrationDirectionOfConfig(config) === 'departures'
            ? MASS_MIGRATION_DEPARTURE_NOTES
            : STRESS_NOTES[primaryStress],
          economicContext?._institutions,
        ), // F1: walls only where they stand
        config?._seed ? `${config._seed}::stressNote::${primaryStress}` : null,
      ) ?? null
      : null,
  };
};

// ─── genPressureDetail ────────────────────────────────────────────────────────
/**
 * Build the structured pressure context object used by generatePressureSentence.
 */
const genPressureDetail = settlement => {
  const {
    tier,
    institutions = [],
    economicState = {},
    powerStructure = {},
    npcs = [],
    history = {},
    stress,
    config = {},
    name,
    neighborRelationship,
    economicViability,
  } = settlement;

  const instNames = (institutions || []).map(i => (i.name || '').toLowerCase());
  const hasInst = kw => instNames.some(n => n.includes(kw));

  const stresses = (stress ? (Array.isArray(stress) ? stress : [stress]) : []).map(s => s.type);
  const primaryStress = resolvePrimaryStress(stresses);

  // Unified scan (tradeCommodity.js); the pressure templates carry their own per-sentence defaults ("trade", "harvest", "export", the town's food).
  // R2-CODE-A-3 (round three HIGH #601): no first-word fallback: an export the scan does not name gave its first word, no commodity ("what the recovered can bring in", "levies of men, of milled").
  const commodity = deriveTradeCommodity(economicState);

  const factions = powerStructure?.factions || [];
  const govFaction = // the government's name where it stands apart from the power in the seat; else the marked row's
    townsRulersOf(settlement, factions) ||
    (tier === 'thorp'
      ? 'the household heads'
      : ['hamlet', 'village'].includes(tier)
        ? 'the village elders'
        : tier === 'town'
          ? 'the town council'
          : tier === 'city'
            ? 'the city council'
            : tier === 'metropolis'
              ? 'the grand council'
              : 'the council');
  const topFaction = powersStrongestFirst(factions)[0]?.faction || null; // D4 (RULING G2): the strongest, not the first stored row (the fold can outgrow it)

  const milForce = hasInst('garrison')
    ? 'the garrison'
    : hasInst('barracks')
      ? 'the barracks guard'
      : hasInst('professional guard')
        ? 'the professional guard'
        : hasInst('city watch') || hasInst('town watch')
          ? 'the watch'
          : hasInst('militia')
            ? 'the militia'
            : hasInst('mercenary')
              ? 'the mercenary company'
              : ['thorp', 'hamlet', 'village'].includes(tier)
                ? 'the able-bodied'
                : 'the guard';

  const healerRef = hasInst('hospital')
    ? 'the hospital staff'
    : hasInst('monastery') || hasInst('friary')
      ? 'the monastery brothers'
      : hasInst('healer')
        ? 'the healers'
        : hasInst('church') || hasInst('cathedral') || hasInst('parish')
          ? 'the clergy'
          : ['thorp', 'hamlet'].includes(tier)
            ? 'the local herbalist'
            : 'the healers';

  // FIX-PUBLIC-VEIL (the second seat): is the top card a veiled face (its house record veiled)?
  const topCardVeiled = cardInstitutionVeilOf(npcs?.[0]) === 'veiled';
  const defense = defenseFactsOf({ institutions }); // the court building, from the one home (defenceFactReaders' court member)
  return {
    name,
    tier,
    stressType: primaryStress,
    milForce,
    healersRef: healerRef,
    stresses: stresses.map(type => ({ type })),
    // WIRING-W0 (R-W7 e): the migration direction the record declares; the mass_migration pressure
    // lines read it (narrativeText.js), never a score of their own.
    migrationDirection: migrationDirectionOfStress(stress),
    commodity, foodRecord: economicState?.foodSecurity?.foodRecord ?? null, powerCount: factions.length, hasBakery: hasInst('baker'), hasWorkshop: (institutions || []).some(i => i?.category === 'Crafts' && !/^access to\b/i.test(String(i?.name || ''))), hasCourt: defense.hasCourthouse, hasWarehouse: (institutions || []).some((i) => ['warehouse_district', 'merchant_warehouses'].includes(i?.catalogId)), hasCivicHall: defense.hasCourthouse || (institutions || []).some((i) => ['town_hall', 'city_hall'].includes(i?.catalogId)), hasForce: factsOf(settlement).guardPresence === true, millExports: (economicState?.localProduction || []).some((x) => /\bflour\b/i.test(String(x))), /* TAIL-NARRATIVE (READ-ALL 20366, 01333, 11487, 00708): the warehouse and the civic hall (by catalog id: the label-join freeze; TAIL-CLOSE-SRC-2: a court building is the defence home's `hasCourthouse`, the live roster's answer, and the hall ids that are no court stay), a force to send (factsOf's guardPresence), a mill whose flour is made here: none is sold out of a place any more */ // R2-CODE-A-7 (record 422): a courthouse on the roster, by catalog id (the label-join freeze), for the line that names the courts // R2-CODE-A-6: a house of craft on the roster (an "Access to" row is not one: record 375) // R2-CODE-A-3: the powers the record holds (#48); the bakers the roster holds (the increment's ww-28) // R2-CODE-A P1: the food record, for the lines that mean food (narrativeText.js :: PRESSURE_SENTENCES, through foodBalance.js :: foodStoreWord)
    // compound: the economic/military/criminal effectiveness triplet the
    // wartime/mass_migration/insurgency PRESSURE_SENTENCES closures branch on
    // (r.compound?.economyOutput / militaryEffective / criminalEffective). Without
    // this the closures always hit their '|| default' fallback (dead compound branch).
    compound: economicState?.compound || undefined,
    // BAR2-PLACES (PL6): how the war goes for the town is the crisis summary's (stressNarrative.js :: wartimeGoesWell)
    warGoesWell: wartimeGoesWell(stress),
    prosperity: economicState?.prosperity || 'Moderate',
    govFaction,
    topFaction: topFaction || govFaction,
    seatPower: powerStructure?.seat ? powerStructure.governingName : undefined, // the power behind that government: the two are one party
    stability: powerStructure?.stability || 'Stable',
    recentConflict: powerStructure?.recentConflict || null,
    topNPC: npcs?.[0] || null,
    // M-1b (PEOPLE-1 CAST): a card's role is its TITLE and carries its article ('the master fishmonger'); the pressure
    // lines prefix ", the " themselves, so the noun is handed over without it (never "the the").
    // FIX-PUBLIC-VEIL (the second seat): a VEILED top card's title would name its hidden house in the public
    // pressure sentence ("Qian Deng, the smuggler, knows more…"), so neither is handed over and each template
    // takes its own anonymous fallback ("the most senior official"); an open card's lines are unchanged.
    topNPCRole: topCardVeiled ? null : (String(officeAsHeld(personShownOf({ powerStructure, npcs }, npcs?.[0])) || '').replace(/^the\s+/i, '') || null), // 127-35 (6): the composer prints through the door
    topNPCName: topCardVeiled ? null : (npcs?.[0]?.name || null),
    viabilityIssues: economicViability?.issues || [],
    isViable: economicViability?.viable !== false,
    topTension: (history?.currentTensions || [])[0]?.type || null,
    access: config?.tradeRouteAccess || 'road',
    threat: config?.monsterThreat || 'frontier',
    neighbor: neighborRelationship?.neighborName || null,
    neighborType: neighborRelationship?.relationshipType || null,
    hasNeighborConflict:
      neighborRelationship?.relationshipType?.toLowerCase().includes('hostile') ||
      neighborRelationship?.relationshipType?.toLowerCase().includes('rival'),
    isPort: config?.tradeRouteAccess === 'port',
    isCrossroads: config?.tradeRouteAccess === 'crossroads',
    isIsolated: config?.tradeRouteAccess === 'isolated',
  };
};

// ─── genCoherence ─────────────────────────────────────────────────────────────
/**
 * Generate cross-tab contradiction notes (shown in the Viability/Overview tab).
 * Flags contradictions between power structure, economics, stress, and history.
 */
const genCoherence = settlement => {
  const notes = [];
  const { powerStructure, economicState, config, _institutions, history } = settlement;
  if (!powerStructure || !economicState) return notes;

  const factions = powerStructure.factions || [];
  const stresses = config?.stressTypes || [];

  const crimeFaction = factions.find(
    f =>
      bornNameOf(f.faction)?.toLowerCase().includes('thieve') ||
      bornNameOf(f.faction)?.toLowerCase().includes('criminal') ||
      bornNameOf(f.faction)?.toLowerCase().includes('underworld'),
  );
  const govFaction = factions.find(f => f.isGoverning);

  // Criminal faction in a trade hub controls shadow flows
  if (crimeFaction && crimeFaction.power > 20 && economicState.isEntrepot && !stresses.includes('under_siege')) { // under a siege nothing comes in or goes out
    notes.push({
      type: 'power_economic',
      severity: 'notable',
      tab: 'economics',
      note: `${powerNameWithArticle(crimeFaction.faction, true)} holds ${crimeFaction.power}% of power in this transit hub. A portion of import/export flow is likely controlled outside official channels. Stated trade figures may not reflect actual volumes.`,
    });
  }

  // Siege contradicts trade income
  if (
    stresses.includes('under_siege') &&
    economicState.incomeSources?.some(s => s.source?.toLowerCase().includes('trade'))
  ) {
    notes.push({
      type: 'stress_economic',
      severity: 'contradiction',
      tab: 'economics',
      note: 'Settlement is under active siege. Trade income above reflects pre-siege operations. Current effective trade is likely zero or severely restricted.',
    });
  }

  // Occupation contradicts stable governance
  if (
    stresses.includes('occupied') &&
    powerStructure.stability &&
    !powerStructure.stability.toLowerCase().includes('occupation') &&
    !powerStructure.stability.toLowerCase().includes('suppress')
  ) {
    notes.push({
      type: 'power_stress',
      severity: 'notable',
      tab: 'power',
      note: 'Settlement is under occupation. Stated stability reflects surface conditions only. Governance legitimacy and local loyalty are separate from what the occupier presents.',
    });
  }

  // Church controls economy but formal governance is secular. W2-B-DECLARE item 5 (the layer map's measure 9:
  // no line reads wording): the generator's own flag, stored on the record (`safetyProfile.flags`), not the
  // situation sentence it once wrote — that sentence is suppressed for an isolated place, the flag is not.
  const churchControlsEcon = economicState.safetyProfile?.flags?.theocraticEconomy === true;
  const govIsSecular =
    govFaction && seatOfRecord(settlement)?.kind !== 'religious' &&
    !governmentMatchName(govFaction.faction).toLowerCase().includes('church') &&
    !governmentMatchName(govFaction.faction).toLowerCase().includes('temple') &&
    !bornNameOf(govFaction.faction).toLowerCase().includes('clergy') &&
    !bornNameOf(govFaction.faction).toLowerCase().includes('order');
  if (churchControlsEcon && govIsSecular) {
    notes.push({
      type: 'power_economic',
      severity: 'notable',
      tab: 'power',
      note: `Economic activity flows through religious institutions, but formal governance rests with ${powerNameWithArticle(printedRuleNameOf(settlement, () => govFaction.faction))}. Whoever controls trade and tithes has a say the official seat must reckon with.`, // BAR3-PLACES (C18651, 2026-11-15): no power over the seat claimed (a Strong governorship beside a Minor clergy printed it)
    });
  }

  // Powerful criminal faction in prosperous settlement
  if (
    crimeFaction &&
    crimeFaction.power > 35 &&
    ['Prosperous', 'Wealthy', 'Thriving'].includes(economicState.prosperity)
  ) {
    notes.push({
      type: 'power_economic',
      severity: 'notable',
      tab: 'overview',
      note: `${powerNameWithArticle(crimeFaction.faction, true)} controls ${crimeFaction.power}% of power here. Stated prosperity reflects gross output. A meaningful share flows outside official taxation.`,
    });
  }

  // Recovery narrative: collapse long ago followed by recent boom
  if (history?.historicalEvents) {
    const events = history.historicalEvents;
    const hadCollapse = events.some(
      e => (e.name?.includes('Collapse') || e.name?.includes('Famine')) && e.yearsAgo > 80,
    );
    const hadBoom = events.some(
      e => (e.name?.includes('Boom') || e.name?.includes('Trade Route Opened')) && e.yearsAgo < 60,
    );
    if (hadCollapse && hadBoom) {
      notes.push({
        type: 'historical_economic',
        severity: 'context',
        tab: 'history',
        note: 'This settlement has a recovery narrative: significant economic hardship in its past, followed by more recent growth. Current prosperity was rebuilt, not inherited. The memory of the collapse shapes how risk and surplus are managed.',
      });
    }
  }

  return notes;
};

// ─── getSettReason ────────────────────────────────────────────────────────────
/**
 * Return a short flavour sentence matching the settlement's safety label.
 * Returns null if a stress type is active (pressure sentence handles that case).
 */
const _getSettReason = (safetyLabel, monsterThreat, hasStress) => {
  if (hasStress) return null;
  const label = (safetyLabel || '').toLowerCase();

  if (label.includes('authoritarian') || label.includes('enforced')) {
    return pickRandom([
      'The settlement is orderly in a way that requires maintenance.',
      'The guard presence is higher than the threat level requires.',
    ]);
  }
  if (label.includes('criminal') || label.includes('corrupt')) {
    return pickRandom([
      'The market stalls near the gate are attended by people who seem more interested in watching the street than selling.',
      "Commerce is active. Some of it is the kind that doesn't invite close attention.",
    ]);
  }
  if (label.includes('tense') || label.includes('unstable')) {
    return pickRandom([
      'Something is not quite right about the street, though it takes a moment to identify what.',
      'The settlement is going about its business, but with a particular awareness of itself.',
    ]);
  }
  if (label.includes('military') || label.includes('ordered')) {
    return pickRandom([
      'The settlement has a military discipline to it, not oppressive, but structured.',
      'The guards are well-turned-out. Someone takes their job seriously.',
    ]);
  }
  return pickRandom(
    monsterThreat === 'plagued'
      ? [
          "The settlement is armed in ways that a casual visitor might not notice immediately but can't stop noticing once they do.",
          'The torches at the gate burn in the middle of the day.',
        ]
      : ['It is, as far as you can tell, a normal day here.', 'The settlement is going about its business.', null],
  );
};

// ─── buildPoliticalNarrative ──────────────────────────────────────────────────
/**
 * Enrich an NPC object with faction affiliation, secret motivation overlay,
 * and stress-specific goal modifications.
 */
const buildPoliticalNarrative = (npc, index, summary, allNpcs, held = null, heldDealing = null) => { // held: the secrets the rest of the roster carries (REVIEW-INTAKE-4); heldDealing: its "How they deal" lines (POINT 128 U4)
  const crimeLevel = generateCrimeLevel(npc, index, summary, allNpcs, held);
  const secret = crimeLevel || npc.secret;
  let presentation = npc.presentation;

  // 40% chance to override presentation with a stress-coloured variant
  if (secret && random01(0.4)) {
    const stressVariant = getStressHistory(secret, heldDealing);
    if (stressVariant) presentation = stressVariant;
  }

  const enriched = { ...npc, presentation };
  if (crimeLevel) enriched.secret = crimeLevel;
  return enriched;
};

/**
 * The small-place tier line, five vantages (local, traveller, official, trade, newcomer). Five, not
 * four: a power-of-two pool aliases under the FNV pick (the origin pools' own pin). Index 0 is the
 * seedless line.
 */
export const SMALL_PLACE_TIER_LINES = Object.freeze([
  'Every household here has its work, and there is little to spare.',
  'A handful of houses; you could greet everyone in it before noon.',
  'Everyone here knows every household by name, and none has much put by.',
  'What little the place grows or makes is mostly used at home; there is not much left to sell.',
  'A newcomer is noticed by the second day here, and asked what work they mean to do.',
]);

/** The places in that list whose line says the place has little: never said of one that reads Comfortable or better. */
const SAYS_LITTLE = Object.freeze([0, 2, 3]);

/**
 * A small place's own line, by its key; where the place is at ease, the next one on that says nothing of having little.
 * @param {string | null} key @param {string | undefined} prosperity the printed word (unsaid: nothing is passed over) @returns {string}
 */
function smallPlaceLineFor(key, prosperity) {
  const picked = SMALL_PLACE_TIER_LINES.indexOf(pickVariant(SMALL_PLACE_TIER_LINES, key));
  if (prosperity === undefined || prosperityRank01(prosperity) < prosperityRank01('Comfortable')) return SMALL_PLACE_TIER_LINES[picked];
  let at = picked;
  while (SAYS_LITTLE.includes(at)) at = (at + 1) % SMALL_PLACE_TIER_LINES.length;
  return SMALL_PLACE_TIER_LINES[at];
}

// ─── generateSettlementReason ─────────────────────────────────────────────────
/** The part of a place's daily need from which a food gap is said: under it, rounding. */
export const MEANINGFUL_FOOD_GAP = 0.05;

/**
 * Generate the founding reason description for the settlement header.
 * Selects from trade-route appropriate narrative hooks.
 *
 * @param {string} tier
 * @param {string} route       - Trade route access string
 * @param {Object} neighbor    - Neighbor settlement (unused, kept for compat)
 * @param {Object} _config
 * @param {Object} [foodBalance] - Optional economicViability.metrics.foodBalance
 *                                 ({ dailyNeed, dailyProduction, deficit, rawDeficit, … }).
 *                                 When it records a meaningful deficit, the isolated
 *                                 wording acknowledges the gap instead of seeding the
 *                                 AI pass with a self-sufficiency claim.
 * @param {{ hasDocks?: boolean, hasTravellerHouse?: boolean, hasLanding?: boolean, prosperity?: string }} [roster] - #10: the roster's docks/wharf flag; an explicit false
 *                                 takes the terrain's arm, absent keeps the port arm.
 * @returns {string[]} Array of reason strings (shown as bullet list)
 */
export const generateSettlementReason = (tier, route, neighbor, _config = {}, foodBalance = null, roster = {}) => {
  const lines = [];

  // Meaningful food deficit? rawDeficit is the pre-import gap (need − production);
  // deficit is the residual after imports/magic. Either one signals the settlement
  // does not feed itself. Treated as meaningful above 5% of daily need so rounding
  // noise can't flip the founding narrative.
  const gap  = foodBalance ? Math.max(foodBalance.rawDeficit ?? 0, foodBalance.deficit ?? 0) : 0;
  const need = foodBalance?.dailyNeed ?? foodBalance?.need ?? 0;
  const hasFoodDeficit = gap > 0 && (need <= 0 || gap / need >= MEANINGFUL_FOOD_GAP);

  // Primary settlement reason. THE ARM LOGIC IS UNCHANGED — route, with the port
  // terrain sub-arms and the isolated deficit split — but each arm now holds a pool
  // of authored variants instead of one frozen sentence, and the variant is chosen
  // DRAW-FREE from the settlement's founding state (see narrative/settlementOriginProse.js).
  // A caller that passes no `_seed` gets the pool's index 0, which is the exact
  // pre-widening sentence: canonical-at-zero, so no seedless caller moved.
  // STYLE-2 FIRST-IMPRESSIONS (A·O16): the support list in plain words, not the channel names.
  // R2-CODE-A-4 (round three #7; the increment's ww-3, ww-29): the list is read from the record's own
  // isolation receipt (config._isolationSupport, set by the coherence pass before this step), one phrase
  // a path that carries food in from outside, never a fixed list: no magic, caravan or patron the
  // receipt lacks is named (settlementOriginProse.js :: supportChannelsOf).
  // The receipt is the record's `isolationSupport` (the same object, measured on 764 births).
  const supportChannels = supportChannelsOf(_config._isolationSupport) ?? undefined; const siegeInForce = Array.isArray(_config.stressTypes) && _config.stressTypes.includes('under_siege'); // #215: the siege, read once
  lines.push(selectOriginBody({
    route,
    terrainType: _config.terrainType ?? null,
    hasFoodDeficit,
    // #10: the port reason reads the roster's docks/wharf flag (undefined from a caller that does not say).
    // A parameter of its own, never a config key: the config is the DM's saved input, the roster is not.
    hasDocks: roster?.hasDocks,
    supportChannels,
    specialResources: _config.specialResources ?? null,
    seed: _config._seed ?? null, siege: siegeInForce, plague: Array.isArray(_config.stressTypes) && _config.stressTypes.includes('plague_onset'), tier, hasTravellerHouse: roster?.hasTravellerHouse, hasLanding: roster?.hasLanding, hasFoodImport: foodBalance ? Number(foodBalance.importCoverage) > 0 : undefined, isolationSupport: _config._isolationSupport ?? null, // R2-CODE-A-4 (#154, #ww-1227, #7): the rows a siege, the size or the roster refuses; what a shortfall with nothing brought in holds; one line so no cited line moves
  }));

  // Tier-specific context. THE OWNER'S STYLE LAW (W5 HIS 2026-11-07, STYLE-AUDIT §2a #11 and §2b-5):
  // plain statement, no mechanism. The small-place line was the second most-repeated frame on the
  // 1,000 (334 towns), so it is a pool of five vantages chosen DRAW-FREE by the settlement's seed
  // (the same town keeps its line; a sibling prints another); a seedless caller gets index 0.
  if (tier === 'metropolis') { // #215 (R2-CODE-A-4): under a siege no trade is named as open; the line says it of ordinary times
    lines.push(siegeInForce ? 'In ordinary times everything in the region is bought, sold or decided here.' : 'Everything in the region is bought, sold or decided here.');
  } else if (tier === 'city') {
    lines.push(
      hasFoodDeficit
        ? 'Larger than its own fields can feed.'
        : (siegeInForce ? 'It feeds itself, and in ordinary times what its trade brings in is extra.' : 'It feeds itself, and what its trade brings in is extra.'),
    );
  } else if (['thorp', 'hamlet'].includes(tier)) {
    const seed = typeof _config._seed === 'string' ? _config._seed.trim() : '';
    lines.push(smallPlaceLineFor(seed ? `${seed}::settlement-tier-line::${tier}` : null, roster?.prosperity));
  }

  return lines;
};

// ─── generatePressureSentence ─────────────────────────────────────────────────
/**
 * Generate a short, vivid one-liner describing the settlement's current
 * political/social pressure. Used in the Overview tab header.
 */
export const generatePressureSentence = (settlement, pickRow = pickRandom2) => {
  if (!settlement) return null;
  const detail = genPressureDetail(settlement);

  // Stress → pressure sentence
  // PRESSURE_SENTENCES entries may be functions (r => [...]) or plain arrays.
  // Call the function first to resolve the template array, then pick from it.
  const stressType = detail.stressType;
  if (stressType && PRESSURE_SENTENCES[stressType]) {
    const raw = PRESSURE_SENTENCES[stressType];
    const templates = typeof raw === 'function' ? raw(detail) : raw;
    if (Array.isArray(templates) && templates.length) {
      // F1: a line that names walls, a garrison or soldiers the record lacks is not drawn.
      // R-C (CENSUS-2d): a declared row gives back its text; the pick is over the same arrays.
      // TAIL-CONTENT-CLOSE-1 (2026-11-15): a TWIN row (`twinOf: <its original's text>`) is never drawn: it stands beside its
      // original and is reached only where nothing in the pool is admitted (in place of keeping the refused original), so no
      // roll moves and no town that printed a true row moves.
      const isTwinRow = (/** @type {unknown} */ t) => !!t && typeof t === 'object' && typeof (/** @type {{twinOf?: unknown}} */ (t)).twinOf === 'string';
      const twins = templates.filter(isTwinRow), drawable = twins.length ? templates.filter((t) => !isTwinRow(t)) : templates;
      const licensed = drawable.filter((t) => typeof textOf(t) !== 'string' || defenseWordsFindings(settlement, textOf(t)).length === 0), pool = licensed.length ? licensed : drawable, drawn = pickRow(pool), facts = factsOf(settlement), admitted = (/** @type {unknown} */ t) => declarationAdmits(declarationOf(t), /** @type {any} */ (facts)).admitted, at = pool.indexOf(drawn);
      const twinOfDrawn = twins.find((t) => /** @type {{twinOf: string}} */ (t).twinOf === textOf(drawn) && admitted(t));
      const template = textOf(admitted(drawn) ? drawn : ([...pool.slice(at + 1), ...pool.slice(0, at)].find(admitted) ?? twinOfDrawn ?? drawn)); // R2-CODE-A P1 (the chair's ruling (a)): a row's own `needs` are honoured after the one pick; a refused row resolves draw-free to the next admitted one
      const said = typeof template === 'function' ? template(detail) : template; return typeof said === 'string' ? withPowerVerb(said, detail.topFaction, 'controls', 'control') : said; // NAMES-2 (item 5): the leading power's verb takes its number ("the Merchant Guilds control one district"), after the draw
    }
  }

  // Succession narrative. genSuccessionNarr reads name/topTension/topFaction/
  // govFaction/topNPC*/viabilityIssues/neighbor/commodity/stability etc. — the
  // genSettSummary shape carried almost none of those, so the branches never fired.
  // detail (genPressureDetail) provides all of them, including the same stability.
  if (detail.stability?.includes('Unstable') || detail.stability?.includes('Fractured')) {
    const succNarr = genSuccessionNarr(detail);
    if (succNarr?.length) return succNarr[0];
  }

  // Relationship narrative
  const relNarr = genRelNarrative(settlement, false);
  if (relNarr?.phrasing && !sharesSentence(relNarr.phrasing, settlement.prominentRelationship?.phrasing)) return relNarr.phrasing; // BIRTH-1 D2b (the chair's G8 (3)): a line that shares a sentence with the notable connection's passes to the next candidate; the draw is taken either way

  // Fallback: generic pressure
  if (detail.recentConflict) return detail.recentConflict;

  // Thorp/hamlet fallback — even stable small settlements have subsistence-level tensions
  if (['thorp', 'hamlet'].includes(detail.tier || '')) {
    const at = Math.floor(_rng() * SMALL_PLACE_PRESSURES.length), facts = factsOf(settlement), admitted = (/** @type {unknown} */ t) => declarationAdmits(declarationOf(t), /** @type {any} */ (facts)).admitted; // WORDS-2 E3 (RULING G13 (3)): the stress pool's form: a row's declaration honoured after the one pick, a refused row resolving draw-free to the next admitted
    return textOf([...SMALL_PLACE_PRESSURES.slice(at), ...SMALL_PLACE_PRESSURES.slice(0, at)].find(admitted) ?? SMALL_PLACE_PRESSURES[at]); // R-C (CENSUS-2d): a declared row gives back its text
  }

  return null;
};

/**
 * The pressure line on the finished legitimacy (OLD REDS, 2026-12-25): the ruler's place cuts it after the line is written, so a row that says the people are loyal could
 * stand beside a legitimacy crisis. The row that was drawn is found again, not drawn, and gives way as it would have at its pick; every other line stays as it is.
 * @enforced-by tests/domain/bar6ScenesGoods.test.js
 * @param {any} settlement
 */
export const settlePressureToLegitimacy = (settlement) => {
  const said = settlement?.pressureSentence;
  if (typeof said !== 'string' || legitimacyCrisisOf(settlement) !== true || genPressureDetail(settlement).stressType !== 'wartime') return; // the war's lines alone say "loyal", and they draw nothing
  let refused = false;
  const now = generatePressureSentence(settlement, (/** @type {any[]} */ pool) => { const row = pool.find((t) => sharesSentence(said, textOf(t))); refused = !!row && declarationOf(row).excludes.includes('legitimacy crisis'); return row ?? pool[0]; });
  if (refused && now) settlement.pressureSentence = now;
};

// ─── generateArrivalScene ─────────────────────────────────────────────────────
// The route → scene mapping moved with the scene; its public import path stays
// THIS module (the joins harness and the general desk's mirror import it here).
export { ROUTE_TO_SCENE };

/**
 * Generate the arrival scene text shown at the top of the Overview tab: the
 * stress or route hook, a sight, the sound or smell of a trade the settlement
 * practises, its people, and one closing truth, each keyed on a fact it holds
 * (./narrative/arrivalScene.js). Runs on the assembly step's 'arrival-scene'
 * substream.
 */
export const generateArrivalScene = settlement => composeArrivalScene(settlement);

// ─── generateCoherence ────────────────────────────────────────────────────────
/**
 * Top-level coherence pass — enriches the settlement with:
 *  - NPC faction affiliations and stress-modified goals
 *  - Historical character description
 *  - Prominent NPC relationship
 *  - Coherence contradiction notes
 *  - Current tensions string
 */
/**
 * A6 (ALLEGIANCE-CAR2, the design §3.4, J-13): the settlement's power structure with the hall-capture state derived
 * from `npcs` (their ranks and hidden allegiances) and the classifier's climate rung over the current roster — written
 * by its ONE writer, domain/people/hallCapture.js :: writeHallCapture. Draw-free. EXPORTED for the NPC section
 * regeneration (FIX-SECTION-REGEN, 2026-11-09): generators/generateSettlementPipeline.js :: regenNPCsPipeline
 * re-derives the BORN record's hall over its final cast through this same seam (`opts.rederive`), never a private copy.
 * @param {*} settlement @param {Array<Record<string, any>>} npcs @param {{ rederive?: boolean }} [opts]
 * @returns {*} the new power structure
 */
export const withHallCapture = (settlement, npcs, opts = {}) => {
  const hall = hallCaptureOf(settlement, { npcs, climate: captureClimateOf(settlement, captureSafetyRatioOf(settlement)) });
  // the capture rows of the relation matrix READ the one state (the chair's ruling on car 2's STOP 3)
  return withCaptureRelations(writeHallCapture(settlement.powerStructure, hall, opts), hall.state);
};

/**
 * The NPC coherence-enrichment sub-pass: faction/secret overlays
 * (buildPoliticalNarrative) → faction-structure merge (mergeNPCLists) →
 * structural positions/goals/constraints (enrichNPCsWithStructure). Extracted so
 * BOTH full assembly (generateCoherence) and NPC section-regen (regenNPCsPipeline)
 * run the identical tail — a rerolled roster must carry the same factionAffiliation,
 * secrets overlay, and structuralPosition as a freshly generated one, not the
 * poorer raw shape. [generators-domain-3]
 * @param {*} settlement  a settlement-shaped object carrying the target npcs plus
 *   powerStructure/institutions/tier/config and the live state enrichment reads.
 *
 * THE ORDER OF THE RANKS (the owner's word of 2026-12-24): the people stand first by what their institutions give, so that the ties and
 * the conflicts can be made (`opts.between`); then the final ranks are laid once, by the one sum (people/settleStanding.js), and all
 * that reads a rank is laid after them: the handlers, the ties that lean on a place, the bands, the hall's capture, the structure.
 * @param {{ heldDealing?: Iterable<string>, displaced?: { has: (at: number) => boolean }, between?: (cards: Array<Record<string, any>>) => MadeBetween }} [opts]
 * @returns {Array} the enriched npc list
 */
/**
 * What is made between the first ranks and the final ones: the people (a reroll seats the kept among them), their ties, the conflicts.
 * `kept`: the people a reroll keeps as they are; `redraw`: the ties of those whose handler moved with the final ranks, null where the
 * ties are held. `relationships` is written again with the final ties.
 * @typedef {{ npcs: Array<Record<string, any>>, relationships: Array<Record<string, any>>, conflicts: Array<Record<string, any>>, kept: ReadonlySet<string>,
 *   redraw: ((cards: Array<Record<string, any>>, sources: ReadonlySet<unknown>) => Array<Record<string, any>>) | null }} MadeBetween
 */
export const enrichNpcCoherence = (settlement, opts = {}) => { // opts.heldDealing (POINT 128 U4, 128-S7 F2): the "How they deal" lines the people a reroll KEEPS hold, held first; opts.displaced (128-S12): the fresh slots the keepers take, which hold nothing
  const npcs = settlement.npcs || [];
  const summary = { ...genSettSummary(settlement), facts: () => factsOf(settlement) }; // CENSUS-4: the declared NPC pools answer the record's facts
  const secretsNow = npcs.map((n) => n?.secret?.what); const dealingNow = npcs.map((n, i) => (opts.displaced?.has(i) ? null : n?.presentation?.behaviour)); const enrichedNpcs = npcs.map((npc, idx) => { const e = buildPoliticalNarrative(npc, idx, summary, npcs, heldByOthers(secretsNow, idx), [...(opts.heldDealing || [])].reduce((held, line) => held.add(line), heldByOthers(dealingNow, idx))); secretsNow[idx] = e?.secret?.what; dealingNow[idx] = opts.displaced?.has(idx) ? null : e?.presentation?.behaviour; return e; }); // REVIEW-INTAKE-4: the overlay refuses a secret another figure holds (MERGE-R2: inside the census's declared draw); POINT 128 U4: and a "How they deal" line another figure holds
  const rawMergedNpcs = mergeNPCLists(
    enrichedNpcs,
    settlement.powerStructure?.factions || [],
    settlement.institutions || [],
    settlement.tier,
    settlement.config || {},
  );
  // ── THE PEOPLE CAR (PEOPLE-1 CAST, 2026-11-07). The density law's DISPERSAL and its rung
  // stamps (`applyDensityLaw.js :: disperseNamedRoster`, the §810 seam 2 that used to sit here)
  // are RETIRED FROM BIRTH: a card's standing in the powers is its `memberships`, written here
  // from the backing catalogue with the `other` powers' minted faces and each power's first,
  // second and third (people/castPowers.js, R-P3–R-P5; the mints and the ranks draw on keyed
  // forks of this seam's stream, `people-powers::…`, so nothing after them moves). PEOPLE-LAND
  // (M-2): the shim that derived the two old fields from the ranks is deleted; the structural
  // pass reads the memberships (npcStructure.js) and no card carries the old fields. This tail is still
  // the one BOTH full assembly and NPC section-regen run, so a regenerated cast carries the
  // same powers as a born one.
  // ── THE ALLEGIANCE TRAIN, car 1 (ALLEGIANCE-CAR1, 2026-11-08; the design §2): one forward pass,
  // A1 the memberships landed (rank null) → A2 the hidden allegiances dealt, each card on its own keyed
  // fork `people-allegiance::<card id>` of this seam's stream (domain/people/allegiance.js; the retired
  // corruptionPass step's roll, moved here so a regenerated cast deals its allegiances too) → A3 the
  // rank deal → A4 the handlers, draw-free, after the ranks they read. The receipts are left for the
  // assembly step's trace (steps/assembleSettlement.js); a regeneration's are dropped, as before.
  const rng = getActiveRng();
  const landed = landMemberships(settlement, rawMergedNpcs, rng, settlement?._seed ?? null); settleMisfitSecrets(landed.all, { carry: hasMarketInstitution(settlement.institutions || []) ? undefined : withoutMarketWords, refuses: payrollMisfitOf(settlement, landed.all) }); // S9 (PAGE-6, S9-POST.md): every card dealt (the births, the overlay, the mints), the misfit secrets settled draw-free before the temperament yield and the ranks read them; a town with no market carries a row as mergeNPCLists does; one line, so no cited line moves
  const dealt = dealAllegiances(settlement, landed.all, rng);
  // (ALLEGIANCE-CAR4: the retired pass's compromised short goal is gone — the agent's goal is the ALLEGIANCE
  // family's, dealt at A9 with every other card's, people/goals.js :: dealGoals.)
  const firstRanked = rankPowers(settlement, landed); titleAsHeld(settlement, firstRanked); // the seat is taken: its title in the ruler's form, before a sentence says it
  const allegiances = new Map(firstRanked.filter((card) => card.allegiance).map((card) => [card.id, { ...card.allegiance }]));
  assignHandlers(firstRanked, settlement);
  settlement.powerStructure = withHallCapture(settlement, firstRanked); // the conflicts read the relations between the powers
  // the ties are drawn over the cast in the order the page lists it
  const listed = new Map(enrichNPCsWithStructure(structuredClone(firstRanked), settlement).map((card, at) => [card.id, at]));
  firstRanked.sort((x, y) => (listed.get(x.id) ?? 0) - (listed.get(y.id) ?? 0));
  const made = opts.between?.(firstRanked) ?? { npcs: firstRanked, relationships: [], conflicts: [], kept: new Set(), redraw: null };
  const fresh = (/** @type {Record<string, any>} */ card) => !made.kept.has(String(card.id));
  placeAtLast(settlement, made, allegiances, fresh);
  leaveAllegianceReceipts(settlement, dealt);
  finishCast(settlement, made.npcs, fresh);
  if (made.redraw) made.relationships = tiesFollow(settlement, made.npcs, made.relationships).ties; // the ties that lean on a place are asked once, of the people as they now are
  settlement.powerStructure = withHallCapture(settlement, made.npcs, { rederive: true }); // A6 (car 2, J-13): the hall-capture state DERIVED, its ONE writer: after the ranks and handlers it reads, before the structural pass that reads it
  const asKept = new Map(made.npcs.filter((card) => !fresh(card)).map((card) => [card.id, { ...card }]));
  return enrichNPCsWithStructure(made.npcs, settlement).map((card) => (asKept.has(card.id) ? { ...asKept.get(card.id), structuralRank: card.structuralRank } : card)); // a kept person's lines are the maker's
};

/**
 * THE FINAL RANKS, and the handlers after them. An allegiance to a power its holder leads is withdrawn and a handler is dealt by the ranks,
 * so a person whose handler moved is tied again; an open tie counts in the sum, so the places are laid again until no such tie moved.
 * @param {*} settlement @param {MadeBetween} made @param {Map<unknown, Record<string, any>>} allegiances as they were dealt, before the first ranks, by the person's id
 * @param {(card: Record<string, any>) => boolean} fresh whom a reroll does not keep
 */
function placeAtLast(settlement, made, allegiances, fresh) {
  const town = { ...settlement, conflicts: made.conflicts };
  const handlerOf = (/** @type {Record<string, any>} */ card) => card.allegiance?.handler ?? null;
  const bands = (/** @type {Record<string, any>} */ card) => !fresh(card);
  const dealtTo = made.npcs.filter((card) => fresh(card) && allegiances.has(card.id));
  const keepTheirs = made.npcs.filter((card) => !fresh(card)).map((card) => ({ card, allegiance: card.allegiance && { ...card.allegiance } }));
  const withdrawn = new Set();
  for (let again = made.npcs.length; again > 0; again -= 1) {
    const before = new Map(made.npcs.map((card) => [card, handlerOf(card)]));
    for (const card of dealtTo) if (!withdrawn.has(card)) card.allegiance = { ...allegiances.get(card.id) };
    settleStanding(town, made.npcs, made.relationships, { bands, follow: false });
    assignHandlers(made.npcs, settlement);
    for (const { card, allegiance } of keepTheirs) if (allegiance) card.allegiance = { ...allegiance };
    for (const card of dealtTo) if (!card.allegiance) withdrawn.add(card);
    const moved = new Set(made.npcs.filter((card) => before.get(card) !== handlerOf(card)).map((card) => card.id));
    if (!moved.size || !made.redraw) break;
    const drawn = new Map(made.redraw(made.npcs, moved).map((tie) => [tie.from, tie]));
    const open = made.relationships.some((tie) => moved.has(tie.from) && !(tie.covert && drawn.get(tie.from)?.covert));
    made.relationships = made.relationships.map((tie) => drawn.get(tie.from) ?? tie);
    if (!open) break;
  }
}

/**
 * Run one coherence concern on a stable child stream when the caller provides
 * the pipeline's coherence RNG. Direct legacy callers keep the historical
 * shared-stream behaviour.
 *
 * @template T
 * @param {{fork:(label:string)=>any}|null} rng
 * @param {string} label
 * @param {() => T} operation
 * @returns {T}
 */
function inCoherenceSubstream(rng, label, operation) {
  if (!rng?.fork) return operation();
  const previousRng = setActiveRng(rng.fork(label));
  try {
    return operation();
  } finally {
    clearActiveRng(previousRng);
  }
}

/**
 * @param {*} settlement @param {any} coherenceRng @param {any} pins @param {any} seed
 * @param {(ties: Array<Record<string, any>>, npcs: Array<Record<string, any>>) => Array<Record<string, any>>} conflictsOf the conflicts these ties make, which the final ranks read
 */
export const generateCoherence = (settlement, coherenceRng = null, pins = null, seed = null, conflictsOf = () => []) => {
  if (!settlement) return settlement;

  // Each output owns a stable draw budget. Conditional work in NPC enrichment
  // (for example a stress overlay) cannot move the prominent-relationship
  // selection, and narrative-only work cannot rewrite canonical NPC state.
  //
  // ── THE ROSTER IS FINAL UNDER A HELD KEY (design §22 ruling 1, EM-R2). The key is the
  // RECORD PATH the producer writes, per `runPipeline`'s `@typedef Pins` — never a step name
  // and never an entity id. With `npcs` held, `enrichNpcCoherence` and its four producers
  // (buildPoliticalNarrative, mergeNPCLists, disperseNamedRoster, enrichNPCsWithStructure) do
  // not run and the `npc-enrichment` child stream is never forked.
  //
  // THE SKIP IS LAWFUL BECAUSE THE STREAM IS NAMED AND FORKED. `prng.js :: fork` derives a
  // child from (seed, label) alone, so a child that is never created cannot move a sibling
  // (§22.1 correction 1 admits a skip ONLY inside a writer's own named child stream; a writer
  // on a SHARED ambient stream must consume and discard instead). `relinkFactionMembers`
  // below is a MIRROR, not a producer, and is never gated (§22.1 correction 2).
  //
  // `pins` absent or null means today's behaviour EXACTLY: every existing caller keeps its
  // arity and `chooseOrPin` calls the thunk.
  const tiesOf = (/** @type {Array<Record<string, any>>} */ cast, only = {}) => drawTies(
    cast,
    { config: settlement.config || {}, institutions: settlement.institutions || [], tier: settlement.tier, government: settlement.powerStructure?.government ?? null, ruler: seatedRulerOf(settlement.powerStructure), seated: settlement.powerStructure },
    coherenceRng?.fork ? coherenceRng : getActiveRng(), only,
  );
  /** @type {MadeBetween | null} the ties and the conflicts, made between the first ranks and the final ones */
  let made = null;
  const between = (/** @type {Array<Record<string, any>>} */ cast) => {
    let held = true;
    const relationships = chooseOrPin(pins, 'relationships', () => { held = false; return tiesOf(cast); });
    made = { npcs: cast, relationships, conflicts: conflictsOf(relationships, cast), kept: new Set(), redraw: held ? null : (cards, sources) => tiesOf(cards, { sources }) };
    return made;
  };
  const mergedNpcs = chooseOrPin(pins, 'npcs', () => inCoherenceSubstream(
    coherenceRng,
    'npc-enrichment',
    // FIX-PUBLIC-VEIL (the second seat): the record's seed salts a veiled mint's opaque id at the cast seam. It is
    // LENT to the settlement for this call only (assembly attaches `_seed` after the seam; nothing on this path
    // read it before), so the enrichment's signature, pinned by packet EM-R2, is unchanged.
    () => {
      const lend = seed != null && settlement._seed == null;
      if (lend) settlement._seed = seed;
      try {
        return enrichNpcCoherence(settlement, { between });
      } finally {
        if (lend) delete settlement._seed;
      }
    },
  ));

  // A6 on a HELD roster (car 2): the enrichment above did not run, so the state is derived from the held cast here
  if (pins && Object.prototype.hasOwnProperty.call(pins, 'npcs')) settlement.powerStructure = withHallCapture(settlement, mergedNpcs);

  // ── THE PEOPLE CAR (PEOPLE-4 TIES, 2026-11-07; R-P7): ONE OUTGOING TIE PER CARD, drawn HERE over
  // the final cast — after the memberships the target rule reads ("× 3 when the two share a
  // power") and the `other` mints — on the seam's own keyed family (`people-ties::<card id>`,
  // people/ties.js). The population step's pair-saturation writer is retired. A held
  // `relationships` key is the DM's and is not redrawn.
  // THE RANKS ARE LAID AFTER THE TIES (2026-12-24), so the draw stands between the two (`between`, above); a held roster is
  // not ranked here, and its ties are drawn over it as it stands.
  const relationships = /** @type {MadeBetween | null} */ (made)?.relationships ?? chooseOrPin(pins, 'relationships', () => tiesOf(mergedNpcs));
  // ── A9, THE GOALS (the allegiance train, car 4; the design §2 and §6): every card's SHORT and LONG goal, drawn at the
  // END of the seam — after the ranks, the agents, the handlers and the ties the families bind — on the seam's own keyed
  // family (`people-goals::<card id>`, people/goals.js), from the families each card's record supports. A held `npcs`
  // key is the DM's cast: its goals are not redrawn.
  const npcsHeld = !!pins && Object.prototype.hasOwnProperty.call(pins, 'npcs');
  // SECRETS-1 (2026-11-17, the owner's word; ruling RS1): the very rare secrets, dealt beside the goals by the seed's keyed hash, no draw taken
  // GOALS-2 (the chair's rulings of 12:05 and 12:37 UTC): the deal, the rare deal, then ONE post-pass by each card's final
  // secret (the want refused beside the card's own secret, no other card touched; people/goals.js)
  const dealtGoals = npcsHeld ? mergedNpcs : dealGoals(settlement, mergedNpcs, relationships, coherenceRng?.fork ? coherenceRng : getActiveRng());
  const goaledNpcs = npcsHeld ? mergedNpcs : dealingLinesOfTown(refuseWantsBesideSecrets(settlement, dealRareSecrets(settlement, dealtGoals, relationships, { seed: seed ?? settlement._seed }), relationships, { receiptsOf: dealtGoals }).map(boundReflexives), seed ?? settlement._seed); // E8b, then E13b: after the last draw
  const withTies = { ...settlement, npcs: goaledNpcs, relationships };

  const history = settlement.history || {};

  // Historical character string
  const historicalCharacter = inCoherenceSubstream(
    coherenceRng,
    'historical-character',
    () => buildStressProfile(
      history.historicalEvents || [],
      settlement.tier,
      settlement.config, factsOf(settlement), // F11, CENSUS-1c: the reserve line's declared wall-free sibling; one line, so no cited line moves
    ),
  );

  // Prominent relationship narrative
  const prominentRelationship = inCoherenceSubstream(
    coherenceRng,
    'prominent-relationship',
    () => genRelNarrative(withTies),
  );

  // Coherence contradiction notes
  const coherenceNotes = inCoherenceSubstream(
    coherenceRng,
    'coherence-notes',
    () => genCoherence(settlement),
  );

  // Siege narrative (separate from currentTensions array). The producer AND the
  // "strings only" filter live together in the history-coherence leaf, so the
  // reroll path stores the field under exactly this rule rather than a
  // re-implemented one.
  const siegeNarrativeStr = inCoherenceSubstream(
    coherenceRng,
    'siege-capability',
    () => historySiegeNarrative(history),
  );

  return {
    ...settlement,
    npcs: goaledNpcs,
    relationships,
    prominentRelationship,
    coherenceNotes,
    history: {
      ...history,
      historicalCharacter,
      currentTensions: history.currentTensions || [], // always keep as array
      siegeNarrative: siegeNarrativeStr,
    },
  };
};
import { powersStrongestFirst } from '../domain/display/powersStrongestFirst.js'; // D4 (RULING G2): at the file's end, so no cited line moves

import { governmentMatchName } from '../data/governmentNameAliases.js'; // CULTURE-TRUE 127 (U6b, 127-11 (4)): a renamed government matches as its old name
import { officeAsHeld } from '../data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-35 (6)): the one print door at the composer; at the end of the file, so no cited line moves
import { seatedRulerOf } from '../domain/seat/seatOffice.js'; // GOVERNMENT ONE 7: whose first the seat's person is; at the end, so no cited line moves
import { prosperityRank01 } from '../domain/prosperityRank.js';
import { personShownOf } from '../domain/seat/rulerTitleShown.js'; import { titleAsHeld } from '../domain/seat/titleAsHeld.js'; // R90: a sentence of a birth names the ruler by the official title, in the ruler's form
import { settleStanding } from './people/settleStanding.js'; // the final ranks and what follows them; at the end, so no cited line moves
import { tiesFollow } from './people/tiesFollow.js';
