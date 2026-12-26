/**
 * tests/generators/tailNarrativeRows.test.js — TAIL-NARRATIVE (READ-ALL 2026-11-14, the group NARRATIVE's worklist), one
 * collected guard a batch. Each row is a census town (born exactly as the census borns it) and a sentence the reader
 * flagged there, read false against that town's own record; each KEEP row is a true sibling that must still print.
 *
 * BATCH 1 — `narrativeText.js` (PRESSURE_SENTENCES, POLITICAL_FLAVOR, famineFoodIsPower) and the pressure detail's
 * roster flags (`narrativeGenerator.js :: genPressureDetail`: hasWarehouse, hasCivicHall, hasForce, millExports).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { PRESSURE_SENTENCES, POLITICAL_FLAVOR } from '../../src/generators/narrativeText.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { founderAgrees } from '../../src/generators/narrative/foundingRowAdmits.js';
// RE-KEYED 2026-12-25 (what lies in a place's past, its powers and its food moved with the days of 2026-12-24 and 25): the lowest seed that shows each row, by its words
// where no lower one of the family did. B1: 00053 under_siege-town-2 -> 11 and KEEP hamlet-37 -> 33 (the Plague Years for the Siege); 00010 r2r-thorp-59 -> r2r-village-52
// (no thorp of 60); 01079 wartime-city-11 -> 12; B04491 r2r-city-37 -> 3; KEEP 00014 town-14 -> 55. B3: 11941 metropolis-14 -> 3; magic path town-12 -> r2r-city-20 (no town
// of 60); carts village-0 -> 23. N9: infiltrated-metropolis-1 -> 19; r2r-metropolis-34 -> r2s-infiltrated-metropolis-25; under_siege-town-52 -> r2s-famine-metropolis-35;
// city-16 -> 12; metropolis-46 -> r2s-infiltrated-metropolis-31; KEEP metropolis-36 -> r2r-thorp-3. B6: metropolis-11 -> 28; r2r-city-20 -> r2s-wartime-city-21. B7: metropolis-52
// -> r2s-famine-metropolis-14
// RE-PICKED 2026-12-22 (the grid of governments, the names by people, the crime road): the lowest seed of the same family that holds the row's own rule: r2s-indebted-metropolis-4 -> r2s-indebted-metropolis-0, r2s-politically_fractured-metropolis-2 -> r2s-politically_fractured-metropolis-24

const dials = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** The census's own configuration for its two seed families (CENSUS-3 seedcfg.mjs, r2r- and r2s-). @param {string} seed */
const cfgFor = (seed) => {
  let m = seed.match(/^r2r-(thorp|hamlet|village|town|city|metropolis)-\d+$/);
  if (m) return birthConfig({ ...DEFAULT_CONFIG, ...dials, settType: m[1] });
  m = /** @type {RegExpMatchArray} */ (seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/));
  return birthConfig({ ...DEFAULT_CONFIG, ...dials, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] });
};
/** @type {Map<string, any>} */
const births = new Map();
/** @param {string} seed @returns {any} */
const born = (seed) => {
  const [name, older] = seed.split('@'); // "@law2": the birth under the older seat law, handed on purpose
  if (!births.has(seed)) births.set(seed, generateSettlementPipeline({ ...cfgFor(name), ...(older ? { _seatLawVersion: 2 } : {}) }, null, { seed: name, customContent: {} }));
  return births.get(seed);
};
/** @param {any} s @param {'pressure'|'history'} where @returns {string} */
const read = (s, where) => String(where === 'pressure' ? s.pressureSentence : s.history?.historicalCharacter);

