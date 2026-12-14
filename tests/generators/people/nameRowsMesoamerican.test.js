/**
 * THE MESOAMERICAN-INSPIRED ROW'S POOLS (NAME FORMS D 1, the row's first push; SORTED AGAIN by NAME FORMS D 2 as the twentieth
 * chair's T-2 point 8 (b), (c), (d) and (f) rule them: nothing reads the pools, so no birth moves). THE GUARD: EVERYONE'S AND THE
 * HIGH-BORN'S, EACH OF ITS OWN KIND AND AT ITS RULED COUNT; NO AUTHORED NAME (every name is the count's Nahua entry or the second
 * reading's, written here and not read from the data); WHAT LEAVES STANDS IN NO POOL, EACH WITH ITS CAUSE; THE DECLARED "-tzin"
 * FORMS ARE THE RESEARCH'S OWN; THE DAY NAME IS A NUMBER OF ONE TO THIRTEEN AND ONE OF THE TWENTY SIGNS.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as P from '../../../src/data/people/nameFormPoolsMesoamerican.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';

const LISTS = NAMING_DATA.mesoamerican;
/** NAMES CHECK 2's Nahua entries that stand (at `998a946cc7e4`), the research's rows by their kind of source. */
const CHRONICLE_MEN = ['Huitzilihuitl', 'Chimalpopoca', 'Tizoc', 'Cuitlahuac', 'Maxtla', 'Ixtlilxochitl', 'Cocopin', 'Acolmiztli',
  'Tlacateotl', 'Xicotencatl', 'Maxixcatl', 'Citlalpopoca', 'Tlehuexolotl', 'Cacama', 'Nezahualpilli', 'Coanacoch', 'Techotlala',
  'Totoquihuaztli', 'Moquihuix', 'Cuauhtlatoa', 'Tozcuecuex', 'Tlilpotonqui', 'Tlacahuepan', 'Macuilmalinal', 'Tetlepanquetzal',
  'Cuauhpopoca', 'Tlacotzin', 'Motelchiuh', 'Huanitl', 'Itzcuauh'];
const CENSUS_MEN = ['Matlalihuitl', 'Nochhuetl', 'Tototl', 'Zolin', 'Matlal', 'Ocelotl', 'Cuetlachtli', 'Coyotl', 'Tecolotl'];
const CHRONICLE_WOMEN = ['Ilancueitl', 'Xiuhtomiyauh', 'Ayauhcihuatl', 'Cacamacihuatl', 'Miyahuaxihuitl', 'Matlalcihuatl',
  'Azcalxochitl', 'Tecuichpo', 'Chalchiuhnenetl', 'Matlalxochitl', 'Tlapalizquixochitl', 'Cuetlaxxochitl', 'Papan'];
const CENSUS_WOMEN = ['Tlaco', 'Teicuh', 'Necahual', 'Xoco', 'Centehua', 'Tlacoehua', 'Tepin', 'Cihuaton', 'Xochitl'];
/** T-2 point 8 (c) and (f): what leaves the pools. */
const LEAVE = ['Moctezuma', 'Cuauhtemoc', 'Nezahualcoyotl', 'Axayacatl', 'Ahuitzotl', 'Itzcoatl', 'Tezozomoc', 'Acamapichtli',
  'Tlacaelel', 'Huitzilihuitl', 'Chimalpopoca', 'Tizoc', 'Cuitlahuac', 'Atl', 'Yaocihuatl'];
/** The record's marks: the count's FAITH, the Spanish form, the research's doubtful and its tale's person, the not found. */
const MARKED = ['Xolotl', 'Xipe', 'Ehecatl', 'Tlazolteotl', 'Coatlicue', 'Itzpapalotl', 'Xochiquetzal', 'Metztli', 'Quetzal',
  'Xiuhcoatl', 'Yohualli', 'Malinalxochitl', 'Michin', 'Zuma', 'Citlali', 'Yaretzi'];
/** The research's own rows: the form the chronicles write, where it is not the rule's. */
const DECLARED = { Maxixcatl: 'Maxixcatzin', Cacama: 'Cacamatzin', Huanitl: 'Huanitzin', Itzcuauh: 'Itzquauhtzin',
  Xiuhtomiyauh: 'Xiuhtomiauhtzin', Papan: 'Papantzin' };
const SIGNS = ['Crocodile', 'Wind', 'House', 'Lizard', 'Serpent', 'Death', 'Deer', 'Rabbit', 'Water', 'Dog', 'Monkey', 'Grass',
  'Reed', 'Jaguar', 'Eagle', 'Vulture', 'Movement', 'Flint', 'Rain', 'Flower'];
