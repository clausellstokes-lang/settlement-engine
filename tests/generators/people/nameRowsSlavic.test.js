/**
 * THE SLAVIC-INSPIRED ROW (NAME FORMS B 2), ITS POOLS AS DATA (`src/data/people/nameFormPoolsSlavic.js`): the given names the row's
 * own by block, what the record holds out staying out (N-28 point 3 (n), the peoples' count's marks, the second reading); THE
 * ENDINGS, A RULE WITH A TABLE BESIDE IT, one row for every man's given name of the East block (N-28 point 3 (f)); the woman's
 * form of each; the houses' and the trades' pools as ruled (N-28 point 3 (b), (c), (g)). THE GUARANTEE on the row the maker reads
 * (start file 6's unit 5 in this culture's form): one block a town; a woman's second part the woman's form; some bear one name
 * alone; a name that implies nobility only with a noble house or the ruler; a house's name borne by the house alone; every name
 * read back through the one reader of a name's parts and the family's reader.
 */
import { describe, expect, it } from 'vitest';
import {
  SLAVIC_ENDINGS, SLAVIC_FOUNDER_HOUSES, SLAVIC_NICKNAMES, SLAVIC_POOLS, SLAVIC_SEAT_ENDINGS, SLAVIC_SEAT_PREFIXES, SLAVIC_SOUTH_FATHERS,
  SLAVIC_TRADE_OF, SLAVIC_TRADE_SONS,
} from '../../../src/data/people/nameFormPoolsSlavic.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import * as maker from '../../../src/generators/people/nameMaker.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { familyNameOf } from '../../../src/domain/voices/roots.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

/** The ruling's and the record's words, written here and not read from the data. */
const RUS_SECOND_READING = {
  male: ['Igor', 'Rurik', 'Askold', 'Dir', 'Sviatopolk', 'Iziaslav', 'Yaropolk', 'Mstislav', 'Davyd', 'Rogvolod', 'Dobrynya', 'Putyata',
    'Vyshata', 'Yan', 'Ostromir', 'Nestor', 'Tverdislav', 'Miroshka', 'Volodar', 'Vasilko', 'Ratibor', 'Sveneld', 'Onfim', 'Zavid', 'Yakun'],
  female: ['Rogneda', 'Predslava', 'Malusha', 'Malfrida', 'Lyubava', 'Gostyata', 'Milusha', 'Marena', 'Ulita', 'Maria', 'Evdokia', 'Melania',
    'Evfimia', 'Evfrosinia', 'Evpraksia', 'Verkhuslava', 'Khristina', 'Fevronia', 'Feodosia', 'Agafia', 'Pelageia', 'Akulina'],
};
/** the convention's spellings of the list's entries (the second reading's "-ia"), and the one name twice */
const SPELLED = { Ksenia: 'Kseniya', Ulyana: 'Uljana', 'Božidar': 'Bozhidar' }; // R92: the South block writes its own man's name in Serbian; the shared list keeps the Bulgarian one
/** held out by the record: the West Slavs, another age's, another culture's, a faith's, an invention, the pair's twin */
const HELD_OUT = ['Wojciech', 'Vaclav', 'Kamil', 'Boleslav', 'Stanislav', 'Klara', 'Agata', 'Marta', 'Timur', 'Guido', 'Xeno', 'Jordanka',
  'Ezechiel', 'Zorya', 'Darya', 'Gordana', 'Biljana', 'Zhanna', 'Natasha', 'Svetlana', 'Viktor', 'Ruslan', 'Dobrodeia', 'Vasilisa', 'Paraskeva'];
const NOT_A_POOL_NAME = ['Romanov', 'Vinogradov', 'Kovalyov', 'Zhukova', 'Horvat', 'Hadžić', 'Kozhevnikov', 'Tkachev'];

