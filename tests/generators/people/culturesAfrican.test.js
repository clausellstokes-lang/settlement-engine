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
import { makeName, peopleOfTown, townNameYielding } from '../../../src/generators/people/nameMaker.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { joinTownHalves } from '../../../src/data/people/townNameJoin.js';
import { endsBeside } from '../../../src/data/people/townPeoples.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { asPrinted } from '../../helpers/peoplesAccents.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WIRE = path.resolve(HERE, '../../../docs/chair/2026-12-21/twenty-fifth/cultures-wire/wire');
/** The halves of the towns' names, their words and the wholes no town bears (2026-12-24). */
const HALVES = path.resolve(HERE, '../../../docs/chair/2026-12-24/twenty-sixth/place-words');
/** @param {string} name */
const rows = (name) => fs.readFileSync(path.join(/_(PREFIXES|SUFFIXES)$/.test(name) ? HALVES : WIRE, `${name}.txt`), 'utf8').split('\n').filter(Boolean);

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
        expect(people.refusedTowns, town).not.toContain(town); // anchored: the same town is found joined of the people's halves on the line above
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
      expect(E.prefixes.map((_, i) => townNameYielding(w.settlementPrefixes, w.settlementSuffixes, i, 0, 'east_african', cast))).toEqual(E.prefixes.map((p) => `${p} Gebeya`));
    }
  });

  it('the halves the first wiring held still stand, a hyphen and a capital aside', () => {
    const plain = (/** @type {string} */ half) => half.replace(/-$/, '').toLowerCase();
    for (const id of ['HAUSA_PREFIXES', 'HAUSA_SUFFIXES', 'YORUBA_PREFIXES', 'YORUBA_SUFFIXES', 'HIGHLAND_PREFIXES', 'HIGHLAND_SUFFIXES']) {
      const first = fs.readFileSync(path.join(WIRE, `${id}.txt`), 'utf8').split('\n').filter(Boolean);
      expect(LISTS[id].slice(0, first.length).map(plain), id).toEqual(first.map(plain));
    }
  });

  it('towns enough: a real place\'s name and two words that say nothing together are no town\'s, at a birth, on the form and at a founding', () => {
    for (const [culture, people, least] of /** @type {Array<[string, Record<string, any>, number]>} */ ([['west_african', H, 130], ['west_african', Y, 70], ['east_african', E, 120]])) {
      const { settlementPrefixes: P, settlementSuffixes: S } = /** @type {any} */ (NAMING_DATA)[culture];
      const wholes = people.prefixes.flatMap((/** @type {string} */ p) => people.suffixes.map((/** @type {string} */ s) => joinTownHalves(p, s)));
      for (const whole of people.refusedTowns) expect(wholes, whole).toContain(whole); // each refused whole is one the halves could make
      const may = new Set(wholes.filter((/** @type {string} */ w) => !people.refusedTowns.includes(w)));
      expect(may.size, people.people).toBeGreaterThanOrEqual(least);
      const birth = Array.from({ length: 60 }, (_, b) => `form-${b}`).find((b) => culture === 'east_african' || peopleOfTown(NAME_FORM_ROWS[culture], b) === people.people);
      const cast = townOf(String(birth), culture);
      const born = new Set(P.flatMap((/** @type {string} */ _, /** @type {number} */ i) => S.map((/** @type {string} */ __, /** @type {number} */ j) => townNameYielding(P, S, i, j, culture, cast))));
      const typed = new Set(P.flatMap((/** @type {string} */ _, /** @type {number} */ i) => S.map((/** @type {string} */ __, /** @type {number} */ j) => townNameYielding(P, S, i, j, culture, null, undefined, birth))));
      expect([...born].filter((name) => !may.has(name)), `${people.people}, at a birth`).toEqual([]);
      expect([...typed].filter((name) => !may.has(name)), `${people.people}, on the form`).toEqual([]);
      expect(born.size, `${people.people}: every name can be drawn`).toBe(may.size);
      const founded = new Set(people.prefixes.flatMap((/** @type {string} */ p) => endsBeside(culture, p, S).map((s) => joinTownHalves(p, s))));
      expect([...founded].sort(), `${people.people}, at a founding`).toEqual([...may].sort());
    }
    // no colour after "the house of", no describing word after "the foot of"
    for (const whole of ['Enda Tsada', 'Enda Keyih', 'Enda Tselim']) expect(E.refusedTowns).toContain(whole);
    for (const whole of ['nla', 'titun', 'pupa', 'oke']) expect(Y.refusedTowns).toContain(`Isal\u1eb9-${whole}`);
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
