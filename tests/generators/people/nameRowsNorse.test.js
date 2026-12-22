/**
 * THE NORSE-INSPIRED ROW (NAME FORMS BUILD 8), read on the PRODUCT's table: NAME FORMS MEASURE 1's Norse-inspired table as the
 * nineteenth chair's N-18 point 5 accepted it and N-25 point 4, N-26 point 6 and N-27 point 4 amend it. THE GUARANTEE'S CASES
 * (start file 6, unit 5): A WOMAN'S SECOND PART TAKES THE WOMAN'S FORM ("-dottir", never "-son"); SOME BEAR ONE NAME ALONE, at
 * every standing but the ruler's; NO FORM IMPLIES NOBILITY (the title does), so no name of the row bears a house or a seat; the
 * ruler bears a byname and never a number; a veiled card bears no word of its own trade; every name reads back to its given name,
 * and the family's reader reads the new forms as it reads today's. The given names are the row's own, the people's.
 */
import { describe, expect, it } from 'vitest';
import * as maker from '../../../src/generators/people/nameMaker.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { familyNameOf } from '../../../src/domain/voices/roots.js';

const ROW = NAME_FORM_ROWS.norse;
/** the record's marks, written here and not read from the data: entries that are no person's name of the age */
const HELD_OUT = ['Freya', 'Frigg', 'Sif', 'Idun', 'Iðunn', 'Lofn', 'Nanna', 'Skadi', 'Mist', 'Göndul', 'Járnsaxa', 'Menja', 'Yrsa',
  'Drífa', 'Dómaldr', 'Jarl', 'Drengr', 'Walpurga', 'Oswald', 'Knud', 'Mímir', 'Jorvik', 'Hildr', 'Unnr', 'Torvald'];
const make = (/** @type {Record<string, any>} */ over) => maker.makeName({ culture: 'norse', gender: 'male', given: 'Ragnar', second: 'Today', value: 0.5, id: 'npc_x', tier: 'town', ...over });
const many = (/** @type {number} */ n, /** @type {(i: number) => Record<string, any>} */ over) => Array.from({ length: n }, (_, i) => make({ id: `n${i}`, value: (i * 7919) % 10007 / 10007, ...over(i) }));

describe('the Norse-inspired row: the father\'s name and the woman\'s form', () => {
  it('the possessive by the ruled rule and its table: "-a" for "-i", "-is" for "-ir", "-ar" by name and by ending, "-u" for a woman\'s "-a"', () => {
    const g = ROW.pools.genitive;
    for (const [name, sex, out] of [['Snorri', 'male', 'Snorra'], ['Thórir', 'male', 'Thóris'], ['Hákon', 'male', 'Hákonar'],
      ['Ásmund', 'male', 'Ásmundar'], ['Björn', 'male', 'Bjarnar'], ['Arnbjorn', 'male', 'Arnbjarnar'], ['Ásgaut', 'male', 'Ásgautar'],
      ['Eirík', 'male', 'Eiríks'], ['Magnús', 'male', 'Magnús'], ['Thóra', 'female', 'Thóru'], ['Sigríd', 'female', 'Sigrídar']]) {
      expect(maker.genitiveOf(name, /** @type {'male' | 'female'} */ (sex), g), name).toBe(out);
    }
  });
  it('a man bears "-son" and a woman "-dottir", of a father or a mother; never "-son" on a woman', () => {
    let women = 0;
    for (const [i, { name, form }] of many(4000, (j) => ({ gender: j % 2 ? 'female' : 'male', title: 'the guild master', tier: 'city' })).entries()) {
      const second = String(readNameParts(name).second);
      const woman = i % 2 === 1;
      if (form === 'father' || form === 'mother') {
        expect(second, name).toMatch(woman ? /dóttir$/ : /son$/);
        if (woman) women += 1;
      }
    }
    expect(women).toBeGreaterThan(1000);
  });
});

