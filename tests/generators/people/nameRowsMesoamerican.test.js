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
import * as maker from '../../../src/generators/people/nameMaker.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { NAME_PART_DECLARATIONS } from '../../../src/data/people/nameForms.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { laterMentionWords } from '../../../src/data/people/personMention.js';
import { familyNameOf } from '../../../src/domain/voices/roots.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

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
/** THE WIRED ROWS' GROUNDS (NAMES WIRE 2, WIRE-STATE kind (iii)): a row the name pools wired stands on its row in the wire
 * file, shown to the owner before it was wired; read here as the ground list, never a looser check. */
const WIRE = new URL('../../../docs/chair/2026-12-21/twenty-fifth/name-pools/wire/', import.meta.url);
const wired = (/** @type {string} */ id) => readFileSync(new URL(`${id}.txt`, WIRE), 'utf8').split('\n').filter(Boolean);
const WIRED_EV = { male: wired('NAHUA_EVERYONE.male'), female: wired('NAHUA_EVERYONE.female') };
const WIRED_HB = { male: wired('NAHUA_HIGH_BORN.male'), female: wired('NAHUA_HIGH_BORN.female') };
const ALL = [...EV.male, ...EV.female, ...HB.male, ...HB.female];

describe('the Mesoamerican-inspired pools: everyone\'s and the high-born\'s (T-2 point 8 (b))', () => {
  // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): each count moves by exactly the
  // rows wired: everyone's 27 to 108 men and 16 to 64 women, the high-born's 26 to 104 men and 13 to 50 women.
  it('the ruled counts: everyone\'s 108 men and 64 women, the high-born\'s 104 men and 50 women; men 212, women 114', () => {
    expect([EV.male.length, EV.female.length, HB.male.length, HB.female.length]).toEqual([108, 64, 104, 50]);
  });
  it('each pool holds its own kind: no name twice; no name in both everyone\'s and the high-born\'s; the day sign "Xochitl" alone both a man\'s and a woman\'s', () => {
    for (const pool of [EV.male, EV.female, HB.male, HB.female, P.DAY_NUMBERS, P.DAY_SIGNS]) expect(new Set(pool).size).toBe(pool.length);
    for (const n of [...EV.male, ...EV.female]) expectAbsentWithAnchor([...HB.male, ...HB.female], n, HB.male[0]);
    expect([...EV.male, ...HB.male].filter((n) => [...EV.female, ...HB.female].includes(n))).toEqual(['Xochitl']);
  });
  it('no authored name: everyone\'s is the count\'s entries that stay and the census\'s; the high-born\'s the chronicles\' lords and ladies', () => {
    for (const n of EV.male) expect(LISTS.maleNames.includes(n) || CENSUS_MEN.includes(n) || WIRED_EV.male.includes(n), n).toBe(true);
    for (const n of EV.female) expect(LISTS.femaleNames.includes(n) || CENSUS_WOMEN.includes(n) || WIRED_EV.female.includes(n), n).toBe(true);
    for (const n of CENSUS_MEN) expect(EV.male, n).toContain(n);
    for (const n of CENSUS_WOMEN) expect(EV.female, n).toContain(n);
    expect([...HB.male].sort()).toEqual([...CHRONICLE_MEN.filter((n) => !LEAVE.includes(n)), ...WIRED_HB.male].sort());
    expect([...HB.female].sort()).toEqual([...CHRONICLE_WOMEN, ...WIRED_HB.female].sort());
  });
  it('the women\'s birth-order names are everyone\'s', () => {
    expect(P.NAHUA_BIRTH_ORDER.length).toBeGreaterThan(0);
    for (const n of P.NAHUA_BIRTH_ORDER) expect(EV.female, n).toContain(n);
  });
});

