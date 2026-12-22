/**
 * THE EAST-ASIAN-INSPIRED ROW (NAMES WIRE 4; the owner's words of 2026-12-20: "every name in every culture is written in its own
 * language, in English letters, with subcultures kept together"): one people a town, Chinese, Japanese or Korean, its persons and
 * its own name; the family name first; every reader of a printed name's parts reads that order; a saved settlement keeps its names.
 */
import { describe, expect, it } from 'vitest';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import { EAST_ASIAN_PEOPLES } from '../../../src/data/people/nameFormPoolsEastAsian.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { secondMentions } from '../../../src/data/people/personMention.js';
import { makeName, peopleOfTown, townNameYielding } from '../../../src/generators/people/nameMaker.js';
import { familyNameOf, rootsOf } from '../../../src/domain/voices/roots.js';
import { migrateSettlementToLatest } from '../../../src/domain/settlementMigrations.js';
import { drawSteadingName } from '../../../src/domain/worldPulse/settlementLifecycleKernel.js';
import { drawPoolName, isPoolName } from '../../../src/domain/townEdit/typedWords.js';

const ROW = NAME_FORM_ROWS.east_asian;
const E = NAMING_DATA.east_asian;
const PEOPLES = /** @type {Record<string, Record<string, readonly string[]>>} */ (/** @type {unknown} */ (EAST_ASIAN_PEOPLES));

/** A town's persons, by the maker, for one birth. @param {string} birth @param {string} [tier] */
function castOf(birth, tier = 'town') {
  /** @type {Array<{ name: string, gender: string }>} */ const cast = [];
  const takenNames = new Set();
  for (let i = 0; i < 40; i += 1) {
    const gender = i % 2 ? 'female' : 'male';
    const { name } = makeName({ culture: 'east_asian', gender, given: 'Wei', second: 'Kimura', value: (i + 0.5) / 40, id: `npc_${i}`, tier, birth, takenNames });
    takenNames.add(name.toLowerCase());
    cast.push({ name, gender });
  }
  return cast;
}
const birthOf = (/** @type {string} */ people) => { for (let i = 0; i < 200; i += 1) if (peopleOfTown(ROW, `east-asian-${i}`) === people) return `east-asian-${i}`; throw new Error('no birth found'); };

