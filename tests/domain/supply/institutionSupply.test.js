/**
 * tests/domain/supply/institutionSupply.test.js: what an institution needs and makes, and who uses it, held to the recipes.
 */
import { describe, expect, it } from 'vitest';
import { alternativesPrinted, goodsOfGround, institutionSupply } from '../../../src/domain/supply/institutionSupply.js';
import { SUPPLY_GROUNDS, SUPPLY_RECIPES } from '../../../src/data/supplyRecipes.js';
import { CARRIED_KINDS, SUPPLY_GOODS } from '../../../src/data/supplyGoods.js';
import { catalogIdForName, familyNamesByTier, INSTITUTION_FAMILIES } from '../../../src/data/institutionalCatalog.js';
import { institutionHouseLabel } from '../../../src/domain/display/institutionDisplayName.js';
import { goodNamePrinted } from '../../../src/domain/display/goodNamesPrinted.js';
import { resourceDisplayName } from '../../../src/domain/display/resourceDisplayName.js';
import { orderByName } from '../../../src/domain/display/nameOrder.js';

const names = [...new Set(INSTITUTION_FAMILIES.flatMap((f) => familyNamesByTier(f).map((e) => e.name)))];
const printed = (key) => goodNamePrinted(SUPPLY_GOODS[key].name);
const goodsPrinted = new Set(Object.keys(SUPPLY_GOODS).map(printed));
const grounds = new Set(Object.keys(SUPPLY_GROUNDS).map((key) => resourceDisplayName(key)));
const catalogue = new Set(names.map((name) => institutionHouseLabel({ name })));

describe('institutionSupply', () => {
  it('has a row for every need and every carried good of every recipe', () => {
    for (const name of names) {
      const recipe = SUPPLY_RECIPES[catalogIdForName(name)];
      const supply = institutionSupply(name);
      expect(!!supply, name).toBe(!!recipe);
      expect(supply.needs.slice(recipe.deposit ? 1 : 0), name).toEqual(recipe.needs.map((any) => any.map(printed)));
      const made = supply.makes.flat();
      for (const good of [...recipe.makes, ...(recipe.toOrder ?? [])]) if (CARRIED_KINDS.includes(SUPPLY_GOODS[good].kind)) expect(made, `${name}: ${good}`).toContain(printed(good));
    }
  });
  it('names no good, no ground and no institution the catalogue doesn’t have', () => {
    for (const name of names) {
      const { needs, makes, flowsInto } = institutionSupply(name);
      for (const word of needs.flat()) expect(goodsPrinted.has(word) || grounds.has(word), `${name}: ${word}`).toBe(true);
      for (const word of makes.flat()) expect(goodsPrinted.has(word), `${name}: ${word}`).toBe(true);
      for (const { printed: word } of flowsInto) expect(catalogue.has(word), `${name}: ${word}`).toBe(true);
    }
  });
  it('flows into who needs, wants or uses it, the sizes of one kind once, A to Z', () => {
    const familyOf = (name) => INSTITUTION_FAMILIES.findIndex((f) => familyNamesByTier(f).some((e) => e.name === name));
    for (const name of names) {
      const { makes, flowsInto } = institutionSupply(name);
      const made = new Set(makes.flat());
      for (const taker of flowsInto) {
        const r = SUPPLY_RECIPES[catalogIdForName(taker.name)];
        expect([...r.needs, ...(r.wants ?? []), ...(r.uses ?? [])].flat().some((good) => made.has(printed(good))), `${name} into ${taker.name}`).toBe(true);
      }
      expect(new Set(flowsInto.map((t) => familyOf(t.name))).size, name).toBe(flowsInto.length);
      expect(flowsInto).toEqual(orderByName(flowsInto, (t) => t.printed));
    }
    expect(institutionSupply('Charcoal burner').flowsInto.map((t) => t.printed)).toContain('Resident smith (part-time)');
  });
  it('joins what can stand in with "or" and different needs with commas', () => {
    const smith = institutionSupply('Blacksmith');
    expect(alternativesPrinted(smith.needs)).toBe('Iron or iron ore, charcoal or coal');
    expect(alternativesPrinted(smith.makes)).toBe('Arms, metal goods, nails, tools');
    expect(alternativesPrinted(institutionSupply('Mine').makes)).toBe('Coal or gemstones or iron ore or peat or precious ore or stone');
    expect(alternativesPrinted(institutionSupply('Beekeeper').makes)).toBe('Beeswax, herbs, honey');
    expect(institutionSupply('A smithy of my own')).toBeNull();
  });
  it('a ground gives its goods that can be carried, and a condition is none', () => {
    expect(goodsOfGround('iron_deposits')).toEqual(['Iron ore']);
    expect(goodsOfGround('crossroads_position')).toEqual([]);
  });
});