describe('B1 the narrative text rows read the town (TAIL-NARRATIVE batch 1)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  /** [id, seed, where, must not print, what prints instead] */
  const CURED = /** @type {Array<[string, string, 'pressure'|'history', RegExp, RegExp]>} */ ([
    ['00053', 'r2s-under_siege-town-11', 'history', /now allows for another/, /^The Siege /],
    ['B00096', 'r2r-thorp-9', 'history', /^"?Little has happened here/, /^"?Apart from the Uprising, little has happened/],
    ['20438', 'r2r-hamlet-36', 'pressure', /built for quieter years/, /^Three farmsteads/],
    ['20439', 'r2s-monster_pressure-hamlet-3', 'pressure', /built for quieter years/, /^Three farmsteads/],
    // RE-AIMED 2026-12-23 (every major power for every settlement, 81215189b0): no thorp holds two powers any more, so the two-power line
    // is read under the older law, and the same town reads today's line for a town of more than three
    ['00338', 'r2s-politically_fractured-thorp-1@law2', 'pressure', /Three powers in/, /^The powers of Itzixpan are each waiting for the other to slip/],
    ['00338', 'r2s-politically_fractured-thorp-1', 'pressure', /Three powers in/, /^The powers of Itzixpan are each waiting for one of the others to slip/],
    ['00172', 'r2s-monster_pressure-thorp-1', 'pressure', /Three farmsteads/, /^The bounty /],
    ['B00101', 'r2r-hamlet-8', 'history', /Nothing has ever forced/, /^"?It came through the Shortage/],
    ['01333', 'r2r-hamlet-33', 'pressure', /paints its civic buildings/, /still keeps up its appearances/],
    // RE-KEYED BY IDENTITY 2026-11-18 (BAR8-SCENES-3, BR25 (4)): the anchor was "It has come through the Iron Dispute and the Great Fire,
    // …" (the stable pool's long-and-steady row, the pool's argmax where the drawn row is refused); BAR8-SCENES (K's 12c) refused
    // that row under a famine, and this thorp is under one, so the argmax moved to the row that names all four of its record's
    // events, by name and in order (a twin answers only for the DRAWN row: `drawDeclared.js`). The same claim on that line
    // RE-KEYED 2026-12-25: r2r-thorp-46 -> 22, the lowest that takes the row naming all its events, in its words of 6b022ba5f5
    ['00138', 'r2r-thorp-22', 'history', /made its name in trade/, /^"?No one thing made this place what it is\. It has had The Trade Collapse, The Schism and The Succession Crisis/],
    ['11487', 'r2r-thorp-22', 'pressure', /sends to enforce/, /has no one to send who would be obeyed/],
    ['20366', 'r2s-indebted-thorp-3', 'pressure', /a warehouse here/, /\(a field here, a right of way there\)/],
    ['07115', 'r2s-insurgency-thorp-2', 'pressure', /power leader/, /whoever first offers something better/],
    ['01722', 'r2s-politically_fractured-thorp-2', 'pressure', /all three powers/, /the only person every power here will still speak to/],
    ['00010', 'r2r-village-52', 'history', /practitioners who work here/, /is still discussed here, carefully\./],
    ['20149', 'r2s-insurgency-thorp-3', 'pressure', /its own officials/, /comes from inside. A few households have drawn together/],
    ['11478', 'r2s-slave_revolt-thorp-1', 'pressure', /timber that made it/, /without destroying what made it worth holding/],
    ['00708', 'r2s-monster_pressure-village-3', 'pressure', /a mill standing idle/, /\(fields left unworked, a mill kept turning for its buyers\)/],
    ['01079', 'r2s-wartime-city-12', 'pressure', /is prospering on the right side/, /^Hārattappa is at war and, for now, on the right side of it/],
    // RE-PICKED BY THE PREMISE (THE FLIP, CLOSE-6 F-FORTUNE, 2026-11-23): lit, r2s-indebted-metropolis-0's first power is the
    // Thieves' Guild beside the Arcane Senate governing, so its contrast is true there and no longer the case. Re-scanned
    // r2s-indebted-metropolis-0..199 lit for the case's own predicate (the slot draws the loans row, and the first power is the
    // governing one): 4 5 12 27 ...; 4 is the first (was r2s-indebted-metropolis-0)
    // RE-PICKED 2026-12-23 (81215189b0): the lowest indebted metropolis that holds the row's own rule: 0 -> 12
    ['03831', 'r2s-indebted-metropolis-12', 'pressure', /people here have not forgotten that/, /took the loans and is now repaying them/],
    ['B17142', 'r2s-famine-town-1', 'pressure', /at least three powers/, /its strongest powers are each watching who holds/],
    ['B04491', 'r2r-city-3', 'pressure', /nor keep them fed/, /nor find them all work/],
    ['B01841', 'r2s-politically_fractured-metropolis-24', 'pressure', /all three powers/, /the only person every power here will still speak to/],
  ]);

  it('the flagged sentence no longer prints, and its slot says what the town bears (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(CURED, ([id, seed, where, gone, instead]) => {
      const text = read(born(seed), where);
      expect(text, `${id} ${seed}: what prints instead`).toMatch(instead);
      // anchored: the line above asserts the slot printed its true line
      expect(text, `${id} ${seed}: the flagged sentence`).not.toMatch(gone);
    }), 'the flagged sentence no longer prints');
  });

  /** [id, seed, where, still prints] — a true sibling of each cured shape */
  const KEEP = /** @type {Array<[string, string, 'pressure'|'history', RegExp]>} */ ([
    ['00053', 'r2r-hamlet-33', 'history', /^"?Nobody expected the Plague Years, so every plan made here now allows for another/],
    ['00014', 'r2r-town-55', 'history', /the local clergy and the civic authority/],
    ['20438', 'r2r-hamlet-10', 'pressure', /were built for quieter years than these/],
    // RE-PICKED 2026-12-23 (81215189b0): the lowest of the r2r families that holds exactly three powers and prints it: town-426 -> hamlet-72
    ['00338', 'r2r-hamlet-72', 'pressure', /^Three powers in /],
    ['00172', 'r2s-monster_pressure-hamlet-1', 'pressure', /^Three farmsteads have been abandoned/],
    ['01333', 'r2s-indebted-city-1', 'pressure', /still paints its civic buildings/],
    ['00138', 'r2r-town-38', 'history', /made its name in trade, and people here would sooner talk about/],
    ['11487', 'r2s-insurgency-hamlet-3', 'pressure', /sends to enforce them turn back or change sides/],
    ['20366', 'r2s-indebted-metropolis-1', 'pressure', /\(a warehouse here, a toll right there\)/],
  ]);

  it('the true sibling still prints where the record bears it out (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP, ([id, seed, where, kept]) => {
      expect(read(born(seed), where), `${id} ${seed} keeps its line`).toMatch(kept);
    }), 'the true sibling still prints');
  });

  it('the branches without a birth: one power in both slots, the powers counted, a quiet history beside no great event', () => {
    const indebted = PRESSURE_SENTENCES.indebted({ name: 'X', topFaction: 'Old Council', govFaction: 'New Council' });
    expect(String(indebted[1])).toContain('The Old Council took the loans, and people here have not forgotten that the New Council is repaying them'); // NAMES-1 (CN1): the article
    const fractured = (/** @type {number} */ n) => PRESSURE_SENTENCES.politically_fractured({ name: 'X', powerCount: n, topNPCName: 'A', topNPCRole: 'elder' });
    expect(String(fractured(3)[1])).toContain('Three powers in X are each waiting for one of the others to slip');
    expect(String(fractured(3)[2])).toContain('the only person all three powers will still speak to');
    expect(String(fractured(5)[1])).toContain('The powers of X are each waiting for one of the others to slip');
    const quiet = [{ name: 'The Market Fair', severity: 'minor', type: 'economic' }];
    expect(/** @type {any} */ (POLITICAL_FLAVOR.stable[8])(quiet)).toMatch(/^Little has happened here worth writing down/);
    expect(/** @type {any} */ (POLITICAL_FLAVOR.stable[7])(quiet)).toMatch(/^Nothing has ever forced this place to change much/);
  });
});

