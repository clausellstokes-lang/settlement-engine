/**
 * slipsPeople.test.js: NO TWO LINES ABOUT THE PEOPLE OF A SETTLEMENT THAT CANNOT BOTH BE TRUE. Sixty births of every size as
 * the Forge button sends them, and one under each crisis a maker may choose: their pages, their rumours and their record
 * beside one another (`tests/helpers/slipsPeople.js` says what cannot stand together, by lists of its own).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { slipsOfPeople } from '../../helpers/slipsPeople.js';

/** What the Forge button sends where a maker touches nothing. */
const BUTTON = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true,
  nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customInstitutions: [], customResources: [], customTradeRoutes: [],
});
const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const CRISES = Object.freeze(['under_siege', 'famine', 'occupied', 'politically_fractured', 'indebted', 'recently_betrayed', 'infiltrated', 'plague_onset', 'succession_void', 'monster_pressure', 'insurgency', 'mass_migration', 'wartime', 'religious_conversion', 'slave_revolt']);
/** @type {Array<{ seed: string, slips: Array<{ slip: string, of: string }>, people: number, ties: number }>} */
const births = [];
const forge = (/** @type {string} */ seed, /** @type {Record<string, unknown>} */ asked) => {
  const s = generateSettlementPipeline(birthConfig({ ...BUTTON, ...asked }), null, { seed, customContent: {} });
  births.push({ seed, slips: slipsOfPeople(s), people: s.npcs.length, ties: s.relationships.length });
};
const PER_SIZE = 10;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const settType of SIZES) for (let i = 1; i <= PER_SIZE; i += 1) forge(`slips-people-${settType}-${i}`, { settType });
  CRISES.forEach((crisis, i) => forge(`slips-people-${crisis}`, { settType: ['village', 'town', 'city'][i % 3], selectedStresses: [crisis], selectedStressesRandom: false }));
}, 240000);

describe('the lines of a settlement\'s people hold together', () => {
  test('there is something to read: every size and crisis, its people and their ties', () => {
    expect(births.length).toBe(SIZES.length * PER_SIZE + CRISES.length);
    expect(births.reduce((n, b) => n + b.people, 0)).toBeGreaterThan(1500);
    expect(births.reduce((n, b) => n + b.ties, 0)).toBeGreaterThan(1500);
  });
  test('no pair of lines that a game master cannot hold as true together', () => {
    expect(births.flatMap(({ seed, slips }) => slips.map(({ slip, of }) => `${seed}: ${slip}: ${of}`))).toEqual([]);
  });
});
