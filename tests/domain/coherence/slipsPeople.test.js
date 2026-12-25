/**
 * slipsPeople.test.js: NO TWO LINES ABOUT THE PEOPLE OF A SETTLEMENT THAT CANNOT BOTH BE TRUE. Some thirty births of every
 * size, on the button's road, one in five under a crisis the maker chose: their pages, their rumours and their record beside
 * one another (`tests/helpers/slipsPeople.js` says what cannot stand together, by a list of trades of its own).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { slipsOfPeople } from '../../helpers/slipsPeople.js';

const CRISES = Object.freeze({ thorp: 'famine', hamlet: 'indebted', village: 'infiltrated', town: 'recently_betrayed', city: 'mass_migration', metropolis: 'wartime' });
/** @type {Array<{ seed: string, slips: Array<{ slip: string, of: string }>, people: number, ties: number }>} */
const births = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [settType, crisis] of Object.entries(CRISES)) {
    for (let i = 1; i <= 5; i += 1) {
      const seed = `slips-people-${settType}-${i}`;
      const s = generateSettlementPipeline(birthConfig({ settType, ...(i === 5 ? { selectedStresses: [crisis], selectedStressesRandom: false } : {}) }), null, { seed, customContent: {} });
      births.push({ seed, slips: slipsOfPeople(s), people: s.npcs.length, ties: s.relationships.length });
    }
  }
}, 120000);

describe('the lines of a settlement\'s people hold together', () => {
  test('there is something to read: every size, its people and their ties', () => {
    expect(births.length).toBe(30);
    expect(births.reduce((n, b) => n + b.people, 0)).toBeGreaterThan(500);
    expect(births.reduce((n, b) => n + b.ties, 0)).toBeGreaterThan(500);
  });
  test('no pair of lines that a game master cannot hold as true together', () => {
    expect(births.flatMap(({ seed, slips }) => slips.map(({ slip, of }) => `${seed}: ${slip}: ${of}`))).toEqual([]);
  });
});