describe("the Norse-inspired row's own rules", () => {
  it('the given name is the row\'s own: of the people\'s pool for the bearer\'s sex, never an entry the record holds out', () => {
    for (const { name } of many(3000, (i) => ({ gender: i % 2 ? 'female' : 'male', given: i % 2 ? 'Freya' : 'Mímir' }))) {
      const given = readNameParts(name).given;
      expect(HELD_OUT).not.toContain(given); // anchored: a literal list written at the head of this file; the drawn given name is found in the pool on the line below
      expect([...ROW.pools.givens.male, ...ROW.pools.givens.female]).toContain(given);
    }
  });
  it('one name alone at every standing but the ruler\'s: the countryfolk by the town\'s size, every other one in five; never a guarded name', () => {
    const share = (/** @type {Record<string, any>} */ over, n = 4000) => many(n, () => over).filter((r) => r.form === 'alone').length / n;
    expect(share({ title: 'the potter', tier: 'thorp' })).toBeCloseTo(0.5, 1);
    expect(share({ title: 'the potter', tier: 'town' })).toBeCloseTo(0.2, 1);
    expect(share({ title: 'the potter', tier: 'city' })).toBeCloseTo(0.1, 1);
    expect(share({ title: 'the guild master', tier: 'town' })).toBeCloseTo(0.2, 1);
    expect(share({ title: 'the bishop', tier: 'town' })).toBeCloseTo(0.2, 1);
    expect(share({ noblePower: 'Feudal Stewardship', tier: 'town' })).toBeCloseTo(0.2, 1);
    expect(share({ houseKey: 'Royal seat', title: 'the monarch' })).toBe(0);
    for (const r of many(4000, () => ({ title: 'the potter', tier: 'thorp' }))) if (r.form === 'alone') expect(r.name.length >= 4 && !['Bárd', 'Finn', 'Páll', 'Áslaug'].includes(r.name), r.name).toBe(true);
  });
  it('no form implies nobility: the noble bears the father\'s name or a byname, about one in four a byname; no house, no seat', () => {
    const nobles = many(4000, () => ({ noblePower: 'Feudal Stewardship', seat: 'Hohenburg', tier: 'city' }));
    const withSecond = nobles.filter((r) => r.form !== 'alone');
    const bynames = withSecond.filter((r) => r.form === 'byname').length / withSecond.length;
    expect(bynames).toBeGreaterThan(0.2); expect(bynames).toBeLessThan(0.3);
    for (const r of nobles) {
      expect(['alone', 'father', 'byname']).toContain(r.form);
      expect(r.name).toMatch(/\S/);
      expect(r.name).not.toMatch(/Hohenburg|\bvon\b/); // anchored: the same name is found to hold words on the line above
    }
  });
  it('the ruler bears a ruler\'s byname, never a number, king and queen alike', () => {
    for (const [i, r] of many(600, (j) => ({ houseKey: 'Royal seat', title: 'the monarch', gender: j % 2 ? 'female' : 'male' })).entries()) {
      expect(r.form).toBe('sovereign');
      // RE-AIMED (NAMES 4, the owner's order of 18:39 UTC on 2026-12-20): the byname in Old Norse, "inn" for a king and "in" for a queen (was `the ${second}` of one list)
      const p = readNameParts(r.name);
      expect(/** @type {any} */ (ROW.pools)[i % 2 ? 'rulerBynamesWomen' : 'rulerBynames']).toContain(`${p.particle} ${p.second}`);
      expect(r.name).not.toMatch(/\b[IVX]+$/); // anchored: the byname read off this same name is found in the pool above
    }
  });
  it('the trade by the face\'s own title, a home elsewhere, the Skald rarely; a veiled card bears no word of its own trade', () => {
    let trades = 0; let skalds = 0;
    for (const r of many(6000, (i) => ({ title: 'the smith', gender: i % 2 ? 'female' : 'male' }))) {
      if (r.form !== 'tradeOrigin') continue;
      const second = String(readNameParts(r.name).second);
      if (second === 'Smith') trades += 1;
      if (second === 'skáld') skalds += 1; // RE-AIMED (NAMES 4): was 'Skald', after "the"
    }
    expect(trades).toBeGreaterThan(300); expect(skalds).toBe(0);
    const potter = many(8000, (i) => ({ title: 'the abbot', gender: i % 2 ? 'female' : 'male' })).filter((r) => r.form === 'tradeOrigin');
    const skaldShare = potter.filter((r) => / skáld$/.test(r.name)).length / potter.length; // RE-AIMED (NAMES 4): was /the Skald$/
    // the row's own share, 1/20 of the trade-or-home draws; a woman bears it as a man does (N-132 point 2 (c)), so the mixed sample
    // sits at the row's figure (was more than 0.01 and less than 0.05, when the women bore none)
    expect(skaldShare).toBeGreaterThan(0.035); expect(skaldShare).toBeLessThan(0.065);
    // RE-AIMED (NAMES 4): was / the (Skald|Easterner|Westerner|Southerner|Islander)$/
    // RE-AIMED 2026-12-21 by NAMES WIRE 2: the men's origins 4 to 14, by exactly the 12 wired less the 2 held out (kind (iv)); by NAMES WIRE 3, 14 to 15
    for (const r of potter) expect(r.name).toMatch(/ (skáld|inn (austroeni|vestroeni|sudroeni|eyverski|danski|norraeni|gauzki|juzki|fríski|sudreyski|faereyski|hjaltlendingr|gotneski|egdski|raudsenzki)|in (austroena|vestroena|sudroena|eyverska))$/);
    for (const r of many(3000, () => ({ title: 'the smith', veiled: true }))) {
      expect(r.name).toMatch(/\S/);
      expect(r.name).not.toMatch(/the Smith/); // anchored: the same name is found to hold words on the line above
    }
  });
  it('a woman bears "the Skald" as a man does, and as rarely (N-132 point 2 (c), amending N-25 point 4 (e)); no "the Poetess"', () => {
    for (const gender of ['female', 'male']) {
      const sample = many(8000, () => ({ title: 'the abbot', gender })).filter((r) => r.form === 'tradeOrigin');
      const share = sample.filter((r) => / skáld$/.test(r.name)).length / sample.length; // RE-AIMED (NAMES 4): was /the Skald$/; "skald" for a woman as for a man
      expect(share, gender).toBeGreaterThan(0.035); expect(share, gender).toBeLessThan(0.065);
      for (const r of sample) expect(r.name).not.toMatch(/Poetess/); // anchored: the same sample's names are counted ending in the skald's word above
    }
  });
  // RE-AIMED 2026-12-22 by NAMES WIRE 4 (the chair's word of 07:23 UTC: a father never bears the person's own name): the mark stood only on a man whose father's name was his own, so it is drawn no more
  it('no father\'s and no mother\'s name is the bearer\'s own, so no one bears the mark "inn ungi"', () => {
    let fathered = 0;
    for (const r of many(20000, (i) => ({ title: 'the guild master', gender: i % 3 ? 'male' : 'female' }))) {
      expect(r.name).toMatch(/\S/);
      expect(r.name).not.toMatch(/ inn ungi$/); // anchored: the same name is found to hold words on the line above
      if (r.form !== 'father' && r.form !== 'mother') continue;
      fathered += 1;
      const p = readNameParts(r.name);
      for (const sex of /** @type {const} */ (['male', 'female'])) for (const end of ['son', 'dóttir']) expect(p.second, r.name).not.toBe(`${maker.genitiveOf(p.given, sex, ROW.pools.genitive)}${end}`);
    }
    expect(fathered).toBeGreaterThan(5000);
  });
  it('every name reads back to its given name; the family\'s reader: a byname, a trade, a home and a ruler\'s byname are no family, a father\'s form its second part', () => {
    for (const r of many(6000, (i) => ({ gender: i % 2 ? 'female' : 'male', title: i % 3 ? 'the smith' : 'the guild master', houseKey: i % 50 ? null : 'Royal seat' }))) {
      const p = readNameParts(r.name);
      expect(r.name.startsWith(`${p.given}`)).toBe(true);
      expect([...ROW.pools.givens.male, ...ROW.pools.givens.female]).toContain(p.given);
      if (['byname', 'tradeOrigin', 'sovereign', 'alone'].includes(String(r.form))) expect(familyNameOf(r.name), r.name).toBe('');
      if (r.form === 'father' || r.form === 'mother') expect(familyNameOf(r.name.replace(/ inn ungi$/, '')), r.name).toBe(p.second);
    }
  });
});
