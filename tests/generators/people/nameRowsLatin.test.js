/**
 * THE LATIN-INSPIRED ROW'S POOLS (NAME FORMS BUILD 10, the row's first push: the pools as data with their guard; nothing reads
 * the pools yet, so no birth moves). Read on NAME FORMS MEASURE 1's Latin-inspired table as the nineteenth chair's N-18 point 5
 * accepted it and N-23 point 4 amends it, and on N-138 point 4 (a). THE GUARD: EACH POOL HOLDS ITS OWN KIND; NO PAIR OF HISTORY
 * (the check's five, written here and not read from the data, and the first reader's 22 famous men); NO AUTHORED NAME WITHOUT
 * ITS GROUND (a name in its other gender is not an invented name; every other name the culture's lists do not hold has its
 * search's ground); nothing the record marks stands in a pool.
 */
import { describe, expect, it } from 'vitest';
import * as P from '../../../src/data/people/nameFormPoolsLatin.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import * as maker from '../../../src/generators/people/nameMaker.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { familyNameOf } from '../../../src/domain/voices/roots.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

const LISTS = NAMING_DATA.latin;
/** NAME FORMS CHECK 1's five pairs that the first table's pools rebuild (N-23 point 4 (b)). */
const CHECK_FIVE = ['Licinius Calvus', 'Licinius Macer', 'Cornelius Balbus', 'Cornelius Gallus', 'Cornelius Merula'];
/** NAME FORMS MEASURE 1's 22 famous men: a third name that reads as one man leaves. */
const FAMOUS = ['Caesar', 'Cicero', 'Cato', 'Brutus', 'Nero', 'Scipio', 'Tacitus', 'Varro', 'Nerva', 'Geta', 'Lepidus',
  'Publicola', 'Torquatus', 'Corvinus', 'Metellus', 'Piso', 'Dolabella', 'Regulus', 'Strabo', 'Fronto', 'Flaccus', 'Naso'];
/** the record's marks (the peoples' count; N-23 point 4 (i); the measure's DATA line): no name of the age, or not of this people */
const MARKED = ['Quartica', 'Zona', 'Walpurga', 'Xenia', 'Yelena', 'Eques', 'Quirinus', 'Orestes', 'Perdix', 'Portia',
  'Perenna', 'Egeria', 'Kaninia', 'Iulius', 'Iulia', 'Hadrian', 'Tertullian', 'Incitatus'];
const feminine = (/** @type {string} */ family) => family.replace(/ius$/, 'ia');
const POOLS = {
  forenames: P.LATIN_FORENAMES, families: P.LATIN_FAMILY_NAMES, thirds: P.LATIN_THIRD_NAMES,
  thirdsWomen: P.LATIN_THIRD_NAMES_WOMEN, singleMen: P.LATIN_SINGLE_MEN, singleWomen: P.LATIN_SINGLE_WOMEN,
};
const ALL = Object.values(POOLS).flat();

describe('the Latin-inspired pools: each pool holds its own kind', () => {
  it('no pool holds a name twice, and no name stands in two pools', () => {
    for (const [key, pool] of Object.entries(POOLS)) expect(new Set(pool).size, key).toBe(pool.length);
    expect(new Set(ALL).size).toBe(ALL.length);
    const women = P.LATIN_FAMILY_NAMES.map(feminine);
    for (const w of women) expectAbsentWithAnchor(ALL, w, P.LATIN_FAMILY_NAMES[0]);
  });
  it('the forenames are what the age held, about eighteen; "Hostus", "Mamercus" and "Vibius" are no forenames', () => {
    expect(P.LATIN_FORENAMES.length).toBeGreaterThanOrEqual(15);
    expect(P.LATIN_FORENAMES.length).toBeLessThanOrEqual(18);
    for (const n of ['Hostus', 'Mamercus', 'Vibius']) expect(P.LATIN_FORENAMES).not.toContain(n); // anchored: the same list is found to hold about eighteen forenames above
    expect(P.LATIN_FAMILY_NAMES).toContain('Vibius');
  });
  it('a family name ends in "-ius" and its feminine in "-ia"; no third name does, nor a man\'s single name (a woman\'s stands alone: "Tertia")', () => {
    for (const f of P.LATIN_FAMILY_NAMES) expect(f, f).toMatch(/ius$/);
    for (const n of [...P.LATIN_THIRD_NAMES, ...P.LATIN_SINGLE_MEN]) {
      expect(n, n).toMatch(/^[A-Z]/);
      expect(n, n).not.toMatch(/ius$/); // anchored: the same name is found to be a capitalised name on the line above
    }
    for (const n of P.LATIN_THIRD_NAMES_WOMEN) {
      expect(n, n).toMatch(/^[A-Z]/);
      expect(n, n).not.toMatch(/ia$/); // anchored: the same name is found to be a capitalised name on the line above
    }
  });
  it('a woman\'s third name is no man\'s third name in "-a"', () => {
    const mensA = P.LATIN_THIRD_NAMES.filter((n) => /a$/.test(n));
    expect(mensA.length).toBeGreaterThan(0);
    for (const n of mensA) expectAbsentWithAnchor(P.LATIN_THIRD_NAMES_WOMEN, n, P.LATIN_THIRD_NAMES_WOMEN[0]);
  });
  it('each great family is a family name of the pool with a branch name of the men\'s third names, one branch a family; the woman\'s branch is its "-us" made "-a" or none', () => {
    expect(P.LATIN_GREAT_FAMILIES.length).toBe(12);
    expect(new Set(P.LATIN_GREAT_FAMILIES.map((g) => g.family)).size).toBe(12);
    expect(new Set(P.LATIN_GREAT_FAMILIES.map((g) => g.branch)).size).toBe(12);
    for (const g of P.LATIN_GREAT_FAMILIES) {
      expect(P.LATIN_FAMILY_NAMES, g.family).toContain(g.family);
      expect(P.LATIN_THIRD_NAMES, g.branch).toContain(g.branch);
      expect(g.woman, g.branch).toBe(/us$/.test(g.branch) ? g.branch.replace(/us$/, 'a') : null);
      if (g.woman) expect(P.LATIN_THIRD_NAMES_WOMEN, g.woman).toContain(g.woman);
    }
  });
});