/**
 * FA — A FOUNDER AND AN ORIGIN ROW THAT CANNOT BOTH BE (the chair's ruling (N3); RECORD-MEASURE-1 class a, 154 of 720):
 * an Origin row that names the GROUP that began the place (herders, fishers, a military post, a religious settlement, a
 * fair's traders) stands only beside a founder of that kind (`foundingRowAdmits.js :: ORIGIN_AGENT_KINDS`); a refused
 * row resolves draw-free onward to a row of its pool that agrees, else no Origin row (silence, the rule's own answer).
 */
describe('B2 the Origin row\'s group agrees with the founder (TAIL-NARRATIVE FA)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  /** [seed, the founder refused beside the row, the refused row, the founder now, the row now (null: no Origin row)]
   * TAIL-NARRATIVE-4 (FB, ruling N17) re-keyed BY IDENTITY: the same towns and the same refused pairs; where the tier's
   * table holds a founder that agrees, the FOUNDER now resolves (the drawn Origin row kept), else FA moves the row. */
  const CURED = /** @type {Array<[string, RegExp, RegExp, RegExp, RegExp | null]>} */ ([
    ['r2r-thorp-2', /^a healer who stopped/, /customs post/, /^a discharged soldier/, /customs post where trade roads crossed/],
    ['r2r-town-9', /^merchants who saw before anyone else/, /frontier outpost/, /^a noble given land/, /frontier outpost/],
    ['r2s-famine-town-3', /^religious authorities/, /place to collect tolls/, /^merchants who saw before anyone else/, /place to collect tolls/],
    ['r2s-under_siege-village-2', /^refugees from war or persecution/, /two rival companies of miners/, /^a community of tradespeople/, /two rival companies of miners/],
    ['r2s-occupied-hamlet-0', /^a household that settled here first/, /established as a stronghold/, /^a household that settled here first/, /mining camp that became permanent/],
    ['r2s-monster_pressure-metropolis-3', /^three smaller settlements that slowly grew together/, /established as a stronghold/, /^imperial decree/, /established as a stronghold/],
    ['r2s-politically_fractured-thorp-2', /^a discharged soldier/, /herders used to gather/, /^a discharged soldier/, null],
    ['r2r-city-36', /^an alliance of merchants/, /sacred grove/, /^an alliance of merchants/, null],
  ]);
  it('the founder and the row that cannot both be never print together; the slot holds an agreeing pair or no row (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(CURED, ([seed, refusedFounder, refusedRow, founder, now]) => {
      const f = born(seed).history?.founding || {};
      expect(String(f.foundedBy), `${seed}: the founder`).toMatch(founder);
      if (now) expect(String(f.reason), `${seed}: the row now`).toMatch(now);
      else expect(f.reason ?? null, `${seed}: no Origin row`).toBeNull();
      expect(refusedFounder.test(String(f.foundedBy)) && refusedRow.test(String(f.reason)), `${seed}: the refused pair`).toBe(false);
    }), 'the founder and the row that cannot both be never print together');
  });
  const KEEP = /** @type {Array<[string, RegExp, RegExp]>} */ ([
    ['r2r-thorp-37', /^a pair of siblings/, /herders used to gather/],
    ['r2r-town-18', /^a noble given land/, /naval base/],
    ['r2r-thorp-33', /^a single extended family/, /sacred grove/],
    ['r2r-village-50', /^escaped serfs/, /mining camp that became permanent/],
  ]);
  it('a group row beside a founder of its kind still prints (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP, ([seed, founder, kept]) => {
      const f = born(seed).history?.founding || {};
      expect(String(f.foundedBy), `${seed}: the founder`).toMatch(founder);
      expect(String(f.reason), `${seed} keeps its row`).toMatch(kept);
    }), 'a group row beside a founder of its kind still prints');
  });
});

/**
 * BATCH 3 — `settlementOriginProse.js :: ORIGIN_POOLS` (TAIL-NARRATIVE-2; the chair's ruling (N6): the origin pools as
 * TAIL-NARRATIVE verified and proposed; READ-ALL's tabs rows and the exports' rows (X9) of the same writer). The origin
 * line (`settlementReason[0]`) says WHERE the place stands and what the record holds; the founding CAUSE is the History's
 * (`history.founding.reason`, drawn after it): no row claims a cause ("founded for", "because", "exists because", "on
 * the reasoning that", "meant to trade by water"); a shortfall says "must make do with", never that it gets by; a
 * channel is said to ease the gap, never to meet or close it; the seasonal path is the tracks, not caravans that come.
 */
