/**
 * round2People.test.js: A PERSON'S CARD HOLDS TOGETHER WITH THE REST AFTER A CHANGE TOO (round 2, met again: people). Births of every size as the
 * Forge button sends them and one under each crisis; then settlements of several sizes changed through the one door: crises laid and taken
 * away, the road, the size, the ruler, an institution, and one step of every other kind. `tests/helpers/round1People.js` says what cannot stand.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { oneStepOfEach } from '../townEdit/oneStepOfEach.js';
import { CRISES, SIZES, forgeAsTheButton } from '../../helpers/buttonBirths.js';
import { round1PeopleSlips, round2PeopleSlips } from '../../helpers/round1People.js';

const PER_SIZE = 10;
/** @type {Array<{ of: string, slips: Array<{ slip: string, of: string }> }>} */ const births = [];
/** @type {typeof births} */ const changed = [];
const kinds = new Set();
beforeAll(async () => {
  await loadGenerationLawPayloads();
  forgeAsTheButton('round2-people', PER_SIZE, (seed, s) => {
    births.push({ of: seed, slips: round2PeopleSlips(s) });
    const nth = Number(/-(\d+)$/.exec(seed)?.[1] ?? 0);
    const crises = ['famine', 'occupied', 'plague_onset'].map((type) => ({ kind: 'add-crisis', type }));
    const roads = ['crossroads', 'river', 'isolated'].map((route) => ({ kind: 'change-place', route }));
    const small = ['hamlet', 'village', 'town'].includes(s.tier);
    const steps = nth === 1 && small ? [...crises, ...roads, ...oneStepOfEach(s)] : nth === 2 && small ? [...crises, ...roads]
      : nth === 0 ? [{ kind: 'remove-crisis', type: seed.replace('round2-people-', '') }] : [];
    for (const step of steps) {
      const r = applyTownChange({ id: 'save-1', settlement: s }, step);
      if (!r.ok) continue;
      kinds.add(step.kind);
      changed.push({ of: `${seed}, ${step.kind} ${step.type ?? step.route ?? ''}`, slips: [...round1PeopleSlips(r.town.settlement), ...round2PeopleSlips(r.town.settlement)] });
    }
  });
}, 240000);

const told = (/** @type {typeof births} */ list) => list.flatMap(({ of, slips }) => slips.map((x) => `${of}: ${x.slip}: ${x.of}`));
describe("a person's card, at a birth and after a change", () => {
  test('there is something to read: every size and crisis, and changes of many kinds', () => {
    expect(births.length).toBe(SIZES.length * PER_SIZE + CRISES.length);
    expect(changed.length).toBeGreaterThan(60);
    expect(kinds.size).toBeGreaterThan(12);
  });
  test('at a birth', () => { expect(told(births)).toEqual([]); });
  test('after a change', () => { expect(told(changed)).toEqual([]); });
});
