/**
 * incomeLinesSayTheRecord.test.js — UPKEEP-8, step 1 (the chair's ruling on the round-three cut's income lines,
 * 2026-11-13): an income line says only what the record holds. It names a trade only where the roster holds a
 * house of that trade (an apothecary is not an alchemist); under a siege nothing is bought in or sold out by road;
 * an impaired chain is not described as working. `incomeLineSiblings.js :: trueIncomeDesc` gives each original its
 * declared twin, or no sentence, from the finished record.
 *
 * THE GUARDS are the reader's own towns, born in the reader's shape (the configuration panel's, every other dial
 * random): in each, the cured line must not print. THE ANCHOR is a town where the original is true and still prints.
 * THE LAW runs over births of every crisis the lines can print under; it carries the measuring seat's census lines in
 * this family too (CENSUS-2: sawmilling with no sawmill; tolls, customs and transit trade under a siege). Red at the
 * lane's base (995293e81).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import {
  ALCHEMY_TRADE_LINE, GRAIN_BOUGHT_LINE, IRON_IMPORTED_LINE, LOCAL_COAL_LINE, LOCAL_COAL_SOLD_LINE, QUARRY_LINE, FISH_EXPORT_LINE,
  WOOL_LOCAL_LINE, TITHES_RENTS_LINE, TITHES_RENTS_PLAIN_LINE, REMEDIES_SHORT_LINE, METAL_SHORT_LINE, METAL_WORKED_LINE, LOCAL_ORE_LINE, WOOL_LOCAL_WORKED_LINE,
  ALCHEMY_UNDER_SIEGE_LINE, INCOME_STATE_SIBLINGS, SIEGE_CLOSED_SOURCES, GRAIN_OWN_FIELDS_LINE,
} from '../../src/generators/economy/incomeLineSiblings.js';

beforeAll(async () => { await loadGenerationLawPayloads(); });

/** The reader's shape: rr2s-<size>-<crisis|calm>-<route|rand>-<i>, rww-<size>-<crisis|calm>-<i>. */
function cfgFor(seed) {
  const m = /^(rr2s|rww|bar0)-(\w+?)-([a-z_+]+?)(?:-(rand|port))?-(\d+)$/.exec(seed); // bar0: the bar's readers' shape, the same
  if (!m) throw new Error(seed);
  return birthConfig({ ...DEFAULT_CONFIG, ...(m[4] === 'port' ? { tradeRouteAccess: 'port' } : {}), ...(HOUSES_OUT[seed] ? { _institutionToggles: HOUSES_OUT[seed] } : {}), settType: m[2],
    selectedStressesRandom: false, selectedStresses: m[3] === 'calm' ? [] : m[3].split('+'), _randomizePriorities: true });
}
/** The houses kept out by the form's own setting, by seed. @type {Record<string, Record<string, { allow: boolean }>>} */
const HOUSES_OUT = { 'rr2s-city-wartime-rand-22': { 'city::Crafts::Blacksmiths (3-10)': { allow: false } } };
const birth = (seed) => generateSettlementPipeline(cfgFor(seed), null, { seed, customContent: {} });
const lines = (s) => (s.economicState?.incomeSources || []).map((e) => e.desc);

