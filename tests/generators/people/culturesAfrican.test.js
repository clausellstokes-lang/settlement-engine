/**
 * THE AFRICAN-INSPIRED PEOPLES WIRED (CULTURES WIRE 1; N-145 point 8, the owner's word of about 19:32 UTC on 2026-12-21). Each
 * pool holds the rows of its own file under `docs/chair/2026-12-21/twenty-fifth/cultures-wire/wire/` (each drawn from the
 * ROWS.md the owner was shown), each once and nothing else. ONE PEOPLE A TOWN: every person of a town and the town's own name
 * come from one people's lists. A name's two parts come from one class.
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EAST_AFRICAN_PEOPLES, WEST_AFRICAN_PEOPLES } from '../../../src/data/people/nameFormPoolsAfrican.js';
import { makeName, townNameYielding } from '../../../src/generators/people/nameMaker.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { asPrinted } from '../../helpers/peoplesAccents.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WIRE = path.resolve(HERE, '../../../docs/chair/2026-12-21/twenty-fifth/cultures-wire/wire');
/** @param {string} name */
const rows = (name) => fs.readFileSync(path.join(WIRE, `${name}.txt`), 'utf8').split('\n').filter(Boolean);

const H = WEST_AFRICAN_PEOPLES.hausa;
const Y = WEST_AFRICAN_PEOPLES.yoruba;
const E = EAST_AFRICAN_PEOPLES.highland;
const LISTS = /** @type {Record<string, readonly string[]>} */ ({
  HAUSA_MEN_DATED: H.classes[0].male, HAUSA_WOMEN_DATED: H.classes[0].female,
  HAUSA_MEN_NOT_DATED: H.classes[1].male, HAUSA_WOMEN_NOT_DATED: H.classes[1].female,
  YORUBA_GIVEN_MEN: Y.given.male, YORUBA_GIVEN_WOMEN: Y.given.female, YORUBA_PRAISE_MEN: Y.praise.male, YORUBA_PRAISE_WOMEN: Y.praise.female,
  HAUSA_PREFIXES: H.prefixes, HAUSA_SUFFIXES: H.suffixes, YORUBA_PREFIXES: Y.prefixes, YORUBA_SUFFIXES: Y.suffixes,
  HIGHLAND_MEN_DATED: E.classes[0].male, HIGHLAND_WOMEN_DATED: E.classes[0].female, HIGHLAND_MEN_NOT_DATED: E.classes[1].male,
  HIGHLAND_WOMEN_NOT_DATED: E.classes[1].female, HIGHLAND_PREFIXES: E.prefixes, HIGHLAND_SUFFIXES: E.suffixes,
});

/** A town's persons, by the maker, for one birth. @param {string} birth @param {string} [culture] @param {string} [tier] */
function townOf(birth, culture = 'west_african', tier = 'town') {
  /** @type {Array<{ name: string, gender: string }>} */ const cast = [];
  const takenNames = new Set(); const takenGivens = new Set();
  for (let i = 0; i < 30; i += 1) {
    const gender = i % 2 ? 'female' : 'male';
    const { name } = makeName({ culture, gender, given: '', second: '', value: (i + 0.5) / 30, id: `npc_${i}`, tier,
      title: i === 0 ? 'the lord' : i === 3 ? 'the headman' : i === 5 ? 'the commander' : '', houseKey: i === 0 ? 'Royal seat' : null, birth, takenNames, takenGivens });
    takenNames.add(name); takenGivens.add(readNameParts(name).given);
    cast.push({ name, gender });
  }
  return cast;
}