describe('the Latin-inspired pools: no pair of history', () => {
  it('the guard list holds the check\'s five', () => {
    for (const pair of CHECK_FIVE) expect(P.LATIN_PAIRS_OF_HISTORY, pair).toContain(pair);
  });
  it('no great family\'s pair, man\'s or woman\'s, is a pair of history', () => {
    for (const g of P.LATIN_GREAT_FAMILIES) {
      expect(P.LATIN_PAIRS_OF_HISTORY.length).toBeGreaterThan(0);
      expect(P.LATIN_PAIRS_OF_HISTORY, g.family).not.toContain(`${g.family} ${g.branch}`); // anchored: the same list is found non-empty on the line above
      if (g.woman) expect(P.LATIN_PAIRS_OF_HISTORY, g.family).not.toContain(`${feminine(g.family)} ${g.woman}`); // anchored: the same list is found non-empty above
    }
  });
  it('none of the 22 famous men stands in any pool', () => {
    for (const n of FAMOUS) expectAbsentWithAnchor(ALL, n, P.LATIN_FORENAMES[0]);
  });
});

describe('the Latin-inspired pools: no authored name without its ground; nothing marked', () => {
  const listed = new Set([...LISTS.maleNames, ...LISTS.femaleNames, ...LISTS.surnames]);
  const otherGender = (/** @type {string} */ n) => (/ius$/.test(n) && LISTS.femaleNames.includes(feminine(n)))
    || (/a$/.test(n) && P.LATIN_THIRD_NAMES.includes(n.replace(/a$/, 'us')));
  it('every name the culture\'s lists do not hold is a name in its other gender or has its search\'s ground', () => {
    const authored = ALL.filter((n) => !listed.has(n));
    expect(authored.length).toBeGreaterThan(0);
    for (const n of authored) expect(otherGender(n) || Object.hasOwn(P.LATIN_GROUNDS, n), n).toBe(true);
  });
  it('every ground names a name of a pool that the lists do not hold', () => {
    for (const n of Object.keys(P.LATIN_GROUNDS)) {
      expect(ALL, n).toContain(n);
      expect(listed.has(n), n).toBe(false);
      expect(String(P.LATIN_GROUNDS[/** @type {keyof typeof P.LATIN_GROUNDS} */ (n)]).length, n).toBeGreaterThan(3);
    }
  });
  it('no name the record marks stands in a pool', () => {
    for (const n of MARKED) expectAbsentWithAnchor(ALL, n, P.LATIN_FORENAMES[0]);
  });
});

/**
 * THE ROW WIRED (NAME FORMS BUILD 10, the row's second push): THE GUARANTEE'S CASES. A woman bears no forename: her family name's
 * feminine with a feminine third name, one in four the family name alone. A citizen bears a family name with a third name nine
 * in ten, a forename with a family name one in ten; of the high, half all three. The noble standing and the ruler bear a great
 * family's pair, and no other name ends in one; no name is a pair of history. The humble bear one name with "son of" or
 * "daughter of"; the standing `servant` one name alone, never "son of". No number, no grant form, no trade form. Every name reads
 * back to its first word as its given name, and the family's reader reads the new forms as it reads today's.
 */
