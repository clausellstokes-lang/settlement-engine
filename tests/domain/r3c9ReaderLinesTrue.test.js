/**
 * THE BAR'S ROWS LEFT TO THIS LANE, HELD TRUE WHERE THEY PRINT (R3-CODE-C-9; the chair's lane
 * docs/chair/2026-11-14/bar-0-rows/BAR-0-ROWS-r3c.json, rows n80, n240, n299 and n15; the chair's rulings in
 * docs/chair/2026-11-14/briefs/BRIEF-R3-CODE-C-9.md, vetoable by the owner).
 *
 * n80 · A LINE THAT NAMES WHERE THE FOOD COMES FROM READS THE FOOD RECORD: a source a famine failed
 *   (`foodRecord.failedSource`; the mill grinds the grain, so grain and the mill fail together, as the food record's
 *   one type and resourceGenerator.js :: FAILED_SOURCE_CHAIN read them) is not named as feeding the town. The line's one
 *   reader (domain/foodways.js :: foodwaysLineOf) gives the sources that still feed it, or, where none does, the
 *   composer's own claimless sentence. Agiospolis (bar0-city-under_siege+famine-rand-1): "The table rests on fish from
 *   the local waters." beside `failedSource: "fish"`.
 *
 * n240 · the faith's subordinate line ("{faith} answers to {hall}. Its priests look after their flocks and have no say
 *   in the hall.", factionDynamics.js) reads the faith's standing the same record prints: World/Faith gives the strongest
 *   religious power a voice in the town's affairs (faithReading.js :: factionLine: a small voice, a voice, real weight)
 *   wherever it stands, so the line is not drawn. Gortfell (bar0-town-calm-rand-1): beside "Clergy and church
 *   institutions exercise meaningful civic influence ..." and "A voice in the town's affairs belongs to the Religious
 *   Authorities."
 *
 * Beer (the eighth seat's named row; the chair's ruling, its L05's): a good is claimed as made here only where every
 *   house its chain needs stands; the grain chain names a Mill and Bakers and no brewer, so "beer" is listed in a grain
 *   row only where a brewer (a Brewery or Brewer) stands on the roster. r2r-town-24 (town of 423): "bread, beer, animal
 *   feed · Complete production chain in place" with Inns and Taverns and no brewer.
 *
 * n15 · the governance account (domain/display/governanceAccount.js, composed on display) names the powers that have
 *   broken with the hall and what that costs it. A criminal row at the adversarial capture rung is the hall hunting a
 *   rival it is beating (factionDynamics.js :: govCriminalRelation; the Power tab's "works against {ruler}, and {ruler}
 *   is winning", dmPowerLines.js): it is not a power that "no longer takes the hall's orders", and the hall's orders hold.
 *   Shankou (bar0-metropolis-calm-rand-1): "It can no longer make its orders hold alone, though the hall still gives
 *   them." beside Ducal Governorship 30 (Strong) and the Thieves' Guild 8 (Suppressed).
 *
 * The towns are born as the reader's probes bear them (REVIEW-R3-CODE-C births.mjs :: cfgFor; the bar's towns by
 * REVIEW-BAR-0 render.bar0.jsx :: cfgFor, the rr pattern). Each arm collects first and asserts on the collection, and
 * asserts that it saw its line print (a guard that never sees its line proves nothing).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { foodwaysLineOf, sourcesNamedIn } from '../../src/domain/foodways.js';
import { governanceAccountOf, governanceStressTypesOf } from '../../src/domain/display/governanceAccount.js';
import { faithLinesOf, faithReadingOf } from '../../src/domain/dossier/faithReading.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
const SIZES = '(thorp|hamlet|village|town|city|metropolis)';
/** The reader's cfgFor (r2r-, r2s-, rr3-, rr3p-) and the bar's (bar0-, the rr pattern), in effect verbatim. @param {string} seed */
const cfgFor = (seed) => {
  let m = seed.match(/^r2r-(\w+)-(\d+)$/);
  if (m) return birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] });
  m = seed.match(new RegExp(`^r2s-(\\w+)-${SIZES}-(\\d+)$`));
  if (m) return birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] });
  m = seed.match(new RegExp(`^rr3p-${SIZES}-([a-z_+]+)-([a-z_]+)-(\\d+)$`));
  if (m) {
    const route = m[3] === 'rand' ? {} : { tradeRouteAccess: m[3] };
    return birthConfig({ ...DEFAULT_CONFIG, ...route, settType: m[1], selectedStressesRandom: false, selectedStresses: m[2] === 'calm' ? [] : m[2].split('+'), monsterThreat: 'plagued', priorityMilitary: 10 + (Number(m[4]) % 3) * 10 });
  }
  m = /** @type {RegExpMatchArray} */ (seed.match(new RegExp(`^(?:rr3|bar0)-${SIZES}-([a-z_+]+)-([a-z_]+)-(\\d+)$`)));
  const route = m[3] === 'rand' ? {} : { tradeRouteAccess: m[3] };
  return birthConfig({ ...DEFAULT_CONFIG, ...route, settType: m[1], selectedStressesRandom: false, selectedStresses: m[2] === 'calm' ? [] : m[2].split('+'), _randomizePriorities: true });
};
/** @param {string} seed */
const bear = (seed) => generateSettlementPipeline(cfgFor(seed), null, { seed, customContent: {} });

