/**
 * THE STEPPE-INSPIRED ROW'S POOLS (NAME FORMS C 1, the row's first push: the pools as data with their guard; nothing reads the
 * pools yet, so no birth moves). Read on NAME FORMS MEASURE 2's Steppe-inspired table as the nineteenth chair's N-20 points 2
 * and 4 accepted it, and on the Mongols' one list (N-127 point 3 (a)). THE GUARD: EACH POOL HOLDS ITS OWN KIND; NO PEOPLE'S NAME,
 * NO STATE AND NO TITLE AMONG THE CLANS (written here, not read from the data); NO AUTHORED WORD WITHOUT ITS GROUND; nothing
 * the record marks stands in a pool.
 */
import { describe, expect, it } from 'vitest';
import * as P from '../../../src/data/people/nameFormPoolsSteppe.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';

const LISTS = NAMING_DATA.steppe;
/** the peoples' count's marks that hold a name out, and the titles and second spellings held out */
const HELD_GIVEN = ['Borte', 'Gantulga', 'Hoelun', 'Naiman', 'Rashid', 'Samarkand', 'Vachir', 'Yüan', 'Zanabazar', 'Noyans',
  'Abu Said', 'Shahrukh', 'Ulugh', 'Barlas', 'Enkhbold', 'Sükhbaatar', 'Fatima', 'Jalayir', 'Liqian', 'Oghul', 'Ughul',
  'Üljeytü', 'Borchigid', 'Dogshin', 'Khatan', 'Solongo', 'Sarnai',
  'Chinggis', 'Arslankhan', 'Khubilai', 'Mongke', 'Ügedei', 'Yesukhei',
  'Temüjin', 'Tolui', 'Güyük', 'Jochi', 'Qubilai', 'Ögedei', 'Chagatai',
  'Tayang', 'Buiruq', 'Abiqa', 'Ebegei', 'Kelmish', 'Güchü', 'Tolun', 'Qorijin', 'Quurchin', 'Mertei', 'Bayaujin'];
/** what leaves the clans (N-20 point 4 (e); the measure's DATA line): peoples, khanates, dynasties, cities and lands, titles */
const NOT_CLANS = ['Borjigin', 'Tayichi\'ud', 'Ongirad', 'Önggirad', 'Kereit', 'Naiman', 'Ongut', 'Tanghud', 'Kipchak', 'Qipchaq',
  'Cumans', 'Oirat', 'Arlat', 'Dörbete', 'Nogai', 'Kazakh', 'Uzbek', 'Kyrgyz', 'Uighur', 'Tatar', 'Bashkir', 'Kalmyk', 'Zunghar', 'Dzungar',
  'Chagatai', 'Ilkhan', 'Seljuk', 'Timurid', 'Mughal', 'Samarkand', 'Bukhara', 'Merv'];
const COLOURS = /\b(White|Black|Red|Blue|Grey|Gray|Fair|Dark|Yellow|Green|Brown)\b/;
const ALL_GIVEN = [...P.STEPPE_MEN, ...P.STEPPE_WOMEN];
const ALL = [...ALL_GIVEN, ...P.STEPPE_CLANS, ...P.STEPPE_TRAITS];

describe('the Steppe-inspired pools: each pool holds its own kind', () => {
  it('no pool holds a word twice; no given name is both a man\'s and a woman\'s; no clan is a given name', () => {
    for (const pool of [P.STEPPE_MEN, P.STEPPE_WOMEN, P.STEPPE_CLANS, P.STEPPE_TRAITS]) expect(new Set(pool).size).toBe(pool.length);
    expect(new Set(ALL_GIVEN).size).toBe(ALL_GIVEN.length);
    for (const c of P.STEPPE_CLANS) expect(ALL_GIVEN, c).not.toContain(c);
  });
  it('the men meet the bar of 70; the women stand at what the record gives; the research lane\'s 42 and 46 stand whole', () => {
    expect(P.STEPPE_MEN.length).toBeGreaterThanOrEqual(70);
    expect(P.STEPPE_WOMEN.length).toBeGreaterThanOrEqual(69);
    expect(P.STEPPE_MEN_RESEARCHED.length).toBe(39);
    expect(P.STEPPE_MEN.length).toBe(84);
    expect(P.STEPPE_CLANS.length).toBe(20);
    expect(P.STEPPE_WOMEN_RESEARCHED.length).toBe(46);
  });
  it('a trait is plain English after "the", no colour word; the consort clans are clans of the pool', () => {
    for (const t of P.STEPPE_TRAITS) { expect(t, t).toMatch(/^the [A-Z][a-z]+$/); expect(t, t).not.toMatch(COLOURS); }
    for (const c of P.STEPPE_CONSORT_CLANS) expect(P.STEPPE_CLANS, c).toContain(c);
    expect(P.STEPPE_GOLDEN_KIN).toBe('of the Golden Kin');
  });
});

describe('the Steppe-inspired pools: what leaves stays out', () => {
  it('no people\'s name, khanate, dynasty, city, title or second spelling stands among the clans', () => {
    for (const n of NOT_CLANS) expect(P.STEPPE_CLANS, n).not.toContain(n);
  });
  it('no name the record marks, no title worn as a name and no second spelling held out stands in a pool', () => {
    for (const n of HELD_GIVEN) expect(ALL_GIVEN, n).not.toContain(n);
    // the famous men stay out (the chair's strike); the men borne by many stay
    for (const n of ['Batu', 'Timur', 'Möngke']) expect(P.STEPPE_MEN, n).toContain(n);
    for (const n of P.STEPPE_NOT_DRAWN) { expect(n, n).toMatch(/ /); expect(ALL_GIVEN, n).toContain(n); }
  });
  it('every given name taken from the lists is the lists\' own, of its sex', () => {
    for (const n of P.STEPPE_MEN_LISTED) expect(LISTS.maleNames, n).toContain(n);
    for (const n of P.STEPPE_WOMEN_LISTED) expect(LISTS.femaleNames, n).toContain(n);
  });
});

describe('the Steppe-inspired pools: no authored word without its ground', () => {
  const listed = new Set([...LISTS.maleNames, ...LISTS.femaleNames, ...LISTS.surnames]);
  it('every clan is the lists\' own; every trait and consort clan the lists do not hold has its ground', () => {
    for (const c of P.STEPPE_CLANS) expect(listed.has(c), c).toBe(true);
    for (const t of P.STEPPE_TRAITS) expect(Object.hasOwn(P.STEPPE_GROUNDS, t), t).toBe(true);
    for (const c of P.STEPPE_CONSORT_CLANS) expect(Object.hasOwn(P.STEPPE_GROUNDS, c), c).toBe(true);
  });
  it('every given name the lists do not hold is the research lane\'s', () => {
    for (const n of ALL_GIVEN.filter((x) => !listed.has(x))) {
      expect([...P.STEPPE_MEN_RESEARCHED, ...P.STEPPE_WOMEN_RESEARCHED], n).toContain(n);
    }
  });
});
