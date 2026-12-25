/**
 * goodsTable.test.js: THE WARES OF THE ACCOUNT, walked against the recipes, the grounds and the words of the facts. Every good a
 * recipe makes or a ground gives is a ware or stands in one; every input stands above what is made of it; every name a table
 * uses is one the site knows.
 */
import { describe, expect, it } from 'vitest';
import { TIER_ORDER } from '../../src/data/constants.js';
import { catalogIdForName, institutionalCatalog, INSTITUTION_TIERS } from '../../src/data/institutionalCatalog.js';
import { CRISIS_SERVICES } from '../../src/data/crisisServices.js';
import { CRISIS_GOODS, DUG_GROUNDS, GOODS_NUMBERS, GOODS_TABLE, MAGIC_TRADE, MANY_CRAFTS, SERVICE_MIDDLES, SMUGGLERS } from '../../src/data/goodsTable.js';
import { PRICED_AS, SERVICE_GOODS, SERVICE_INPUTS, SERVICE_INPUTS_BESIDES, SERVICE_NEEDS, SERVICE_SHARES, SERVICE_WORTH } from '../../src/data/serviceInputs.js';
import { SERVICE_KINDS } from '../../src/data/serviceKinds.js';
import { CARRIED_KINDS, SUPPLY_GOODS } from '../../src/data/supplyGoods.js';
import { SUPPLY_GROUNDS, SUPPLY_RECIPES } from '../../src/data/supplyRecipes.js';
import { PRICE_WARE_WORDS } from '../../src/domain/facts/factVocabulary.js';
import { PRICE_STEPS } from '../../src/domain/display/priceWords.js';
import { MAGICAL_TRADE_IDS } from '../../src/domain/supply/supplyTownInputs.js';

const WARES = Object.keys(GOODS_TABLE);
const COUNTED = WARES.flatMap((w) => [w, ...(GOODS_TABLE[w].also || [])]);
const HOUSES = new Set(INSTITUTION_TIERS.flatMap((t) => Object.values(institutionalCatalog[t]).flatMap((rows) => Object.keys(rows).map((n) => catalogIdForName(n)))));
const carried = (/** @type {string} */ good) => CARRIED_KINDS.includes(SUPPLY_GOODS[good]?.kind);

describe('goodsTable: the wares', () => {
  it('every good a recipe makes or a ground gives is a ware or stands in one', () => {
    const given = new Set([...Object.values(SUPPLY_RECIPES).flatMap((r) => [...r.makes, ...(r.toOrder || [])]), ...Object.values(SUPPLY_GROUNDS).flatMap((g) => g.gives)]);
    expect([...given].filter((good) => carried(good) && !COUNTED.includes(good))).toEqual([]);
  });
  it('every ware is a good the site knows, counted once', () => {
    // but for what the finest shops sell from afar, which is no one good and only stands beneath a service
    expect(COUNTED.filter((good) => !SUPPLY_GOODS[good])).toEqual(['foreign_luxuries']);
    expect(new Set(COUNTED).size).toBe(COUNTED.length);
  });
  it('every input stands above what is made of it', () => {
    expect(WARES.flatMap((w, at) => (GOODS_TABLE[w].of || []).flatMap(({ any }) => any.filter((i) => !(WARES.indexOf(i) >= 0 && WARES.indexOf(i) < at)).map((i) => `${i} for ${w}`)))).toEqual([]);
  });
  it('a row by size holds six numbers, and a size is one of the six', () => {
    const rows = [...WARES.flatMap((w) => [GOODS_TABLE[w].makers, GOODS_TABLE[w].askers, GOODS_TABLE[w].bought]), ...Object.values(SERVICE_MIDDLES).flatMap((m) => [m.houses, m.common]), GOODS_NUMBERS.home, GOODS_NUMBERS.dug, GOODS_NUMBERS.carts];
    expect(rows.filter((r) => r && r.length !== TIER_ORDER.length)).toEqual([]);
    expect(WARES.filter((w) => GOODS_TABLE[w].from && !TIER_ORDER.includes(/** @type {string} */ (GOODS_TABLE[w].from)))).toEqual([]);
  });
  it('the facts name the same wares in the same order', () => {
    // a ware that only stands beneath another has no price to be known
    expect(PRICE_WARE_WORDS).toEqual(WARES.filter((w) => !GOODS_TABLE[w].beneath));
  });
  it('there is one border for each of the seven words, and the end of the last', () => {
    expect(GOODS_NUMBERS.words).toHaveLength(PRICE_STEPS.length + 1);
    expect([...GOODS_NUMBERS.words].sort((x, y) => x - y)).toEqual(GOODS_NUMBERS.words);
  });
});

