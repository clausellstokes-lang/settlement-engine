/**
 * round1People.test.js: A PERSON'S CARD HOLDS TOGETHER WITH THE REST OF THE SETTLEMENT (round 1, the list of people). Sixty births of every
 * size as the Forge button sends them and one under each crisis; `tests/helpers/round1People.js` says what cannot stand together.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { CRISES, SIZES, forgeAsTheButton } from '../../helpers/buttonBirths.js';
import { round1PeopleSlips } from '../../helpers/round1People.js';

const PER_SIZE = 10;
/** @type {Array<{ seed: string, slips: Array<{ slip: string, of: string }>, people: number }>} */
const births = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  forgeAsTheButton('round1-people', PER_SIZE, (seed, s) => births.push({ seed, slips: round1PeopleSlips(s), people: s.npcs.length }));
}, 240000);

describe("a person's card holds together with the rest", () => {
  test('there is something to read: every size and crisis', () => {
    expect(births.length).toBe(SIZES.length * PER_SIZE + CRISES.length);
    expect(births.reduce((n, b) => n + b.people, 0)).toBeGreaterThan(1500);
  });
  test('no line of a card that the settlement denies', () => {
    expect(births.flatMap(({ seed, slips }) => slips.map(({ slip, of }) => `${seed}: ${slip}: ${of}`))).toEqual([]);
  });
});
