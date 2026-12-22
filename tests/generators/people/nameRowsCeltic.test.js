/**
 * THE CELTIC-INSPIRED ROW (NAME FORMS B 1), read on the PRODUCT's table: THE GUARANTEE'S CASES for this culture (start file 6's
 * unit 5): A WOMAN'S SECOND PART TAKES THE WOMAN'S FORM (a kindred's daughter's "Ní" and "Nic", the father's "ingen", the
 * Welsh-named "ferch": N-18 point 5 (f), N-27 point 3 (a) and (b)); SOME BEAR ONE NAME ALONE (the countryfolk alone, by the tier's
 * share: N-18 point 3 (c), N-27 point 3 (d)); A NAME THAT IMPLIES NOBILITY (a great kindred) STANDS WITH A NOBLE HOUSE OR SEAT,
 * a quarter of the high, and else only as the town's lord's kindred borne by his poorer kin (N-18 point 5 (b)); the row draws its
 * given names from pools of its own, what the record holds out staying out; and every name reads back through the one reader of a
 * name's parts, its family as `familyNameOf` reads it, and a father's or a byname's later mention its given name whole.
 */
// RE-AIMED 2026-12-21 by NAMES 4 (the owner's order of 18:39 UTC on 2026-12-20 and words of 05:54 UTC on 2026-12-21): the daughter's "Ní" is written "Ni";
// the mark "the Younger" is "Óg" on a Gael and "Fychan" on a Welsh-named man. Every assertion kept.
import { describe, expect, it } from 'vitest';
import * as maker from '../../../src/generators/people/nameMaker.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { BRITTONIC_BLOCK_POOLS } from '../../../src/data/people/nameFormPoolsCeltic.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { familyNameOf } from '../../../src/domain/voices/roots.js';

/** The ruling's words, written here and not read from the data. */
const GREAT = ["O'Brien", 'MacCarthy', "O'Connor", "O'Neill", "O'Sullivan", "O'Flaherty", "O'Mahony", 'MacNamara',
  // RE-AIMED 2026-12-21 by NAMES WIRE 3: 8 to 32, by exactly the 24 rows wired, in their order (the owner's order to quadruple the pools)
  "O'Rourke", 'MacDermot', "O'Dowd", "O'Toole", 'MacMurrough', "O'Kennedy", "O'Carroll", "O'Driscoll", "O'Grady", "O'Callaghan",
  "O'Donovan", "O'Donoghue", 'MacGillycuddy', "O'Shea", "O'Connell", 'MacMahon', "O'Molloy", "O'Kearney", "O'Hagan", "O'Donnelly",
  "O'Devlin", "O'Gormley", 'MacCawell', 'MacDonlevy'];
const HELD_OUT = ['Liam', 'Séamus', 'Connor', 'Nuada', 'Hugh', 'Saoirse', 'Aisling', 'Morrígan', 'Tailtiu', 'Clíodhna', 'Fiona'];
const make = (/** @type {Record<string, any>} */ over) => maker.makeName({ culture: 'celtic', gender: 'male', given: 'Cormac', second: 'Today', value: 0.5, id: 'npc_x', tier: 'town', ...over });
/** a town of each people (NAMES WIRE 4: one people a town) */
const birthOf = (/** @type {string} */ people) => String(Array.from({ length: 200 }, (_, i) => `celtic-${i}`).find((b) => maker.peopleOfTown(NAME_FORM_ROWS.celtic, b) === people));
const GAELIC = birthOf('gaelic'); const WELSH = birthOf('brittonic');
const WELSH_FATHERS = BRITTONIC_BLOCK_POOLS.brittonic.fathers.join('|');
const value = (/** @type {number} */ i) => ((i * 7919) % 10007) / 10007;

