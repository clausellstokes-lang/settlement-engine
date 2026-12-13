/**
 * tests/joins/supplyPrintedNames.test.js (ENGINE STEP 3; the chair, 20:05 UTC on 2026-12-12): A GOOD'S ONE PRINTED NAME
 * RESOLVES TO THAT GOOD AND TO IT ALONE. The engine step writes the import list as goods, each by its one printed name
 * (`SUPPLY_GOODS[k].name`, E-127 point 5); the laws and the readers read an entry by the goods' index
 * (`supplyGoodsOfName`, through the laws' `goodsOfListName`). So every printed name is in the index, and no printed name
 * may meet another good: not shared by two goods, not a label of another good, not a compound name.
 */
import { describe, test, expect } from 'vitest';
import { SUPPLY_GOODS, SUPPLY_COMPOUND_NAMES, supplyGoodsOfName } from '../../src/data/supplyGoods.js';
import { goodsOfListName } from '../../src/domain/supply/supplyLaws.js';

const fold = (n) => String(n).trim().toLowerCase();

/**
 * Every collision of a printed name with another good's name, in a table of goods and compound names.
 * @param {Record<string, { name: string, names: readonly string[] }>} goods @param {Record<string, readonly string[]>} compounds
 * @returns {string[]}
 */
function printedNameCollisions(goods, compounds) {
  const out = [];
  const printed = new Map();
  for (const [k, e] of Object.entries(goods)) {
    const f = fold(e.name);
    if (printed.has(f)) out.push(`"${e.name}" is the printed name of ${printed.get(f)} and ${k}`);
    else printed.set(f, k);
  }
  for (const [k, e] of Object.entries(goods)) {
    for (const n of e.names) {
      const p = printed.get(fold(n));
      if (p !== undefined && p !== k) out.push(`"${n}", a label of ${k}, is the printed name of ${p}`);
    }
  }
  for (const n of Object.keys(compounds)) {
    const p = printed.get(fold(n));
    if (p !== undefined) out.push(`the compound name "${n}" is the printed name of ${p}`);
  }
  return out;
}

describe('a good\'s printed name, read by the goods\' index', () => {
  test('every good\'s printed name resolves to that good and to it alone, by the index and by the laws\' reader', () => {
    const wrong = Object.entries(SUPPLY_GOODS)
      .filter(([k, e]) => JSON.stringify(supplyGoodsOfName(e.name)) !== JSON.stringify([k]) || JSON.stringify(goodsOfListName(e.name)) !== JSON.stringify([k]))
      .map(([k, e]) => `${k} "${e.name}" -> ${JSON.stringify(supplyGoodsOfName(e.name))}`);
    expect(wrong).toEqual([]);
    expect(Object.keys(SUPPLY_GOODS).length).toBeGreaterThan(200);
  });

  test('no printed name meets another good: shared by two goods, a label of another good, or a compound name', () => {
    expect(printedNameCollisions(SUPPLY_GOODS, SUPPLY_COMPOUND_NAMES)).toEqual([]);
  });

  test('the collision reader is not vacuous: each of its three kinds is caught on a hand-built table', () => {
    const goods = {
      a: { name: 'Apples', names: ['apple harvest'] },
      b: { name: 'apples', names: ['Pears'] },
      c: { name: 'Pears', names: ['Corn'] },
    };
    expect(printedNameCollisions(goods, { Pears: ['a'] })).toEqual([
      '"apples" is the printed name of a and b',
      '"Pears", a label of b, is the printed name of c',
      'the compound name "Pears" is the printed name of c',
    ]);
  });
});