const EV = P.NAHUA_EVERYONE; const HB = P.NAHUA_HIGH_BORN;
const ALL = [...EV.male, ...EV.female, ...HB.male, ...HB.female];

describe('the Mesoamerican-inspired pools: everyone\'s and the high-born\'s (T-2 point 8 (b))', () => {
  it('the ruled counts: everyone\'s 27 men and 16 women, the high-born\'s 26 men and 13 women; men 53, women 29', () => {
    expect([EV.male.length, EV.female.length, HB.male.length, HB.female.length]).toEqual([27, 16, 26, 13]);
  });
  it('each pool holds its own kind: no name twice; no name in both everyone\'s and the high-born\'s; the day sign "Xochitl" alone both a man\'s and a woman\'s', () => {
    for (const pool of [EV.male, EV.female, HB.male, HB.female, P.DAY_NUMBERS, P.DAY_SIGNS]) expect(new Set(pool).size).toBe(pool.length);
    for (const n of [...EV.male, ...EV.female]) expect([...HB.male, ...HB.female], n).not.toContain(n);
    expect([...EV.male, ...HB.male].filter((n) => [...EV.female, ...HB.female].includes(n))).toEqual(['Xochitl']);
  });
  it('no authored name: everyone\'s is the count\'s entries that stay and the census\'s; the high-born\'s the chronicles\' lords and ladies', () => {
    for (const n of EV.male) expect(LISTS.maleNames.includes(n) || CENSUS_MEN.includes(n), n).toBe(true);
    for (const n of EV.female) expect(LISTS.femaleNames.includes(n) || CENSUS_WOMEN.includes(n), n).toBe(true);
    for (const n of CENSUS_MEN) expect(EV.male, n).toContain(n);
    for (const n of CENSUS_WOMEN) expect(EV.female, n).toContain(n);
    expect([...HB.male].sort()).toEqual(CHRONICLE_MEN.filter((n) => !LEAVE.includes(n)).sort());
    expect([...HB.female].sort()).toEqual([...CHRONICLE_WOMEN].sort());
  });
  it('the women\'s birth-order names are everyone\'s', () => {
    expect(P.NAHUA_BIRTH_ORDER.length).toBeGreaterThan(0);
    for (const n of P.NAHUA_BIRTH_ORDER) expect(EV.female, n).toContain(n);
  });
});

describe('what leaves stands in no pool, each with its cause (T-2 point 8 (c) and (f))', () => {
  it('the fourteen men\'s names and "Yaocihuatl" leave; each is listed with its cause', () => {
    for (const n of LEAVE) expect(ALL, n).not.toContain(n);
    expect(Object.keys(P.NAHUA_LEFT).sort()).toEqual([...LEAVE].sort());
    for (const n of LEAVE) expect(P.NAHUA_LEFT[/** @type {keyof typeof P.NAHUA_LEFT} */ (n)], n).toMatch(/\S/);
  });
  it('nothing the record marks stands in a pool; every name is one word', () => {
    for (const n of MARKED) expect(ALL, n).not.toContain(n);
    for (const n of P.MESOAMERICAN_HELD_OUT) expect(MARKED, n).toContain(n);
    for (const n of ALL) expect(n, n).toMatch(/^[A-Z][a-z]+$/);
  });
});

describe('the "-tzin" forms (T-2 point 8 (f))', () => {
  it('the declared forms are the research\'s own, each of a high-born name; "Tlacotzin" takes no second ending', () => {
    expect(P.TZIN.ending).toBe('tzin');
    expect(P.TZIN.declared).toEqual(DECLARED);
    for (const n of Object.keys(P.TZIN.declared)) expect([...HB.male, ...HB.female], n).toContain(n);
    expect(P.TZIN.asStored).toEqual(['Tlacotzin']);
  });
});

describe('the day name (N-19 point 8 (e); T-2 point 8 (g): as built)', () => {
  it('a day name is a number of one to thirteen and one of the twenty signs, in plain English; nothing invented', () => {
    expect(P.DAY_NUMBERS).toHaveLength(13);
    expect(P.DAY_SIGNS).toEqual(SIGNS);
    expect(P.MESOAMERICAN_POOLS.zapotec).toEqual({ dayNumbers: P.DAY_NUMBERS, daySigns: P.DAY_SIGNS });
  });
  it('nothing reads the pools: the only importer is this guard (the wiring is the row\'s second push)', () => {
    /** @param {string} dir @returns {string[]} */
    const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
    const readers = walk('src').filter((f) => /\.(m?js|jsx|ts|tsx)$/.test(f) && readFileSync(f, 'utf8').includes('nameFormPoolsMesoamerican'));
    expect(readers.filter((f) => !f.endsWith('nameFormPoolsMesoamerican.js'))).toEqual([]);
  });
});
