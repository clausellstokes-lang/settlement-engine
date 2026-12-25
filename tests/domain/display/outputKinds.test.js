/**
 * E1 of the economics-true order: every name an economic list or a chain can print is a WARE or a SERVICE, by its exact name, in
 * one table (`src/data/townOffers.js`). A new name in the catalogue fails here until somebody has said which it is.
 */
import { describe, expect, it } from 'vitest';
import { SUPPLY_CHAIN_NEEDS } from '../../../src/data/supplyChainData.js';
import { RESOURCE_DATA } from '../../../src/data/resourceData.js';
import { OFFER_FAMILIES, outputKindOf } from '../../../src/data/townOffers.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import { PASSING_TRADE } from '../../../src/data/passingTrade.js';

const chains = Object.values(SUPPLY_CHAIN_NEEDS).flatMap((need) => need.chains);

describe('two kinds of output', () => {
  it('sorts every output of every chain and every good of every resource', () => {
    const names = new Set([
      ...chains.flatMap((c) => [...c.outputs, ...Object.values(c.outputsByResource ?? {}).flat()]),
      ...Object.values(RESOURCE_DATA).flatMap((r) => [...(r.tradeGoods ?? []), ...(r.commodities ?? [])]),
    ]);
    expect(names.size).toBeGreaterThan(200);
    expect([...names].filter((name) => outputKindOf(name) === null).sort()).toEqual([]);
  });

  it('sorts the ones the order names as it names them', () => {
    for (const ware of ['Preserved foods', 'Leather goods', 'Furs and pelts', 'Refined iron ingots', 'Magic items', 'Draft camels']) expect(outputKindOf(ware), ware).toBe('ware');
    for (const service of ['Stabling', 'Weapons training', 'Education (basic)', 'Guild protection', 'Contract killing', 'Information brokerage', 'Weapon enchantment', 'Pack animal hire', 'Overland cargo transport', 'Goods storage', 'Criminal trials']) expect(outputKindOf(service), service).toBe('service');
    expect(outputKindOf('A name nobody sorted')).toBe(null);
  });

  it('gives every service a family whose rows stand on a menu, so no service is told by a likeness of words', () => {
    const rows = new Set(Object.values(INSTITUTION_SERVICES).flatMap((menu) => Object.keys(menu)));
    for (const [key, family] of Object.entries(OFFER_FAMILIES)) for (const name of family.services) expect(rows.has(name), `${key}: ${name}`).toBe(true);
  });

  it('passes on wares alone', () => {
    for (const [id, row] of Object.entries(PASSING_TRADE)) for (const ware of row.wares) expect(outputKindOf(ware), `${id}: ${ware}`).toBe('ware');
  });
});
