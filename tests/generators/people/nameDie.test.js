/**
 * THE EDITOR'S NAME DIE AND ITS CHECK (the twenty-fifth chair's ruling of 23:04 UTC on 2026-12-21): no list of whole names is built. THE
 * CHECK (`nameMaker.js :: nameIsOffered`) answers exactly as the list of every name the rules make did, on pools cut small enough to
 * list: every name the list holds is taken, and of as many near misses (a wrong half, a wrong order, a missing join, the other sex's
 * form, another culture's name, a lone part) each is refused unless the list holds it. THE DIE (`typedWords.js :: drawPoolName`) gives
 * one name at a time, of the town's own rules, never one refused, the same for the same press.
 */
import { describe, expect, it } from 'vitest';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { nameIsOffered, walkOfferedNames } from '../../../src/generators/people/nameMaker.js';
import { NAME_TRIES, drawPoolName, isPoolName } from '../../../src/domain/townEdit/typedWords.js';

const data = /** @type {Record<string, { maleNames: string[], femaleNames: string[], surnames: string[] }>} */ (/** @type {unknown} */ (NAMING_DATA));
const CULTURES = Object.keys(data);
/** A list cut to its first three and its last two: the Celtic-inspired givens keep Gaels and Welsh. @param {any} list */
const few = (list) => (list.length > 5 ? [...list.slice(0, 3), ...list.slice(-2)] : list);
/** A row's pools with every list cut; the lists a name's people is read by (`brittonic.givens`) whole. @param {any} v @param {string} [key] @returns {any} */
const cut = (v, key = '') => {
  if (Array.isArray(v)) return key === 'givensWhole' ? v : few(v).map((x) => (Array.isArray(x) ? x : cut(x)));
  if (!v || typeof v !== 'object') return v;
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'brittonic' ? { ...cut(x), givens: x.givens } : cut(x, k)]));
};
/** @type {Record<string, any>} */
const ROWS = Object.fromEntries(Object.entries(/** @type {Record<string, any>} */ (NAME_FORM_ROWS)).map(([c, row]) => [c, { ...row, pools: cut(row.pools),
  ...(row.blocks ? { blocks: Object.fromEntries(Object.entries(row.blocks).map(([k, b]) => [k, { ...(/** @type {any} */ (b)), pools: cut(/** @type {any} */ (b).pools) }])) } : {}) }]));
const drawnOf = (/** @type {string} */ c) => ({ male: few(data[c].maleNames), female: few(data[c].femaleNames), seconds: few(data[c].surnames) });
const WHO = [{ title: 'the smith', tier: 'thorp' }, { title: 'the abbot', tier: 'city' }, { title: 'the monarch', houseKey: 'Royal seat', tier: 'city' }, { title: 'the lord', noble: true, tier: 'town' }, { title: 'the steward', houseKey: "Lord's steward", tier: 'town', veiled: true }];
/** The list as it was built before: every name the rules make, whole. @param {any} person @returns {Set<string>} */
const listOf = (person) => { /** @type {Set<string>} */ const out = new Set(); walkOfferedNames(person, ROWS, (n) => out.add(n)); return out; };

describe('the check answers as the list did, on pools cut to be listed', () => {
  for (const culture of CULTURES) {
    it(`${culture}: every name of the list is taken, and as many near misses are answered as the list answers them`, () => {
      const other = CULTURES[(CULTURES.indexOf(culture) + 1) % CULTURES.length];
      /** @type {string[]} */ const wrong = [];
      let taken = 0; let refused = 0;
      for (const birth of ['die-0', 'die-1', 'die-2', 'die-3', 'die-6']) for (const who of WHO) for (const gender of ['male', 'female', undefined]) {
        const person = { culture, birth, gender, ...who, drawn: drawnOf(culture) };
        const list = listOf(person);
        const names = [...list];
        const hers = [...listOf({ ...person, gender: gender === 'male' ? 'female' : 'male' })];
        const theirs = [...listOf({ ...person, culture: other, drawn: drawnOf(other) })];
        const step = Math.max(1, Math.floor(names.length / 150));
        for (let i = 0; i < names.length; i += step) {
          const name = names[i]; const words = name.split(' '); const next = names[(i + 7) % names.length].split(' ');
          const misses = [
            [...words.slice(0, -1), `${words[words.length - 1].slice(0, -1)}q`].join(' '), // a wrong half
            [...words].reverse().join(' '), // a wrong order
            words.length > 2 ? [words[0], ...words.slice(2)].join(' ') : words.join(''), // a missing join
            hers[i % hers.length], // the other sex's form
            theirs[i % theirs.length], // another culture's name
            i % 2 ? words[0] : words[words.length - 1], // a lone part
            [words[0], ...next.slice(1)].join(' '), // two names' parts together
          ];
          if (!nameIsOffered(name, person, ROWS)) wrong.push(`refused: ${name}`); else taken += 1;
          const miss = misses[Math.floor(i / step) % misses.length];
          if (nameIsOffered(miss, person, ROWS) !== list.has(miss)) wrong.push(`${list.has(miss) ? 'refused' : 'taken'}: ${miss}`);
          if (!list.has(miss)) refused += 1;
        }
      }
      expect(wrong.slice(0, 10)).toEqual([]);
      expect(taken, 'names of the list').toBeGreaterThan(100);
      expect(refused, 'near misses refused').toBeGreaterThan(taken / 3);
    });
  }
});

describe('the die, one name at a time, on the whole pools', () => {
  for (const culture of [...CULTURES, 'mixed']) {
    it(`${culture}: a hundred presses give a hundred names of the town's rules, none twice, the same for the same press`, () => {
      const town = { config: { culture }, tier: 'city', _seed: `die-${culture}` };
      /** @type {Set<string>} */ const shown = new Set();
      for (let press = 0; press < 100; press += 1) {
        const free = (/** @type {string} */ n) => !shown.has(n);
        const name = drawPoolName(town, {}, press, free);
        expect(name, `press ${press}`).toBeTruthy();
        expect(drawPoolName(town, {}, press, free), 'the same press').toBe(name);
        expect(isPoolName(town, {}, String(name)), String(name)).toBe(true);
        expect(shown.has(String(name)), String(name)).toBe(false);
        shown.add(String(name));
      }
    });
  }
  it('nothing free: no name, after the tries named', () => {
    let asked = 0;
    expect(drawPoolName({ config: { culture: 'norse' }, tier: 'town', _seed: 'die-none' }, {}, 0, () => { asked += 1; return false; })).toBe(null);
    expect(asked).toBeLessThanOrEqual(NAME_TRIES);
    expect(asked).toBeGreaterThan(NAME_TRIES / 2);
  });
});
