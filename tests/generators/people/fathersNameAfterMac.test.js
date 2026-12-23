/**
 * NO PARTICLE BESIDE ITSELF (SAMPLE CURES S11, 2026-12-23): a given name that itself begins with Mac is never a father's name after "mac" or
 * "ingen"; the next name of the pool has its place, and no other father's name moves. No culture's maker gives a name with its particle twice.
 */
import { describe, expect, it } from 'vitest';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { CELTIC_POOLS, GAELIC_BLOCK_POOLS } from '../../../src/data/people/nameFormPoolsCeltic.js';
import { makeName, nameIsOffered } from '../../../src/generators/people/nameMaker.js';

const given = CELTIC_POOLS.kindredGivens.male;
describe('a father whose own name begins with Mac', () => {
  it('stands in no pool of fathers, the next name in his place and every other where it was', () => {
    expect(given.some((name) => /^Mac /.test(name))).toBe(true); // he is still a man of the settlement
    for (const pools of [CELTIC_POOLS, GAELIC_BLOCK_POOLS]) {
      const all = CELTIC_POOLS.givens.male.slice(0, pools.fathers.length);
      expect(pools.fathers).toEqual(all.map((name, i) => (/^Mac /.test(name) ? all[i + 1] : name)));
      expect(pools.fathers.filter((name) => /^Mac\b/.test(name))).toEqual([]);
    }
  });

  it('is offered to no one by the change pages', () => {
    const person = { culture: 'celtic', gender: 'male', tier: 'town', title: 'the smith', birth: 'mac-0', drawn: { male: [...NAMING_DATA.celtic.maleNames], female: [...NAMING_DATA.celtic.femaleNames], seconds: [...NAMING_DATA.celtic.surnames] } };
    expect(nameIsOffered('Feardorcha mac Lulach', /** @type {any} */ (person))).toBe(true);
    expect(nameIsOffered('Feardorcha mac Mac Bethad', /** @type {any} */ (person))).toBe(false);
  });
});

describe('at the making', () => {
  it.each(Object.keys(NAME_FORM_ROWS))('%s: no particle stands beside itself', (culture) => {
    const lists = /** @type {any} */ (NAMING_DATA)[culture]; const wrong = new Set();
    for (let i = 0; i < 9000; i += 1) {
      const gender = i % 2 ? 'female' : 'male'; const givens = gender === 'female' ? lists.femaleNames : lists.maleNames;
      const { name } = makeName(/** @type {any} */ ({ culture, birth: `twice-${i % 5}`, gender, given: givens[i % givens.length], second: 'Today', value: ((i * 7919) % 10007) / 10007, id: `p${i}`, tier: i % 3 ? 'town' : 'thorp', title: 'the smith', category: 'economy' }));
      if (/(?:^| )(mac|ingen|ap|ferch|ibn|bint|al|von|de|of|son of|daughter of)[ -](?:the )?\1(?: |-|$)/i.test(name)) wrong.add(name);
    }
    expect([...wrong].slice(0, 8)).toEqual([]);
  });
});