describe('the Slavic-inspired row\'s pools: the given names, by block', () => {
  it('every given name is the list\'s own of its block or the second reading\'s, and the held-out never', () => {
    const list = NAMING_DATA.slavic;
    const { east, south } = SLAVIC_POOLS.blocks;
    for (const sex of /** @type {const} */ (['male', 'female'])) {
      const listed = new Set(sex === 'male' ? list.maleNames : list.femaleNames);
      for (const g of [...east.givens[sex], ...south.givens[sex]]) {
        const fromList = listed.has(g) || listed.has(/** @type {Record<string, string>} */ (SPELLED)[g]);
        expect(fromList || RUS_SECOND_READING[sex].includes(g), `${sex}: ${g}`).toBe(true);
      }
      for (const g of RUS_SECOND_READING[sex]) expect(east.givens[sex], g).toContain(g);
      for (const g of HELD_OUT) expect([...east.givens[sex], ...south.givens[sex]], g).not.toContain(g); // anchored: the same list is held equal to the row's own givens on the line below
      expect(SLAVIC_POOLS.givens[sex]).toEqual([...east.givens[sex], ...south.givens[sex]]);
      const all = SLAVIC_POOLS.givens[sex];
      expect(new Set(all).size, `${sex}: one name once`).toBe(all.length);
      for (const g of all) {
        expect(g).toMatch(/^\p{Lu}/u);
        expect(g, 'no given name of two words').not.toMatch(/\s/); // anchored: the same name is found to be a capitalised name on the line above
      }
    }
    expect(east.givens.female).not.toContain('Kseniya'); // anchored: the same list is found to hold "Daria" on the line below
    expect(east.givens.female).toContain('Daria');
  });
});

describe('the endings: a rule with a table beside it (N-28 point 3 (f))', () => {
  it('one row for every man\'s given name of the East block, and none of another', () => {
    expect(SLAVIC_ENDINGS.map(([g]) => g)).toEqual([...SLAVIC_POOLS.blocks.east.givens.male]);
  });

  it('each row the rule\'s, or one of the table\'s own readings by name', () => {
    const READINGS = {
      Lev: ['Lvov', 'Lvovich', 'Lvova', 'Lvovna'], Pavel: ['Pavlov', 'Pavlovich', 'Pavlova', 'Pavlovna'],
      Igor: ['Igorev', 'Igorevich', 'Igoreva', 'Igorevna'], Volodar: ['Volodarev', 'Volodarevich', 'Volodareva', 'Volodarevna'],
      Dimitri: ['Dmitriev', 'Dmitrievich', 'Dmitrieva', 'Dmitrievna'], Aleksander: ['Aleksandrov', 'Aleksandrovich', 'Aleksandrova', 'Aleksandrovna'],
      Nikolai: ['Nikolayev', 'Nikolayevich', 'Nikolayeva', 'Nikolayevna'], Ilya: ['Ilyin', 'Ilyich', 'Ilyina', 'Ilyinichna'],
      Miroshka: ['Miroshkin', 'Miroshkinich', 'Miroshkina', 'Miroshkinichna'], Dobrynya: ['Dobrynin', 'Dobrynich', 'Dobrynina', 'Dobrynichna'],
    };
    const rule = (/** @type {string} */ g) => {
      if (/(?:ei|i|y)$/.test(g)) { const s = `${g.replace(/(?:i|y)$/, '')}yev`; return [s, `${s}ich`, `${s}a`, `${s}na`]; }
      if (/a$/.test(g)) { const b = g.slice(0, -1); return [`${b}in`, `${b}ich`, `${b}ina`, `${b}ichna`]; }
      const s = `${g.replace(/o$/, '')}ov`; return [s, `${s}ich`, `${s}a`, `${s}na`];
    };
    for (const [g, ...forms] of SLAVIC_ENDINGS) expect(forms, g).toEqual(/** @type {Record<string, string[]>} */ (READINGS)[g] || rule(g));
    expect(SLAVIC_ENDINGS.find(([g]) => g === 'Vasili')).toEqual(['Vasili', 'Vasilyev', 'Vasilyevich', 'Vasilyeva', 'Vasilyevna']);
    expect(SLAVIC_ENDINGS.find(([g]) => g === 'Ivan')).toEqual(['Ivan', 'Ivanov', 'Ivanovich', 'Ivanova', 'Ivanovna']);
  });

  it('the short form ends "-ov", "-ev" or "-in", the full "-ovich", "-evich" or "-ich", and the woman\'s of each', () => {
    for (const [g, short, full, woman, womanFull] of SLAVIC_ENDINGS) {
      expect(short, g).toMatch(/(?:ov|ev|in)$/);
      expect(full, g).toMatch(/(?:ovich|evich|ich)$/);
      expect(woman, g).toBe(`${short}a`);
      expect(womanFull, g).toMatch(/(?:ovna|evna|ichna)$/);
    }
  });
});

