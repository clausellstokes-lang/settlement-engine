/**
 * ENGINE STEP 6, unit 2 (a1): THE CATALOGUE'S CANONICALISER READ KEYED (the chair's principle of 22:06 UTC on 2026-12-12,
 * E-141 point 5 (a)). An entry of a trade list that names a good is read as its goods, each by its row's catalogue id
 * (`data/goodBuckets.js`); a good with no id as its good, by its own key (N-7 point 2); an entry that names no good as the
 * catalogue reads it today. The links and the world pulse follow that reading.
 */
import { describe, expect, test } from 'vitest';
import { catalogueGoodsOfEntry, catalogueGoodsIntersect, catalogueEntryOfId } from '../../src/domain/supply/listEntryGoods.js';
import { goodIdsOf, goodLabelOf } from '../../src/domain/worldPulse/routeNetworkFlowsMaterial.js';
import { normalizeGood } from '../../src/domain/region/goodsCatalog.js';
import { deriveTradeLinks } from '../../src/domain/region/tradeLinks.js';

const ids = (/** @type {string} */ e) => catalogueGoodsOfEntry(e).map((g) => g.id);
const neighbour = (/** @type {string[]} */ exports, /** @type {string[]} */ imports = []) => ({
  name: 'Nearby', relationshipType: 'trade_partner', primaryExports: exports, primaryImports: imports, dynamics: { economyMode: 'dependent' },
});

describe('an entry that names a good reads by its row\'s catalogue id', () => {
  test('"table salt" is salt, "Peat blocks" fuel, "Raw gemstones" luxury goods', () => {
    expect(ids('table salt')).toEqual(['salt']);
    expect(ids('Peat blocks')).toEqual(['fuel']);
    expect(ids('Raw gemstones')).toEqual(['luxury_goods']);
  });
  test('an entry naming two goods reads as both', () => {
    expect(ids('Raw hides and animal products')).toEqual(['supply.raw_hides', 'livestock']);
  });
  test('a good with no id is read as its good, by its own key: never by the label, never by a loose match (N-7 point 2)', () => {
    expect(normalizeGood('Metal tools')?.id).toBe('iron');
    expect(ids('Metal tools')).toEqual(['supply.tools']);
    expect(normalizeGood('Herbs')?.id).toBe('arcane_reagents');
    expect(ids('Medicinal herbs')).toEqual(['supply.herbs']);
    expect(catalogueEntryOfId('supply.herbs')).toEqual(expect.objectContaining({ label: 'Herbs', category: 'raw_material' }));
  });
  test('an entry that names no good reads as the catalogue reads it today', () => {
    for (const e of ['Dragonbone', 'Raw dragonbone']) expect(ids(e)).toEqual([normalizeGood(e)?.id]);
  });
  test('the entry is kept as the match\'s label', () => {
    expect(catalogueGoodsIntersect(['table salt'], ['Salt'])).toEqual([expect.objectContaining({ id: 'salt', sourceLabel: 'table salt', matchedLabel: 'Salt' })]);
  });
});

describe('the links follow the keyed reading', () => {
  test('our "table salt" is the neighbour\'s salt, not its fish', () => {
    const links = deriveTradeLinks([], ['table salt'], neighbour(['Salt', 'Fish']));
    expect(links.filter((l) => !l.viaCategory).map((l) => [l.good, l.goodId])).toEqual([['table salt', 'salt']]);
  });
  test('"Quality weapons and armour" sold where "Replacement arms and basic equipment" is bought joins by id, arms (the holder moved, signed at 04:14 UTC)', () => {
    const links = deriveTradeLinks(['Quality weapons and armour'], [], neighbour([], ['Replacement arms and basic equipment']));
    expect(links.map((l) => [l.direction, l.goodId, !!l.viaCategory])).toEqual([['export', 'arms', false]]);
  });
  test('our "Metal tools" is not the neighbour\'s iron ore', () => {
    const links = deriveTradeLinks([], ['Metal tools'], neighbour(['Iron ore']));
    expect(links.filter((l) => !l.viaCategory)).toEqual([]);
  });
});

describe('the world pulse follows the keyed reading (routeNetworkFlowsMaterial)', () => {
  test('a list\'s goods by id: "table salt" is salt, "Raw hides and animal products" both goods', () => {
    expect([...goodIdsOf(['table salt', 'Raw hides and animal products'])]).toEqual(['salt', 'supply.raw_hides', 'livestock']);
  });
  test('a good\'s own id reads back as its printed name', () => {
    expect(goodLabelOf('supply.herbs')).toBe('Herbs');
  });
});