describe('goodsTable and serviceInputs: every name they use is one the site knows', () => {
  it('institutions', () => {
    expect([SERVICE_INPUTS, SERVICE_INPUTS_BESIDES, MAGIC_TRADE, MANY_CRAFTS, SMUGGLERS].flatMap((t) => Object.keys(t)).filter((id) => !HOUSES.has(id))).toEqual([]);
    expect(Object.keys(MAGIC_TRADE).sort()).toEqual([...MAGICAL_TRADE_IDS].sort());
  });
  it('an institution whose recipe names no good has its own row, and only such a one', () => {
    const noGood = Object.entries(SUPPLY_RECIPES).filter(([, r]) => r.makes.some((g) => SUPPLY_GOODS[g]?.kind === 'service') && !r.needs.length && !(r.wants || []).length).map(([id]) => id);
    expect(Object.keys(SERVICE_INPUTS).filter((id) => !noGood.includes(id))).toEqual([]);
    expect(noGood.filter((id) => !SERVICE_INPUTS[id])).toEqual([]);
  });
  it('grounds, crises, wares and kinds of service', () => {
    expect(Object.keys(DUG_GROUNDS).filter((g) => !SUPPLY_GROUNDS[g])).toEqual([]);
    expect(Object.keys(CRISIS_GOODS).filter((c) => c !== 'mass_migration' && !CRISIS_SERVICES[c])).toEqual([]);
    const named = Object.values(CRISIS_GOODS).flatMap((c) => [...['makes', 'people', 'army', 'arrives'].flatMap((k) => Object.keys(/** @type {any} */ (c)[k] || {})), ...(c.wordUp || []), ...(c.aboveQuiet || [])]);
    expect([...named, ...Object.values(PRICED_AS).flat()].filter((w) => !GOODS_TABLE[w])).toEqual([]);
    expect([SERVICE_SHARES, SERVICE_MIDDLES, SERVICE_WORTH].flatMap((t) => Object.keys(t)).filter((k) => !SERVICE_KINDS[k])).toEqual([]);
  });
  it('the goods of a recipe line and of a service', () => {
    const lines = [...Object.values(SERVICE_INPUTS).flatMap((r) => [...(r.needs || []), ...(r.wants || [])]), ...Object.values(SERVICE_INPUTS_BESIDES).flat()].flat();
    expect(lines.filter((good) => !COUNTED.includes(good))).toEqual([]);
    const groups = ['food', 'warmth', 'fire'];
    const known = (/** @type {string} */ good) => (good in SERVICE_GOODS ? SERVICE_GOODS[good] === null || COUNTED.includes(/** @type {string} */ (SERVICE_GOODS[good])) || groups.includes(/** @type {string} */ (SERVICE_GOODS[good])) : COUNTED.includes(good));
    const shared = Object.values(SERVICE_SHARES).flatMap((s) => [...Object.keys(s.shares || {}), ...Object.keys(s.always || {}), ...Object.keys(s.besides || {}), ...(s.needs || [])]);
    const used = Object.values(SERVICE_KINDS).filter((k) => k.priced).flatMap((k) => [...k.uses, ...Object.values(k.services).flat().flatMap((e) => e.uses || [])]);
    expect([...new Set([...shared, ...used])].filter((good) => !known(good))).toEqual([]);
  });
  it('what a service can\'t be done without: entries that somebody pays for, and lines of goods that are counted', () => {
    const paid = Object.values(SERVICE_KINDS).filter((k) => k.priced).flatMap((k) => Object.keys(k.services));
    expect(Object.keys(SERVICE_NEEDS).filter((name) => !paid.includes(name))).toEqual([]);
    const needed = Object.values(SERVICE_NEEDS).flat();
    expect(needed.filter((line) => !line.length)).toEqual([]);
    expect([...new Set(needed.flat())].filter((good) => !COUNTED.includes(SERVICE_GOODS[good] ?? good) && !['warmth', 'fire'].includes(/** @type {string} */ (SERVICE_GOODS[good])))).toEqual([]);
  });
});