describe('B3 the origin line says where the place stands and what the record holds (TAIL-NARRATIVE-2 batch 3)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  /** @param {string} seed @returns {string} */
  const origin = (seed) => String(born(seed).settlementReason?.[0]);
  /** [id, seed, must not print, what prints instead] */
  // SLIPS POWER 2026-12-25: the line says that an event changed who has a say, for the Power page rests the rule on another ground
  // RE-AIMED 2026-12-26 (`settlementOriginProse.js :: CHANNEL_OF_PATH`, round 2, trade 10): 22014 says the people of the country around it for the carts, where no road goes;
  // 18781 names no patron, whom no record names. Each row's own flagged line is refused as before, and so are those words
  const CURED = /** @type {Array<[string, string, RegExp, RegExp]>} */ ([
    ['B20939', 'r2s-plague_onset-thorp-0', /most of what it owns arrived/, /its news has always come on somebody else's cart\.$/], // BAR2-PLACES (PL2, 2026-11-15): re-keyed by its text (no generations claimed),
    ['09370', 'r2s-famine-city-3', /^Founded at a junction/, /^Built at a meeting of roads, and whoever holds it/],
    ['11941', 'r2r-metropolis-3', /^It exists because travellers/, /^It stands where the roads meet, on ground travellers stopped at long before anyone built here\.$/],
    ['09398', 'r2s-famine-town-2', /for the shelter of its anchorage/, /^Built on the coast around a sheltered anchorage, and it has lived by the sea/],
    ['B20803', 'r2s-under_siege-metropolis-1', /The sea gives the settlement its living/, /it has lived by the sea ever since\.$/],
    ['B13256', 'r2s-under_siege-city-0', /Most of what it eats/, /; most of its trade has always gone by sea\.$/],
    ['15081', 'r2s-wartime-thorp-2', /gets by on/, /Nothing comes in from outside; it must make do with what it produces itself\.$/],
    ['15101', 'r2s-succession_void-thorp-1', /gets by on/, /every season it must make do with what it produces itself\.$/],
    ['22030', 'r2s-under_siege-thorp-2', /gets by on/, /The siege has closed the roads; it must make do with what it produces itself\.$/],
    ['14593', 'r2r-thorp-38', /gets by on|does not quite feed it/, /does not fully feed it\. No food reaches it from outside, and it must make do with/],
    ['11943', 'r2s-under_siege-town-2', /gets by on/, /It must make do with what it has in store and what it produces itself\.$/],
    ['17926', 'r2s-under_siege-town-2', /does not quite feed it/, /^Set apart from the trade roads, on ground that does not fully feed it, and now cut off by a siege\./],
    ['22014', 'r2s-famine-village-3', /The shortfall is met through|carts from the country/, /For what it lacks it looks to the people of the country around it or the tracks in a good season\. Every season the terms/],
    ['18781', 'r2r-town-54', /caravans that still come|favour of a patron/, /It depends on carriage by magic or the tracks in a good season\. None of that is certain\.$/],
    ['deficit[1]', 'r2s-mass_migration-town-2', /The gap is closed through/, /For the rest it turns to the tracks in a good season\. The settlement pays dearly for it\./],
    ['22398', 'r2s-famine-hamlet-3', /on the reasoning that/, /^Sited on a route that was already worn deep before anyone built here\.$/], // BAR2-PLACES (PL2, 2026-11-15): re-keyed by its text (no age in years),
    ['22397', 'r2s-under_siege-hamlet-2', /because the river was the only road/, /^Sited at the water's edge, where the river was the only road worth having/],
    ['22375', 'r2r-hamlet-28', /meant to trade by water/, /^Built on the shore; its trade has always gone by water\.$/],
    ['22396', 'r2r-thorp-9', /The distance is why it was founded/, /^Set apart from the trade roads, which has kept it small\.$/],
  ]);
  it('the flagged origin line no longer prints, and the slot says what the record bears (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(CURED, ([id, seed, gone, instead]) => {
      const text = origin(seed);
      expect(text, `${id} ${seed}: what prints instead`).toMatch(instead);
      expect(text, `${id} ${seed}: the flagged line`).not.toMatch(gone); // anchored: the line above asserts the slot printed
    }), 'the flagged origin line no longer prints');
  });
  /** [the struck or untouched row, seed, the true line that must still print] */
  const KEEP = /** @type {Array<[string, string, RegExp]>} */ ([
    // re-keyed by identity (BAR5-WORLD, 2026-11-16): the same row (ORIGIN_POOLS.road[2]) reworded to tell no founding (LAW 4:
    // the founding is the History's); the town and the pick unchanged
    ['09400 struck: a place, not a cause', 'r2r-thorp-40', /^It stands beside the road\. Carts come and go all day/],
    ['22374 struck: trade on every road, no siege', 'r2s-famine-town-0', /^Built at a major crossroads, and trade comes in on every road\.$/],
    ['port.coastal[1]', 'r2r-town-51', /^A seaport, where work in the harbour goes by the tide/],
    ['unsupplied[0] at an 8% gap', 'r2r-thorp-23', /^Isolated from major trade routes\. The settlement cannot fully feed itself, and no food comes in from outside: /],
    ['the magic path the receipt holds', 'r2r-city-20', /through carriage by magic or the tracks in a good season\. It is expensive, and sometimes it does not come\.$/],
    // the row's TITLE names the path by its key in settlementOriginProse.js (TAIL-CLOSE-TESTS-C): the old title quoted the
    // generator's phrase, which the drawn-anchor walker aligned against DS-GEN-3 by coincidence; the assertion is unchanged
    // RE-AIMED 2026-12-26: the people of the country around, for the carts, where no road goes (round 2, trade 10)
    ['the hinterland path (its people)', 'r2r-village-23', /through the people of the country around it or the tracks in a good season\. It is expensive, and sometimes it does not come\.$/],
  ]);
  it('the true sibling still prints where the record bears it out (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP, ([id, seed, kept]) => {
      expect(origin(seed), `${id} ${seed}`).toMatch(kept);
    }), 'the true sibling still prints');
  });
});

/**
 * BATCH 3, the chair's ruling (N9) — `narrativeText.js :: POLITICAL_FLAVOR.political_heavy`: "Authority here has a
 * provisional quality …" (B00042: 4 towns, false in the 2 whose public legitimacy is Approved; the fact it needs is not
 * an atom) LEFT THE POOL; its one pick re-draws inside the pool. Its inheritors read: "… but not whether they deserve it,
 * and the powers are still arguing the second point" was false in all 4 towns that print it (Approved or Endorsed in
 * three, one power in the fourth): reworded to claim neither a contested right nor a plurality of powers.
 */
