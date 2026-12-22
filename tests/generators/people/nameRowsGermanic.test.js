/**
 * THE GERMANIC-INSPIRED ROW (NAME FORMS BUILD 4, unit 4d-ii), read on the PRODUCT's table. THE ORNAMENTAL SHAPE OF A LATER AGE
 * IS NOT FORMED (N-38 point 6 (f)): "Gold" and "Silber" take none of -stein, -berg, -thal and -feld, in a seat or in an origin,
 * held by a walk of every compound the row can form and by the maker's own output; the colour prefixes stay. Beside it, the row's
 * own rules as ruled: the sovereign (N-20 point 14 (a)), the woman's "-in" (N-20 point 14 (b)), the one name alone at the
 * countryfolk's standing alone, a veiled card's words, and the name reads back.
 */
import { describe, expect, it } from 'vitest';
import * as maker from '../../../src/generators/people/nameMaker.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';

const ROW = NAME_FORM_ROWS.germanic;
/** The ruling's words, written here and not read from the data: the shape the row must never form. */
const ORNAMENTAL = /^(gold|silber)(stein|berg|thal|feld)/i;
const MEN = ['Konrad', 'Heinrich', 'Ulrich', 'Bertold', 'Gunther', 'Eberhard'];
const WOMEN = ['Adelheid', 'Gertrud', 'Kunigunde', 'Mechthild', 'Hildegard'];
const make = (/** @type {Record<string, any>} */ over) => maker.makeName({ culture: 'germanic', gender: 'male', given: 'Konrad', second: 'Today', value: 0.5, id: 'npc_x', tier: 'town', ...over });

describe('the Germanic-inspired row: the ornamental shape is not formed (N-38 point 6 (f))', () => {
  it('no compound the row can form, of a seat or an origin, is of the ornamental shape; the colour prefixes stay', () => {
    const seats = maker.formedCompounds(ROW.pools, 'seat');
    const origins = maker.formedCompounds(ROW.pools, 'origin');
    expect(seats.length).toBeGreaterThan(100);
    expect(origins.length).toBeGreaterThan(300);
    expect([...seats, ...origins].filter((w) => ORNAMENTAL.test(w))).toEqual([]);
    for (const kept of ['Grünberg', 'Schwarzenfels', 'Rotburg', 'Weißenstein', 'Goldburg', 'Silberbach'].filter((w) => [...seats, ...origins].includes(w))) expect(ORNAMENTAL.test(kept)).toBe(false);
    // A COMPOUND OF ONE WORD TWICE IS NOT FORMED (N-43, by rule and not by list): no prefix that equals its ending
    expect([...seats, ...origins].filter((w) => /^(\p{L}+)\1$/iu.test(w))).toEqual([]);
    expect(seats).toContain('Schwarzstein');
    expect(origins).toContain('Grünthal');
  });
  it("the maker's own output bears none: every seat a town's powers can hold, and the origins of 40,000 made names", () => {
    const all = maker.formedCompounds(ROW.pools, 'seat');
    const held = [...maker.seatsFor('germanic', all.map((_, i) => `Power ${i}`)).values()];
    expect(new Set(held).size).toBe(all.length);
    expect(held.filter((w) => ORNAMENTAL.test(w))).toEqual([]);
    const borne = [];
    for (let i = 0; i < 40000; i += 1) {
      const { name, form } = make({ id: `npc_${i}`, value: (i * 7919) % 10007 / 10007, title: 'the guild master', gender: i % 2 ? 'female' : 'male', given: i % 2 ? WOMEN[i % 5] : MEN[i % 6] });
      if (form === 'origin') borne.push(readNameParts(name).second);
    }
    expect(borne.length).toBeGreaterThan(4000);
    expect(borne.filter((w) => ORNAMENTAL.test(String(w)))).toEqual([]);
  });
});

