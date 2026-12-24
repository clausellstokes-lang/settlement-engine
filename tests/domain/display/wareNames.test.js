/** wareNames.test.js: every ware of the account of goods has one printed noun, lower case, and no two share one. */
import { describe, expect, it } from 'vitest';
import { GOODS_TABLE } from '../../../src/data/goodsTable.js';
import { WARE_NAMES, wareNameOf } from '../../../src/domain/display/wareNames.js';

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
  it('what is no ware has no noun', () => {
    expect(['Iron', 'toString', '', null, undefined, 3].map(wareNameOf)).toEqual([null, null, null, null, null, null]);
  });
});
