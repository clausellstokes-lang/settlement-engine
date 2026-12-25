/**
 * slipsPeople.test.js: NO TWO LINES ABOUT THE PEOPLE OF A SETTLEMENT THAT CANNOT BOTH BE TRUE. Sixty births of every size as
 * the Forge button sends them, and one under each crisis a maker may choose: their pages, their rumours and their record
 * beside one another (`tests/helpers/slipsPeople.js` says what cannot stand together, by lists of its own).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { CRISES, SIZES, forgeAsTheButton } from '../../helpers/buttonBirths.js';
import { slipsOfPeople } from '../../helpers/slipsPeople.js';

/** @type {Array<{ seed: string, slips: Array<{ slip: string, of: string }>, people: number, ties: number }>} */
const births = [];
const PER_SIZE = 10;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  forgeAsTheButton('slips-people', PER_SIZE, (seed, s) => births.push({ seed, slips: slipsOfPeople(s), people: s.npcs.length, ties: s.relationships.length }));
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