describe('what leaves stands in no pool, each with its cause (T-2 point 8 (c) and (f))', () => {
  it('the fourteen men\'s names and "Yaocihuatl" leave; each is listed with its cause', () => {
    for (const n of LEAVE) expectAbsentWithAnchor(ALL, n, EV.male[0]);
    expect(Object.keys(P.NAHUA_LEFT).sort()).toEqual([...LEAVE].sort());
    for (const n of LEAVE) expect(P.NAHUA_LEFT[/** @type {keyof typeof P.NAHUA_LEFT} */ (n)], n).toMatch(/\S/);
  });
  it('nothing the record marks stands in a pool; every name is one word', () => {
    for (const n of MARKED) expectAbsentWithAnchor(ALL, n, EV.male[0]);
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
  it('the row alone reads the pools: the only importer under src is the table of rows (the row\'s second push)', () => {
    /** @param {string} dir @returns {string[]} */
    const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
    const readers = walk('src').filter((f) => /\.(m?js|jsx|ts|tsx)$/.test(f) && readFileSync(f, 'utf8').includes('nameFormPoolsMesoamerican'));
    expect(readers.filter((f) => !f.endsWith('nameFormPoolsMesoamerican.js'))).toEqual([join('src', 'data', 'people', 'nameFormRows.js')]);
  });
});

/**
 * THE ROW WIRED (NAME FORMS D 3, the row's second push): THE GUARANTEE'S CASES. ONE BLOCK A TOWN, by the birth and nothing stored:
 * one in five the day-name block (every person "Six Deer"), four in five the Nahua-inspired block: ONE NAME and no family name, a
 * man's of everyone's pool and about one in twenty the numbered day name, a woman's of everyone's, seven in ten a birth-order name
 * first; "-tzin" on the lords, their kin and a quarter of the high, never the countryfolk; "the Younger" on a man, rarely. NO
 * WHOLE NAME TWICE IN A TOWN while a pool or a day name is free: everyone's used up, the next person takes the numbered day name,
 * a man or a woman (T-5 point 5 (a)); a namesake only when both are used up. A LATER MENTION IS THE WHOLE NAME (N-19 point 8 (i)).
 */
const ROW = NAME_FORM_ROWS.mesoamerican;
/** A birth of each block: the first seeds whose block the maker reads as the Nahua-inspired and as the day name. */
const BIRTHS = Array.from({ length: 400 }, (_, i) => `meso-seed-${i}`);
const dayBirths = () => BIRTHS.filter((b) => maker.mesoamericanBlockOf(b) === 'day');
const nahuaBirths = () => BIRTHS.filter((b) => maker.mesoamericanBlockOf(b) === 'nahua');
const make = (/** @type {Record<string, any>} */ over) => maker.makeName({ culture: 'mesoamerican', gender: 'male', given: 'Xochitl', second: 'Coatl', value: 0.5, id: 'npc_x', tier: 'town', birth: 'meso-seed-n', ...over });
const many = (/** @type {number} */ n, /** @type {(i: number) => Record<string, any>} */ over) => Array.from({ length: n }, (_, i) => make({ id: `m${i}`, value: (i * 7919) % 10007 / 10007, ...over(i) }));
const STANDINGS = /** @type {Array<[string, Record<string, any>]>} */ ([
  ['country', { tier: 'thorp' }], ['country', { tier: 'town', title: 'the miller' }], ['middling', { tier: 'city', title: 'the guild master' }],
  ['high', { tier: 'city', title: 'the castellan' }], ['servant', { houseKey: "Lord's reeve" }], ['noble', { houseKey: 'Noble governor' }],
  ['sovereign', { houseKey: 'Royal seat' }],
]);
const DAY = new RegExp(`^(${P.DAY_NUMBERS.join('|')}) (${P.DAY_SIGNS.join('|')})$`);
/** NAMES 5: the Nahua-inspired block's day name in Nahuatl, the number of one word or more, then the sign ("Matlactli Once Calli"). */
const NDAY = new RegExp(`^(${P.NAHUA_DAY_NUMBERS.join('|')}) (${P.NAHUA_DAY_SIGNS.join('|')})$`);
/** "-tzin" by the measure's rule, or the form the chronicles write (T-2 point 8 (f)), written here and not read from the maker. */
const tzin = (/** @type {string} */ g) => (DECLARED[/** @type {keyof typeof DECLARED} */ (g)] || (g === 'Tlacotzin' ? g : `${g.replace(/(tli|tl|li)$/, '')}tzin`));
const LORDS = { male: [...HB.male, ...EV.male].map(tzin), female: [...HB.female, ...EV.female].map(tzin) };
const bare = (/** @type {string} */ name) => name.replace(/ the Younger$/, '');
/** A town of `n` people of one sex and standing, each named against the names drawn before (the forms' re-pick). */
function town(/** @type {number} */ n, /** @type {Record<string, any>} */ over) {
  const ledger = maker.townNameLedger();
  return Array.from({ length: n }, (_, i) => {
    const { name, form } = make({ id: `t${i}`, value: (i * 7919) % 10007 / 10007, takenNames: ledger.takenNames, takenGivens: ledger.takenGivens, ...over });
    ledger.add(name);
    return { name, form };
  });
}

describe('the Mesoamerican-inspired row, wired: the guarantee', () => {
  it('the row stands in the table and reads the pools; it holds no seat and no place', () => {
    expect(ROW).toBeTruthy();
    expect(ROW.pools.nahua).toBe(P.MESOAMERICAN_POOLS.nahua);
    expect(maker.formedCompounds(ROW.pools, 'seat')).toEqual([]);
    expect(maker.formedCompounds(ROW.pools, 'origin')).toEqual([]);
  });
  it('one block a town, by the birth and nothing stored: one in five the day-name block, four in five the Nahua-inspired; no birth, the Nahua-inspired', () => {
    const share = dayBirths().length / BIRTHS.length;
    expect(share).toBeGreaterThan(0.15);
    expect(share).toBeLessThan(0.25);
    expect(maker.mesoamericanBlockOf(null)).toBe('nahua');
    expect(maker.mesoamericanBlockOf('meso-seed-7')).toBe(maker.mesoamericanBlockOf('meso-seed-7'));
  });
  it('the day-name block: every person a number word and a day sign, lord or labourer, man or woman', () => {
    for (const birth of dayBirths().slice(0, 5)) {
      for (const [, over] of STANDINGS) {
        for (const sex of ['male', 'female']) for (const { name, form } of many(60, () => ({ gender: sex, birth, ...over }))) { expect(name, name).toMatch(DAY); expect(form).toBe('day'); }
      }
    }
  });
  it('the Nahua-inspired block: one name and no family name; a man of everyone\'s, about one in twenty the numbered day name; never a high-born name alone', () => {
    const birth = nahuaBirths()[0];
    for (const [standing, over] of STANDINGS) {
      if (['noble', 'sovereign', 'high'].includes(standing)) continue;
      const men = many(2000, () => ({ birth, ...over }));
      for (const { name, form } of men) {
        if (form === 'day') expect(name, name).toMatch(NDAY);
        else { expect(form, name).toBe('alone'); expect(EV.male, name).toContain(bare(name)); }
      }
      const day = men.filter((x) => x.form === 'day').length / men.length;
      expect(day, standing).toBeGreaterThan(0.03);
      expect(day, standing).toBeLessThan(0.075);
      for (const { name, form } of many(2000, () => ({ birth, gender: 'female', ...over }))) { expect(form, name).toBe('alone'); expect(EV.female, name).toContain(name); }
    }
  });
  it('a woman\'s birth-order name first, seven in ten of the draw', () => {
    const women = many(4000, () => ({ birth: nahuaBirths()[0], gender: 'female', tier: 'city', title: 'the guild master' }));
    const share = women.filter((x) => P.NAHUA_BIRTH_ORDER.includes(x.name)).length / women.length;
    expect(share).toBeGreaterThan(0.64);
    expect(share).toBeLessThan(0.76);
  });
  it('"-tzin" on the lords and their kin, of the high-born\'s or everyone\'s, as the chronicles write it; a quarter of the high; never the countryfolk or the middling', () => {
    const birth = nahuaBirths()[0];
    for (const over of [{ houseKey: 'Noble governor' }, { houseKey: 'Royal seat' }, { houseKey: 'Noble governor', noblePower: 'the Tlatoani' }]) {
      for (const sex of /** @type {Array<'male' | 'female'>} */ (['male', 'female'])) {
        for (const { name, form } of many(500, () => ({ birth, gender: sex, ...over }))) { expect(form, name).toBe('lord'); expect(LORDS[sex], name).toContain(bare(name)); expect(bare(name), name).toMatch(/tzin$/); }
      }
    }
    expect(LORDS.male).toContain('Maxixcatzin');
    expect(LORDS.male).toContain('Tlacotzin');
    expect(LORDS.male).toContain('Tochtzin');
    const high = many(4000, () => ({ birth, tier: 'city', title: 'the castellan' }));
    const lords = high.filter((x) => x.form === 'lord').length / high.length;
    expect(lords).toBeGreaterThan(0.2);
    expect(lords).toBeLessThan(0.3);
    for (const [standing, over] of STANDINGS) {
      if (['noble', 'sovereign', 'high'].includes(standing)) continue;
      for (const sex of ['male', 'female']) for (const { name, form } of many(500, () => ({ birth, gender: sex, ...over }))) {
        expect(form, name).not.toBe('lord');
        expect(name, name).toMatch(/\S/);
        expect(name, name).not.toMatch(/tzin\b/); // anchored: the same name is found to hold words on the line above
      }
    }
  });
  it('"the Younger" on no one: no form of the age found (NAMES 5; ROWS-1 (iii), the chair\'s ruling 6); never a woman, never a day name', () => {
    const birth = nahuaBirths()[0];
    const younger = (/** @type {Array<{ name: string }>} */ xs) => xs.filter((x) => x.name.endsWith(' the Younger')).length / xs.length;
    const lords = younger(many(4000, () => ({ birth, houseKey: 'Noble governor' })));
    expect(lords).toBe(0);
    const middling = younger(many(8000, () => ({ birth, tier: 'city', title: 'the guild master' })));
    expect(middling).toBe(0);
    for (const [, over] of STANDINGS) for (const { name } of many(500, () => ({ birth, gender: 'female', ...over }))) {
      expect(name, name).toMatch(/\S/);
      expect(name, name).not.toMatch(/the Younger/); // anchored: the same name is found to hold words on the line above
    }
    for (const { name, form } of many(2000, () => ({ birth, tier: 'city' }))) if (form === 'day') expect(name, name).toMatch(NDAY);
  });
  it('a pool used up (T-2 point 8 (e), T-5 point 5 (a)): no whole name twice while a pool or a day name is free; then the numbered day name, a man\'s or a woman\'s; a namesake only when both are used up', () => {
    const birth = nahuaBirths()[0];
    for (const sex of /** @type {Array<'male' | 'female'>} */ (['male', 'female'])) {
      const pool = EV[sex].length;
      const people = town(pool + 260 + 20, { birth, gender: sex, tier: 'metropolis', title: 'the guild master' });
      const names = people.map((x) => bare(x.name));
      expect(new Set(names.slice(0, pool + 260)).size, sex).toBe(pool + 260);
      expect(new Set(names.filter((n) => !NDAY.test(n))), sex).toEqual(new Set(EV[sex]));
      const firstDay = people.findIndex((x) => x.form === 'day' && sex === 'female');
      if (sex === 'female') expect(firstDay).toBe(pool); // a woman takes the day name only when everyone's is used up
      expect(names.slice(pool + 260).every((n) => names.slice(0, pool + 260).includes(n)), sex).toBe(true);
    }
    const day = town(280, { birth: dayBirths()[0], tier: 'metropolis' }).map((x) => x.name);
    expect(new Set(day.slice(0, 260)).size).toBe(260);
  });
  it('a later mention is the whole name, for one name alone and for a day name; the family\'s reader reads no family in either block', () => {
    for (const birth of [nahuaBirths()[0], dayBirths()[0]]) {
      for (const [, over] of STANDINGS) {
        for (const sex of ['male', 'female']) {
          for (const { name } of many(300, () => ({ birth, gender: sex, ...over }))) {
            const parts = readNameParts(name);
            expect(parts.given, name).toBe(bare(name));
            expect(parts.second, name).toBe(null);
            expect(laterMentionWords(name), name).toEqual([]);
            expect(familyNameOf(name), name).toBe('');
          }
        }
      }
    }
    expect(readNameParts('Six Deer')).toMatchObject({ given: 'Six Deer', second: null, later: [] });
    expect(readNameParts('Tochtli the Younger')).toMatchObject({ given: 'Tochtli', second: null, mark: 'the Younger', later: [] });
    expect(familyNameOf('Thirteen Flower')).toBe('');
  });
  it('the reader\'s day names are the pools\' own: the numbers and the signs declared as data', () => {
    expect(NAME_PART_DECLARATIONS.mesoamerican?.dayNames).toEqual({ numbers: [...P.NAHUA_DAY_NUMBERS, ...P.DAY_NUMBERS], signs: [...P.NAHUA_DAY_SIGNS, ...P.DAY_SIGNS] });
  });
});