describe('the second parts\' pools (N-28 point 3 (b), (c), (g), (i))', () => {
  it('the nicknames, the founders\' houses, the trades\' sons, the princely houses and the South block\'s "-ić", as ruled', () => {
    for (const n of SLAVIC_NICKNAMES) expect(n).toMatch(/(?:ov|ev|in)$/);
    for (const n of SLAVIC_FOUNDER_HOUSES) expect(SLAVIC_NICKNAMES).toContain(n);
    expectAbsentWithAnchor(SLAVIC_FOUNDER_HOUSES, 'Morozov', SLAVIC_FOUNDER_HOUSES[0]); expectAbsentWithAnchor(SLAVIC_FOUNDER_HOUSES, 'Orlov', SLAVIC_FOUNDER_HOUSES[0]);
    for (const n of SLAVIC_TRADE_SONS) expect(n).toMatch(/(?:ov|ev)$/);
    for (const n of SLAVIC_SOUTH_FATHERS) expect(n).toMatch(/ić$/);
    for (const p of SLAVIC_SEAT_PREFIXES) for (const e of SLAVIC_SEAT_ENDINGS) {
      expect(`${p}${e}`).toMatch(/sky$/);
      expect(p.toLowerCase().includes(e.replace(/sky$/, '').slice(0, 3))).toBe(false);
    }
    const every = [...SLAVIC_NICKNAMES, ...SLAVIC_FOUNDER_HOUSES, ...SLAVIC_TRADE_SONS, ...SLAVIC_SOUTH_FATHERS];
    for (const n of NOT_A_POOL_NAME) expectAbsentWithAnchor(every, n, SLAVIC_NICKNAMES[0]);
  });

  it('the card\'s own trade a byname in plain English, "the X", and "the Butcher" never', () => {
    for (const word of Object.values(SLAVIC_TRADE_OF)) expect(word).toMatch(/^the \p{Lu}\p{Ll}+$/u);
    expectAbsentWithAnchor(Object.values(SLAVIC_TRADE_OF), 'the Butcher', Object.values(SLAVIC_TRADE_OF)[0]);
  });
});

/** THE GUARANTEE (NAME FORMS B 2, the row wired): the maker on the product's table. */
const make = (/** @type {Record<string, any>} */ over) => maker.makeName({ culture: 'slavic', gender: 'male', given: 'Ivan', second: 'Today', value: 0.5, id: 'npc_x', tier: 'town', birth: 'b0', ...over });
const value = (/** @type {number} */ i) => ((i * 7919) % 10007) / 10007;
/** births whose block the row reads as each block's (found once, by the row's own key) */
const birthOf = (/** @type {'east' | 'south'} */ block) => {
  for (let i = 0; i < 400; i += 1) {
    const b = `birth-${i}`;
    const given = readNameParts(make({ birth: b, id: 'probe', title: 'the guild master' }).name).given;
    if (SLAVIC_POOLS.blocks[block].givens.male.includes(given) && !SLAVIC_POOLS.blocks[block === 'east' ? 'south' : 'east'].givens.male.includes(given)) return b;
  }
  throw new Error(`no ${block} birth`);
};
const MAN_FORM = /(?:ov|ev|in|sky|ovich|evich|ich)$/;
const WOMAN_FORM = /(?:ova|eva|ina|skaya|ovna|evna|ichna)$/;