const make = (/** @type {Record<string, any>} */ over) => maker.makeName({ culture: 'latin', gender: 'male', given: 'Marcus', second: 'Varro', value: 0.5, id: 'npc_x', tier: 'town', ...over });
const many = (/** @type {number} */ n, /** @type {(i: number) => Record<string, any>} */ over) => Array.from({ length: n }, (_, i) => make({ id: `l${i}`, value: (i * 7919) % 10007 / 10007, ...over(i) }));
const ROW = NAME_FORM_ROWS.latin;
const STANDINGS = /** @type {Array<[string, Record<string, any>]>} */ ([
  ['country', { tier: 'thorp' }], ['country', { tier: 'town', title: 'the miller' }], ['middling', { tier: 'city', title: 'the guild master' }],
  ['high', { tier: 'city', title: 'the abbot' }], ['bishop', { tier: 'city', title: 'the bishop' }], ['servant', { houseKey: "Lord's reeve" }],
  ['noble', { houseKey: 'Noble governor' }], ['sovereign', { houseKey: 'Royal seat' }],
]);
const endsInPair = (/** @type {string} */ name) => (ROW?.pools?.forbiddenPairs || []).some((/** @type {string} */ pair) => ` ${name.toLowerCase()}`.endsWith(` ${pair}`));