/**
 * n80's towns, each under a famine: Agiospolis (siege and famine, fish failed), a thorp of 6 (fish), a city whose grain
 * failed beside its herds, a metropolis whose grain failed beside fish and a mill, a village under siege and famine
 * (herds failed beside fish), and a city whose grain and mill both stop.
 */
const FAMINE_TOWNS = ['bar0-city-under_siege+famine-rand-1', 'rr3p-thorp-famine-rand-0', 'r2s-famine-city-3', 'r2s-famine-metropolis-3', 'rr3-village-under_siege+famine-rand-3', 'rr3-city-under_siege+famine-rand-5'];
/**
 * Towns with no famine and no fished-out water: their line is the record's, untouched. (R3-CODE-C-10 (b): r2r-village-35,
 * whose river fishery the record calls depleted, is now guarded in tests/domain/r3c10FoodLinesTrue.test.js; a village of
 * the same size whose water stands, r2r-village-2, takes its place.)
 */
// BAR5-FOOD (2026-11-16, re-keyed by identity): r2r-village-2's line now names its farmland's grain (`foodways.js ::
// farmedOneFrame`, L3.foodModel), so its line is not the record's own; r2r-village-3, calm and with no farmland, keeps the case (28 of
// the census's 60 calm villages read a print-time twin at the tip). The assertion is unchanged.
const CALM_TOWNS = ['r2r-village-3', 'bar0-town-calm-rand-1'];