describe('the East-Asian-inspired row', () => {
  it('the leaf holds what the naming lists hold, sorted by people, and nothing else', () => {
    const union = (/** @type {string} */ key) => [...new Set(Object.values(PEOPLES).flatMap((p) => p[key]))].sort();
    for (const [key, list] of /** @type {Array<[string, string[]]>} */ ([['families', E.surnames], ['male', E.maleNames], ['female', E.femaleNames], ['prefixes', E.settlementPrefixes], ['suffixes', E.settlementSuffixes]])) {
      expect(union(key), key).toEqual([...new Set(list)].sort());
      for (const [people, p] of Object.entries(PEOPLES)) expect(new Set(p[key]).size, `${people} ${key}: each once`).toBe(p[key].length);
    }
  });

  it('one people a town: the family name first, both parts of one people, no whole name twice; half the towns Chinese, a quarter Japanese, a quarter Korean', () => {
    const count = /** @type {Record<string, number>} */ ({ chinese: 0, japanese: 0, korean: 0 });
    for (let b = 0; b < 400; b += 1) {
      const people = String(peopleOfTown(ROW, `east-asian-${b}`)); count[people] += 1;
      if (b >= 60) continue;
      const cast = castOf(`east-asian-${b}`, b % 2 ? 'thorp' : 'city');
      expect(new Set(cast.map((c) => c.name)).size).toBe(cast.length);
      for (const { name, gender } of cast) {
        const [family, given, ...rest] = name.split(' ');
        expect(rest, name).toEqual([]);
        expect(PEOPLES[people].families, name).toContain(family);
        expect(PEOPLES[people][gender], name).toContain(given);
      }
    }
    expect(count.chinese / 400).toBeGreaterThan(0.43); expect(count.chinese / 400).toBeLessThan(0.57);
    for (const p of ['japanese', 'korean']) { expect(count[p] / 400, p).toBeGreaterThan(0.18); expect(count[p] / 400, p).toBeLessThan(0.32); }
  });

  it('a town\'s own name takes both halves from its people and is no well known real place', () => {
    for (const people of Object.keys(PEOPLES)) {
      const p = PEOPLES[people]; const cast = castOf(birthOf(people));
      const wholes = new Set(p.prefixes.flatMap((a) => p.suffixes.map((b) => `${a}${b}`)));
      for (const place of p.refusedTowns) expect(wholes, `${place}: a whole the halves can make`).toContain(place);
      for (let i = 0; i < E.settlementPrefixes.length; i += 1) for (let j = i % 29; j < E.settlementSuffixes.length; j += 29) {
        const town = townNameYielding(E.settlementPrefixes, E.settlementSuffixes, i, j, 'east_asian', cast);
        expect(wholes.has(town), `${people}: ${town}`).toBe(true);
        expect(p.refusedTowns.includes(town), town).toBe(false);
      }
    }
  });

  it('a founded steading\'s name takes both halves from one people, no well known real place', () => {
    for (let i = 0; i < 600; i += 1) {
      const draws = [((i * 7919) % 601) / 601, ((i * 104729) % 599) / 599];
      const town = drawSteadingName('east_asian', { random: () => Number(draws.shift()) });
      const own = Object.values(PEOPLES).filter((p) => p.prefixes.some((a) => p.suffixes.some((b) => `${a}${b}` === town)));
      expect(own.length, town).toBeGreaterThan(0);
      expect(own.some((p) => !p.refusedTowns.includes(town)), town).toBe(true);
    }
  });

  it('the reader reads the new order, and a stored name of the older order as before', () => {
    expect(readNameParts('Tanaka Masao')).toMatchObject({ given: 'Masao', second: 'Tanaka', later: [], reads: null });
    expect(readNameParts('Masao Deng')).toMatchObject({ given: 'Masao', second: 'Deng', later: ['Deng', 'Masao'] });
    for (const people of Object.keys(PEOPLES)) for (const { name } of castOf(birthOf(people))) {
      const [family, given] = name.split(' ');
      expect(readNameParts(name), name).toMatchObject({ given, second: family, later: [] });
    }
  });

  it('a later mention in a sentence prints the whole name again', () => {
    const cards = [{ name: 'Li Wei', gender: 'male', role: 'Elder' }, { name: 'Zhang Wei', gender: 'male', role: 'Elder' }];
    expect(secondMentions('Li Wei owes Zhang Wei, and Li Wei knows it.', cards)).toBe('Li Wei owes Zhang Wei, and Li Wei knows it.');
  });

  it('kin are read by the family name, the first word: two of one family name share their roots, two of one given name do not', () => {
    expect(['Li Wei', 'Li Hong', 'Zhang Wei'].map(familyNameOf)).toEqual(['Li', 'Li', 'Zhang']);
    let apart = 0;
    for (let s = 0; s < 40; s += 1) {
      const npcs = ['Li Wei', 'Li Hong', 'Zhang Wei'].map((name, i) => ({ id: `n${i}`, name, physical: { age: 'forties' } }));
      const roots = rootsOf({ id: `kin-${s}`, tier: 'town', config: {}, history: { age: 200 }, npcs });
      const kind = (/** @type {number} */ i) => ['stayed-old', 'born-here'].includes(String(roots.get(`n${i}`)?.kind)) ? 'stayed' : 'came';
      if (!roots.get('n0')) throw new Error('the premise: an age the roots read');
      expect(kind(0), `kin-${s}`).toBe(kind(1));
      if (kind(0) !== kind(2)) apart += 1;
    }
    expect(apart, 'the premise: another family draws its own').toBeGreaterThan(0);
  });

  it('a saved settlement keeps every name it holds: loading an older town changes neither its people\'s names nor its own', () => {
    const names = ['Wei Kimura', 'Masao Deng', 'Li Yang'];
    const saved = { id: 'saved-1', _seed: birthOf('korean'), name: 'Kitaling', tier: 'village', config: { culture: 'east_asian' },
      npcs: names.map((name, i) => ({ id: `npc_${i}`, name, gender: 'male', role: 'Elder' })), institutions: [], relationships: [] };
    const loaded = /** @type {any} */ (migrateSettlementToLatest(JSON.parse(JSON.stringify(saved))));
    expect(loaded.name).toBe('Kitaling');
    expect(loaded.npcs.map((/** @type {any} */ n) => n.name)).toEqual(names);
  });

  it('the editor\'s die and its check read the town\'s own people', () => {
    for (const people of Object.keys(PEOPLES)) {
      const town = { _seed: birthOf(people), tier: 'hamlet', config: { culture: 'east_asian' } };
      const card = { id: 'npc_x', gender: 'female' };
      for (let press = 0; press < 12; press += 1) {
        const [family, given] = String(drawPoolName(town, card, press, () => true)).split(' ');
        expect(PEOPLES[people].families).toContain(family); expect(PEOPLES[people].female).toContain(given);
      }
      expect(isPoolName(town, card, `${PEOPLES[people].families[0]} ${PEOPLES[people].female[0]}`)).toBe(true);
      const other = PEOPLES[people === 'korean' ? 'japanese' : 'korean'];
      expect(isPoolName(town, card, `${other.families[3]} ${other.female[3]}`), 'a name of another people').toBe(false);
    }
  });
});