describe('B3 (N9) the political flavour claims no legitimacy the record lacks (TAIL-NARRATIVE-2 batch 3)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  /** [id, seed, must not print, what prints instead] */
  // SLIPS POWER 2026-12-25: the line says that an event changed who has a say, for the Power page rests the rule on another ground
  const CURED = /** @type {Array<[string, string, RegExp, RegExp]>} */ ([
    // RE-AIMED 2026-12-25: ": left over" -> ", left over" (6b022ba5f5), and the event is the Land Dispute now
    ['B00042', 'r2r-town-57', /provisional quality/, /The current governing arrangements are a compromise nobody fully chose, left over from the Land Dispute/],
    ['B00042', 'r2s-infiltrated-metropolis-19', /provisional quality/, /The current governing arrangements are a compromise nobody fully chose/],
    ['B00042', 'r2s-infiltrated-metropolis-25', /provisional quality|not whether they deserve it/, /The Land Dispute changed who has a say here, and every household still tells it the way its own side remembers it/],
    ['B00042', 'r2s-famine-metropolis-35', /provisional quality|the powers are still arguing/, /The Interregnum changed who has a say here, and every household still tells it/],
    ['political_heavy[4]', 'r2r-city-12', /not whether they deserve it/, /changed who has a say here, and every household still tells it the way its own side remembers it/],
    ['political_heavy[4]', 'r2s-infiltrated-metropolis-31', /not whether they deserve it/, /changed who has a say here, and every household still tells it the way its own side remembers it/],
  ]);
  it('the line that left the pool prints nowhere it printed; the slot holds a line of the same pool (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(CURED, ([id, seed, gone, instead]) => {
      const text = read(born(seed), 'history');
      expect(text, `${id} ${seed}: what prints instead`).toMatch(instead);
      expect(text, `${id} ${seed}: the flagged line`).not.toMatch(gone); // anchored: the line above asserts the slot printed
    }), 'the political flavour claims no legitimacy the record lacks');
  });
  const KEEP = /** @type {Array<[string, string, RegExp]>} */ ([
    ['27424 struck: a Legitimacy Crisis', 'r2s-succession_void-town-3', /People still ask in private whether the .+ gave the present rulers any right to rule/],
    ['political_heavy[1]', 'r2r-thorp-3', /People here still argue about the Succession Crisis, and every family still teaches its children/],
  ]);
  it('the true siblings still print (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP, ([id, seed, kept]) => {
      expect(read(born(seed), 'history'), `${id} ${seed}`).toMatch(kept);
    }), 'the true siblings still print');
  });
});

/**
 * BATCH 4 — the chair's READ-ALL-4 faults in new lines (`narrativeText.js`): `famineFoodIsPower` said the powers "are
 * fighting over the stores" where the record's only quarrel is not over the food: the powers are each watching who
 * holds the food; `monster_pressure[3]` said the town traded "the harvest it needs" beside a 17% surplus: it gives up
 * its outlying ground. Rewordings inside their rows; no draw moved.
 */
describe('B4 the new lines claim no fight and no need the record lacks (TAIL-NARRATIVE-2 batch 4)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  /** [seed, must not print, what prints instead] */
  const CURED = /** @type {Array<[string, RegExp, RegExp]>} */ ([
    ['r2s-famine-town-1', /are fighting over/, /^Since the harvest failed, everything in .+ turns on food, and its strongest powers are each watching who holds /],
    ['r2s-famine-metropolis-1', /are fighting over/, /^Since the fishing failed, .+ its strongest powers are each watching who holds /],
    // RE-AIMED 2026-12-25: "the herds" -> "the livestock" (5645ad2bd6); famine-metropolis-2 -> 18, the lowest whose livestock failed
    ['r2s-famine-metropolis-18', /are fighting over/, /^Since the livestock failed, .+ its strongest powers are each watching who holds /],
    ['r2s-monster_pressure-village-3', /trading the harvest it needs/, /given up its outlying ground \(fields left unworked, a mill kept turning for its buyers\) so that the able-bodied can hold what is left\.$/],
    ['r2s-monster_pressure-village-1', /it needs for a perimeter/, /given up its outlying ground \(fields left unworked, a mill standing idle\) so that .+ can hold what is left/],
    ['r2s-monster_pressure-town-2', /it needs for a perimeter/, /given up its outlying ground .+ so that the watch can hold what is left\.$/],
    ['r2s-monster_pressure-metropolis-0', /it needs for a perimeter/, /given up its outlying ground .+ so that the garrison can hold what is left\.$/],
  ]);
  it('the flagged line no longer prints, and the slot says what the record bears (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(CURED, ([seed, gone, instead]) => {
      const text = read(born(seed), 'pressure');
      expect(text, `${seed}: what prints instead`).toMatch(instead);
      expect(text, `${seed}: the flagged line`).not.toMatch(gone); // anchored: the line above asserts the slot printed
    }), 'the new lines claim no fight and no need');
  });
  const KEEP = /** @type {Array<[string, RegExp]>} */ ([
    ['r2r-thorp-17@law2', /^Since the hunt failed, food is all that counts in .+, and every household is watching what the others eat\.$/],
    ['r2s-monster_pressure-city-3', /outlying farms are being hit one after another/],
  ]);
  it('the true siblings still print (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP, ([seed, kept]) => {
      expect(read(born(seed), 'pressure'), seed).toMatch(kept);
    }), 'the true siblings still print');
  });
});

/**
 * BATCH 5 (TAIL-NARRATIVE-3, ruling (N13)) — `src/data/narrativeData.js` (STRESS_NOTES, STRESS_DESCS, ARRIVAL_SCENES) and
 * `src/data/stressInstitutionEffects.js` (the crisis secrets): each line names only what the record holds. The founding
 * note claimed the founders' purpose, trust or kind ("founded by people who agreed on its purpose", "a few families who
 * trusted each other", "chosen for trade, water and good ground") beside a founder or a reason that denies it: it now
 * speaks of the settlement and its people, never of why or by whom it was founded. The arrival lines named streets,
 * quarters, warehouses, a crossroads or a waterfront the town lacks; the secrets named patrols, a crackdown, an archive,
 * grain reserves, a slave market, a supply, and a family gone out of a besieged town. Every cure is a rewording inside
 * its row (the same pool, the same slots, every keyword `getStressHistory` reads kept): no draw moved.
 */
