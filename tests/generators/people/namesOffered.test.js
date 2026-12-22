/**
 * WHAT THE EDITOR MAY OFFER FOR A PERSON (`nameMaker.js :: walkOfferedNames`, `nameIsOffered`; the twenty-fifth chair's ruling of 04:50 UTC on
 * 2026-12-21): the names the rules of a name's making can make for a person of the town's own block, and no name of another
 * people's block. The editor's check and its die (`domain/townEdit/typedWords.js :: isPoolName`, `drawPoolName`) read it.
 * RE-AIMED 2026-12-21 by NAMES WIRE 3 (the twenty-fifth chair, 23:04 UTC): no list is built in the product; a small block's names are
 * collected here from the walk, a large row's are walked and never held. Every expectation kept.
 */
import { describe, expect, it } from 'vitest';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { makeName, mesoamericanBlockOf, nameIsOffered, rowOfTown, walkOfferedNames } from '../../../src/generators/people/nameMaker.js';
import { drawPoolName, isPoolName, namedAs } from '../../../src/domain/townEdit/typedWords.js';

const data = /** @type {Record<string, { maleNames: string[], femaleNames: string[], surnames: string[] }>} */ (/** @type {unknown} */ (NAMING_DATA));
const drawnOf = (/** @type {string} */ culture) => ({ male: data[culture].maleNames, female: data[culture].femaleNames, seconds: data[culture].surnames });
/** The names of a small block, each once. @param {any} person @param {typeof NAME_FORM_ROWS} [rows] @returns {string[]} */
const namesOfferedFor = (person, rows = NAME_FORM_ROWS) => { /** @type {Set<string>} */ const out = new Set(); walkOfferedNames(person, rows, (n) => out.add(n)); return [...out]; };
/** A birth (a record's seed) whose town is of the block wanted. @param {(seed: string) => boolean} wanted */
const birthOf = (wanted) => { for (let i = 0; i < 500; i += 1) if (wanted(`offer-${i}`)) return `offer-${i}`; throw new Error('no birth found'); };