describe('the reader\'s towns: the cured line does not print', () => {
  const ROWS = [
    ['rr2s-town-under_siege-rand-1', ALCHEMY_TRADE_LINE, REMEDIES_SHORT_LINE], // #439: an apothecary, the herbs short, a siege
    ['rr2s-town-under_siege-rand-1', LOCAL_COAL_SOLD_LINE, null], // #501: nothing sold out by road under a siege
    ['rr2s-town-under_siege-rand-1', GRAIN_BOUGHT_LINE, null], // #438: nothing bought in under a siege
    // RE-KEYED 2026-12-25: rand-1 -> 51 (51 53 of 150): the cloth trade of 1 is short of its wares, and the line says so (the goods account of 2026-12-24 (ab02afaf09, 1a13ff4fbe, c2b45fb3c5))
    ['rr2s-town-under_siege-rand-51', WOOL_LOCAL_LINE, WOOL_LOCAL_WORKED_LINE], // #437: no fullers, and no cloth sold across the region
    // RE-KEYED 2026-12-23 (RUN 15; the forge's figures were set for the opening, 3d53e4737e to d4c98b156a, so every seed deals another settlement):
    // rr2s-hamlet-calm-rand-1 -> -18 (its town holds a smith today and rightly says so), the lowest of its family with no smithy and the iron row taken off
    ['rr2s-hamlet-calm-rand-18', IRON_IMPORTED_LINE, null, 'Iron & Metalwork'], // #145: no smithy, no iron brought in
    ['rr2s-village-famine-rand-1', QUARRY_LINE, null, 'Stone Quarrying'], // #277: a stone resource, no quarry house
    // re-keyed by identity (PORTS 1, 2026-12-22): #621's town, port-1, now holds fishing grounds and a fish market; port-2 has no fishing house
    ['rr2s-town-indebted-port-2', FISH_EXPORT_LINE, null, /^Fish & /], // #621: no fishing house
    ['rr2s-city-under_siege+famine-rand-1', FISH_EXPORT_LINE, null, /^Fish & /], // #910: no fishing house, and a siege
    // RE-KEYED 2026-12-25: rand-1 -> 0 (0 3 6 of 150): the herbs of 1 run short now, and the line says so (the goods account of 2026-12-24 (ab02afaf09, 1a13ff4fbe, c2b45fb3c5))
    ['rr2s-city-under_siege+famine-rand-0', ALCHEMY_TRADE_LINE, ALCHEMY_UNDER_SIEGE_LINE], // an alchemist, under a siege
    // BAR7-ECON item 1 (2026-11-17), re-keyed BY IDENTITY, the same town and the same cured line: this metropolis's iron and
    // smelting chains are impaired (anchored below), so its true twin is now the impaired chain's arm, METAL_SHORT_LINE, and
    // no longer "Metal is smelted or worked here." (the cloth line's arm, written for metal)
    ['rr2s-metropolis-wartime-rand-1', LOCAL_COAL_LINE, METAL_SHORT_LINE], // #1301: no iron among the imports
    // BAR7-ECON after the second reader (the chair's point (3), 2026-11-17): METAL_WORKED_LINE's anchor, the row the re-key above
    // moved: a city whose metal houses are a smelter and metalworkers, no smithy, on its own iron: "Local ore feeds the smithy
    // directly." is cured to the plain line (its smelting chain vulnerable, not impaired)
    // RE-KEYED 2026-12-23 (RUN 15, the cause above): a smithy stands in every city and town of the family that works its own ore (none in 400 of six of its
    // crises), so the house is kept out by the form's own setting (HOUSES_OUT): rr2s-city-wartime-rand-1 -> -4, the lowest that then holds the case
    // RE-KEYED 2026-12-25: -4 -> -22, the smelting of 4 is impaired today; the lowest that holds the case with its smelter and its metalworkers both running (22 39 48 of 120)
    ['rr2s-city-wartime-rand-22', LOCAL_ORE_LINE, METAL_WORKED_LINE],
    ['rww-metropolis-wartime-1', TITHES_RENTS_LINE, TITHES_RENTS_PLAIN_LINE], // #ww-414: the third source does not dominate
  ];
  // RE-AIMED 2026-12-25: a line of supply is no longer impaired for want of what the place buys (ab02afaf09): its iron chain runs on the ore it buys, and the other chain the metal line
  // reads (`incomeLineSiblings.js :: METAL_CHAINS`), its smelting, stands impaired for want of coal and ore
  test('the re-key\'s anchor (BAR7-ECON, 2026-11-17): #1301\'s metropolis holds its smelting chain impaired', () => {
    expect((birth('rr2s-metropolis-wartime-rand-1').economicState.activeChains || []).filter((c) => c.chainId === 'smelting').map((c) => c.status)).toEqual(['impaired']);
  });
  test("each reader's town: the cured line does not print, and its twin or the silent row does", () => {
    for (const [seed, cured, twin, gone] of ROWS) {
      const s = birth(seed);
      const printed = lines(s);
      if (twin) expect(printed).toContain(twin);
      // UPKEEP-16 (the chair's ruling (o) re-ruled, candidate D), re-keyed BY IDENTITY, the same towns and lines: where no
      // house of the trade stands and the good is not sold from the town's ground, the page does not bear the row out and it
      // is taken off (`gone`, its title); elsewhere the row prints its source and share alone, as before.
      else if (gone) expect(s.economicState.incomeSources.map((e) => e.source).filter((t) => (typeof gone === 'string' ? t === gone : gone.test(t))), seed).toEqual([]);
      else expect(printed).toContain(''); // the row prints its source and share alone
      expect(printed).not.toContain(cured); // anchored: the twin, or the silent row, was asserted present on the line above
    }
  });
  test('the anchor: where an alchemist house stands and no siege, the original prints', () => {
    // RE-KEYED 2026-12-23 (RUN 15, the cause above): #1248's town, metropolis-wartime-rand-1, has its alchemy impaired today; -4 is the lowest of its family that sells
    const s = birth('rr2s-metropolis-wartime-rand-4');
    expect(s.institutions.some((i) => /alchemist/i.test(i.name))).toBe(true);
    expect(lines(s)).toContain(ALCHEMY_TRADE_LINE);
  });
});

