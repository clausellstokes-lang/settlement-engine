/**
 * importsReadKeyed.test.js: ENGINE STEP 15, (b), THE READERS KEYED (ENGINE STEP 5's start file item 2 (b)), BY THE CHAIR'S
 * RULING OF 20:15 UTC ON 2026-12-13 (N-78 point 5, the reading (ii)): an import is read through the goods' table first; A
 * KEY THAT MEETS COUNTS, AND WHERE NONE MEETS THE WORDS DECIDE AS BEFORE, so no feed the words gave is lost. A ground's
 * shortage word of several goods is held only where the imports hold every good it names: one good of it is not the word.
 */
import { describe, it, expect } from 'vitest';
import { houseInputAtHand, housesOnSpentGround } from '../../../src/domain/facts/houseInputAtHand.js';
import { entryMeetsName, listHoldsGoodsOf } from '../../../src/domain/supply/listEntryGoods.js';

/** A town whose one marsh is spent and whose ropemaker works it, with these imports. @param {string[]} imports */
const marshTown = (imports) => ({
  config: { nearbyResources: ['marshlands'], nearbyResourcesDepleted: ['marshlands'] },
  economicState: { primaryImports: imports, activeChains: [{ resourceKey: 'marshlands', status: 'depleted', processingInstitutions: ['Ropemaker'] }] },
  institutions: [{ name: 'Ropemaker' }],
});

describe('the imports read keyed: a key that meets counts, else the words (N-78 point 5)', () => {
  it('the door: a key meets, a key refuses, a name of no good leaves the words to decide', () => {
    expect(entryMeetsName('Iron ore (local iron mines exhausted)', 'iron ore')).toBe(true);
    expect(entryMeetsName('Iron', 'iron ore')).toBe(false);
    expect(entryMeetsName('Iron', 'ore')).toBe(null);
    expect(listHoldsGoodsOf(['Medicinal herbs'], 'Reeds, peat, and marsh herbs (local wetlands exhausted)')).toBe(false);
    expect(listHoldsGoodsOf(['Reeds, peat, and marsh herbs (local wetlands exhausted)'], 'Reeds, peat, and marsh herbs (local wetlands exhausted)')).toBe(true);
  });

  it('one good of a shortage word of several is not the word: the ropemaker stays short of reeds', () => {
    expect([...housesOnSpentGround(marshTown([]))]).toEqual([['Ropemaker', 'reeds']]);
    expect([...housesOnSpentGround(marshTown(['Medicinal herbs']))]).toEqual([['Ropemaker', 'reeds']]);
    expect([...housesOnSpentGround(marshTown(['Reeds, peat, and marsh herbs (local wetlands exhausted)']))]).toEqual([]);
    expect([...housesOnSpentGround(marshTown(['Dried reeds']))]).toEqual([]);
  });

  // RULING BR21 STANDS (the chair's correction of 21:50 UTC on 2026-12-13, N-93 point 1 (b) to (d)): where a house of medicine
  // asks for herbs, the words decide as at the lane's tip `5981d8dc8eae`, never the goods' table (which reads the grove's entry
  // as herbs)
  it('the ritual entry alone brings no herbs to a house of medicine; "Herbs and forage" does', () => {
    /** @param {string[]} imports */
    const town = (imports) => ({ config: {}, economicState: { primaryImports: imports }, institutions: [{ name: 'Alchemist shop' }, { name: 'Apothecary' }] });
    const reach = (/** @type {string[]} */ imports, /** @type {string} */ house) => houseInputAtHand(town(imports), 'herbs', { name: house }, { rawResource: 'medicinal herbs' });
    for (const house of ['Alchemist shop', 'Apothecary']) {
      expect(reach(['Ritual wood and herbs (ancient grove damaged)'], house), house).toBe('missing');
      expect(reach(['Herbs and forage (local gathering areas exhausted)'], house), house).toBe('imported');
      expect(reach(['Medicinal herbs'], house), house).toBe('imported');
    }
  });
});
