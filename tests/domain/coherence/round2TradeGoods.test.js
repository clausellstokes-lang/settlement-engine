/**
 * tests/domain/coherence/round2TradeGoods.test.js: WHAT IS SOLD COMES OUT OF A SOURCE THAT STILL GIVES IT, AND A TRADE LIST SAYS WHAT IS SO TODAY
 * (docs/chair/2026-12-25/round-2/trade.md, 2, 3, 16 and 17).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { exportsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { exportTail, exportToday, importsTooFew } from '../../../src/domain/display/tradeToday.js';
import { goodsOfNeedBroughtIn } from '../../../src/domain/facts/needNotBroughtIn.js';
import { sourceGoneOf } from '../../../src/domain/supply/sourceGone.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { button } from '../../helpers/round2Trade.js';

/** A place with these grounds, some of them worked out. @param {string[]} grounds @param {string[]} [spent] @param {any} [more] */
const place = (grounds, spent = [], more = {}) => ({ config: { nearbyResources: grounds, nearbyResourcesDepleted: spent }, institutions: [], economicState: { activeChains: [], primaryExports: [], primaryImports: [], localProduction: [] }, ...more });
const gone = (/** @type {any} */ town, /** @type {string} */ label, /** @type {{ failed?: string[], arriving?: string[], sold?: boolean }} */ { failed = [], arriving = [], sold = true } = {}) => sourceGoneOf(town, label, { failed, arriving, sold });

describe('a source that gives nothing', () => {
  test('what the land gave, and what falls away beside it, leaves with the ground', () => {
    const spent = place(['grazing_land'], ['grazing_land']);
    expect(['Raw wool', 'Livestock', 'Raw hides', 'Tallow'].map((label) => gone(spent, label))).toEqual([true, true, true, true]);
    expect(['Raw wool', 'Livestock', 'Raw hides', 'Tallow'].map((label) => gone(place(['grazing_land']), label))).toEqual([false, false, false, false]);
  });
  test('another ground that gives the same, or a good of no ground here, stands', () => {
    expect(gone(place(['fishing_grounds', 'river_fish'], ['river_fish']), 'Fish')).toBe(false);
    expect(gone(place(['grazing_land'], ['grazing_land']), 'Salt')).toBe(false);
  });
  test('food kept for later is not sold where a famine failed what it is kept from', () => {
    expect(gone(place(['fishing_grounds']), 'Preserved foods', { failed: ['fishing_grounds'] })).toBe(true);
    expect(gone(place(['fishing_grounds']), 'Preserved foods')).toBe(false);
  });
  test('what is made of a good goes on where that good is brought in', () => {
    const spent = place(['grazing_land'], ['grazing_land']);
    expect(gone(spent, 'Cloth', { arriving: ['Wool'] })).toBe(false);
  });
});

test('a want names only the goods of its label that are brought in, each inside a longer line too (trade 16)', () => {
  const brought = (/** @type {string} */ label, /** @type {string[]} */ primaryImports, /** @type {string[]} */ localProduction = []) => goodsOfNeedBroughtIn({ economicState: { primaryImports, localProduction } }, label);
  expect(brought('Stone + iron + grain', ['Iron (weapons)', 'Cut stone and masonry'])).toEqual(['Stone', 'iron']);
  expect(brought('Livestock + game', ['Game and hides (local hunting grounds exhausted)', 'Wool'])).toEqual(['game']);
  expect(brought('Livestock + game', ['Wool, dairy, and livestock (local alpine pasture depleted)'])).toEqual(['Livestock']);
  expect(brought('Wool + flax', ['Grain', 'Quality iron tools'])).toEqual([]);
  expect(brought('Iron', ['Salt'])).toEqual(['Iron']);
  expect(brought('Iron', ['Salt'], ['iron'])).toEqual([]);
});

describe('the lists as they stand today', () => {
  /** @type {any} */ let siege, calm;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const born = (/** @type {string} */ seed, /** @type {string} */ size, /** @type {string | null} */ crisis) => JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig(button(size, crisis)), null, { seed, customContent: {} })));
    siege = born('r2t-town-under_siege-0', 'town', 'under_siege'); calm = born('r2t-town-calm-3', 'town', null);
  }, 60000);
  test('under a siege an export stays on the list and bears its mark; in calm none does', () => {
    const sold = exportsAsPrinted(siege);
    expect(sold.length).toBeGreaterThan(0);
    expect(sold.filter((raw) => !/naval/i.test(raw)).every((raw) => exportToday(siege, raw) === 'stopped' && exportTail(siege, raw) === ' (stopped)')).toBe(true);
    expect(exportsAsPrinted(calm).map((raw) => exportTail(calm, raw))).toEqual(exportsAsPrinted(calm).map(() => ''));
  });
  test('an import that a house is short of is told, and no other', () => {
    const at = (/** @type {any[]} */ supplyMarks) => place([], [], { economicState: { supplyMarks } });
    expect(importsTooFew(at([{ house: 'Smiths', state: 'short', wares: ['bar_iron'] }]), ['Iron', 'Salt'])).toEqual(['Iron']);
    expect(importsTooFew(at([{ house: 'Smiths', state: 'bought', wares: ['bar_iron'] }]), ['Iron', 'Salt'])).toEqual([]);
    expect(importsTooFew(at([]), ['Iron'])).toEqual([]);
  });
});
