/**
 * threatRowsTrueUnderBand.test.js — UPKEEP-8, F3 (the chair's rulings (a) and (b), 2026-11-13): a threat row's
 * sentence is true of what stands and under the band its row prints. (a) A force is a garrison, a militia (a household
 * levy is one), a watch or a contracted company, read from the lane's one projection (`standingDefenseForces`): a
 * sentence that says no force stands prints only where none does. (b) A sentence prints only under the bands its own
 * words are true of; a contradicted cell of fifteen rows or more has ONE twin, a smaller one prints its band alone.
 *
 * THE GUARDS are the seventh seat's towns for the largest cells (born in the app's shape); THE LAW runs over births of
 * every size. Red at the lane's base (995293e81).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { deriveDefenseReadiness } from '../../src/domain/display/defenseDisplay.js';
import { standingDefenseForces } from '../../src/domain/institutions/defenseInstitutionBuckets.js';

beforeAll(async () => { await loadGenerationLawPayloads(); });

/** The app's shape, as the seventh seat's 1,440 were born: rv2-<crisis|calm>-<size>-<i>. */
const birth = (seed) => {
  const [, crisis, tier] = /^rv2-([a-z_+]+)-(\w+)-\d+$/.exec(seed);
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, selectedStresses: crisis === 'calm' ? [] : crisis.split('+'), selectedStressesRandom: false }), null, { seed, customContent: {} });
};
const rows = (s) => Object.fromEntries(deriveDefenseReadiness(s).map((r) => [r.label, r]));
/** The census's shape (SECOND-WAVE-CENSUS births.mjs): r2r-<size>-<i>, every dial random. UPKEEP-12's guard towns. */
const CENSUS_DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
const censusBirth = (seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...CENSUS_DIALS, settType: /^r2r-(\w+)-\d+$/.exec(seed)[1] }), null, { seed, customContent: {} });

/** Each judging clause and the bands its words cannot stand under. */
const FALSE_UNDER = [
  [/so no organized defence is kept and none is needed/, ['WEAK', 'CRITICAL']],
  [/The defences kept here are enough/, ['WEAK', 'CRITICAL']],
  [/The watches are thin/, ['STRONG', 'CRITICAL']],
  [/enough for the usual dangers/, ['STRONG', 'CRITICAL']],
  [/not enough against an army that brings siege gear/, ['STRONG', 'CRITICAL']],
  [/A determined attacker/, ['ADEQUATE', 'STRONG']],
  [/An army could not be kept out/, ['ADEQUATE', 'STRONG']],
  [/not against a trained army/, ['STRONG', 'CRITICAL']],
  [/far more defences than it calls for/, ['ADEQUATE', 'WEAK', 'CRITICAL']],
];

describe('the seventh seat\'s cells: the contradicted sentence does not print, and what prints is true', () => {
  const ROWS = [
    ['rv2-calm-thorp-3', 'Beasts & Monsters', 'there is no organized defence at all', 'Quiet country, so no organized defence is kept and none is needed.'], // 233 rows: Critical, read against the need since P9 (RULING G22): Adequate, so the reassurance is the true line
    ['rv2-calm-thorp-1', 'Beasts & Monsters', 'The watches are thin', 'An embattled region, and only a palisade and a citizen militia to hold it.'], // 96: Critical
    // RE-AIMED 2026-12-22 (the grid's law): town-0 now holds a garrison, hamlet-12 reads Adequate; the lowest of each family
    // that prints the twin: town-3 (was town-0), hamlet-20 (was hamlet-12)
    ['rv2-calm-town-3', 'Invasion & War', 'nobody is organized to man', 'Walls stand, and the watch would have to hold them.'], // 86 + 54: a watch stands; SET TO THE NEW TRUTH 2026-12-25 (round 2, force, 13): the page says beside it that the watch was never meant for war
    ['rv2-calm-town-7', 'Beasts & Monsters', 'nobody organized to meet it', 'Active frontier, with walls and a watch to meet what comes.'], // 44 + 16: a watch stands
    // TAIL-CORPUS-DEF-5, RE-KEYED BY IDENTITY: 7509b3794 (UPKEEP-13 P4, the chair's ruling (3) of 2026-11-14, people.
    // milPerHead 1) holds rv2-calm-hamlet-1 (34 people) to Weak, where the contradicted clause is true and prints; the
    // nearest town of the same shape that reads Strong behind a palisade and armed citizens is rv2-calm-hamlet-12 (88).
    ['rv2-calm-hamlet-20', 'Invasion & War', 'not enough against an army', 'A palisade and armed citizens who know how to hold it.'], // 28: Strong
  ];
  test("each cell's town: its twin prints and the contradicted sentence does not", () => {
    for (const [seed, label, cured, twin] of ROWS) {
      const row = rows(birth(seed))[label];
      expect(row.assess).toBe(twin);
      expect(row.assess).not.toContain(cured); // anchored: the twin was asserted on the line above
    }
  });
});

describe('the law, over births of every size', () => {
  const seeds = ['thorp', 'hamlet', 'village', 'town', 'city'].flatMap((t) => Array.from({ length: 12 }, (_, i) => `rv2-calm-${t}-${i}`))
    .concat(['village', 'town'].flatMap((t) => [0, 1, 2, 3].map((i) => `rv2-under_siege-${t}-${i}`)));
  test('no sentence says no force stands beside one, and none stands under a band its words deny', () => {
    let judged = 0, alone = 0, walled = 0;
    expectNoSeedFailures(collectSeedFailures(seeds, (seed) => {
      const s = birth(seed); const f = standingDefenseForces(s);
      const force = f.garrison.present || f.militia.present || f.watch.present || f.mercenary.present;
      if (f.walls.present) {
        walled++;
        for (const r of deriveDefenseReadiness(s)) expect(/\bno perimeter\b/i.test(r.assess || ''), `${seed} ${r.label}: ${r.assess}`).toBe(false);
      }
      for (const label of ['Beasts & Monsters', 'Invasion & War']) {
        const r = rows(s)[label];
        if (!r.assess) { alone++; continue; }
        if (force) expect(/no organi[sz]ed (?:military )?force|nobody organi[sz]ed to meet|no organi[sz]ed defen[cs]e|nothing organi[sz]ed|nobody is organized to man/.test(r.assess), `${seed} ${label}: ${r.assess}`).toBe(false);
        for (const [words, bands] of FALSE_UNDER) if (words.test(r.assess)) { judged++; expect(bands, `${seed} ${label} ${r.status}: ${r.assess}`).not.toContain(r.status); } // anchored: `judged` counts the clauses read, asserted below
      }
    }));
    // UPKEEP-12 (H2, the chair's ruling (b)): a sentence that says NO PERIMETER reads the walls the page lists. The guard
    // town r2r-town-27 (Town walls, a Town watch, an adventurers' charter hall, plagued) printed "No perimeter, but the
    // charter hall…" beside "Walls stand, and the watch would have to hold them."; it prints its band alone now.
    const guard = censusBirth('r2r-town-27');
    expect(standingDefenseForces(guard).walls.present, 'the guard town is walled').toBe(true);
    for (const r of deriveDefenseReadiness(guard)) expect(/\bno perimeter\b/i.test(r.assess || ''), `r2r-town-27 ${r.label}: ${r.assess}`).toBe(false);
    expect(walled, 'walled towns were read').toBeGreaterThan(1);
    expect(judged, 'judging clauses were read').toBeGreaterThan(20);
    expect(alone, 'a few rows print their band alone').toBeLessThan(seeds.length);
  });
});