describe('the West-African-inspired peoples, wired', () => {
  for (const [id, held] of Object.entries(LISTS)) {
    it(`${id} holds its wired rows, each once, and nothing else`, () => {
      expect([...held]).toEqual(asPrinted(id, rows(id)));
    });
  }

  it('one people a town: every person and the town\'s name come from one people\'s lists', () => {
    const seen = new Set();
    for (let b = 0; b < 40; b += 1) {
      const cast = townOf(`west-${b}`);
      const givens = cast.map((c) => readNameParts(c.name).given);
      const hausa = givens.every((g) => H.classes.some((c) => c.male.includes(g) || c.female.includes(g)));
      const yoruba = givens.every((g) => Y.given.male.includes(g) || Y.given.female.includes(g));
      expect(hausa !== yoruba, `west-${b}: ${givens.join(', ')}`).toBe(true);
      const people = hausa ? H : Y;
      seen.add(people.people);
      const w = NAMING_DATA.west_african;
      for (let i = 0; i < w.settlementPrefixes.length; i += 1) for (let j = 0; j < w.settlementSuffixes.length; j += 1) {
        const town = townNameYielding(w.settlementPrefixes, w.settlementSuffixes, i, j, 'west_african', cast);
        expect(people.prefixes.some((p) => town.startsWith(p)) && people.suffixes.some((s) => town.endsWith(s)), town).toBe(true);
        expect(town).not.toBe('Okiti-pupa');
      }
    }
    expect([...seen].sort()).toEqual(['hausa', 'yoruba']);
  });

  it('a Hausa name\'s two parts come from one class; a Yoruba name is a given name and a praise name of the sex', () => {
    for (let b = 0; b < 40; b += 1) for (const { name, gender } of townOf(`west-${b}`)) {
      const parts = readNameParts(name);
      if (parts.reads === 'father') {
        const cls = H.classes.find((c) => c[gender === 'female' ? 'female' : 'male'].includes(parts.given));
        expect(cls?.male, name).toContain(parts.second);
        expect(parts.second).not.toBe(parts.given);
      } else if (parts.reads === 'byname') {
        expect(Y.given[gender === 'female' ? 'female' : 'male'], name).toContain(parts.given);
        expect(Y.praise[gender === 'female' ? 'female' : 'male'], name).toContain(parts.second);
      }
    }
  });

  it('the people\'s title stands before the ruler\'s name', () => {
    const titles = new Set(Array.from({ length: 40 }, (_, b) => townOf(`west-${b}`)[0].name.split(' ')[0]));
    expect([...titles].sort()).toEqual(['Sarki', 'Ọba']);
  });
});

describe('the East-African-inspired highland people, wired', () => {
  it('every person\'s two parts come from one class, the given name of the sex; the town\'s name of the people\'s halves', () => {
    for (let b = 0; b < 30; b += 1) {
      const cast = townOf(`east-${b}`, 'east_african');
      for (const { name, gender } of cast) {
        const parts = readNameParts(name);
        const sex = gender === 'female' ? 'female' : 'male';
        const cls = E.classes.find((c) => c[sex].includes(parts.given));
        expect(cls, name).toBeTruthy();
        if (parts.reads === 'father') expect(cls?.male, name).toContain(parts.second);
      }
      const w = NAMING_DATA.east_african;
      expect(townNameYielding(w.settlementPrefixes, w.settlementSuffixes, b % 4, 0, 'east_african', cast)).toMatch(/^(Adi|Amba|May|Enda)gebeya$/);
    }
  });

  it('the ruler is Negus at a city and Negusa Nagast at a metropolis, a man alone; the commander Azmach', () => {
    const ruler = (/** @type {string} */ tier) => new Set(Array.from({ length: 30 }, (_, b) => townOf(`east-${b}`, 'east_african', tier)[0].name.split(' ')[0]));
    expect([...ruler('city')]).toEqual(['Negus']);
    expect([...ruler('metropolis')]).toEqual(['Negusa']);
    expect(townOf('east-0', 'east_african', 'city')[5].name.startsWith('Azmach ')).toBe(true);
    const her = makeName({ culture: 'east_african', gender: 'female', given: '', second: '', value: 0.3, id: 'q', tier: 'city', houseKey: 'Royal seat', birth: 'east-0' }).name;
    expect(her.startsWith('Negus')).toBe(false);
  });
});