const note = (/** @type {any} */ s) => String(s.history?.founding?.stressNote);
const arrival = (/** @type {any} */ s) => JSON.stringify(s.arrivalScene ?? '');
const secrets = (/** @type {any} */ s) => (s.npcs || []).map((/** @type {any} */ n) => `${n.secret?.what ?? ''} | ${n.secret?.stakes ?? ''}`).join(' || ');
const READ5 = { note, arrival, secrets };
describe('B5 the founding notes, the arrival lines and the secrets name only what the record holds (TAIL-NARRATIVE-3 batch 5)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  /** [id, seed, where, must not print, what prints instead] */
  const CURED = /** @type {Array<[string, string, 'note'|'arrival'|'secrets', RegExp, RegExp]>} */ ([
    ['21981', 'r2s-politically_fractured-thorp-1', 'note', /agreed on its purpose/, /^The people of the settlement no longer agree on what it is for/],
    ['03015', 'r2s-politically_fractured-thorp-3', 'note', /shared purpose held the founders/, /^Every power here tells the settlement's story its own way/], // re-keyed by identity (TAIL-NARRATIVE-5: the style law's word)
    ['pf[1]', 'r2r-hamlet-45', 'note', /pulled together in one direction/, /^Its people work as hard as they ever did/],
    ['21980', 'r2s-recently_betrayed-thorp-1', 'note', /few families who trusted/, /^The settlement runs on trust between its households/],
    ['22973', 'r2r-thorp-51', 'note', /promise between a few families/, /^Someone inside has just broken a promise, and neighbours here live by their promises/],
    ['rb[2]', 'r2s-recently_betrayed-thorp-2', 'note', /survived by trusting/, /^People here trusted each other without thinking about it/],
    ['09482', 'r2s-slave_revolt-thorp-2', 'note', /From its first season/, /^For years this place has run on enslaved hands/],
    ['sr[0]', 'r2s-slave_revolt-thorp-1', 'note', /was built by slaves/, /^The settlement ran on slaves/],
    ['sr[2]', 'r2s-slave_revolt-thorp-3', 'note', /The founders built with slaves/, /^Its masters worked it with slaves/],
    ['20558', 'r2r-thorp-32', 'note', /founders built a place to trade/, /and pays what the army thinks fair\.$/],
    ['war[0]', 'r2r-thorp-56', 'note', /founded for trade and quiet growth/, /^The settlement grew up in quieter years/],
    ['war[1]', 'r2r-hamlet-5', 'note', /chosen for peace/, /the bill grows every season\.$/],
    ['22064', 'r2s-under_siege-thorp-2', 'note', /chosen for trade, water/, /^Whatever the site was chosen for matters little/],
    ['siege[0]', 'r2r-thorp-58', 'note', /chose this place for its trade/, /^The settlement is under siege, and nothing else matters/],
    ['21761', 'r2s-plague_onset-village-1', 'note', /roads and river/, /the sickness found its way here all the same\.$/],
    ['plague[0]', 'r2r-village-50', 'note', /its roads and water/, /^The sickness came in the way everything else here comes in/],
    ['plague[2]', 'r2s-plague_onset-thorp-1', 'note', /picked so trade could reach/, /^Before anyone could shut a door, the sickness had reached the settlement/],
    ['01626', 'r2s-occupied-thorp-1', 'arrival', /street signs/, /notices are posted in two languages now/],
    ['18689', 'r2s-occupied-hamlet-0', 'arrival', /where the roads meet/, /stand about in the middle of/],
    ['01080', 'r2s-wartime-village-3', 'arrival', /prosperous in a way|the warehouses are full/, /^"?The forge fires in .+ burn past dark, but the place is as poor as ever/], // re-keyed by identity (TAIL-NARRATIVE-5, N18 (1)): a struggling town takes the twin
    ['00340', 'r2s-religious_conversion-village-3', 'arrival', /in different quarters/, /forming at opposite ends of the settlement/],
    // RE-KEYED BY IDENTITY 2026-11-20 (L2, the chair's word of 15:35; the arrival pools APPENDED, so the draw moved): r2r-thorp-35 -> r2r-hamlet-74, a census town whose river scene
    // prints the bank line
    ['B21058', 'r2r-hamlet-74', 'arrival', /crowd behind the waterfront/, /the mud of a bank that people use every day/],
    // RE-KEYED BY IDENTITY 2026-11-20 (L2, the chair's word of 15:35; the arrival pools APPENDED, so the draw moved): r2r-thorp-14 -> r2r-thorp-4, a thorp (a small place, no street)
    // whose ordinary scene prints the road's reword
    ['21748', 'r2r-thorp-4', 'arrival', /becomes a street/, /so gradually that you can't say where the settlement begins/],
    ['01529', 'r2s-slave_revolt-thorp-0', 'arrival', /field gangs/, /field hands work without overseers today/],
    ['17390', 'r2s-insurgency-hamlet-2', 'secrets', /Ordered a crackdown/, /Named people who had nothing to do with the insurgency as its ringleaders/],
    ['17123', 'r2r-thorp-10', 'secrets', /patrol schedules|hit patrols/, /selling information about who travels the roads and when/],
    ['22818', 'r2s-monster_pressure-thorp-3', 'secrets', /sent a patrol/, /Sent out the band that provoked the attacks/],
    ['17102', 'r2s-succession_void-hamlet-3', 'secrets', /archive/, /removing records that would complicate the succession/],
    ['17522', 'r2r-thorp-17', 'secrets', /grain reserves|at peak price/, /Sold off the settlement's emergency stores/],
    ['22572', 'r2s-under_siege-thorp-3', 'secrets', /family left last week|loading the cart/, /Their family is packed and waiting for the first gap in the lines/],
    ['17204', 'r2r-thorp-38', 'secrets', /supply disruption/, /Helped cause the original shortfall that triggered the famine/],
    ['17408', 'r2s-slave_revolt-village-0', 'secrets', /slave market/, /Owned a share in the slaves worked here/],
  ]);
  it('the flagged line no longer prints, and the slot says what the record bears (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(CURED, ([id, seed, where, gone, instead]) => {
      const text = READ5[where](born(seed));
      expect(text, `${id} ${seed}: what prints instead`).toMatch(instead);
      expect(text, `${id} ${seed}: the flagged line`).not.toMatch(gone); // anchored: the line above asserts the slot printed
    }), 'the batch-5 lines name only what the record holds');
  });
  /** [seed, where, a true sibling that must still print] */
  const KEEP = /** @type {Array<[string, 'note'|'arrival'|'secrets', RegExp]>} */ ([
    ['r2s-under_siege-thorp-1', 'note', /^These walls were built in case they were ever needed\. They are needed now\.$/], // re-keyed by identity (TAIL-NARRATIVE-5, N18 (2)): the walls kept, the founders not claimed
    ['r2r-village-9', 'note', /^The founding generation is gone, and nobody agrees who should lead now\.$/],
    ['r2r-thorp-26', 'note', /^A place this size still trusts faces it knows/],
    ['r2s-insurgency-town-1', 'secrets', /Is the insurgency's contact inside the council/], // RE-KEYED 2026-12-26: town-0's people hold other secrets with the lanes joined; the lowest of its family that prints it
    ['r2s-famine-city-0', 'secrets', /Is receiving grain shipments through a covert route/],
  ]);
  it('the true siblings still print (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP, ([seed, where, kept]) => {
      expect(READ5[where](born(seed)), seed).toMatch(kept);
    }), 'the true siblings still print');
  });
});