/** n240's towns: Gortfell, villages, towns and cities whose faith stood below half the hall, under siege and occupation. */
// RE-AIMED 2026-12-22 (the grid's law): were bar0-town-calm-rand-1, r2r-village-12, r2s-occupied-town-1, rr3-town-under_siege-rand-0 and
// r2r-metropolis-0; in each today no Religion power stands below half the power in the seat with its voice printed
// RE-AIMED 2026-12-23 (81215189b0: every major power that something supports stands): r2s-occupied-town-3 and rr3-town-under_siege-rand-11 hold no faith below half the
// seat with its voice printed; the lowest of each family that does is -0 and -5
// RE-KEYED 2026-12-25: r2r-metropolis-60 -> -6, why: no faith stands below half its seat there now; the lowest of its family where one does with its voice printed
const FAITH_TOWNS = ['bar0-town-calm-rand-24', 'r2r-village-47', 'r2r-village-15', 'r2s-occupied-town-0', 'rr3-town-under_siege-rand-5', 'rr3-city-under_siege-rand-2', 'r2r-metropolis-6'];
const NO_SAY = 'have no say in the hall';
/** The beer towns: grain rows with no brewer standing (an occupied town among them), and towns whose brewer stands. */
const NO_BREWER_TOWNS = ['r2r-town-24', 'r2r-town-2', 'r2s-occupied-town-1', 'rr3-town-wartime-rand-5', 'rr3p-city-calm-rand-0'];
const BREWER_TOWNS = ['r2r-town-39', 'r2r-city-1', 'r2r-metropolis-3'];
/**
 * n15's towns: Shankou, and towns whose only competitive tie with the hall is the adversarial criminal rung.
 * TAIL-POWERS-B-5, RE-KEYED BY IDENTITY: r2r-town-58 (Ainkarez) left the arm by a DECLARED MOVE of the defence record,
 * 07ebe8bdc (COHERENCE-UPKEEP: the five upkeep gates read keepOf(prosperity), "86 readiness labels move"; landed by
 * 33b12cbef, JOIN-1 · 9): its weaker defence moves the legitimacy multipliers, the Merchant Council 36 Dominant -> 29
 * Strong and the Thieves' Guild 14 -> 17 Minor, and the hall's rung adversarial -> equilibrium (the tie "tense"), so it
 * hunts no rival and its account names none (holdAlone false, no "no longer takes the hall's orders"). The town-size seat is
 * taken by r2s-slave_revolt-town-3 (Zhongba: the Church Council's ONE tie, the Thieves' Guild, competitive at the
 * adversarial rung), the census's town whose only tie with the hall is that rung.
 */
// RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit); BOTH LANES' ROW (the seat's FLIP-LIST U6, fortune's B1): Shankou (bar0-metropolis-calm-rand-1) and
// Markaztappa (r2r-city-12) lit hold no tie at the adversarial rung; the lowest bar0-metropolis-calm-rand and r2r-city whose
// hall hunts an underworld at that rung, its only competitive tie, are rand-4 (Yekekotan; 4 21 23 28 30 31 33 35 of 200) and
// city-16 (Copantzin; 16 22 23 34 43 55 65 113 of 200)
// CULTURE-TRUE 127 (U6b, the thirteenth chair's 127-11, 2026-11-30): r2s-slave_revolt-town-3 (Zhongba) was governed by the Church
// Council, which is born the Temple Council now; a renamed government re-deals its town (127-11 (1)), and Zhongba's hall no longer
// hunts at the adversarial rung (hunted 0). The town-size seat is taken by the lowest r2r-town whose hall does, measured:
// r2r-town-58 (Ainkarez; 58 145 171 of 200), the arm's own earlier specimen, back at that rung.
// RE-AIMED 2026-12-22 (the grid's law): r2r-metropolis-10 (Botnhaug) hunts no rival today; the next r2r metropolis that does is -11.
// r2r-town-58 is now also at odds with the Merchants, a second tie; the lowest r2r town whose only tie with the hall is that rung is -0
// RE-AIMED 2026-12-23 (81215189b0: every major power that something supports stands): r2r-town-0 hunts no rival; the lowest r2r town whose only tie with
// the hall is that rung is -38 (38 83 105 113 of 0..113)
// RE-AIMED 2026-12-23 (the forge's figures set for the opening): r2r-town-38's hall leaves its underworld alone and r2r-metropolis-11's is bought by it; the
// lowest whose hall hunts at that rung, its only quarrel, are r2r-town-8 and r2r-metropolis-2
// RE-KEYED 2026-12-25: bar0-metropolis-calm-rand-4 -> -31, r2r-city-16 -> -22, why: the first's hall hunts no underworld now, the second's has a second quarrel of its own; the lowest of its family whose hall does, its only quarrel
const HUNTED_TOWNS = ['bar0-metropolis-calm-rand-31', 'r2r-town-8', 'r2r-city-22', 'r2r-metropolis-2'];
const HOLD_ALONE = /can no longer enforce (?:its orders|them|it) alone/;
/** @param {any} s */
const brewerStands = (s) => (s.institutions || []).some((/** @type {any} */ i) => /^brew/i.test(String(i?.name || '')));
/** @param {any} s */
const grainRows = (s) => (s.resourceAnalysis?.exports || []).filter((/** @type {any} */ e) => e.chain === 'grain');

