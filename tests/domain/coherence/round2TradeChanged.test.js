/**
 * tests/domain/coherence/round2TradeChanged.test.js: THE SAME AFTER A CHANGE. Settlements as the button sends them, each then changed by its maker through the
 * one door, by every kind of change that can stop a trade or its source, held against the classes of docs/chair/2026-12-25/round-2/trade.md
 * (tests/helpers/round2Trade.js). A class of what is dealt once at a birth, a want, a way of dealing or a note, is asked at births alone.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { button, CHECKS, pagesOf, SIZES } from '../../helpers/round2Trade.js';

const SEEDS = ['thorp-calm-1', 'thorp-calm-3', 'hamlet-calm-1', 'hamlet-calm-3', 'village-calm-1', 'village-calm-3', 'village-calm-4', 'town-calm-2', 'town-calm-5', 'town-calm-7', 'city-calm-2', 'city-calm-5'];
const nameOf = (/** @type {any} */ x) => (typeof x === 'string' ? x : x?.label ?? x?.name);
/** How many live in a place that grew to a size. @type {Record<string, number>} */
const PEOPLE = { hamlet: 180, village: 600, town: 2200, city: 9000, metropolis: 40000 };
const crisis = (/** @type {string} */ type) => () => ({ kind: 'add-crisis', type });
/** Each kind of change that can bring a class of the list, on the settlement as it stands. @type {Readonly<Record<string, (s: any) => any>>} */
const CHANGES = Object.freeze({
  siege: crisis('under_siege'), famine: crisis('famine'), raids: crisis('monster_pressure'), plague: crisis('plague_onset'),
  'an import taken off': (s) => { const all = s.economicState.primaryImports.map(nameOf); return { kind: 'remove-import', label: all.find((/** @type {string} */ x) => /iron|wool|timber|grain|clay|leather|herb/i.test(x)) ?? all[0] }; },
  'a ground worked out': (s) => ({ kind: 'change-resource', key: s.config.nearbyResources[0], state: 'depleted' }),
  'the road cut': () => ({ kind: 'change-place', route: 'isolated' }),
  'a house gone': (s) => ({ kind: 'remove-institution', name: s.institutions.map((/** @type {any} */ i) => i.name).find((/** @type {string} */ n) => /mill|smith|market|church|inn/i.test(n)) }),
  'another size': (s) => { const size = SIZES[SIZES.indexOf(s.tier) + 1]; return { kind: 'change-place', size, population: PEOPLE[size] }; },
});
/** The kinds each birth is changed by: six of the nine, so that each kind meets every size. */
const kindsFor = (/** @type {number} */ i) => Object.keys(CHANGES).filter((_, k) => (k + i) % 3 !== 2);
/** @type {Array<{ seed: string, kind: string, pages: ReturnType<typeof pagesOf> }>} */
let TOWNS = [];

beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = SEEDS.flatMap((seed, i) => {
    const settlement = generateSettlementPipeline(birthConfig(button(seed.split('-')[0])), null, { seed: `r2t-${seed}`, customContent: {} });
    return kindsFor(i).flatMap((kind) => {
      const done = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement }, CHANGES[kind](settlement)));
      return done.ok ? [{ seed, kind, pages: pagesOf(JSON.parse(JSON.stringify(done.town.settlement))) }] : [];
    });
  });
}, 180000);

describe('no page says what a stopped trade denies, after a change', () => {
  test('at least sixty changed settlements, by every kind of change', () => {
    expect(TOWNS.length).toBeGreaterThanOrEqual(60);
    expect(new Set(TOWNS.map(({ kind }) => kind))).toEqual(new Set(Object.keys(CHANGES)));
  });
  test.each(Object.keys(CHECKS).filter((name) => !name.endsWith('(births)')))('class %s', (name) => {
    const read = TOWNS.map(({ seed, kind, pages }) => ({ at: `${seed}, ${kind}`, wrong: CHECKS[name](pages) })).filter(({ wrong }) => wrong !== null);
    expect(read.length, 'some settlement is about it').toBeGreaterThan(0);
    expect(read.flatMap(({ at, wrong }) => (wrong?.length ? [`${at}: ${wrong.join('; ')}`] : []))).toEqual([]);
  });
});