/**
 * BATCH FB — `foundingRowAdmits.js :: founderForOrigin` (TAIL-NARRATIVE-4; the chair's ruling (N17): THE FOUNDER AGAINST
 * THE ORIGIN; RECORD-MEASURE-1's candidate FB, FA's table turned the other way). The founder row that names THIS
 * CROSSROADS stands only where the route is one; a founder that states its own founding purpose (a refuge beyond reach, a
 * religious centre or community, a fortification) does not stand beside an Origin row that states another (a trading
 * port, a harbour or a deposit worked, a market, a waystation, a mill); the founder resolves draw-free onward through its
 * tier's table to one that agrees, the drawn Origin row kept.
 */
describe('B6 the founder agrees with the Origin row in place and purpose (TAIL-NARRATIVE-4 FB)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  /** [seed, the founder that cannot be, the founder now, the Origin row now] */
  const CURED = /** @type {Array<[string, RegExp, RegExp, RegExp]>} */ ([
    ['r2s-famine-metropolis-3', /this crossroads/, /^three smaller settlements that slowly grew together/, /important river ford/], // the worklist's 09374 town, under a famine
    ['r2r-metropolis-28', /this crossroads/, /^three smaller settlements that slowly grew together/, /riverside mill settlement/], // the smallest it reached (16,770)
    ['r2r-metropolis-13', /this crossroads/, /^three smaller settlements that slowly grew together/, /natural harbour that fish seemed to prefer/], // the largest (328,486)
    ['r2s-wartime-metropolis-1', /this crossroads/, /^three smaller settlements that slowly grew together/, /ferry crossing, where the first bridge was built/],
    ['r2s-under_siege-metropolis-0', /this crossroads/, /^a great trade house/, /work the rich mineral deposits here/], // re-keyed by identity (TAIL-NARRATIVE-5, N18 (5)): the accretion was not founded at a stroke; the tier's next founder
    ['r2r-hamlet-4', /^a small religious community/, /^three or four families/, /for the sake of its natural harbour/],
    ['r2r-town-52', /^religious authorities/, /^a noble given land/, /naval base protecting the coast/],
    ['r2s-wartime-city-21', /^a military command/, /^a military command/, /strategic mountain pass/], // no city founder agrees with the mine: FA moves the row
    ['r2s-plague_onset-city-108', /^a military command/, /^a military command/, /strategic mountain pass/],
    ['r2s-monster_pressure-city-3', /^a military command/, /^royal decree/, /riverside mill settlement/],
    ['r2s-mass_migration-village-2', /^escaped serfs/, /^a community of tradespeople/, /waystation for travellers/],
  ]);
  it('the founder and the Origin row agree; the founder that could not be is gone or its row moved (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(CURED, ([seed, refused, founder, row]) => {
      const f = born(seed).history?.founding || {};
      expect(String(f.foundedBy), `${seed}: the founder now`).toMatch(founder);
      // anchored: the line above asserts this same foundedBy prints the founder now
      if (refused.source !== founder.source) expect(String(f.foundedBy), `${seed}: the refused founder`).not.toMatch(refused);
      expect(String(f.reason), `${seed}: the Origin row now`).toMatch(row);
      expect(founderAgrees(f.reason ?? null, String(f.foundedBy)), `${seed}: the pair agrees`).toBe(true);
    }), 'the founder and the Origin row agree');
  });
  it('the pair read tonight (escaped serfs beside a coastal trading port) is refused by the table', () => {
    expect(founderAgrees('was founded as a coastal trading port', "escaped serfs who wanted to be out of their masters' reach")).toBe(false);
    expect(founderAgrees('was founded as a coastal trading port', 'a group of settlers looking for a better living')).toBe(true);
  });
  const KEEP = /** @type {Array<[string, RegExp, RegExp]>} */ ([
    ['r2s-religious_conversion-metropolis-0', /this crossroads/, /where two major trade routes cross/],
    ['r2s-occupied-metropolis-2', /this crossroads/, /market metropolis where merchants could meet/],
    ['r2r-village-50', /^escaped serfs/, /mining camp that became permanent/],
  ]);
  it('a founder beside a row it agrees with still prints (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP, ([seed, founder, row]) => {
      const f = born(seed).history?.founding || {};
      expect(String(f.foundedBy), `${seed}: the founder`).toMatch(founder);
      expect(String(f.reason), `${seed}: the row`).toMatch(row);
    }), 'a founder beside a row it agrees with still prints');
  });
});

