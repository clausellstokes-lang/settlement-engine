/**
 * TAIL-HISTORY-3 batch 3 (2026-11-15; the chair's ruling Y13, Y5 widened to every tension type): a current tension whose
 * own event is not on the town's timeline narrated that event in the past tense (a crime wave that "overwhelmed the
 * authorities" and the vigilantes who "began to form", rival guilds that "fought", a leader who "died or left", a debt the
 * settlement "owed") in a town whose past holds none of it (thirteen types; 626 tensions in the census's 720). Such a
 * tension now takes its template's `byMemory.unanchored` words (historyGenerator.js :: tensionByMemory): a live quarrel,
 * present tense, under the type's own label; the slot keeps its draw. A description the selection wrote for the town
 * (the scarcity's lead and its top issue) is kept: the twin replaces only the template's own words.
 *
 * THIS FILE REDS WHEN such a tension prints its event's past again (the smallest and the largest census town of each
 * type), when the scarcity's own lead is overwritten, or when a tension whose own event IS on the timeline loses its
 * own words (each KEEP).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const dials = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };

/** A census town, as its births script makes it. */
const bornCensus = (/** @type {string} */ seed) => {
  const forced = /^r2s-(.+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/.exec(seed);
  const calm = /^r2r-(thorp|hamlet|village|town|city|metropolis)-\d+$/.exec(seed);
  const tier = forced ? forced[2] : /** @type {RegExpExecArray} */ (calm)[1];
  const cfg = forced ? { ...DEFAULT_CONFIG, ...dials, settType: tier, selectedStressesRandom: false, selectedStresses: [forced[1]] } : { ...DEFAULT_CONFIG, ...dials, settType: tier };
  return generateSettlementPipeline(birthConfig(cfg), null, { seed, customContent: {} });
};

/**
 * Per type: the template's own past-tense words (they must NOT print in an unanchored tension), and a
 * phrase of the live quarrel that prints instead (and never in a KEEP). The table is the test's own, so it reds on a base that has no twin.
 * @type {Record<string, { past: RegExp, live: RegExp }>}
 */
const WORDS = {
  crime_wave: { past: /Vigilantes began to form bands|more crime than the authorities could stop|"Vigilantes"|The vigilantes have begun/, live: /Crime is rising faster than those in charge can answer it/ },
  resource_scarcity: { past: /became scarce, causing hoarding|Price regulators/, live: /A critical resource is running short/ },
  guild_conflict: { past: /Rival guilds fought|Established guilds|Upstart guilds|sabotaging both guilds/, live: /Guild and non-guild traders are fighting/ },
  legitimacy_crisis: { past: /was openly and widely questioned, and no one could agree/, live: /is openly and widely questioned, and no one can agree/ },
  outside_debt: { past: /settlement owed a heavy debt|was preparing to collect|profited and escaped/, live: /owes a heavy debt to an outside power/ },
  external_threat: { past: /approaching danger set people arguing/, live: /There is news of approaching danger, and people disagree/ },
  leadership_vacuum: { past: /The last strong leader died or left|The departed leader left|Multiple weak claimants/, live: /No one holds a firm grip on the leadership/ },
  succession_crisis: { past: /The ruler of the time was ageing or ill|several people hoped to come next/, live: /People are arguing about who will lead next/ },
  magical_controversy: { past: /People here were divided over the place of magic/, live: /There is a quarrel over the place of magic here/ },
  trade_dispute: { past: /terms of trade turned bad|Merchants tied to the old partner/, live: /terms of trade is getting worse and costing everyone here money/ },
  population_friction: { past: /old population fell into small quarrels/, live: /old population are always quarrelling over small things/ },
  religious_tension: { past: /ways of keeping one, competed for influence/, live: /ways of keeping one, compete for influence/ },
  infiltration_fear: { past: /There were rumours of enemy agents in the settlement/, live: /There are rumours of enemy agents in the settlement/ },
};

// RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the tuning):
// each seed is the lowest of its family that holds the row's premise and prints its words. Moved: crime_wave r2r-metropolis-8 -> r2r-metropolis-0; resource_scarcity r2r-thorp-59 -> r2r-thorp-4; resource_scarcity r2r-metropolis-6 -> r2r-metropolis-8; guild_conflict r2r-town-0 -> r2r-town-2; guild_conflict r2s-religious_conversion-metropolis-3 -> r2s-religious_conversion-metropolis-6; outside_debt r2s-indebted-metropolis-1 -> r2s-indebted-metropolis-0; external_threat r2r-metropolis-1 -> r2r-metropolis-4; magical_controversy r2r-thorp-0 -> r2r-thorp-53; magical_controversy r2r-city-16 -> r2r-city-12; trade_dispute r2r-village-11 -> r2r-village-45; trade_dispute r2r-metropolis-13 -> r2r-metropolis-43; population_friction r2r-thorp-42 -> r2r-thorp-14; religious_tension r2r-city-24 -> r2r-city-0; infiltration_fear r2r-thorp-12 -> r2r-thorp-20; infiltration_fear r2s-under_siege-city-1 -> r2s-under_siege-city-31.
// RE-KEYED 2026-12-25 (the towns had moved before the pass over every sentence): each by the rule above, the lowest of its family: resource_scarcity r2r-thorp-4 -> 117
// and r2r-metropolis-8 -> 23; in KEEP religious_tension r2r-hamlet-232 -> 188.
/** [seed, type]: the smallest and the largest census town holding the type's tension with no event of it on the timeline */
const UNANCHORED = [
  // 2026-12-22: today's settlements (the seat law 3 and the names re-dealt the draw): guild_conflict's two and
  // external_threat's largest are the next that hold their tension with no event of it.
  // RE-ANCHORED AT POINT 116 (the trouble law lit, 2026-11-25; LAND-116, the chair's ruling B): r2r-thorp-16 lit holds no crime_wave;
  // the smallest census town (by size, then population) holding it unanchored, lit, is r2r-thorp-8. The largest is kept.
  ['r2r-thorp-8', 'crime_wave'], ['r2r-metropolis-0', 'crime_wave'],
  ['r2r-thorp-117', 'resource_scarcity'], ['r2r-metropolis-23', 'resource_scarcity'],
  ['r2r-town-2', 'guild_conflict'], ['r2s-religious_conversion-metropolis-6', 'guild_conflict'],
  ['r2s-insurgency-thorp-2', 'legitimacy_crisis'], ['r2s-slave_revolt-metropolis-2', 'legitimacy_crisis'],
  ['r2s-indebted-thorp-2', 'outside_debt'], ['r2s-indebted-metropolis-0', 'outside_debt'],
  ['r2r-thorp-10', 'external_threat'], ['r2r-metropolis-4', 'external_threat'],
  ['r2s-politically_fractured-thorp-0', 'leadership_vacuum'], ['r2s-politically_fractured-metropolis-2', 'leadership_vacuum'],
  ['r2s-succession_void-thorp-3', 'succession_crisis'], ['r2r-metropolis-6', 'succession_crisis'],
  ['r2r-thorp-53', 'magical_controversy'], ['r2r-city-12', 'magical_controversy'],
  ['r2r-village-45', 'trade_dispute'], ['r2r-metropolis-43', 'trade_dispute'],
  ['r2r-thorp-14', 'population_friction'], ['r2s-plague_onset-city-1', 'population_friction'],
  ['r2s-infiltrated-thorp-3', 'religious_tension'], ['r2r-city-0', 'religious_tension'],
  ['r2r-thorp-20', 'infiltration_fear'], ['r2s-under_siege-city-31', 'infiltration_fear'],
];
/** [seed, type]: a census town holding the type's tension WITH its own event on the timeline */
// RE-ANCHORED AT POINT 116 (the trouble law lit, 2026-11-25; LAND-116, the chair's ruling B): r2r-town-16 lit holds no guild_conflict; the
// smallest census town holding it WITH its own event on the timeline, lit, is r2r-town-28.
// RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the tuning):
// each seed is the lowest of its family that holds the row's premise and prints its words. Moved: resource_scarcity r2r-thorp-57 -> r2r-thorp-46; guild_conflict r2r-town-28 -> r2r-town-73; outside_debt r2r-hamlet-23 -> r2r-hamlet-212; leadership_vacuum r2r-town-30 -> r2r-town-113; magical_controversy r2r-hamlet-1 -> r2r-hamlet-46; population_friction r2r-thorp-13 -> r2r-thorp-205; religious_tension r2r-hamlet-55 -> r2r-hamlet-232; infiltration_fear r2r-thorp-36 -> r2r-thorp-95.
const KEEP = [['r2r-thorp-46', 'resource_scarcity'], ['r2r-town-73', 'guild_conflict'], ['r2r-hamlet-212', 'outside_debt'], ['r2r-thorp-16', 'external_threat'], ['r2r-town-113', 'leadership_vacuum'], ['r2r-village-9', 'succession_crisis'], ['r2r-hamlet-46', 'magical_controversy'], ['r2r-thorp-205', 'population_friction'], ['r2r-hamlet-188', 'religious_tension'], ['r2r-thorp-95', 'infiltration_fear']];

/** @param {any} town @param {string} type */
const tensionOf = (town, type) => (town.history?.currentTensions || []).find((/** @type {any} */ t) => t.type === type);
/** @param {any} t */
const wordsOf = (t) => JSON.stringify([t.description, t.factions, t.plotHooks]);
/** @param {any} town @param {string} type */
const ownOnTimeline = (town, type) => (town.history?.historicalEvents || []).some((/** @type {any} */ e) => e.templateType === type);

describe('TAIL-HISTORY batch 3 (Y13): every tension type with no event of its own on the timeline is told as a live quarrel', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

  test('the twenty-six: no past of an event the timeline does not hold; the live quarrel prints instead', () => {
    expectNoSeedFailures(collectSeedFailures(UNANCHORED.map(([seed, type]) => `${seed}|${type}`), (key) => {
      const [seed, type] = key.split('|');
      const town = bornCensus(seed);
      expect(ownOnTimeline(town, type), `${seed}: no ${type} on the timeline`).toBe(false);
      const t = tensionOf(town, type);
      expect(Boolean(t), `${seed} holds its ${type} tension (the draw is kept)`).toBe(true);
      expect(wordsOf(t), `${key}: its words carry the live quarrel`).toMatch(WORDS[type].live);
      // anchored: the same words are shown directly above to carry the live quarrel
      expect(wordsOf(t), key).not.toMatch(WORDS[type].past);
      expect(t.description, key).toMatch(WORDS[type].live);
      expect(t.factions.length, `${key}: its parties (two where the names fold together, as at the base)`).toBeGreaterThanOrEqual(2);
    }), 'the unanchored tensions tell a live quarrel');
  }, 900_000);

  test('KEEP: the scarcity a selection wrote for the town keeps its own lead (r2r-thorp-16: the levy)', () => {
    const t = tensionOf(bornCensus('r2r-thorp-16'), 'resource_scarcity');
    expect(t.description).toMatch(/^The levy has taken workers from the fields/);
  }, 300_000);

  test('KEEP: a tension whose own event is on the timeline keeps its own words', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP.map(([seed, type]) => `${seed}|${type}`), (key) => {
      const [seed, type] = key.split('|');
      const town = bornCensus(seed);
      expect(ownOnTimeline(town, type), `${seed}: its ${type} is on the timeline`).toBe(true);
      const t = tensionOf(town, type);
      expect(Boolean(t), `${seed} holds its ${type} tension`).toBe(true);
      // its own words: the template's or, where its past event printed them, an authored variant (apartFromOwnEvent)
      expect(wordsOf(t), `${key}: its words open on a printed description`).toMatch(/^\["[A-Z]/);
      // anchored: the same words are shown directly above to open on a printed description (not null, not empty)
      expect(wordsOf(t), key).not.toMatch(WORDS[type].live);
    }), 'the anchored tensions keep their event');
  }, 600_000);
});