describe('what the editor may offer for a person', () => {
  it('a row with blocks offers its town\'s own block alone (the Slavic-inspired)', () => {
    const blocks = /** @type {Record<string, any>} */ (NAME_FORM_ROWS.slavic.blocks);
    for (const [own, other] of [['east', 'south'], ['south', 'east']]) {
      const birth = birthOf((seed) => rowOfTown(NAME_FORM_ROWS.slavic, seed)?.pools === blocks[own].pools);
      for (const gender of ['male', 'female']) {
        const offered = namesOfferedFor({ culture: 'slavic', gender, birth, drawn: drawnOf('slavic') });
        const ownGivens = new Set(blocks[own].pools.givens[gender]);
        const foreign = blocks[other].pools.givens[gender].filter((/** @type {string} */ g) => !ownGivens.has(g));
        expect(foreign.length, `${other}: given names the ${own} block does not hold`).toBeGreaterThan(0);
        expect(offered.length).toBeGreaterThan(100);
        expect(offered.filter((n) => !ownGivens.has(readNameParts(n).given)), `${own} ${gender}: a given name of another block`).toEqual([]);
      }
    }
  });

  it('a town of the day-name block is offered day names alone (the Mesoamerican-inspired)', () => {
    const p = NAME_FORM_ROWS.mesoamerican.pools;
    const birth = birthOf((seed) => mesoamericanBlockOf(seed) === 'day');
    const offered = namesOfferedFor({ culture: 'mesoamerican', gender: 'male', birth, drawn: drawnOf('mesoamerican') });
    expect(offered.length).toBe(p.dayNumbers.length * p.daySigns.length);
    for (const g of p.nahua.everyone.male) expect(offered).not.toContain(g); // anchored: the same offered list is counted whole on the line above
    const nahua = namesOfferedFor({ culture: 'mesoamerican', gender: 'male', birth: birthOf((seed) => mesoamericanBlockOf(seed) === 'nahua'), drawn: drawnOf('mesoamerican') });
    for (const g of p.nahua.everyone.male) expect(nahua).toContain(g);
  });

  it('every name the maker makes lies inside what is offered, row by row', () => {
    for (const culture of Object.keys(NAME_FORM_ROWS)) {
      for (const gender of ['male', 'female']) {
        const birth = `offer-${culture}`;
        const drawn = drawnOf(culture);
        for (const [title, houseKey, tier] of [['the miller', null, 'thorp'], ['the smith', null, 'village'], ['the steward', "Lord's steward", 'town'], ['the guild master', null, 'city'], ['the abbot', null, 'city'], ['the monarch', 'Royal seat', 'city'], ['the lord', 'Noble governor', 'town']]) {
          const person = { culture, gender, birth, title, houseKey, tier, drawn };
          for (let i = 0; i < 80; i += 1) {
            const value = ((i * 7919) % 10007) / 10007;
            const input = { culture, gender, given: drawn[/** @type {'male' | 'female'} */ (gender)][i % 50], second: drawn.seconds[Math.floor(value * drawn.seconds.length)], value, id: `npc_${i}`, title, houseKey, tier, birth, age: i % 9 ? 'in their thirties' : 'in their sixties' };
            const { name, form } = makeName(input);
            if (form === null || name === `${input.given} ${input.second}`) continue; // today's name, where a form has no part to give
            expect(nameIsOffered(name, person), `${culture} ${gender} ${title}: ${name}`).toBe(true);
          }
        }
      }
    }
  });

  it('a culture with no row is offered the drawn lists paired, as before; a person with no gender both lists', () => {
    // RE-AIMED 2026-12-22 by NAMES WIRE 4 (the owner's order, one people a town): the East-Asian-inspired culture has its row now, the last to
    // get one, so the case hands the walk a table with no rows; every expectation kept
    const drawn = drawnOf('east_asian');
    const offered = namesOfferedFor({ culture: 'east_asian', gender: 'female', birth: 'offer-1', drawn }, {});
    expect(offered).toEqual([...new Set(drawn.female.flatMap((g) => drawn.seconds.map((s) => `${g} ${s}`)))]);
    const both = namesOfferedFor({ culture: 'east_asian', gender: undefined, birth: 'offer-1', drawn }, {});
    expect(both.length).toBeGreaterThan(offered.length);
    expect(both).toContain(`${drawn.male[0]} ${drawn.seconds[0]}`);
  });

  it('a ruler\'s and a house\'s forms are offered to those who stand so, and to no one else', () => {
    /** @param {Record<string, unknown>} who @param {RegExp} shape whether any name offered has it */
    const of = (who, shape) => { let any = false; walkOfferedNames({ culture: 'germanic', gender: 'male', birth: 'offer-town', tier: 'city', drawn: drawnOf('germanic'), ...who }, NAME_FORM_ROWS, (n) => { any = any || shape.test(n); }); return any; };
    expect(of({ title: 'the master baker' }, / (II|III|IV|V)$| von /), 'a baker: no number, no house').toBe(false);
    expect(of({ title: 'the monarch', houseKey: 'Royal seat' }, / (II|III|IV|V)$/)).toBe(true);
    expect(of({ title: 'the lord', noble: true }, / von /)).toBe(true);
  });

  it('the editor\'s pool reads it, and offers no name of another culture', () => {
    const town = { config: { culture: 'germanic' }, tier: 'town', _seed: 'offer-town' };
    const card = { gender: 'female', title: 'the miller' };
    const person = { culture: 'germanic', gender: 'female', birth: 'offer-town', title: 'the miller', tier: 'town', drawn: drawnOf('germanic') };
    expect(namedAs(town, card)).toEqual([{ ...person, houseKey: null, veiled: undefined, noble: false, drawn: { ...person.drawn, seconds: person.drawn.seconds.slice(0, Math.round(person.drawn.seconds.length * 0.6)) } }]);
    const pool = Array.from({ length: 300 }, (_, press) => String(drawPoolName(town, card, press, () => true)));
    expect(pool.filter((n) => !nameIsOffered(n, person))).toEqual([]);
    const givens = new Set(data.germanic.femaleNames);
    expect(pool.filter((n) => !givens.has(readNameParts(n).given))).toEqual([]);
    expect(isPoolName(town, card, `${data.germanic.femaleNames[0]} ${data.latin.surnames[0]}`)).toBe(false);
  });
});