/** The sources a famine's failure stops: the failed one; grain and the mill together (the mill grinds the grain). @param {unknown} failed */
const stoppedBy = (failed) => (failed === 'grain' || failed === 'mill' ? ['grain', 'mill'] : failed ? [String(failed)] : []);

/** Every fish water the town has is depleted (R3-CODE-C-10 (b)). @param {any} s */
const fishedOut = (s) => {
  const waters = (s.resourceAnalysis?.resourceConditions || []).filter((/** @type {any} */ c) => ['fishing_grounds', 'river_fish'].includes(c.key));
  return waters.length > 0 && waters.every((/** @type {any} */ c) => c.condition === 'depleted');
};

/** @type {Array<any>} */ let famineTowns = [];
/** @type {Array<any>} */ let calmTowns = [];
/** @type {Array<any>} */ let faithTowns = [];
/** @type {Array<any>} */ let noBrewerTowns = [];
/** @type {Array<any>} */ let huntedTowns = [];
/** @type {Array<any>} */ let brewerTowns = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  famineTowns = FAMINE_TOWNS.map(bear);
  calmTowns = CALM_TOWNS.map(bear);
  faithTowns = FAITH_TOWNS.map(bear);
  noBrewerTowns = NO_BREWER_TOWNS.map(bear);
  brewerTowns = BREWER_TOWNS.map(bear);
  huntedTowns = HUNTED_TOWNS.map(bear);
}, 180000);

describe('n80: the foodways line names no source the famine failed', () => {
  it('every surface\'s line (the one reader, and the identity record it stores) names only what still feeds the town', () => {
    const seen = famineTowns.map((s) => {
      const record = s.economicState.foodSecurity.foodRecord;
      const stopped = stoppedBy(record.failedSource);
      const line = foodwaysLineOf(s) || '';
      const identity = String(s.culturalIdentity?.foodways || '');
      return {
        town: s.name, failed: record.failedSource, line,
        namesFailed: sourcesNamedIn(line).filter((src) => stopped.includes(src)),
        identityNamesFailed: sourcesNamedIn(identity).filter((src) => stopped.includes(src)),
        // R3-CODE-C-10 (b): a fish water the record calls depleted, every one the town has, does not still feed it.
        stillFed: record.foodSources.filter((/** @type {string} */ src) => !stopped.includes(src) && !(src === 'fish' && fishedOut(s))),
      };
    });
    // The arm saw its famines and its lines.
    expect(seen.every((t) => t.failed && t.line.length > 0)).toBe(true);
    expect(seen.filter((t) => t.namesFailed.length || t.identityNamesFailed.length)).toEqual([]);
    // Where a source still feeds the town, the line names it (it says what still feeds it, not only what does not).
    const fedStill = seen.filter((t) => t.stillFed.length);
    expect(fedStill.length).toBeGreaterThanOrEqual(2);
    expect(fedStill.filter((t) => !sourcesNamedIn(t.line).some((src) => t.stillFed.includes(src)))).toEqual([]);
  });

  it('a town with no famine keeps the record\'s own line, unchanged', () => {
    const seen = calmTowns.map((s) => ({ town: s.name, failed: s.economicState.foodSecurity.foodRecord.failedSource, same: foodwaysLineOf(s) === s.economicState.foodSecurity.foodRecord.foodwaysLine.trim() }));
    expect(seen.map((t) => [t.failed, t.same])).toEqual(CALM_TOWNS.map(() => [null, true]));
  });
});

