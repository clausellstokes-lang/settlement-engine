/**
 * goodBuckets.test.js: THE GOODS' BUCKETS (ENGINE STEP 5, unit 3; the chair's rulings of 21:18 UTC (E-139 point 3) and
 * 22:06 UTC (E-141 point 5) on 2026-12-12).
 *
 *   (a) closed: one row for every good of the goods' table, by its key, and no other row;
 *   (b) every bucket is one of the goods catalogue's ten categories or a tag of its own named in `GOOD_BUCKET_TAGS`, each
 *       tag used and none a category; "other" holds no good;
 *   (c) every catalogue id is the catalogue's own, or null; a row's `between` names another bucket;
 *   (d) the rulings' own goods: silk's (none on the table), spices, gemstones and the far road's dyes are luxuries; wool,
 *       cloth and flax are not; iron ore is a raw material; the dyed cloth of the fuller and the dyer is no luxury;
 *   (e) THE LUXURY BAND (`tradeListDisplay.js`): an entry that names a good carries the band where one of its goods is a
 *       luxury by the table; an entry that names no good keeps today's label match.
 *
 * @enforced-by npx vitest run tests/joins/goodBuckets.test.js
 */
import { describe, expect, test } from 'vitest';
import { GOOD_BUCKETS, GOOD_BUCKET_TAGS, goodBucketOf } from '../../src/data/goodBuckets.js';
import { SUPPLY_GOODS } from '../../src/data/supplyGoods.js';
import { REGIONAL_GOOD_CATEGORIES, GOOD_CATALOG } from '../../src/domain/region/goodsCatalog.js';
import { displayTradeList } from '../../src/domain/display/tradeListDisplay.js';

const place = (tier) => ({ tier, institutions: [] });

describe('goodBuckets (a): closed, one row a good of the goods\' table', () => {
  test('the keys are the goods\' table\'s keys, every one and no other', () => {
    expect(Object.keys(GOOD_BUCKETS).sort()).toEqual(Object.keys(SUPPLY_GOODS).sort());
  });
  test('a key the table does not hold has no bucket', () => {
    expect(goodBucketOf('silk')).toBeNull();
    expect(goodBucketOf('spices')).toBe('luxury');
  });
});

describe('goodBuckets (b): the catalogue\'s ten categories, or a tag named for the chair\'s word', () => {
  test('every bucket is a category or a named tag', () => {
    const allowed = new Set([...REGIONAL_GOOD_CATEGORIES, ...GOOD_BUCKET_TAGS]);
    expect(Object.entries(GOOD_BUCKETS).filter(([, r]) => !allowed.has(r.bucket)).map(([k]) => k)).toEqual([]);
  });
  test('no tag is a category, and every tag is used', () => {
    expect(GOOD_BUCKET_TAGS.filter((t) => REGIONAL_GOOD_CATEGORIES.includes(t))).toEqual([]);
    for (const t of GOOD_BUCKET_TAGS) expect(Object.values(GOOD_BUCKETS).some((r) => r.bucket === t), t).toBe(true);
  });
  test('"other" hides no good', () => {
    expect(Object.entries(GOOD_BUCKETS).filter(([, r]) => r.bucket === 'other').map(([k]) => k)).toEqual([]);
  });
});

describe('goodBuckets (c): the catalogue column', () => {
  test('every id is the catalogue\'s own, or null', () => {
    const bad = Object.entries(GOOD_BUCKETS).filter(([, r]) => r.catalogueId !== null && !Object.prototype.hasOwnProperty.call(GOOD_CATALOG, r.catalogueId));
    expect(bad.map(([k, r]) => `${k}: ${r.catalogueId}`)).toEqual([]);
  });
  test('a row\'s between names another bucket', () => {
    const allowed = new Set([...REGIONAL_GOOD_CATEGORIES, ...GOOD_BUCKET_TAGS]);
    const bad = Object.entries(GOOD_BUCKETS).filter(([, r]) => r.between !== undefined && (!allowed.has(r.between) || r.between === r.bucket));
    expect(bad.map(([k]) => k)).toEqual([]);
  });
});

describe('goodBuckets (d): the rulings\' own goods', () => {
  test('spices, gemstones, cut gems and the far road\'s dyes are luxuries', () => {
    for (const k of ['spices', 'gems', 'cut_gems', 'dyes', 'fine_cloth', 'jewellery']) expect(goodBucketOf(k), k).toBe('luxury');
  });
  test('wool, cloth and flax are not; iron ore is a raw material; dyed cloth is no luxury', () => {
    for (const k of ['wool', 'cloth', 'flax', 'finished_cloth']) expect(goodBucketOf(k), k).not.toBe('luxury');
    expect(goodBucketOf('iron_ore')).toBe('raw_material');
  });
});

describe('goodBuckets (e): the luxury band reads the table for an entry that names a good', () => {
  test('a good the table marks a luxury, by its printed name, leaves a thorp\'s and a hamlet\'s lists', () => {
    expect(displayTradeList(['Salt', 'Cut gems', 'Spices'], place('thorp'), { side: 'imports' })).toEqual(['Salt']);
    expect(displayTradeList(['Salt', 'Cut gems', 'Spices'], place('hamlet'), { side: 'imports' })).toEqual(['Salt']);
    expect(displayTradeList(['Salt', 'Cut gems', 'Spices'], place('village'), { side: 'imports' })).toEqual(['Salt', 'Cut gems', 'Spices']);
  });
  test('an old label that names a good no luxury stays: the dyed cloth', () => {
    expect(displayTradeList(['Dyed cloth', 'Grain'], place('thorp'), { side: 'imports' })).toEqual(['Dyed cloth', 'Grain']);
  });
  test('a label of several goods carries the band where one of them is a luxury', () => {
    expect(displayTradeList(['Metal ore + gems', 'Grain'], place('hamlet'), { side: 'imports' })).toEqual(['Grain']);
  });
  test('an entry that names no good keeps the label match', () => {
    expect(displayTradeList(['Exotic goods', 'Silk', 'Grain'], place('thorp'), { side: 'imports' })).toEqual(['Grain']);
  });
});