/**
 * BATCH 6 — the chair's ruling (N18): WHAT THE BAR'S READERS MET in this group's files (TAIL-NARRATIVE-5). (1) The
 * wartime arrival line whose coin moves needs a prosperity not below moderate; a poorer town takes its declared twin,
 * reached only by resolution (`STRESS_DESCS.wartime`). (2) A founding note claims nothing of why or by whom the place was
 * founded where the record's founder or Origin row may deny it (`STRESS_NOTES` occupied, infiltrated, mass migration,
 * famine, the siege's walls; the departures set alike). (5) The slow accretion of three settlements is not founded at a
 * stroke: beside an Origin row founded or established it resolves draw-free onward to its tier's next founder (FB's table).
 */
describe('B7 the notes, the wartime arrival and the accretion read the founding and the purse (TAIL-NARRATIVE-5, N18)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  /** [id, seed, where, must not print, what prints instead] */
  const CURED = /** @type {Array<[string, string, 'note'|'arrival', RegExp, RegExp]>} */ ([
    ['occ[1]', 'r2s-occupied-thorp-1', 'note', /far from other people's rule/, /^Nobody here chose the people who rule it now/], // siblings beside a mountain pass
    ['occ[1]', 'r2s-occupied-town-2', 'note', /far from other people's rule/, /^Nobody here chose the people who rule it now/], // merchants
    ['occ[0]', 'r2s-occupied-city-0', 'note', /The founders governed themselves/, /^The settlement's own rulers used to give the orders/], // royal decree
    ['occ[2]', 'r2s-occupied-metropolis-0', 'note', /The founders assumed/, /always made its own decisions, or believed it did/], // imperial decree
    ['inf[0]', 'r2s-infiltrated-town-0', 'note', /The founders all knew each other/, /^The settlement has always trusted familiar faces/], // a merchant consortium
    ['inf[2]', 'r2s-infiltrated-city-1', 'note', /founding families could name/, /^Someone who does not belong goes unnoticed, because the settlement still believes it knows/], // a merchant coalition
    ['mm[0]', 'r2s-mass_migration-metropolis-1', 'note', /few families who knew each other/, /^The settlement was never built for this many/], // imperial decree
    ['mm[1]', 'r2r-city-3', 'note', /families that founded it/, /laid out for the people it used to hold/], // a military command
    ['mm[2]', 'r2s-mass_migration-city-1', 'note', /The founders knew every name/, /^So many newcomers have arrived so fast that the settlement has lost track of the faces/], // royal decree
    ['fam[0]', 'r2s-famine-village-1', 'note', /settlers chose this land/, /^This place has fed its people well enough in other years/], // a noble's grant
    ['fam[1]', 'r2s-famine-town-2', 'note', /fed the founders/, /^What usually feeds the settlement has failed this year/], // a coastal trading port
    ['fam[2]', 'r2s-famine-hamlet-2', 'note', /drew the first families/, /^The country around the settlement looks the same as ever/], // a coastal trading port
    ['siege[2]', 'r2s-under_siege-city-3', 'note', /The founders built walls/, /^These walls were built in case they were ever needed/], // royal decree
    ['war-desc', 'r2s-wartime-village-3', 'arrival', /the coin is moving/, /burn past dark, but the place is as poor as ever/], // struggling
  ]);
  it('the flagged line no longer prints, and the slot says what the record bears (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(CURED, ([id, seed, where, gone, instead]) => {
      const text = READ5[where](born(seed));
      expect(text, `${id} ${seed}: what prints instead`).toMatch(instead);
      // anchored: the line above asserts this same text prints what stands instead
      expect(text, `${id} ${seed}: the flagged line`).not.toMatch(gone);
    }), 'the batch-6 lines claim no founding and no purse the record lacks');
  });
  /** [seed, the Origin row now (the drawn row at a stroke, kept; or, where no founder of the tier agrees, FA's move)] */
  const STROKE = /** @type {Array<[string, RegExp]>} */ ([
    ['r2r-metropolis-10', /^grew from a fishing village into a maritime hub/], // drew the coastal trading port; no metropolis founder agrees here, so FA moves the row
    ['r2s-occupied-metropolis-3', /market metropolis where merchants could meet/],
    ['r2r-metropolis-12', /waystation for travellers/], ['r2r-metropolis-46', /local stone cuts cleanly/],
    ['r2s-famine-metropolis-14', /for the sake of its natural harbour/], ['r2s-famine-metropolis-2', /river became navigable/],
  ]);
  it('the accretion never stands beside a row founded at a stroke; the founder or the row resolves and the pair agrees (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(STROKE, ([seed, row]) => {
      const f = born(seed).history?.founding || {};
      expect(String(f.reason), `${seed}: the Origin row now`).toMatch(row);
      // anchored: the line above asserts this same reason prints the Origin row now
      if (/three smaller settlements that slowly grew together/.test(String(f.foundedBy))) expect(String(f.reason), `${seed}: the accretion beside a row at a stroke`).not.toMatch(/^(was founded|was established)/);
      expect(founderAgrees(f.reason ?? null, String(f.foundedBy)), `${seed}: the pair agrees`).toBe(true);
    }), 'the accretion beside no row founded at a stroke');
  });
  /** [seed, where, a true sibling that must still print] */
  const KEEP = /** @type {Array<[string, 'note'|'arrival'|'founder', RegExp]>} */ ([
    ['r2s-wartime-metropolis-1', 'arrival', /^"?The forge fires in .+ burn past dark and the coin is moving/], // prosperous
    ['r2r-metropolis-11', 'founder', /^three smaller settlements that slowly grew together/], // beside "began as a riverside mill settlement"
    ['r2r-metropolis-44', 'founder', /^three smaller settlements that slowly grew together/], // beside "grew from a logging camp"
    ['r2s-famine-metropolis-1', 'founder', /^three smaller settlements that slowly grew together/], // beside "started as a seasonal camp"
  ]);
  it('the true siblings still print (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP, ([seed, where, kept]) => {
      const s = born(seed);
      expect(where === 'founder' ? String(s.history?.founding?.foundedBy) : READ5[where](s), seed).toMatch(kept);
    }), 'the true siblings still print');
  });
});