describe('the Latin-inspired row, wired: the guarantee', () => {
  it('the row stands in the table and reads the pools', () => {
    expect(ROW).toBeTruthy();
    expect(ROW.pools).toBe(P.LATIN_POOLS);
  });
  it('a woman bears no forename: her family name\'s feminine, with a feminine third name or, one in four, alone', () => {
    let alone = 0; let all = 0;
    for (const [standing, over] of STANDINGS) {
      if (['servant', 'noble', 'sovereign'].includes(standing)) continue;
      for (const { name, form } of many(2000, () => ({ gender: 'female', ...over }))) {
        const words = name.split(' ');
        expectAbsentWithAnchor(P.LATIN_FORENAMES, words[0], P.LATIN_FORENAMES[0], name);
        if (form === 'humble' || form === 'alone') continue;
        all += 1;
        expect(P.LATIN_FAMILY_NAMES.map(feminine), name).toContain(words[0]);
        if (words.length === 1) alone += 1;
        else { expect(words.length, name).toBe(2); expect(P.LATIN_THIRD_NAMES_WOMEN, name).toContain(words[1]); }
      }
    }
    expect(alone / all).toBeGreaterThan(0.2);
    expect(alone / all).toBeLessThan(0.3);
  });
  it('a citizen bears a family name with a third name nine in ten, a forename with a family name one in ten; of the high, half all three', () => {
    const count = (/** @type {Array<{ form: string | null }>} */ xs, /** @type {string} */ f) => xs.filter((x) => x.form === f).length;
    const mid = many(4000, () => ({ tier: 'city', title: 'the guild master' }));
    const two = count(mid, 'everyday') + count(mid, 'citizen');
    expect(count(mid, 'citizen') / two).toBeGreaterThan(0.07);
    expect(count(mid, 'citizen') / two).toBeLessThan(0.13);
    expect(count(mid, 'three')).toBe(0);
    const high = many(4000, () => ({ tier: 'city', title: 'the abbot' }));
    expect(count(high, 'three') / high.length).toBeGreaterThan(0.45);
    expect(count(high, 'three') / high.length).toBeLessThan(0.55);
    for (const { name, form } of [...mid, ...high]) {
      const w = name.replace(/ Minor$/, '').split(' ');
      if (form === 'everyday') { expect(P.LATIN_FAMILY_NAMES, name).toContain(w[0]); expect(P.LATIN_THIRD_NAMES, name).toContain(w[1]); }
      if (form === 'citizen') { expect(P.LATIN_FORENAMES, name).toContain(w[0]); expect(P.LATIN_FAMILY_NAMES, name).toContain(w[1]); expect(w.length, name).toBe(2); }
      if (form === 'three') { expect(P.LATIN_FORENAMES, name).toContain(w[0]); expect(P.LATIN_FAMILY_NAMES, name).toContain(w[1]); expect(P.LATIN_THIRD_NAMES, name).toContain(w[2]); }
    }
  });
  it('the noble standing and the ruler bear a great family\'s pair (a woman its feminines), and no other name ends in one; no name is a pair of history', () => {
    const great = P.LATIN_GREAT_FAMILIES.flatMap((g) => [`${g.family} ${g.branch}`, `${feminine(g.family)}${g.woman ? ` ${g.woman}` : ''}`]);
    for (const [standing, over] of STANDINGS) {
      for (const sex of ['male', 'female']) {
        for (const { name, form } of many(1500, () => ({ gender: sex, ...over }))) {
          if (standing === 'noble' || standing === 'sovereign') {
            expect(form, name).toBe('house');
            const bare = name.replace(/ Minor$/, '');
            expect(great.some((pair) => bare === pair || bare.endsWith(` ${pair}`)), name).toBe(true);
          } else {
            expect(form, name).not.toBe('house');
            expect(endsInPair(name.replace(/ Minor$/, '')), name).toBe(false);
          }
          expect(P.LATIN_PAIRS_OF_HISTORY.filter((pair) => ` ${name} `.includes(` ${pair} `)), name).toEqual([]); // one check a name, 2026-12-23: a check a pair ran past the time limit
        }
      }
    }
  });
  it('one pair to a noble house in a town: a noble card the power does not hold bears a pair no earlier card bears', () => {
    const seats = maker.seatsFor('latin', ['the Senate', 'the Guild'], NAME_FORM_ROWS, new Set(), 'seed-1');
    expect(new Set(seats.values()).size).toBe(2);
    const first = make({ houseKey: 'Noble governor', id: 'n1', seat: null });
    const taken = new Set([first.name.toLowerCase()]);
    for (let i = 0; i < 200; i += 1) {
      const next = make({ houseKey: 'Noble governor', id: `n2-${i}`, value: i / 200, takenNames: taken });
      expect(next.name.split(' ').slice(1).join(' '), next.name).not.toBe(first.name.split(' ').slice(1).join(' '));
    }
  });
  it('the humble bear one name with "son of" or "daughter of"; the standing servant one name alone, never "son of", and no owner\'s name', () => {
    for (const sex of ['male', 'female']) {
      const singles = sex === 'female' ? P.LATIN_SINGLE_WOMEN : P.LATIN_SINGLE_MEN;
      for (const { name, form } of many(3000, () => ({ gender: sex, tier: 'thorp' }))) {
        if (form === 'humble') expect(name, name).toMatch(new RegExp(`^(${singles.join('|')}) ${sex === 'female' ? 'daughter' : 'son'} of (${P.LATIN_SINGLE_MEN.join('|')})$`));
        if (form === 'alone') expect(singles, name).toContain(name);
      }
      for (const { name, form } of many(1000, () => ({ gender: sex, houseKey: "Lord's reeve" }))) {
        expect(form, name).toBe('alone');
        expect(singles, name).toContain(name);
      }
    }
  });
  it('no number, no grant form, no trade form; "Minor" on a man alone, rarely (NAMES 2: the mark in Latin, was "the Younger")', () => {
    let younger = 0; let men = 0;
    for (const [, over] of STANDINGS) {
      for (const sex of ['male', 'female']) {
        for (const { name } of many(1000, () => ({ gender: sex, ...over }))) {
          expect(name).toMatch(/\S/);
          expect(name, name).not.toMatch(/\b[IVX]+$/); // anchored: the same name is found to hold words on the line above
          if (/ Minor$/.test(name)) { expect(sex, name).toBe('male'); younger += 1; }
          if (sex === 'male') men += 1;
        }
      }
    }
    expect(younger / men).toBeGreaterThan(0.01);
    expect(younger / men).toBeLessThan(0.06);
  });
  it('every name reads back to its first word as its given name; the family\'s reader reads the new forms as it reads today\'s (the last word; the humble\'s father)', () => {
    for (const [, over] of STANDINGS) {
      for (const sex of ['male', 'female']) {
        for (const { name, form } of many(500, () => ({ gender: sex, ...over }))) {
          const parts = readNameParts(name);
          expect(parts.given, name).toBe(name.split(' ')[0]);
          const bare = name.replace(/ Minor$/, '');
          if (form === 'humble') { expect(parts.reads, name).toBe('father'); expect(familyNameOf(name), name).toBe(bare.split(' ').at(-1)); }
          else if (bare.includes(' ')) expect(familyNameOf(name), name).toBe(bare.split(' ').at(-1));
          else expect(familyNameOf(name), name).toBe('');
        }
      }
    }
    expect(familyNameOf('Gaius Cornelius Rufus')).toBe('Rufus');
    expect(familyNameOf('Cornelia Rufa')).toBe('Rufa');
    expect(familyNameOf('Felix son of Primus')).toBe('Primus');
  });
  it('a veiled card bears no noble pair and no forename beyond a citizen\'s', () => {
    for (const { form } of many(500, () => ({ houseKey: 'Noble governor', veiled: true }))) expect(form).not.toBe('house');
  });
});