describe('the Celtic-inspired row: the guarantee', () => {
  it("a woman's second part takes the woman's form: a kindred's daughter's, the father's \"ingen\", the Welsh-named \"ferch\"; never a man's", () => {
    const seen = new Set();
    for (let i = 0; i < 6000; i += 1) {
      const title = ['the miller', 'the guild master', 'the abbess', 'the potter'][i % 4];
      const birth = i % 5 ? GAELIC : WELSH; // RE-AIMED 2026-12-22 by NAMES WIRE 4 (one people a town): four towns in five the Gaels', one the Welsh
      const w = make({ birth, id: `w${i}`, value: value(i), gender: 'female', given: i % 7 ? 'Sorcha' : 'Olwen', title, lordSeat: i % 2 ? 'MacCarthy' : null, tier: i % 3 ? 'town' : 'hamlet' });
      const m = make({ birth, id: `m${i}`, value: value(i), given: i % 7 ? 'Cormac' : 'Owen', title, lordSeat: i % 2 ? 'MacCarthy' : null, tier: i % 3 ? 'town' : 'hamlet' });
      const words = w.name.split(' ');
      expect(words.some((x) => /^(O'|Mac)\p{Lu}/u.test(x))).toBe(false);
      expect(w.name).toMatch(/\S/);
      expect(words).not.toContain('mac'); expect(words).not.toContain('ap'); // anchored: the same name is found to hold words on the line above
      expect(m.name.split(' ').some((x) => /^(Ni|ingen|ferch)$|^Nic\p{Lu}/u.test(x))).toBe(false);
      if (['kindred', 'lordsKin', 'tradeInherited'].includes(String(w.form))) { expect(w.name).toMatch(/ (Ní \p{Lu}|Nic\p{Lu})/u); seen.add(`${w.form}`); }
      if (w.form === 'father') { expect(w.name).toMatch(/ (ingen|ferch) /); seen.add(w.name.includes(' ferch ') ? 'ferch' : 'ingen'); }
    }
    expect([...seen].sort()).toEqual(['ferch', 'ingen', 'kindred', 'lordsKin', 'tradeInherited']);
    for (let i = 0; i < 200; i += 1) {
      const queen = make({ id: `q${i}`, value: value(i), gender: 'female', houseKey: 'Royal seat', title: 'the monarch', seat: "O'Brien", noblePower: 'Royal Authority' });
      const king = make({ id: `k${i}`, value: value(i), houseKey: 'Royal seat', title: 'the monarch', seat: 'MacCarthy', noblePower: 'Royal Authority' });
      if (!NAME_FORM_ROWS.celtic.pools.brittonic.givens.includes(readNameParts(queen.name).given)) expect(queen.name).toMatch(/^\S+( \S+)? Ní Brien$/);
      if (!NAME_FORM_ROWS.celtic.pools.brittonic.givens.includes(readNameParts(king.name).given)) expect(king.name).toMatch(/^\S+( \S+)? MacCarthy( Óg)?$/);
    }
  });

  it('some bear one name alone: the countryfolk alone, by the tier\'s share, and never a name already borne or a guarded one', () => {
    const ROW = NAME_FORM_ROWS.celtic;
    const men = ROW.pools.givens.male;
    const free = men.filter((/** @type {string} */ g) => g.length >= ROW.guard.shorterThan && !ROW.guard.words.includes(g) && !/\s/.test(g)).length / men.length;
    const made = (/** @type {Record<string, any>} */ over, n = 6000) => Array.from({ length: n }, (_, i) => make({ id: `a${i}`, value: value(i), ...over }));
    const share = (/** @type {Record<string, any>} */ over) => made(over).filter((m) => m.form === 'alone').length / 6000;
    expect(share({ title: 'the potter', tier: 'thorp' })).toBeCloseTo(free / 2, 1);
    expect(share({ title: 'the potter', tier: 'village' })).toBeCloseTo(free / 3, 1);
    expect(share({ title: 'the potter', tier: 'town' })).toBeCloseTo(free / 5, 1);
    expect(share({ title: 'the potter', tier: 'city' })).toBeCloseTo(free / 10, 1);
    expect(share({ title: 'the guild master', tier: 'town' })).toBe(0);
    expect(share({ title: 'the bishop', tier: 'thorp' })).toBe(0);
    expect(share({ title: 'the potter', tier: 'thorp', takenGivens: new Set(men) })).toBe(0);
    for (const { name, form } of made({ title: 'the potter', tier: 'thorp' })) if (form === 'alone') expect(ROW.guard.words.includes(name) || name.length < ROW.guard.shorterThan || /\s/.test(name)).toBe(false);
  });

  it('a great kindred stands with a noble house or seat, a quarter of the high, and else only as the town\'s lord\'s kindred', () => {
    const great = (/** @type {string} */ name) => GREAT.find((g) => name.endsWith(` ${g}`) || name.endsWith(` ${maker.withDaughtersForm(g)}`) || name.includes(` ${g} `));
    let high = 0; let highGreat = 0;
    for (let i = 0; i < 6000; i += 1) {
      const noble = make({ id: `n${i}`, value: value(i), houseKey: 'Noble governor', title: 'the governor', seat: "O'Neill", noblePower: 'Noble Governorship' });
      if (!NAME_FORM_ROWS.celtic.pools.brittonic.givens.includes(readNameParts(noble.name).given)) expect(noble.name).toMatch(/ O'Neill( Óg)?$/);
      for (const title of ['the miller', 'the guild master', 'the potter']) {
        const lord = make({ id: `c${i}${title}`, value: value(i), title, lordSeat: 'MacCarthy', tier: 'village' });
        const g = great(lord.name);
        if (g) { expect(g).toBe('MacCarthy'); expect(lord.form).toBe('lordsKin'); }
        expect(great(make({ id: `d${i}${title}`, value: value(i), title, tier: 'village' }).name)).toBeUndefined();
      }
      const h = make({ id: `h${i}`, value: value(i), title: i % 2 ? 'the castellan' : 'the bishop', tier: 'city' });
      high += 1; if (great(h.name)) highGreat += 1;
    }
    expect(highGreat / high).toBeGreaterThan(0.2); expect(highGreat / high).toBeLessThan(0.3);
    const P = NAME_FORM_ROWS.celtic.pools;
    expect(P.kindreds.filter((/** @type {string} */ k) => GREAT.includes(k))).toEqual([]);
    expect(P.trades.filter((/** @type {string} */ k) => GREAT.includes(k))).toEqual([]);
    expect(maker.formedCompounds(P, 'seat').sort()).toEqual([...GREAT].sort());
  });

  it('the given names are the row\'s own: every one from the row\'s pools, and what the record holds out never stands', () => {
    const P = NAME_FORM_ROWS.celtic.pools;
    for (let i = 0; i < 2000; i += 1) {
      const gender = i % 2 ? 'female' : 'male';
      const held = HELD_OUT[i % HELD_OUT.length];
      const { name } = make({ id: `o${i}`, value: value(i), gender, given: held });
      const given = readNameParts(name).given;
      expect(P.givens[gender]).toContain(given);
      expect(HELD_OUT).not.toContain(given); // anchored: a literal list written at the head of this file; the drawn given name is found in the pool on the line above
    }
  });

  it('a Welsh-named person bears no Gaelic kindred\'s name, a noble too: the father\'s name with "ap" or an epithet', () => {
    let welsh = 0;
    for (let i = 0; i < 6000; i += 1) {
      const over = { birth: WELSH, id: `y${i}`, // RE-AIMED 2026-12-22 by NAMES WIRE 4 (one people a town): the Welsh stand in a Welsh town
        value: value(i), lordSeat: 'MacCarthy' };
      for (const o of [{ title: 'the miller' }, { title: 'the guild master', gender: 'female' }, { houseKey: 'Noble governor', title: 'the governor', seat: "O'Neill", noblePower: 'Noble Governorship' }]) {
        const { name, form } = make({ ...over, ...o });
        const given = readNameParts(name).given;
        expect(NAME_FORM_ROWS.celtic.pools.brittonic.givens, name).toContain(given);
        welsh += 1;
        expect(['father', 'nickname', 'tradeOwn', 'alone']).toContain(form);
        // RE-AIMED 2026-12-21 by NAMES WIRE 2: the Welsh fathers 3 to 12, by exactly the 9 rows wired (the owner's order to quadruple the pools)
        if (form === 'father') expect(name).toMatch(new RegExp(`^\\S+ (ap|ferch) (${WELSH_FATHERS})( Fychan)?$`)); // NAMES WIRE 4: any of the Welsh men, 12 to 72
        expect(name).not.toMatch(/O'|Mac|Ní |Nic| mac | ingen /); // anchored: the given name read off this same name is found among the row's above
      }
    }
    expect(welsh).toBeGreaterThan(200);
  });

  it('every name reads back: its given name, its family by the family\'s reader, and a father\'s or a byname\'s later mention its given name whole', () => {
    const P = NAME_FORM_ROWS.celtic.pools;
    for (let i = 0; i < 4000; i += 1) {
      const gender = i % 2 ? 'female' : 'male';
      const { name, form } = make({ id: `r${i}`, value: value(i), gender, title: ['the smith', 'the guild master', 'the potter'][i % 3], lordSeat: i % 3 ? "O'Brien" : null, tier: ['thorp', 'town', 'city'][i % 3] });
      const parts = readNameParts(name);
      const given = parts.given;
      expect(P.givens[gender]).toContain(given);
      expect(name.startsWith(`${given} `) || name === given).toBe(true);
      if (form === 'alone') { expect(parts.second).toBeNull(); expect(familyNameOf(name)).toBe(''); }
      if (form === 'father') { expect(parts.reads).toBe('father'); expect(familyNameOf(name)).toBe(parts.second); }
      if (form === 'nickname' || form === 'tradeOwn') { expect(parts.reads).toBe('byname'); expect(familyNameOf(name)).toBe(''); }
      if (form === 'kindred' && gender === 'male') expect(familyNameOf(name)).toBe(parts.second);
      if (parts.reads) expect(parts.later).toEqual([given]);
    }
  });

  it('no whole name twice at the draw: a house\'s or the lord\'s kindred, one second part each, re-picks the given name', () => {
    for (let i = 0; i < 400; i += 1) {
      for (const over of [{ houseKey: 'Noble governor', title: 'the governor', seat: "O'Neill", noblePower: 'Noble Governorship' }, { title: 'the potter', tier: 'village', lordSeat: 'MacCarthy' }]) {
        const first = make({ id: `t${i}`, value: value(i), ...over });
        if (!['house', 'lordsKin'].includes(String(first.form))) continue;
        const again = make({ id: `t${i}`, value: value(i), ...over, takenNames: new Set([first.name.toLowerCase()]) });
        expect(again.name.toLowerCase()).not.toBe(first.name.toLowerCase());
      }
    }
  });

  it('a veiled card bears no house\'s, no lord\'s kindred\'s and no own trade\'s word', () => {
    for (let i = 0; i < 3000; i += 1) {
      const v = make({ id: `v${i}`, value: value(i), title: 'the smith', veiled: true, lordSeat: 'MacCarthy', houseKey: 'Noble governor', seat: "O'Neill", noblePower: 'Noble Governorship' });
      expect(v.form).toBeTruthy();
      expect(['house', 'lordsKin', 'tradeOwn']).not.toContain(v.form); // anchored: a literal list written here; the drawn form is found on the line above
      expect(v.name).toMatch(/\S/);
      expect(v.name).not.toMatch(/the Smith|MacCarthy|O'Neill/); // anchored: the same name is found to hold words on the line above
    }
  });
});
