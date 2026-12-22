/**
 * tests/domain/worldPulse/coupOnTheOffice.test.js: THE ODDS OF A COUP WHERE THE RANKING DECIDED THE SEAT (GOVERNMENT ONE 12, the chair's
 * rule of the seat). A figure is a power's own strength; the office counts beside the ruler's as a constant, 10 of a hundred where a
 * government house stands and 3 where none does, before legitimacy's factor; the challengers are weighed as ever; a change of ruler
 * moves the mark and no figure. A saved town's odds are those it had (`tests/domain/seat/seatRead.test.js`).
 */
import { describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { coupContenders, resolveCoupVerdict } from '../../../src/domain/rulingPowerCoup.js';
import { transferRulingPower } from '../../../src/domain/rulingPower.js';
import { governmentHouseStands, officeInTheContestOf } from '../../../src/domain/seat/officeInTheContest.js';
import { foldedOf, seatedAs } from '../../helpers/seatedTown.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const RAW = ['village', 'town', 'city', 'metropolis'].flatMap((settType) => [0, 1, 2].map((n) => generateSettlementPipeline({ settType }, null, { seed: `coup-office-${settType}-${n}`, customContent: {} })));
const town = RAW.find((t) => t.powerStructure.factions.some((/** @type {any} */ f) => f.faction === 'Military' && !f.isGoverning) && t.tier !== 'village');
const born = seatedAs(town, { power: 'Military', way: 'council' });
const withHouses = (/** @type {any[]} */ institutions) => ({ ...born, institutions });

describe('the office in the contest', () => {
  test('ten where a government house stands, three where none does, and a ruin is none', () => {
    expect(governmentHouseStands(withHouses([{ name: 'Town council' }]))).toBe(true);
    expect(officeInTheContestOf(withHouses([{ name: 'Town council' }]))).toBe(10);
    expect(officeInTheContestOf(withHouses([{ name: 'Temple' }]))).toBe(3);
    expect(officeInTheContestOf(withHouses([{ name: 'Town council', status: 'ruined' }]))).toBe(3);
  });

  test('it is added before legitimacy\'s factor, and to nobody else', () => {
    const share = born.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning).power;
    for (const [institutions, office] of /** @type {Array<[any[], number]>} */ ([[[{ name: 'Town council' }], 10], [[], 3]])) {
      const field = coupContenders(withHouses(institutions));
      expect(field.incumbent.power).toBe(share + office);
      expect(field.incumbent.amplifiedWeight).toBeCloseTo((share + office) * field.incumbent.govMultiplier, 1);
      expect(field.challengers.length).toBeGreaterThan(0);
      expect(field.challengers.map((c) => c.name)).not.toContain('Military'); // anchored: the same field is found to hold challengers on the line above
      for (const c of field.challengers) expect(c.power).toBe(born.powerStructure.factions.find((/** @type {any} */ f) => f.faction === c.name).power);
    }
  });

  test('a change of ruler moves the mark and no figure', () => {
    const winner = coupContenders(born).challengers[0].name;
    const next = /** @type {any} */ (transferRulingPower(born, winner, { cause: 'coup', tick: 2 }).settlement);
    const figures = (/** @type {any} */ s) => Object.fromEntries(s.powerStructure.factions.map((/** @type {any} */ f) => [f.faction, f.power]));
    expect(figures(next)).toEqual(figures(born));
    expect(next.powerStructure.seat.officePart).toBe(0);
  });

  test('no ruler of a saved town rises against itself: where the draw falls to the power in the seat, the seat has held', () => {
    let met = 0;
    // under the first law of the seat the holder stood in the field against its own council
    expectNoSeedFailures(collectSeedFailures([0, 1, 2, 3], (n) => {
      const t = generateSettlementPipeline({ settType: 'city', _seatLawVersion: 1 }, null, { seed: `coup-office-law1-${n}`, customContent: {} });
      const s = foldedOf(t);
      const inSeat = s.powerStructure.governingName;
      for (let i = 0; i < 20; i += 1) {
        const numbers = [0.999, i / 20];
        const verdict = resolveCoupVerdict({ settlement: s, rng: { random: () => numbers.shift() ?? 0 }, severity: 0.8 });
        if (verdict.challengers.some((c) => c.name === inSeat)) met += 1;
        expect(verdict.winner?.name).not.toBe(inSeat);
      }
    }), 'no ruler rises against itself in a saved city');
    expect(met).toBeGreaterThan(0);
  });
});