describe('the law, over births of every crisis the lines print under', () => {
  const CRISES = [[], ['under_siege'], ['famine'], ['occupied'], ['wartime'], ['under_siege', 'famine']];
  const SIZES = ['village', 'town', 'city', 'metropolis'];
  const seeds = SIZES.flatMap((t) => CRISES.flatMap((c, ci) => [0, 1, 2].map((i) => `rr2s-${t}-${c.length ? c.join('+') : 'calm'}-rand-${10 + ci * 3 + i}`)));
  test('no line names an absent house, trades by road under a siege, or calls an impaired chain thriving', () => {
    let alch = 0, siegeRows = 0;
    expectNoSeedFailures(collectSeedFailures(seeds, (seed) => {
      const s = birth(seed);
      const names = s.institutions.map((i) => String(i.name).toLowerCase());
      const has = (re) => names.some((n) => re.test(n));
      const siege = (s.config.stressTypes || []).includes('under_siege');
      const impaired = (re) => (s.economicState.activeChains || []).some((c) => re.test(c.label || '') && c.status === 'impaired');
      for (const d of lines(s)) {
        if (/alchemi/i.test(d)) { alch++; expect(has(/alchemist/), `${seed}: ${d}`).toBe(true); }
        if (d === ALCHEMY_TRADE_LINE) expect(siege || impaired(/^(?:Alchemy|Herbalism)\b/), `${seed}: ${d}`).toBe(false);
        if (siege) { siegeRows++; expect(/\b(?:imported|bought|purchased|sold to the forges of other towns|sold to other towns|other settlements in the region|regional export|regional builders|across the region|surrounding settlements)\b/.test(d), `${seed}: ${d}`).toBe(false); }
        if (/feeds the smithy/.test(d)) expect(has(/smith/), `${seed}: ${d}`).toBe(true);
        if (/^Local quarry\b/.test(d)) expect(has(/quarr/), `${seed}: ${d}`).toBe(true);
        if (d === FISH_EXPORT_LINE) expect(has(/fisher|fishing/), `${seed}: ${d}`).toBe(true);
        if (/felled every year, and the logs are cut into planks|sawmilling/.test(d)) expect(has(/sawmill|lumber/), `${seed}: ${d}`).toBe(true);
        if (/mages' guild/.test(d)) expect(has(/mages' guild|mages' district|academy/), `${seed}: ${d}`).toBe(true); // UPKEEP-12 (#115)
      }
      // the census's siege lines (CENSUS-2): tolls on the roads, at the gates, customs and transit trade print no sentence
      for (const e of s.economicState.incomeSources) if (siege && SIEGE_CLOSED_SOURCES.includes(e.source)) expect(e.desc, `${seed}: ${e.source}`).toBe('');
    }));
    expect(alch, 'an alchemist line printed somewhere in the corpus').toBeGreaterThan(0);
    // UPKEEP-12 (#115, the bar's row): the bar's town bar0-city-wartime-rand-1 holds a Wizard's tower and no mages' guild
    // or academy; its Arcane Industry line prints without the guild's clause.
    const tower = birth('bar0-city-wartime-rand-1');
    const arcane = tower.economicState.incomeSources.find((e) => e.source === 'Arcane Industry');
    expect(tower.institutions.some((i) => /wizard's tower/i.test(i.name)), 'the guard town holds a tower').toBe(true);
    expect(arcane?.desc, 'the guard town prints its Arcane Industry line').toMatch(/^Enchanting contracts/);
    expect(arcane?.desc).not.toMatch(/mages' guild/); // anchored: the line is matched on the line above
    expect(siegeRows, 'sieges were read').toBeGreaterThan(0);
  }, 120_000); // its own budget, carrying the measured figure (the ratchet's instruction; 2026-11-18): 16.9 s here under load
});

describe('the declarations', () => {
  test('each set opens on its original, each twin answers it, and every original prints from economicState.js by its constant', async () => {
    const { readFileSync } = await import('node:fs');
    const site = readFileSync(new URL('../../src/generators/economy/economicState.js', import.meta.url), 'utf8');
    for (const [key, set] of Object.entries(INCOME_STATE_SIBLINGS)) {
      expect(set[0].text).toBe(key);
      for (const twin of set.slice(1)) expect(twin.twinOf).toBe(key);
    }
    for (const name of ['ALCHEMY_TRADE_LINE', 'ALCHEMIST_SUPPLEMENTS_LINE', 'GRAIN_BOUGHT_LINE', 'WOOL_LOCAL_LINE', 'WOOL_BOUGHT_LINE', 'LOCAL_ORE_LINE', 'IRON_IMPORTED_LINE', 'FISH_EXPORT_LINE', 'QUARRY_LINE', 'MASONS_LINE', 'TIMBER_LINE', 'TIMBER_BOUGHT_LINE']) {
      expect(site, name).toMatch(new RegExp(`\\b${name}\\b,?(?:\\s*//.*)?$`, 'm'));
    }
  });
});

/**
 * UPKEEP-10, THE GRAIN LINE (the eighth seat's LEFT 1 (a); the chair, 2026-11-14 00:20; #ww-339, #ww-1357). The
 * own-fields twin says the town's grain is "sold within the settlement ... none is left to sell to other
 * settlements". It was chosen wherever the grain line stood and the food record held no surplus, and read neither a
 * failed grain harvest nor a grain or flour export. `trueIncomeDesc` now gives it no sentence where the food record
 * names grain as the failed source or the final export list sells grain or flour: the row prints its source and share
 * alone (silence, not a false sentence). Red at the lane's tip 1bdf565ec.
 */
describe('the grain line: none left to sell, only where none is sold and the harvest stands', () => {
  const GRAIN_SOLD_OUT = /\b(?:grain|flour)\b/i;
  const grainRow = (s) => (s.economicState?.incomeSources || []).find((e) => e.source === 'Grain Sales');
  test("the reader's towns (#ww-339: the grain harvest failed, flour sold out; #ww-1357: flour sold out) and a calm town selling flour: the line does not print", () => {
    // RE-KEYED 2026-12-23 (RUN 15, the cause above): city-recently_betrayed-1 -> -5, the lowest of its family with a Grain Sales row and flour sold out
    for (const seed of ['rww-metropolis-famine-1', 'rww-city-recently_betrayed-5', 'rr2s-town-calm-rand-1']) {
      const s = birth(seed);
      // ROUND 1, wealth (2026-12-25): none of the three sells grain or anything made of it by its finished list, so the row itself is gone (it stood with no sentence)
      expect(s.economicState.primaryExports.filter((x) => GRAIN_SOLD_OUT.test(String(x))), seed).toEqual([]);
      expect([grainRow(s), lines(s).length > 0], seed).toEqual([undefined, true]);
      expect(lines(s), seed).not.toContain(GRAIN_OWN_FIELDS_LINE); // anchored: the other rows were asserted present above
    }
  });
  // ROUND 1, wealth (2026-12-25), a changed truth: an income asks that something of it is sold elsewhere, or that the place grows more than it eats
  test('a city under a siege, no flour sold and the harvest standing: no income from grain, so no line', () => {
    const seed = 'rv2-under_siege-city-0'; // the lane's 1,490 (UPKEEP-8's shape: no randomized priorities)
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city', selectedStresses: ['under_siege'], selectedStressesRandom: false }), null, { seed, customContent: {} });
    expect(s.economicState.foodSecurity.foodRecord.failedSource).not.toBe('grain');
    expect(s.economicState.primaryExports.some((x) => GRAIN_SOLD_OUT.test(String(x)))).toBe(false);
    expect([grainRow(s), lines(s).length > 0]).toEqual([undefined, true]);
  });
  test('the law, over births of every crisis: the line never stands beside a failed grain harvest or grain or flour sold out', () => {
    const CRISES = ['calm', 'famine', 'wartime', 'under_siege', 'recently_betrayed', 'indebted'];
    const seeds = ['town', 'city', 'metropolis'].flatMap((t) => CRISES.flatMap((c) => [40, 41, 42, 43].map((i) => `rr2s-${t}-${c}-rand-${i}`)));
    let silenced = 0;
    expectNoSeedFailures(collectSeedFailures(seeds, (seed) => {
      const s = birth(seed);
      const row = grainRow(s);
      if (!row) return;
      const failed = s.economicState.foodSecurity?.foodRecord?.failedSource === 'grain';
      const soldOut = (s.economicState.primaryExports || []).some((x) => GRAIN_SOLD_OUT.test(String(x)));
      if (failed || soldOut) { silenced++; expect(row.desc, `${seed}: failed=${failed} soldOut=${soldOut}`).not.toBe(GRAIN_OWN_FIELDS_LINE); }
    }));
    expect(silenced, 'a failed grain harvest or a flour export was read beside a grain row').toBeGreaterThan(0);
  }, 120_000); // its own budget, carrying the measured figure (the ratchet's instruction; 2026-11-18): 17.2 s here under load; 20.5 s on CI's ratchet runner (run 44282875950)
});
