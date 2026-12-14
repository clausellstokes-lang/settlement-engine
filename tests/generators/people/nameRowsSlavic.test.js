/**
 * THE SLAVIC-INSPIRED ROW (NAME FORMS B 2), ITS POOLS AS DATA (`src/data/people/nameFormPoolsSlavic.js`): the given names the row's
 * own by block, what the record holds out staying out (N-28 point 3 (n), the peoples' count's marks, the second reading); THE
 * ENDINGS, A RULE WITH A TABLE BESIDE IT, one row for every man's given name of the East block (N-28 point 3 (f)); the woman's
 * form of each; the houses' and the trades' pools as ruled (N-28 point 3 (b), (c), (g)). The row that reads the pools, and the
 * guarantee's cases on it, are the next commit's.
 */
import { describe, expect, it } from 'vitest';
import {
  SLAVIC_ENDINGS, SLAVIC_FOUNDER_HOUSES, SLAVIC_NICKNAMES, SLAVIC_POOLS, SLAVIC_SEAT_ENDINGS, SLAVIC_SEAT_PREFIXES, SLAVIC_SOUTH_FATHERS,
  SLAVIC_TRADE_OF, SLAVIC_TRADE_SONS,
} from '../../../src/data/people/nameFormPoolsSlavic.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';

/** The ruling's and the record's words, written here and not read from the data. */
const RUS_SECOND_READING = {
  male: ['Igor', 'Rurik', 'Askold', 'Dir', 'Sviatopolk', 'Iziaslav', 'Yaropolk', 'Mstislav', 'Davyd', 'Rogvolod', 'Dobrynya', 'Putyata',
    'Vyshata', 'Yan', 'Ostromir', 'Nestor', 'Tverdislav', 'Miroshka', 'Volodar', 'Vasilko', 'Ratibor', 'Sveneld', 'Onfim', 'Zavid', 'Yakun'],
  female: ['Rogneda', 'Predslava', 'Malusha', 'Malfrida', 'Lyubava', 'Gostyata', 'Milusha', 'Marena', 'Ulita', 'Maria', 'Evdokia', 'Melania',
    'Evfimia', 'Evfrosinia', 'Evpraksia', 'Verkhuslava', 'Khristina', 'Fevronia', 'Feodosia', 'Agafia', 'Pelageia', 'Akulina'],
};
/** the convention's spellings of the list's entries (the second reading's "-ia"), and the one name twice */
const SPELLED = { Ksenia: 'Kseniya', Ulyana: 'Uljana' };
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
      for (const g of HELD_OUT) expect([...east.givens[sex], ...south.givens[sex]], g).not.toContain(g);
      expect(SLAVIC_POOLS.givens[sex]).toEqual([...east.givens[sex], ...south.givens[sex]]);
      const all = SLAVIC_POOLS.givens[sex];
      expect(new Set(all).size, `${sex}: one name once`).toBe(all.length);
      for (const g of all) expect(g, 'no given name of two words').not.toMatch(/\s/);
    }
    expect(east.givens.female).not.toContain('Kseniya');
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
    expect(SLAVIC_FOUNDER_HOUSES).not.toContain('Morozov'); expect(SLAVIC_FOUNDER_HOUSES).not.toContain('Orlov');
    for (const n of SLAVIC_TRADE_SONS) expect(n).toMatch(/(?:ov|ev)$/);
    for (const n of SLAVIC_SOUTH_FATHERS) expect(n).toMatch(/ić$/);
    for (const p of SLAVIC_SEAT_PREFIXES) for (const e of SLAVIC_SEAT_ENDINGS) {
      expect(`${p}${e}`).toMatch(/sky$/);
      expect(p.toLowerCase().includes(e.replace(/sky$/, '').slice(0, 3))).toBe(false);
    }
    const every = [...SLAVIC_NICKNAMES, ...SLAVIC_FOUNDER_HOUSES, ...SLAVIC_TRADE_SONS, ...SLAVIC_SOUTH_FATHERS];
    for (const n of NOT_A_POOL_NAME) expect(every, n).not.toContain(n);
  });

  it('the card\'s own trade a byname in plain English, "the X", and "the Butcher" never', () => {
    for (const word of Object.values(SLAVIC_TRADE_OF)) expect(word).toMatch(/^the \p{Lu}\p{Ll}+$/u);
    expect(Object.values(SLAVIC_TRADE_OF)).not.toContain('the Butcher');
  });
});