describe('the Slavic-inspired row: the guarantee', () => {
  it('one block a town, by the birth: every card of one birth draws its given names from one block, the East about three in four', () => {
    let east = 0;
    for (let b = 0; b < 400; b += 1) {
      const blocks = new Set();
      for (let i = 0; i < 12; i += 1) {
        const { name } = make({ birth: `town-${b}`, id: `c${i}`, value: value(i + b), gender: i % 2 ? 'female' : 'male', title: 'the guild master' });
        const given = readNameParts(name).given;
        const sex = i % 2 ? 'female' : 'male';
        blocks.add(SLAVIC_POOLS.blocks.east.givens[sex].includes(given) ? 'east' : SLAVIC_POOLS.blocks.south.givens[sex].includes(given) ? 'south' : 'none');
      }
      expect(blocks.size, `town-${b}`).toBe(1);
      expect(blocks.has('none')).toBe(false);
      if (blocks.has('east')) east += 1;
    }
    expect(east / 400).toBeGreaterThan(0.65); expect(east / 400).toBeLessThan(0.85);
  });

  it('a woman\'s second part takes the woman\'s form, and a man\'s the man\'s: the table\'s, "-skaya", "-ovna", the South\'s "daughter of"', () => {
    const E = birthOf('east'); const S = birthOf('south');
    const seen = new Set();
    for (let i = 0; i < 3000; i += 1) {
      const title = ['the miller', 'the guild master', 'the abbot', 'the potter'][i % 4];
      const over = { id: `p${i}`, value: value(i), title, tier: i % 3 ? 'town' : 'city' };
      const w = make({ ...over, birth: E, gender: 'female' });
      const m = make({ ...over, birth: E });
      const wp = readNameParts(w.name); const mp = readNameParts(m.name);
      if (wp.second && wp.particle !== 'the') { expect(wp.second, w.name).toMatch(WOMAN_FORM); seen.add(`east-woman-${w.form}`); }
      if (mp.second && mp.particle !== 'the') { expect(mp.second, m.name).toMatch(MAN_FORM); expect(mp.second, m.name).not.toMatch(WOMAN_FORM); } // anchored: the same second part is found in the man's form on this line
      const sw = make({ ...over, birth: S, gender: 'female' });
      const sp = readNameParts(sw.name);
      if (sw.form === 'father') { expect(sp.particle, sw.name).toBe('daughter of'); expect(SLAVIC_POOLS.blocks.south.givens.male).toContain(sp.second); seen.add('south-daughter'); }
      const sm = make({ ...over, birth: S });
      if (sm.form === 'father') { expect(readNameParts(sm.name).second, sm.name).toMatch(/ić$/); seen.add('south-father'); }
    }
    for (let i = 0; i < 200; i += 1) {
      const queen = make({ id: `q${i}`, value: value(i), birth: E, gender: 'female', houseKey: 'Royal seat', title: 'the monarch' });
      expect(readNameParts(queen.name).second, queen.name).toMatch(/(?:ovna|evna|ichna)$/);
      const lady = make({ id: `l${i}`, value: value(i), birth: E, gender: 'female', houseKey: 'Noble governor', title: 'the governor', noblePower: 'Noble Governorship', seat: 'Novodvorsky' });
      expect(lady.name, lady.name).toMatch(/ Novodvorskaya( |$)/);
    }
    expect([...seen]).toEqual(expect.arrayContaining(['east-woman-father', 'east-woman-nickname', 'east-woman-house', 'south-daughter', 'south-father']));
  });

  it('some bear one name alone: the East block one in ten, the South by the tier\'s share, the countryfolk alone', () => {
    const share = (/** @type {string} */ birth, /** @type {string} */ tier, title = 'the potter') => {
      let alone = 0;
      for (let i = 0; i < 6000; i += 1) if (make({ id: `a${i}`, value: value(i), birth, tier, title }).form === 'alone') alone += 1;
      return alone / 6000;
    };
    const E = birthOf('east'); const S = birthOf('south');
    expect(share(E, 'thorp')).toBeGreaterThan(0.05); expect(share(E, 'thorp')).toBeLessThan(0.12);
    expect(share(S, 'thorp')).toBeGreaterThan(0.35);
    expect(share(E, 'town', 'the guild master')).toBe(0);
  });

  it('a name that implies nobility ("-sky", the full father\'s name) stands with a noble house or the ruler alone, a quarter of the high', () => {
    const E = birthOf('east');
    let high = 0; let highNoble = 0; let seconds = 0;
    for (let i = 0; i < 4000; i += 1) {
      for (const title of ['the miller', 'the guild master', 'the potter', 'the smith']) {
        const second = readNameParts(make({ id: `n${i}`, value: value(i), birth: E, title, tier: ['thorp', 'village', 'town', 'city'][i % 4] }).name).second || '';
        if (second) seconds += 1;
        expect(second).not.toMatch(/(?:sky|skaya|ovich|evich|ovna|evna)$/); // anchored: the count after the walk shows second parts were read and held
      }
      const abbot = make({ id: `h${i}`, value: value(i), birth: E, title: 'the abbot', tier: 'city' });
      high += 1; if (abbot.form === 'house') highNoble += 1;
    }
    expect(highNoble / high).toBeGreaterThan(0.18); expect(highNoble / high).toBeLessThan(0.32);
    expect(seconds, 'NOT VACUOUS: second parts were read').toBeGreaterThan(0);
  });

  it('a noble house\'s name is borne in its town by the house alone; the seats one per power, princely "-sky" or a founder\'s, one in two', () => {
    const E = birthOf('east');
    const kinds = { sky: 0, founder: 0 };
    for (let b = 0; b < 300; b += 1) {
      const seats = maker.seatsFor('slavic', ['Noble Governorship', 'Feudal Stewardship'], undefined, new Set(), `seat-${b}`);
      const [first, second] = [...seats.values()];
      expect(first).not.toBe(second);
      for (const seat of seats.values()) if (/sky$/.test(seat)) kinds.sky += 1; else if (SLAVIC_FOUNDER_HOUSES.includes(seat)) kinds.founder += 1; else expect(seat).toMatch(/ić$/);
    }
    expect(kinds.sky / (kinds.sky + kinds.founder)).toBeGreaterThan(0.35); expect(kinds.sky / (kinds.sky + kinds.founder)).toBeLessThan(0.65);
    const held = new Set(SLAVIC_FOUNDER_HOUSES);
    for (let i = 0; i < 3000; i += 1) {
      const { name, form } = make({ id: `f${i}`, value: value(i), birth: E, title: 'the guild master', heldSeats: held });
      if (form === 'nickname') expect(held.has(String(readNameParts(name).second)), name).toBe(false);
    }
  });

  it('every name reads back: the given name the block\'s own, the family by the family\'s reader, a later mention never a particle', () => {
    for (const block of /** @type {const} */ (['east', 'south'])) {
      const B = birthOf(block);
      for (let i = 0; i < 3000; i += 1) {
        const gender = i % 2 ? 'female' : 'male';
        const { name, form } = make({ id: `r${i}`, value: value(i), birth: B, gender, title: ['the smith', 'the guild master', 'the potter'][i % 3], tier: ['thorp', 'town', 'city'][i % 3] });
        const parts = readNameParts(name);
        expect(SLAVIC_POOLS.blocks[block].givens[gender], name).toContain(parts.given);
        expect(name.startsWith(`${parts.given} `) || name === parts.given).toBe(true);
        if (form === 'alone') { expect(parts.second).toBeNull(); expect(familyNameOf(name)).toBe(''); }
        if (form === 'tradeOwn') { expect(parts.reads).toBe('byname'); expect(familyNameOf(name)).toBe(''); }
        if (form === 'father' && parts.particle === 'daughter of') expect(parts.later).toEqual([parts.given]);
        if (['father', 'nickname', 'tradeInherited', 'house', 'ruler'].includes(String(form)) && !parts.particle) {
          expect(familyNameOf(name), name).toBe(parts.second);
          expect(parts.later, name).toEqual([parts.second, parts.given]);
        }
      }
    }
  });
});
