/** wareNames.test.js: every ware of the account of goods has one printed noun, lower case, and no two share one. */
import { describe, expect, it } from 'vitest';
import { GOODS_TABLE } from '../../../src/data/goodsTable.js';
import { priceReasonLine } from '../../../src/domain/display/priceReasons.js';
import { WARE_NAMES, wareIsCounted, wareNameOf } from '../../../src/domain/display/wareNames.js';

describe('the nouns of the wares', () => {
  it('there is one for every ware of the table, and none beside', () => {
    expect(Object.keys(GOODS_TABLE).length).toBeGreaterThan(80);
    expect(Object.keys(WARE_NAMES).sort()).toEqual(Object.keys(GOODS_TABLE).sort());
    expect(Object.isFrozen(WARE_NAMES)).toBe(true);
  });
  it('each stands in the middle of a sentence as it is, and means one ware', () => {
    const nouns = Object.values(WARE_NAMES);
    expect(nouns.filter((noun) => !/^[a-z]+( [a-z]+)*$/.test(noun))).toEqual([]);
    expect(new Set(nouns).size).toBe(nouns.length);
    expect(['bar_iron', 'charcoal', 'grain', 'finished_cloth'].map(wareNameOf)).toEqual(['iron', 'charcoal', 'grain', 'dyed cloth']);
  });
  it('of a ware that is counted there are too few, and of any other too little', () => {
    // a counted noun is a plural; "goods from other planes" and "weapons and armour" are counted by their first word
    const plural = (/** @type {string} */ noun) => /s$/.test(noun.split(/ (?:from|and) /)[0]);
    for (const [ware, noun] of Object.entries(WARE_NAMES)) {
      expect(wareIsCounted(ware), noun).toBe(plural(noun));
      expect(priceReasonLine(`little:${ware}`)).toBe(`Too ${plural(noun) ? 'few' : 'little'} ${noun} here.`);
    }
    expect(['herbs', 'tools', 'raw_hides', 'leather', 'livestock', 'glass_sand'].map((ware) => priceReasonLine(`little:${ware}`)))
      .toEqual(['Too few herbs here.', 'Too few tools here.', 'Too few raw hides here.', 'Too little leather here.', 'Too little livestock here.', 'Too little glass sand here.']);
  });
  it('what is no ware has no noun', () => {
    expect(['Iron', 'toString', '', null, undefined, 3].map(wareNameOf)).toEqual([null, null, null, null, null, null]);
  });
});
