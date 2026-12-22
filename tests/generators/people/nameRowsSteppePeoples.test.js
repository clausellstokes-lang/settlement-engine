/**
 * THE STEPPE-INSPIRED CULTURE'S TWO PEOPLES (NAMES WIRE 4; the owner's words of 2026-12-20, "subcultures kept together"): a town is
 * Mongol or Turkic, its people and its own name; the Mongol town keeps the row as it stood; the Turkic lists hold what the gathered
 * file holds, less what the pools' own rules hold out.
 */
import { describe, expect, it } from 'vitest';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import { TURKIC_PEOPLE as T } from '../../../src/data/people/nameFormPoolsTurkic.js';
import { STEPPE_MEN, STEPPE_WOMEN } from '../../../src/data/people/nameFormPoolsSteppe.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { drawPoolName, isPoolName } from '../../../src/domain/townEdit/typedWords.js';
import { makeName, peopleOfTown, seatsFor, townNameLedger, townNameYielding } from '../../../src/generators/people/nameMaker.js';

const ROW = NAME_FORM_ROWS.steppe;
const N = NAMING_DATA.steppe;
const birthsOf = (/** @type {string} */ people, count = 8) => Array.from({ length: 400 }, (_, i) => `steppe-${i}`).filter((b) => peopleOfTown(ROW, b) === people).slice(0, count);
const HOUSES = /** @type {Array<[string, string | null]>} */ ([['the monarch', 'Royal seat'], ['the lord', 'Noble governor'], ['the steward', "Lord's steward"], ['the abbot', null], ['the smith', null], ['the miller', null], ['the tailor', null], ['the guild master', null]]);
/** @param {string} birth @param {string} [tier] @param {number} [size] */
function castOf(birth, tier = 'town', size = 40) {
  const seat = seatsFor('steppe', ['House'], undefined, new Set(), birth).get('House') || null;
  const town = townNameLedger([], seat ? [seat] : []);
  return Array.from({ length: size }, (_, i) => {
    const [title, houseKey] = HOUSES[i % HOUSES.length]; const gender = i % 3 === 1 ? 'female' : 'male';
    const { name, form } = makeName({ culture: 'steppe', gender, given: 'Batu', second: 'Merkit', value: (i + 0.5) / size, id: `npc_${i}`, birth, tier, title, houseKey, seat,
      takenNames: town.takenNames, takenGivens: town.takenGivens, heldSeats: town.heldSeats });
    town.add(name);
    return { name, form, gender };
  });
}

describe('the steppe-inspired culture\'s two peoples', () => {
  it('seven towns in ten Mongol, three in ten Turkic; the lists hold no word twice and no name of both sexes', () => {
    const turkic = Array.from({ length: 1000 }, (_, i) => peopleOfTown(ROW, `share-${i}`)).filter((p) => p === 'turkic').length;
    expect(turkic).toBeGreaterThan(255); expect(turkic).toBeLessThan(345);
    for (const list of Object.values(T)) expect(new Set(list).size).toBe(list.length);
    expect(T.male.filter((n) => T.female.includes(n))).toEqual([]);
    expect(T.tribes.filter((n) => T.male.includes(n) || T.female.includes(n))).toEqual([]);
    expect([T.male.length, T.female.length, T.tribes.length]).toEqual([62, 31, 21]);
  });

  it('a Turkic town: one name of the sex, alone or with "of the" and a tribe, a ruler and a noble with their tribe; no whole name twice; every name reads back', () => {
    const forms = new Set();
    for (const birth of birthsOf('turkic')) for (const tier of ['hamlet', 'city']) {
      const cast = castOf(birth, tier);
      expect(new Set(cast.map((c) => c.name)).size).toBe(cast.length);
      for (const { name, form, gender } of cast) {
        const [given, tribe] = name.split(' of the ');
        expect(gender === 'female' ? T.female : T.male, name).toContain(given);
        if (tribe === undefined) expect(form, name).toBe('alone'); else expect(T.tribes, name).toContain(tribe);
        expect(readNameParts(name), name).toMatchObject(tribe ? { given, second: tribe, later: [given] } : { given, second: null });
        forms.add(form);
      }
      expect(cast[0].form).toBe('house'); expect(cast[1].form).toBe('house');
    }
    expect([...forms].sort()).toEqual(['alone', 'clan', 'house', 'lordClan']);
  });

  it('a Turkic town\'s own name takes both halves from its people and is no real place; a Mongol town\'s stands as the culture\'s lists draw it', () => {
    const wholes = new Set(T.prefixes.flatMap((a) => T.suffixes.map((b) => `${a}${b}`)));
    const [turkic, mongol] = [castOf(birthsOf('turkic', 1)[0]), castOf(birthsOf('mongol', 1)[0])];
    for (let i = 0; i < N.settlementPrefixes.length; i += 1) for (let j = i % 9; j < N.settlementSuffixes.length; j += 9) {
      const town = townNameYielding(N.settlementPrefixes, N.settlementSuffixes, i, j, 'steppe', turkic);
      expect(wholes.has(town), town).toBe(true); expect(T.refusedTowns.includes(town), town).toBe(false);
      const other = townNameYielding(N.settlementPrefixes, N.settlementSuffixes, i, j, 'steppe', mongol);
      expect(N.settlementPrefixes.some((p) => other.startsWith(p)) && N.settlementSuffixes.some((s) => other.endsWith(s)), other).toBe(true);
    }
  });

  it('a Mongol town keeps the row as it stood: its people are the Mongol pools\', the ruler of the Golden Kin', () => {
    for (const birth of birthsOf('mongol', 10)) {
      const cast = castOf(birth);
      for (const { name, gender } of cast) expect(gender === 'female' ? STEPPE_WOMEN : STEPPE_MEN, name).toContain(readNameParts(name).given);
      expect(cast[0].name).toMatch(/ of the Golden Kin$/);
    }
  });

  it('the editor\'s die and its check read the town\'s own people', () => {
    const town = { _seed: birthsOf('turkic', 1)[0], tier: 'town', config: { culture: 'steppe' } };
    for (let press = 0; press < 20; press += 1) expect(T.female).toContain(String(drawPoolName(town, { id: 'x', gender: 'female' }, press, () => true)).split(' of the ')[0]);
    expect(isPoolName(town, { id: 'x', gender: 'male' }, 'Boniak of the Kayi')).toBe(true);
    expect(isPoolName(town, { id: 'x', gender: 'male' }, 'Batu of the Merkit')).toBe(false);
  });
});
