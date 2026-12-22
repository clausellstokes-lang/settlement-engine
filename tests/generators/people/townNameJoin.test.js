/**
 * THE JOIN OF A TOWN'S TWO HALVES (the twenty-fifth chair's point (g2) of 22:54 UTC on 2026-12-21): no town's name, in any culture and
 * by any of the three seams that form one, prints two words run together, a hyphen the list keeps for itself, or a doubled article.
 */
import { describe, expect, it } from 'vitest';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { makeName, peopleOfTown, townNameYielding } from '../../../src/generators/people/nameMaker.js';
import { drawSteadingName } from '../../../src/domain/worldPulse/settlementLifecycleKernel.js';
import { poolValues } from '../../../src/domain/edit/pools.js';

const LISTS = /** @type {Record<string, { settlementPrefixes: string[], settlementSuffixes: string[] }>} */ (/** @type {unknown} */ (NAMING_DATA));
const CULTURES = Object.keys(LISTS);
/** Whether a culture's peoples keep their towns' halves apart. @param {string} culture */
const apart = (culture) => !!NAME_FORM_ROWS[culture]?.strictHalves || Object.values(NAME_FORM_ROWS[culture]?.blocks || {}).some((b) => b.pools.ownHalves);
/** A cast of each people of such a culture, so the birth reads that people's halves; else none. @param {string} culture */
const castsOf = (culture) => {
  const row = NAME_FORM_ROWS[culture];
  if (!apart(culture)) return [null];
  return Object.keys(row?.blocks || {}).map((people) => {
    const birth = Array.from({ length: 200 }, (_, i) => `join-${i}`).find((b) => peopleOfTown(row, b) === people);
    return Array.from({ length: 5 }, (_, i) => makeName({ culture, gender: i % 2 ? 'female' : 'male', given: '', second: '', value: (i + 0.5) / 5, id: `npc_${i}`, birth }));
  });
};
/** What no printed town's name holds. @param {string} name @param {string} [culture] */
const faults = (name, culture = '') => [
  /\p{Ll}\p{Lu}/u.test(name) && 'a capital inside a word',
  /\p{L}al-/u.test(name) && 'the article run on',
  /al-al-/i.test(name) && 'the article twice',
  culture !== 'west_african' && /(?<![Aa]l)-(?!al-|\p{Lu})/u.test(name) && 'a list\'s own hyphen',
  / {2}|^ | $/.test(name) && 'a stray space',
].filter(Boolean);

describe('the join of a town\'s two halves', () => {
  for (const culture of CULTURES) {
    it(`${culture}: every pair of halves prints as the language writes it, at the birth`, () => {
      const { settlementPrefixes: P, settlementSuffixes: S } = LISTS[culture];
      /** @type {string[]} */ const wrong = [];
      for (const cast of castsOf(culture)) for (let i = 0; i < P.length; i += 1) for (let j = 0; j < S.length; j += 1) {
        const name = townNameYielding(P, S, i, j, culture, cast);
        if (faults(name, culture).length) wrong.push(`${name}: ${faults(name, culture).join(', ')}`);
      }
      expect(wrong.slice(0, 8)).toEqual([]);
    });
    it(`${culture}: a founded steading and the editor's offered names read the same join`, () => {
      const { settlementPrefixes: P, settlementSuffixes: S } = LISTS[culture];
      const casts = castsOf(culture);
      const all = new Set(casts.flatMap((cast) => P.flatMap((_, i) => S.map((__, j) => townNameYielding(P, S, i, j, culture, cast)))));
      for (let k = 0; k < 300; k += 1) {
        const draws = [((k * 7919) % 10007) / 10007, ((k * 104729) % 10007) / 10007];
        expect([...all], culture).toContain(drawSteadingName(culture, { random: () => /** @type {number} */ (draws.shift()) }));
      }
      // RE-AIMED 2026-12-22 by NAMES WIRE 4: the editor's address book of names holds no people's tags, so in a culture of one people a town it is read for the join alone
      if (apart(culture)) { expect(poolValues('name.settlement', { culture, namingData: NAMING_DATA }).filter((n) => faults(String(n), culture).length)).toEqual([]); return; }
      for (const offered of poolValues('name.settlement', { culture, namingData: NAMING_DATA })) if (!all.has(/** @type {string} */ (offered))) expect(offered, culture).toBe('a name the birth can print');
    });
  }
  it('the words themselves', () => {
    const at = (/** @type {string} */ culture, /** @type {string} */ a, /** @type {string} */ b) => townNameYielding([a], [b], 0, 0, culture, null);
    expect(at('celtic', 'Machaire', 'Sionnach')).toBe('Machaire Sionnach');
    expect(at('celtic', 'Dun', 'mor')).toBe('Dunmor');
    expect(at('arabic', 'Burj', 'al-Fawqa')).toBe('Burj al-Fawqa');
    expect(at('arabic', 'Khan', ' al-Hayr')).toBe('Khan al-Hayr');
    expect(at('arabic', 'Bab-al-', ' al-Hayr')).toBe('Bab-al-Hayr');
    expect(at('arabic', 'Al-', 'al-Bayda')).toBe('Al-Bayda');
    expect(at('norse', 'Nord', '-rud')).toBe('Nordrud');
    expect(at('germanic', 'Stein', 'bach')).toBe('Steinbach');
  });
});
