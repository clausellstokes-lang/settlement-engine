// BH-1: the one table of what a town offers, and its one reader.
// The family table names every menu row, chain output and export label that names a magical good;
// the reader answers "does this town offer family F" from the record it is handed.
import { describe, it, expect } from 'vitest';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import * as SUPPLY_CHAINS from '../../../src/data/supplyChainData.js';
import * as RESOURCES from '../../../src/data/resourceData.js';
import {
  OFFER_FAMILIES, OFFER_FAMILY_KEYS, NOT_A_GOOD,
} from '../../../src/data/townOffers.js';
import {
  townOffersOf, townOffersFamily, offerFamiliesOfService, offerFamiliesOfLabel,
} from '../../../src/domain/display/townOffers.js';

// The word that marks a label as naming a magical good or service (HEADLINES' M2 families).
const MAGIC_WORD = /scroll|spell|identif|enchant|magic|potion|elixir|reagent|alchem|teleport|portal|planar|extraplanar|illusion|arcane|ward|rune|scry|divin/i;

/** Every chain output, trade good and export label the data holds. */
function chainLabels() {
  const out = new Set();
  const walk = (o, depth = 0) => {
    if (depth > 6 || !o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach((x) => walk(x, depth + 1)); return; }
    for (const key of ['outputs', 'tradeGoods', 'exports']) {
      if (Array.isArray(o[key])) for (const x of o[key]) { const s = typeof x === 'string' ? x : x?.name || x?.label; if (s) out.add(s); }
    }
    for (const v of Object.values(o)) if (v && typeof v === 'object') walk(v, depth + 1);
  };
  for (const v of Object.values(SUPPLY_CHAINS)) walk(v);
  for (const v of Object.values(RESOURCES)) walk(v);
  return [...out];
}

const town = (rows) => ({ availableServices: rows });

describe('the family table', () => {
  it('every menu row that names a magical good belongs to a family or is declared not a good', () => {
    const loose = [];
    for (const menu of Object.values(INSTITUTION_SERVICES)) {
      for (const name of Object.keys(menu)) {
        if (!MAGIC_WORD.test(name)) continue;
        if (offerFamiliesOfService(name).length === 0 && !NOT_A_GOOD.includes(name)) loose.push(name);
      }
    }
    expect(loose).toEqual([]);
  });

  it('every chain output and trade good that names a magical good belongs to a family', () => {
    const loose = chainLabels().filter((label) => MAGIC_WORD.test(label) && offerFamiliesOfLabel(label).length === 0);
    expect(loose).toEqual([]);
  });

  it('the two export labels the chains print carry both families they name', () => {
    expect(offerFamiliesOfLabel('Arcane services (identification, enchanting)')).toEqual(['identification', 'enchanting']);
    expect(offerFamiliesOfLabel('Alchemical trade (potions, reagents)')).toEqual(['potions', 'reagents']);
  });

  it('every menu row the table names exists in a menu, and none is also declared not a good', () => {
    const menuNames = new Set(Object.values(INSTITUTION_SERVICES).flatMap((m) => Object.keys(m)));
    for (const key of OFFER_FAMILY_KEYS) {
      for (const name of OFFER_FAMILIES[key].services) {
        expect(menuNames.has(name), `${key}: ${name}`).toBe(true);
        // RE-KEYED (the economics-true order, E1): "not a good" speaks of the ten magical families; "Arcane research" is no magical good, and it is research
        if (OFFER_FAMILY_KEYS.indexOf(key) < 10) expect(NOT_A_GOOD.includes(name), `${key}: ${name}`).toBe(false);
      }
    }
  });

  // RE-KEYED (the economics-true order, E1): the ten stand first as they did; the services the chains name follow them (outputKinds.test.js)
  it('holds the ten families of magical good, each with a card word', () => {
    expect(OFFER_FAMILY_KEYS.slice(0, 10)).toEqual([
      'scrolls', 'spellcasting', 'identification', 'enchanting', 'magic_items',
      'potions', 'reagents', 'teleportation', 'planar', 'magical_entertainment',
    ]);
    for (const key of OFFER_FAMILY_KEYS) expect(typeof OFFER_FAMILIES[key].label).toBe('string');
  });
});

describe('townOffersOf and townOffersFamily', () => {
  const tower = { name: 'Arcane identification', desc: 'Identify the properties of magical items and substances.', institution: "Wizard's tower" };
  const advice = { name: 'Spell consultation', desc: 'Advice on magical phenomena.', institution: "Wizard's tower" };
  const enchant = { name: 'Enchantment services', desc: 'Apply magical properties.', institution: "Enchanter's shop" };

  it('a town offers a family only where a row it holds names that family', () => {
    const rec = town({ magic: [tower, advice] });
    expect(townOffersFamily(rec, 'identification')).toBe(true);
    expect(townOffersFamily(rec, 'spellcasting')).toBe(false);
    expect(townOffersFamily(rec, 'enchanting')).toBe(false);
  });

  it('reads rows under any category, and a custom row by its name', () => {
    const rec = town({ transport: [{ name: 'Long-distance teleportation', institution: 'Teleportation circle' }], custom: [{ name: 'Potion brewing', custom: true }] });
    expect(townOffersFamily(rec, 'teleportation')).toBe(true);
    expect(townOffersFamily(rec, 'potions')).toBe(true);
  });

  it('returns each row with its house and families, in the record order', () => {
    const rows = townOffersOf(town({ magic: [tower, enchant] }));
    expect(rows.map((r) => [r.name, r.institution, r.families])).toEqual([
      ['Arcane identification', "Wizard's tower", ['identification']],
      // RE-KEYED (E2): a card names weapon enchantment or armour warding only where a row that sells it stands, so each is a family
      ['Enchantment services', "Enchanter's shop", ['enchanting', 'weapon_enchantment', 'armour_warding', 'utility_enchantments']],
    ]);
    expect(rows.every((r) => r.derived === false)).toBe(true);
  });

  it('answers from the record it is handed: a row the handed record lacks is not offered', () => {
    const full = town({ magic: [tower, enchant] });
    const projected = town({ magic: [tower] });
    expect(townOffersFamily(full, 'enchanting')).toBe(true);
    expect(townOffersFamily(projected, 'enchanting')).toBe(false);
  });

  it('an empty, missing or malformed record offers nothing and never throws', () => {
    for (const rec of [null, undefined, {}, { availableServices: null }, { availableServices: 'x' }, { availableServices: { magic: [null, 7, 'Potion brewing'] } }]) {
      expect(() => townOffersOf(rec)).not.toThrow();
      expect(townOffersFamily(rec, 'enchanting')).toBe(false);
    }
    expect(townOffersFamily(town({ magic: ['Potion brewing'] }), 'potions')).toBe(true);
  });

  it('an unknown family is never offered', () => {
    expect(townOffersFamily(town({ magic: [tower] }), 'not-a-family')).toBe(false);
  });
});