describe("the Germanic-inspired row's own rules", () => {
  it('the sovereign bears the given name alone under the title, a number for some kings and for no queen; never "von"', () => {
    const kings = Array.from({ length: 400 }, (_, i) => make({ id: `k${i}`, houseKey: 'Royal seat', title: 'the monarch' }).name);
    const queens = Array.from({ length: 400 }, (_, i) => make({ id: `q${i}`, houseKey: 'Royal seat', title: 'the monarch', gender: 'female', given: 'Adelheid' }).name);
    const numbered = kings.filter((n) => /^Konrad (II|III|IV|V)$/.test(n)).length;
    expect(kings.every((n) => n === 'Konrad' || /^Konrad (II|III|IV|V)$/.test(n))).toBe(true);
    expect(numbered).toBeGreaterThan(150); expect(numbered).toBeLessThan(250);
    expect(queens.every((n) => n === 'Adelheid')).toBe(true);
  });
  it("THE SERVANT'S ROW WINS OVER THE SEAT'S CARD (N-43, find 1): a reeve's or a steward's face, even as the noble power's seat, bears the office about three in four and else a seat of its own, never its lord's", () => {
    for (const [title, houseKey, office] of [['the steward', "Lord's steward", 'Meyer'], ['the overseer', "Lord's reeve", 'Schulz'], ['the reeve', "Lord's reeve", 'Schulz']]) {
      let offices = 0; let houses = 0;
      for (let i = 0; i < 2000; i += 1) {
        const { name, form } = make({ id: `s${i}`, title, houseKey, noblePower: 'Feudal Stewardship', seat: 'Hohenburg', tier: 'hamlet', heldSeats: new Set(['Hohenburg']) });
        if (form === 'office') { offices += 1; expect(readNameParts(name).second).toBe(office); }
        expect(name).toMatch(/\S/);
        if (form === 'house') { houses += 1; expect(name).not.toMatch(/Hohenburg/); } // anchored: the same name is found to hold words on the line above
      }
      expect(offices / 2000).toBeGreaterThan(0.7); expect(houses / 2000).toBeGreaterThan(0.2); expect(offices + houses).toBe(2000);
    }
  });
  it('a woman\'s "-in" goes on about three in ten of the bynames that take it, and never on a man', () => {
    const p = ROW.pools;
    const bare = new Set([...Object.values(p.tradeOf), ...p.trades, ...p.nicknames, ...p.dwellings, ...maker.formedCompounds(p, 'origin').map((w) => (/e$/.test(w) ? `${w}r` : `${w}er`))]);
    let women = 0; let ending = 0;
    for (let i = 0; i < 6000; i += 1) {
      const man = make({ id: `m${i}`, title: 'the miller', tier: 'city' });
      if (!['father', 'alone'].includes(String(man.form))) expect(bare.has(String(readNameParts(man.name).second))).toBe(true);
      const { name, form } = make({ id: `w${i}`, gender: 'female', given: 'Gertrud', title: 'the miller', tier: 'city' });
      const second = String(readNameParts(name).second);
      if (['tradeOwn', 'tradeInherited', 'origin', 'nickname'].includes(String(form))) { women += 1; if (!bare.has(second)) { ending += 1; expect(second).toMatch(/in$/); } }
      if (form === 'dwelling') expect(bare.has(second)).toBe(true);
      if (form === 'alone') expect(name).toBe('Gertrud');
    }
    expect(ending / women).toBeGreaterThan(0.25); expect(ending / women).toBeLessThan(0.35);
  });
  it('the one name alone falls to the faces of the land and the low crafts alone, by the tier\'s share', () => {
    const share = (/** @type {Record<string, any>} */ over, n = 4000) => Array.from({ length: n }, (_, i) => make({ id: `a${i}`, given: 'Eberhard', ...over }).form).filter((f) => f === 'alone').length / n;
    expect(share({ title: 'the potter', tier: 'town' })).toBeCloseTo(0.1, 1);
    expect(share({ title: 'the potter', tier: 'city' })).toBeCloseTo(0.05, 1);
    expect(share({ title: 'the potter', tier: 'thorp' })).toBeCloseTo(0.5, 1);
    expect(share({ title: 'the guild master', tier: 'town' })).toBe(0);
    expect(share({ title: 'the bishop', tier: 'town' })).toBe(0);
    expect(share({ title: 'the potter', tier: 'town', given: 'Ivo' })).toBe(0);
  });
  it('a veiled card bears no house\'s, sovereign\'s, own trade\'s or office\'s word; every name reads back to its given name', () => {
    for (let i = 0; i < 3000; i += 1) {
      const given = MEN[i % 6];
      for (const [title, own] of [['the miller', 'Müller'], ['the steward', 'Meyer'], ['the reeve', 'Schulz'], ['the bishop', 'von'], ['the monarch', 'von']]) {
        const veiled = make({ id: `v${i}`, given, title, veiled: true, houseKey: title === 'the monarch' ? 'Royal seat' : "Lord's steward" });
        expect(veiled.form).toBeTruthy();
        expect(['house', 'sovereign', 'tradeOwn', 'office']).not.toContain(veiled.form); // anchored: a literal list written here; the drawn form is found on the line above
        expect(veiled.name.split(' ')).not.toContain(own); // anchored: the same name is read back to its given name below
        expect(veiled.name.split(' ')).not.toContain('von'); // anchored: the same name is read back to its given name below
        expect(readNameParts(veiled.name).given).toBe(given);
      }
    }
  });
});
