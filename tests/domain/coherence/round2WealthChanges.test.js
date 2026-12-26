/**
 * tests/domain/coherence/round2WealthChanges.test.js: AFTER A CHANGE, NO TWO PAGES THAT CANNOT BOTH BE TRUE. Births as the button sends them, each with one
 * change through the door the maker's kit uses (`src/domain/townEdit/door.js`), held against the same classes as the births of round2Wealth.test.js.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { CHECKS as ROUND_1, button, pagesOf as pagesOfRound1 } from '../../helpers/round1Wealth.js';
import { CHANGES, CHECKS, pagesOf } from '../../helpers/round2Wealth.js';

/** `<kind of change>-<size born>-<n>`: those that showed the most of the list, and some of every kind. */
const SEEDS = [
  'church-gone-city-207', 'church-gone-metropolis-227', 'church-gone-village-407', 'cloth-off-city-4', 'cloth-off-metropolis-17', 'cloth-off-town-3',
  'export-added-city-450', 'export-added-city-90', 'export-added-metropolis-110', 'export-off-city-451', 'export-off-thorp-371',
  'export-off-village-411', 'famine-laid-city-321', 'famine-laid-city-81', 'famine-laid-hamlet-21', 'famine-laid-hamlet-381',
  'famine-laid-metropolis-341', 'famine-laid-thorp-361', 'famine-laid-village-161', 'famine-laid-village-281', 'famine-laid-village-41',
  'famine-over-metropolis-103', 'famine-over-thorp-363', 'famine-over-town-63', 'famine-over-village-283', 'grain-off-hamlet-25',
  'grain-off-thorp-18', 'grain-off-village-8', 'import-first-hamlet-269', 'import-first-thorp-9', 'import-first-village-409',
  'import-iron-hamlet-388', 'import-iron-metropolis-228', 'import-iron-village-288', 'larger-city-335', 'larger-town-195', 'larger-village-55',
  'mill-gone-city-445', 'mill-gone-metropolis-105', 'mill-gone-town-305', 'occupier-gone-metropolis-344', 'occupier-gone-thorp-124',
  'occupier-gone-town-184', 'other-government-hamlet-278', 'other-government-thorp-138', 'other-government-village-418', 'other-ruler-hamlet-277',
  'other-ruler-metropolis-117', 'other-ruler-thorp-137', 'river-city-213', 'river-metropolis-233', 'river-town-313', 'road-cut-hamlet-272',
  'road-cut-hamlet-32', 'road-cut-village-412', 'ruler-gone-city-459', 'ruler-gone-metropolis-239', 'ruler-gone-town-199', 'siege-laid-hamlet-20',
  'siege-laid-thorp-240', 'siege-laid-village-280', 'siege-lifted-hamlet-262', 'siege-lifted-metropolis-342', 'siege-lifted-town-182',
  'smaller-city-334', 'smaller-metropolis-354', 'smaller-town-74', 'spent-city-216', 'spent-hamlet-396', 'spent-town-196', 'weavers-gone-city-86',
  'weavers-gone-metropolis-106', 'weavers-gone-town-66', 'famine-laid-city-441',
  'fuller-in-hamlet-0', 'fuller-in-city-63', 'fuller-in-town-62', 'brewery-in-hamlet-0', 'brewery-in-hamlet-60', 'brewery-in-village-1', 'brewery-in-thorp-5',
  'fuller-out-town-68', 'fuller-out-city-81', 'fuller-out-city-3', 'taverns-out-town-68', 'taverns-out-metropolis-4', 'taverns-out-city-63',
];
/** The settlement after one change, or after several in their order. @param {any} born @param {any} change */
const changed = (born, change) => [change].flat().reduce((settlement, one) => {
  const result = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement }, one));
  if (!result.ok) throw new Error(`${one.kind}: ${result.code}`);
  return result.town.settlement;
}, born);
const bornOf = (/** @type {string} */ seed, /** @type {string} */ size, crisis = null) => generateSettlementPipeline(birthConfig(button(size, crisis)), null, { seed, customContent: {} });
/** @type {Array<{ seed: string, kind: string, pages: ReturnType<typeof pagesOf>, first: ReturnType<typeof pagesOfRound1> }>} */
let TOWNS = [];

beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = SEEDS.map((tail) => {
    const [, kind, size] = /** @type {RegExpExecArray} */ (/^(.+)-([a-z]+)-\d+$/.exec(tail)), seed = `r2w-${tail}`;
    const born = bornOf(seed, size, CHANGES[kind].born ?? null);
    const s = JSON.parse(JSON.stringify(changed(born, CHANGES[kind].change(born))));
    return { seed, kind, pages: pagesOf(s), first: pagesOfRound1(s) };
  });
}, 120000);

describe('no page says what another denies, after a change', () => {
  test('at least sixty changed settlements, and every kind of change', () => {
    expect(TOWNS.length).toBeGreaterThanOrEqual(60);
    expect(new Set(TOWNS.map(({ kind }) => kind))).toEqual(new Set(Object.keys(CHANGES)));
  });
  test.each(Object.keys(CHECKS))('class %s', (name) => {
    const read = TOWNS.map(({ seed, pages }) => ({ seed, wrong: CHECKS[name](pages) })).filter(({ wrong }) => wrong !== null);
    expect(read.length, 'some settlement is about it').toBeGreaterThan(0);
    expect(read.flatMap(({ seed, wrong }) => (wrong?.length ? [`${seed}: ${wrong.join('; ')}`] : []))).toEqual([]);
  });
  // the seventeen classes of round 1 (docs/chair/2026-12-25/round-1/wealth.md): their births stand in round1Wealth.test.js
  test.each(Object.keys(ROUND_1))('round 1, class %s', (name) => {
    const read = TOWNS.map(({ seed, first }) => ({ seed, wrong: ROUND_1[name](first) })).filter(({ wrong }) => wrong !== null);
    expect(read.length, 'some settlement is about it').toBeGreaterThan(0);
    expect(read.flatMap(({ seed, wrong }) => (wrong?.length ? [`${seed}: ${wrong.join('; ')}`] : []))).toEqual([]);
  });
});

describe('the arrival scene goes with a change to the institutions', () => {
  const taken = () => { const born = bornOf('r2w-fuller-in-village-7', 'village'); return { born, after: changed(born, { kind: 'add-institution', name: 'Fuller' }) }; };
  test('it is taken over, and taking the change back gives the first one back', () => {
    const { born, after } = taken();
    expect(after.arrivalScene).not.toBe(born.arrivalScene);
    expect(changed(after, { kind: 'remove-institution', name: 'Fuller' }).arrivalScene).toBe(born.arrivalScene);
  });
  test('a scene its maker wrote stays, word for word', () => {
    const born = bornOf('r2w-fuller-in-village-7', 'village'), text = 'Three crows on a gate, and nobody about.';
    const written = applyUserEdit(born, 'arrivalScene', text);
    expect(changed(written, { kind: 'add-institution', name: 'Fuller' }).arrivalScene).toBe(text);
  });
});