describe('n240: the faith is not said to have no say in the hall where the record gives it a voice', () => {
  it('no relationship line says it beside the World/Faith voice the same town prints', () => {
    const seen = faithTowns.map((s) => {
      // TAIL-CRISIS batch 4 (READ-ALL 03046, re-keyed by identity): a faith the record stands Suppressed prints its standing, not a voice
      const voice = faithLinesOf(faithReadingOf(s)).find((line) => /People listen (?:now and then )?to |Much of the real power here is with | suppressed in /.test(line)) || '';
      const rows = (s.powerStructure?.factionRelationships || []).filter((/** @type {any} */ r) => String(r.narrative || '').includes(NO_SAY));
      return { town: s.name, voice, noSay: rows.map((/** @type {any} */ r) => r.narrative) };
    });
    // The arm saw the faith's voice print in every town it reads.
    expect(seen.filter((t) => !t.voice)).toEqual([]);
    expect(seen.filter((t) => t.noSay.length)).toEqual([]);
  });

  it('the faith and the hall still stand in each town (the arm reads the pair it means)', () => {
    const pairs = faithTowns.map((s) => {
      const ps = s.powerStructure || {};
      const gov = (ps.factions || []).find((/** @type {any} */ f) => f.isGoverning);
      const faith = (ps.factions || []).find((/** @type {any} */ f) => f.category === 'religious' && !f.isGoverning);
      return Boolean(gov && faith && faith.power / Math.max(1, gov.power) < 0.5);
    });
    expect(pairs).toEqual(FAITH_TOWNS.map(() => true));
  });
});

describe('beer: a grain row lists beer only where a brewer stands', () => {
  it('no grain row names beer where no brewer stands, and the row keeps its other goods', () => {
    const seen = noBrewerTowns.map((s) => ({ town: s.name, brewer: brewerStands(s), rows: grainRows(s).map((/** @type {any} */ e) => e.product) }));
    // The arm reads towns with a grain row and no brewer.
    expect(seen.filter((t) => t.brewer || !t.rows.length)).toEqual([]);
    expect(seen.filter((t) => t.rows.some((/** @type {string} */ p) => /\bbeer\b/.test(p)))).toEqual([]);
    expect(seen.filter((t) => !t.rows.some((/** @type {string} */ p) => /\bbread\b/.test(p)))).toEqual([]);
  });

  it('where a brewer stands, the grain row still lists beer', () => {
    const seen = brewerTowns.map((s) => ({ town: s.name, brewer: brewerStands(s), beer: grainRows(s).some((/** @type {any} */ e) => /\bbeer\b/.test(e.product)) }));
    expect(seen.map((t) => [t.brewer, t.beer])).toEqual(BREWER_TOWNS.map(() => [true, true]));
  });
});

describe('n15: a hunted underworld the hall is beating is not said to break its orders', () => {
  it('the account names no such rival and says no cost of it', () => {
    const seen = huntedTowns.map((s) => {
      const text = governanceAccountOf(s, { primaryStress: governanceStressTypesOf(s)[0] ?? null })?.text || '';
      const gov = s.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning)?.faction;
      const hunted = (s.powerStructure.factionRelationships || []).filter((/** @type {any} */ r) => r.pair.includes(gov) && r.captureState === 'adversarial');
      return { town: s.name, hunted: hunted.length, account: text.length, holdAlone: HOLD_ALONE.test(text), noOrders: hunted.some((/** @type {any} */ r) => text.includes(`${r.pair.find((/** @type {string} */ n) => n !== gov)} no longer takes the hall's orders`) || text.includes(`${r.pair.find((/** @type {string} */ n) => n !== gov)} takes the hall's orders no longer`)) };
    });
    // The arm reads towns whose hall hunts an underworld at the adversarial rung, and an account in each.
    expect(seen.filter((t) => !t.hunted || !t.account)).toEqual([]);
    expect(seen.filter((t) => t.holdAlone || t.noOrders)).toEqual([]);
  });
});
