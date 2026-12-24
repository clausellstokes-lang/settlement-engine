/**
 * THE MAKER OF A PERSON'S NAME (NAME FORMS BUILD 2, unit 4a): read on a HANDED table, so that no birth of the product moves.
 * A culture with no row is today's name byte for byte; the forms' shares follow the row's weights by standing and tier; the
 * house's form, the sovereign's and the one name alone go only where they are ruled; no man's form on a woman; the one name
 * alone keeps its guard and its condition; no whole name twice in a town; each power its own seat; the name reads back.
 */
import { describe, expect, it } from 'vitest';
import { makeName, seatsFor, standingOf, townNamesOf, withWomansEnding } from '../../../src/generators/people/nameMaker.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';

const FORMS = {
  alone: { kind: 'alone', kin: 'none', later: 'whole', before: false },
  tradeOwn: { kind: 'tradeOwn', kin: 'stem', later: 'second', before: false, woman: 'in' },
  tradeInherited: { kind: 'tradeInherited', kin: 'stem', later: 'second', before: false, woman: 'in' },
  father: { kind: 'father', kin: 'none', later: 'second', before: false },
  origin: { kind: 'origin', kin: 'stem', later: 'second', before: false, woman: 'in' },
  dwelling: { kind: 'dwelling', kin: 'second', later: 'second', before: false },
  nickname: { kind: 'nickname', kin: 'stem', later: 'second', before: false, woman: 'in' },
  house: { kind: 'house', kin: 'house', later: 'house', before: false },
  sovereign: { kind: 'sovereign', kin: 'none', later: 'whole', before: false },
  office: { kind: 'office', kin: 'stem', later: 'second', before: false, woman: 'in' },
};
const ROW = {
  forms: FORMS,
  standings: {
    sovereign: { sovereign: 1 },
    noble: { house: 1 },
    servant: { house: 25, office: 75 },
    high: { mix: 'middling', house: 0.25, houseTiers: ['city', 'metropolis'] },
    bishop: { mix: 'middling', house: 0.75 },
    middling: { tradeOwn: 15, tradeInherited: 30, father: 15, origin: 15, dwelling: 10, nickname: 15 },
    country: { tradeOwn: 30, father: 30, dwelling: 20, nickname: 20 },
  },
  alone: { thorp: 1 / 2, hamlet: 1 / 2, village: 1 / 3, town: 1 / 10, city: 1 / 20, metropolis: 1 / 20 },
  womanEnding: 0.3,
  marks: [{ mark: 'the Younger', share: 1 / 20, standings: ['middling', 'noble'], sex: 'male' }, { mark: 'the Elder', share: 1 / 50, standings: ['middling', 'noble'], sex: 'any', old: true }],
  numbers: { words: ['II', 'III', 'IV'], share: 0.5 },
  pools: {
    tradeOf: { 'the miller': 'Müller', 'the smith': 'Schmidt' },
    trades: ['Bauer', 'Weber', 'Fischer', 'Becker', 'Koch', 'Wagner', 'Schneider', 'Keller', 'Jäger', 'Gärtner', 'Brauer', 'Vogt'],
    fathers: ['Konrad', 'Heinrich', 'Otto', 'Ulrich', 'Hans', 'Bertold', 'Gunther', 'Lorenz', 'Wilhelm', 'Eberhard'],
    fatherGenitive: 0.5,
    originPrefixes: ['Stein', 'Wald', 'Berg'], originEndings: ['bach', 'heim', 'dorf'],
    dwellings: ['Gruber', 'Berger', 'Moser', 'Steiner', 'Brandt', 'Lindner'], nicknames: ['Klein', 'Lange', 'Fuchs', 'Schwarz', 'Braun', 'Vogel', 'Kern', 'Reich'],
    officeOf: { 'the steward': 'Meyer', 'the reeve': 'Schulz' },
    houseParticle: 'von', seatPrefixes: ['Falken', 'Hohen', 'Adler'] /* no prefix equal to an ending: a compound of one word twice is not formed (N-43, find 3) */, seatEndings: ['burg', 'stein', 'eck'],
  },
  guard: { shorterThan: 4, words: ['Pilgrim', 'Honor'] },
};
const ROWS = { testland: ROW };
const base = (over = {}) => ({ culture: 'testland', gender: 'male', given: 'Konrad', second: 'Today', value: 0.123456, id: 'npc_0', title: 'the potter', houseKey: 'Pottery', tier: 'town', townName: 'Steinbach', ...over });
const many = (n, over = {}) => Array.from({ length: n }, (_, i) => makeName(base({ id: `npc_${i}`, value: (i * 7919 % 10007) / 10007, ...over }), ROWS));
const shares = (made) => { const out = {}; for (const m of made) out[m.form] = (out[m.form] || 0) + 1 / made.length; return out; };

