/**
 * tests/domain/supply/institutionSupply.test.js: what an institution needs and makes, and who uses it, held to the recipes.
 */
import { describe, expect, it } from 'vitest';
import { alternativesPrinted, goodsOfGround, institutionSupply, OWN_WORK } from '../../../src/domain/supply/institutionSupply.js';
import { SUPPLY_GROUNDS, SUPPLY_RECIPES } from '../../../src/data/supplyRecipes.js';
import { CARRIED_KINDS, SUPPLY_GOODS } from '../../../src/data/supplyGoods.js';
import { catalogIdForName, familyNamesByTier, INSTITUTION_FAMILIES } from '../../../src/data/institutionalCatalog.js';
import { institutionHouseLabel } from '../../../src/domain/display/institutionDisplayName.js';
import { goodNamePrinted } from '../../../src/domain/display/goodNamesPrinted.js';
import { resourceDisplayName } from '../../../src/domain/display/resourceDisplayName.js';
import { orderByName } from '../../../src/domain/display/nameOrder.js';
import { institutionSizes } from '../../../src/domain/townEdit/institutionSizes.js';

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
  // COMPENDIUM TRUE (2026-12-25): a maker named the smallest form of a kind, whether or not the two can ever stand together.
  it('flows only into one that can stand beside it: each taker shares a size with its maker', () => {
    for (const name of names) {
      const { sizes } = institutionSizes(name);
      for (const taker of institutionSupply(name).flowsInto) expect(institutionSizes(taker.name).sizes.some((s) => sizes.includes(s)), `${name} into ${taker.name}`).toBe(true);
    }
    const into = institutionSupply('Smelter').flowsInto.map((t) => t.printed);
    expect(into).toContain('Blacksmiths');
    expect(into.filter((n) => /part-time/.test(n))).toEqual([]);
  });
  // COMPENDIUM TRUE (2026-12-25): the line printed all that the ground gives; it prints what the institution makes.
  it('an institution whose work is less than its ground gives makes its own goods alone, each of them its ground’s or its recipe’s', () => {
    expect(alternativesPrinted(institutionSupply('Peat cutter').makes)).toBe('Peat');
    expect(alternativesPrinted(institutionSupply('Wildfowler').makes)).toBe('Feathers, game, waterfowl');
    expect(alternativesPrinted(institutionSupply('Shepherd').makes)).toBe('Livestock, raw hides, wool');
    for (const [name, { always, some = [] }] of Object.entries(OWN_WORK)) {
      const recipe = SUPPLY_RECIPES[catalogIdForName(name)];
      const given = new Set([...recipe.makes, ...recipe.wins.flatMap((g) => SUPPLY_GROUNDS[g].gives)]);
      for (const good of [...always, ...some]) expect(given.has(good), `${name}: ${good}`).toBe(true);
    }
  });
  it('joins what can stand in with "or" and different needs with commas', () => {
    const smith = institutionSupply('Blacksmith');
    expect(alternativesPrinted(smith.needs)).toBe('Iron or iron ore, charcoal or coal');
    expect(alternativesPrinted(smith.makes)).toBe('Arms, metal goods, nails, tools');
    expect(alternativesPrinted(institutionSupply('Mine').makes)).toBe('Coal or gemstones or iron ore or precious ore or stone'); // a mine cuts no peat
    expect(alternativesPrinted(institutionSupply('Beekeeper').makes)).toBe('Beeswax, honey');
    expect(institutionSupply('A smithy of my own')).toBeNull();
  });
  it('a ground gives its goods that can be carried, and a condition is none', () => {
    expect(goodsOfGround('iron_deposits')).toEqual(['Iron ore']);
    expect(goodsOfGround('crossroads_position')).toEqual([]);
  });
});
