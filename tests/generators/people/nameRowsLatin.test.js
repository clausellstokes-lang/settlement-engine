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
    for (const w of women) expect(ALL, w).not.toContain(w);
  });
  it('the forenames are what the age held, about eighteen; "Hostus", "Mamercus" and "Vibius" are no forenames', () => {
    expect(P.LATIN_FORENAMES.length).toBeGreaterThanOrEqual(15);
    expect(P.LATIN_FORENAMES.length).toBeLessThanOrEqual(18);
    for (const n of ['Hostus', 'Mamercus', 'Vibius']) expect(P.LATIN_FORENAMES).not.toContain(n);
    expect(P.LATIN_FAMILY_NAMES).toContain('Vibius');
  });
  it('a family name ends in "-ius" and its feminine in "-ia"; no third name does, nor a man\'s single name (a woman\'s stands alone: "Tertia")', () => {
    for (const f of P.LATIN_FAMILY_NAMES) expect(f, f).toMatch(/ius$/);
    for (const n of [...P.LATIN_THIRD_NAMES, ...P.LATIN_SINGLE_MEN]) expect(n, n).not.toMatch(/ius$/);
    for (const n of P.LATIN_THIRD_NAMES_WOMEN) expect(n, n).not.toMatch(/ia$/);
  });
  it('a woman\'s third name is no man\'s third name in "-a"', () => {
    const mensA = P.LATIN_THIRD_NAMES.filter((n) => /a$/.test(n));
    expect(mensA.length).toBeGreaterThan(0);
    for (const n of mensA) expect(P.LATIN_THIRD_NAMES_WOMEN, n).not.toContain(n);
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
      expect(P.LATIN_PAIRS_OF_HISTORY, g.family).not.toContain(`${g.family} ${g.branch}`);
      if (g.woman) expect(P.LATIN_PAIRS_OF_HISTORY, g.family).not.toContain(`${feminine(g.family)} ${g.woman}`);
    }
  });
  it('none of the 22 famous men stands in any pool', () => {
    for (const n of FAMOUS) expect(ALL, n).not.toContain(n);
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
    for (const n of MARKED) expect(ALL, n).not.toContain(n);
  });
});
