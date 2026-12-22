// LISTS 1 (rows 4 to 6 of the table of lists): every good the adding page can list has one of the six kinds, and no other.
import { describe, expect, test } from 'vitest';
import { GOOD_KINDS, kindOfGood } from '../../../src/domain/display/goodKinds.js';
import { goodsUniverse } from '../../../src/domain/townEdit/goodFit.js';
import { importChoices } from '../../../src/domain/townEdit/houseGoods.js';
import { goodNamePrinted } from '../../../src/domain/display/goodNamesPrinted.js';
import { compareNames } from '../../../src/design/organic/lookOrder.js';

describe('the kind of a good', () => {
  test('every good either side lists has a kind, one of the six; a stored name and its printed form have the same', () => {
    const listed = [...new Set([...goodsUniverse().map((g) => g.label), ...importChoices()])];
    expect(listed.length, 'NOT VACUOUS').toBeGreaterThan(200);
    expect(listed.filter((label) => !GOOD_KINDS.includes(kindOfGood(label)))).toEqual([]);
    expect(listed.filter((label) => kindOfGood(label) !== kindOfGood(goodNamePrinted(label)))).toEqual([]);
    expect([...new Set(listed.map(kindOfGood))].sort(compareNames), 'each kind is used').toEqual([...GOOD_KINDS]);
  });
  test('the headings stand A to Z; a good the table does not hold has none', () => {
    expect([...GOOD_KINDS].sort(compareNames)).toEqual([...GOOD_KINDS]);
    expect(kindOfGood('A good nobody has written')).toBe('');
  });
});