describe('NAME FORMS: the maker on a handed table', () => {
  it('a culture with no row is named by today\'s rule, byte for byte', () => {
    expect(makeName(base({ culture: 'germanic' }), ROWS)).toEqual({ name: 'Konrad Today', form: null });
    expect(makeName(base({ culture: 'norse', given: 'Ulf', second: 'Haraldsson' }), {})).toEqual({ name: 'Ulf Haraldsson', form: null });
  });

  it('the standings, by house, title and tier', () => {
    expect(standingOf(base({ houseKey: 'Royal seat' }))).toBe('sovereign');
    expect(standingOf(base({ houseKey: 'Noble governor' }))).toBe('noble');
    expect(standingOf(base({ houseKey: null, noblePower: 'The Old Houses' }))).toBe('noble');
    expect(standingOf(base({ houseKey: "Lord's steward", title: 'the steward' }))).toBe('servant');
    expect(standingOf(base({ title: 'the bishop' }))).toBe('bishop');
    expect(standingOf(base({ title: 'the castellan' }))).toBe('high');
    expect(standingOf(base({ tier: 'hamlet', title: 'the innkeeper' }))).toBe('country');
    expect(standingOf(base({ tier: 'village', title: 'the innkeeper' }))).toBe('middling');
    expect(standingOf(base({ tier: 'village', title: 'the head shepherd' }))).toBe('country');
    expect(standingOf(base({ tier: 'city', title: 'the miller' }))).toBe('country');
    expect(standingOf(base({ tier: 'city', title: 'the master baker' }))).toBe('middling');
    expect(standingOf(base({ houseKey: 'Royal seat', title: 'the master baker', veiled: true }))).toBe('middling');
  });

  it('the forms\' shares follow the row\'s weights (middling, a town)', () => {
    const s = shares(many(6000, { title: 'the miller', tier: 'town', houseKey: 'Mill' , given: 'Al' }));
    // the miller of a town is of the land: the countryfolk's row, the one name alone guarded off by a short given name
    expect(s.tradeOwn).toBeGreaterThan(0.26); expect(s.tradeOwn).toBeLessThan(0.34);
    expect(s.father).toBeGreaterThan(0.26); expect(s.father).toBeLessThan(0.34);
    expect(s.alone || 0).toBe(0);
    const m = shares(many(6000, { title: 'the master baker' }));
    expect(m.tradeInherited).toBeGreaterThan(0.40); // the master baker's trade has no word in this table: its own share falls to the inherited
    expect(m.house || 0).toBe(0); expect(m.alone || 0).toBe(0); expect(m.sovereign || 0).toBe(0);
  });

  it('one name alone: its share by tier, its guard and its condition', () => {
    const thorp = shares(many(6000, { tier: 'thorp', title: 'the eldest' }));
    expect(thorp.alone).toBeGreaterThan(0.46); expect(thorp.alone).toBeLessThan(0.54);
    const city = shares(many(6000, { tier: 'city', title: 'the miller' }));
    expect(city.alone).toBeGreaterThan(0.035); expect(city.alone).toBeLessThan(0.065);
    for (const given of ['Ivo', 'Pilgrim', 'Bé Bhinn']) expect(many(400, { tier: 'thorp', given }).some((m) => m.form === 'alone')).toBe(false);
    expect(many(400, { tier: 'thorp', takenGivens: new Set(['Konrad']) }).some((m) => m.form === 'alone')).toBe(false);
    expect(many(400, { tier: 'thorp', title: 'the master baker' }).some((m) => m.form === 'alone')).toBe(true);
    expect(many(400, { tier: 'city', title: 'the master baker' }).some((m) => m.form === 'alone')).toBe(false);
  });

  it('the house\'s form, the office and the sovereign only where ruled; no man\'s form on a woman', () => {
    expect(new Set(many(300, { houseKey: 'Noble governor', noblePower: null }).map((m) => m.form))).toEqual(new Set(['house']));
    const servant = shares(many(4000, { houseKey: "Lord's steward", title: 'the steward' }));
    expect(servant.house).toBeGreaterThan(0.21); expect(servant.house).toBeLessThan(0.29); expect(servant.office).toBeGreaterThan(0.71);
    const bishop = shares(many(4000, { title: 'the bishop', tier: 'city' }));
    expect(bishop.house).toBeGreaterThan(0.71); expect(bishop.house).toBeLessThan(0.79);
    const highTown = shares(many(2000, { title: 'the castellan', tier: 'town' }));
    expect(highTown.house || 0).toBe(0);
    const highCity = shares(many(4000, { title: 'the castellan', tier: 'city' }));
    expect(highCity.house).toBeGreaterThan(0.21); expect(highCity.house).toBeLessThan(0.29);
    const kings = many(2000, { houseKey: 'Royal seat', title: 'the monarch' });
    expect(kings.every((m) => m.form === 'sovereign')).toBe(true);
    const numbered = kings.filter((m) => /\s(II|III|IV)$/.test(m.name)).length / kings.length;
    expect(numbered).toBeGreaterThan(0.45); expect(numbered).toBeLessThan(0.55);
    expect(many(500, { houseKey: 'Royal seat', title: 'the monarch', gender: 'female', given: 'Adelheid' }).every((m) => m.name === 'Adelheid')).toBe(true);
    const men = many(3000, { title: 'the master baker' });
    const p = ROW.pools; const plain = new Set([...p.trades, ...p.nicknames, ...p.dwellings, ...Object.values(p.tradeOf)]);
    const endings = new Set([...plain].map(withWomansEnding).filter((w) => !plain.has(w)));
    expect(men.some((m) => endings.has(readNameParts(m.name).second))).toBe(false);
    const women = many(3000, { title: 'the master baker', gender: 'female', given: 'Grete' });
    const withEnding = women.filter((m) => ['tradeInherited', 'origin', 'nickname'].includes(m.form));
    const share = withEnding.filter((m) => /in$/.test(m.name)).length / withEnding.length;
    expect(share).toBeGreaterThan(0.25); expect(share).toBeLessThan(0.35);
    expect(women.some((m) => / the Younger$/.test(m.name))).toBe(false);
  });

  it('the woman\'s ending', () => {
    expect(withWomansEnding('Müller')).toBe('Müllerin');
    expect(withWomansEnding('Lange')).toBe('Langin');
    expect(withWomansEnding('Steinbacher')).toBe('Steinbacherin');
  });

  it('NO WHOLE NAME TWICE IN A TOWN AT THE DRAW: a town of 90 drawn in order, every whole name its own', () => {
    /** @type {Array<{ name: string }>} */ const town = [];
    for (let i = 0; i < 90; i += 1) {
      const { takenNames, takenGivens } = townNamesOf(town);
      const { name } = makeName(base({ id: `npc_${i}`, value: (i % 13) / 13, given: ['Konrad', 'Heinrich', 'Hans', 'Ulrich', 'Otto', 'Dietrich', 'Bertold', 'Gunther', 'Lorenz'][i % 9], title: ['the potter', 'the master baker', 'the miller'][i % 3], takenNames, takenGivens }), ROWS);
      town.push({ name });
    }
    const counts = new Map(); for (const c of town) counts.set(c.name, (counts.get(c.name) || 0) + 1);
    const twice = [...counts].filter(([, n]) => n > 1);
    // the house's and the sovereign's forms are not drawn here; every other form finds a name of its own within its pool
    expect(twice).toEqual([]);
    expect(town.filter((c) => !/\s/.test(c.name)).length).toBeLessThanOrEqual(9); // one name alone: once for each given name at most
  });

  it('A HOUSE\'S NAME IS ONE POWER\'S: each power its own seat, in the order handed, the same every time', () => {
    const powers = ['Noble Houses', 'Noble Families', 'The Highborn Circle', 'Landed Gentry', 'The Peerage', 'Feudal Appointee', 'The Old Houses', 'The Landed Bloc', 'Manor Household'];
    const seats = seatsFor('testland', powers, ROWS);
    expect(new Set(seats.values()).size).toBe(9);
    expect(seatsFor('testland', powers, ROWS)).toEqual(seats);
    expect(seatsFor('testland', ['The Peerage'], ROWS).get('The Peerage')).toBe(seatsFor('testland', ['The Peerage', 'Landed Gentry'], ROWS).get('The Peerage'));
    expect(seatsFor('nowhere', powers, ROWS).size).toBe(0);
    const lord = makeName(base({ houseKey: null, noblePower: 'Landed Gentry', seat: seats.get('Landed Gentry') }), ROWS);
    expect(lord.name).toBe(`Konrad von ${seats.get('Landed Gentry')}`.replace(/$/, lord.name.endsWith('the Younger') ? ' the Younger' : ''));
  });

  it('THE NAME READS BACK: the given name, the number, the house, the mark and the second part, from the string alone', () => {
    const made = [
      ...many(800, { title: 'the master baker', age: 'mid-sixties' }), ...many(800, { title: 'the master baker', gender: 'female', given: 'Grete' }),
      ...many(200, { houseKey: 'Noble governor' }), ...many(200, { houseKey: 'Royal seat' }), ...many(200, { tier: 'thorp', title: 'the eldest' }),
    ];
    for (const m of made) {
      const parts = readNameParts(m.name);
      expect(['Konrad', 'Grete']).toContain(parts.given);
      const col = FORMS[m.form];
      if (col.later === 'whole') expect(parts.later).toEqual([]);
      if (col.kind === 'house') { expect(parts.particle).toBe('von'); expect(parts.later[0]).toBe(parts.second.split(' ').pop()); }
      if (col.later === 'second') { expect(parts.particle).toBe(null); expect(parts.later[0]).toBe(parts.second.split(' ').pop()); }
      if (/ the (Younger|Elder)$/.test(m.name)) expect(parts.mark).toMatch(/^the (Younger|Elder)$/);
    }
    // nobody's age is said (the owner's word of 2026-12-24): the mark of the old is dealt to nobody, and still read on a stored name
    expect(made.some((m) => / the Younger$/.test(m.name))).toBe(true);
    expect(made.filter((m) => / the Elder$/.test(m.name))).toEqual([]);
    expect(readNameParts('Konrad Becker the Elder').mark).toBe('the Elder');
  });

  it('the maker is pure: the same input gives the same name, and it reads no stream', () => {
    const a = many(50); const b = many(50);
    expect(a).toEqual(b);
  });
});
