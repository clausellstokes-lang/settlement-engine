/**
 * THE ARABIC-INSPIRED ROW'S POOLS (NAME FORMS C 1, the row's first push: the pools as data with their guard; nothing reads the
 * pools yet, so no birth moves). Read on NAME FORMS MEASURE 2's Arabic-inspired table as the nineteenth chair's N-20 points 2,
 * 3 and 6 accepted it and N-34 point 3 amends it, and on N-138 point 4 (a) (ii). THE GUARD: EACH POOL HOLDS ITS OWN KIND; THE
 * SECOND PARTS ARE AN AUTHORED, CLOSED LIST, NONE OF THE KINDS THAT LEAVE (written here and not read from the data); NO
 * AUTHORED WORD WITHOUT ITS GROUND; nothing the record marks stands in a pool.
 */
import { describe, expect, it } from 'vitest';
import * as P from '../../../src/data/people/nameFormPoolsArabic.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';

const LISTS = NAMING_DATA.arabic;
/**
 * THE RECORD'S MARKS on the given names (the peoples' count: another age's, another culture's, another people's, invented, a
 * title worn as a name; the research lane's one name that does not stand) and the second spellings held out.
 */
const MARKED_GIVEN = ['Ahmed', 'Akhtar', 'Nasser', 'Sadeq', 'Sameer', 'Irfan', 'Jassim', 'Kasim', 'Nureddin', 'Wissam', 'Chakib',
  'Daoud', 'Emad', 'Ghulam', 'Hicham', 'Nadia', 'Yasmin', 'Iman', 'Noura', 'Rania', 'Selma', 'Soha', 'Suhad', 'Tabassum', 'Widad',
  'Wijdan', 'Dina', 'Intisar', 'Kausar', 'Lujain', 'Noor', 'Reem', 'Shahd', 'Khulood', 'Lina', 'Maisa', 'Ola', 'Rand', 'Sawsan',
  'Taghrid', 'Yara', 'Zena', 'Abir', 'Banan', 'Duha', 'Haneen', 'Ibtisam', 'Jana', 'Mais', 'Oula', 'Razan', 'Tamara', 'Uzma',
  'Vidha', 'Waad', 'Yasmeen', 'Zara', 'Alaa', 'Suad',
  'Daud', 'Hassan', 'Omar', 'Zaid', 'Maalik', 'Jamilah', 'Mariam', "Ra'id", 'Dhul-Nun'];
/**
 * THE KINDS THAT LEAVE (N-20 point 3 (d)), as NAME FORMS MEASURE 2's DATA line and the peoples' count name them: real cities and
 * lands, one famous person's own name, a sacred lineage, a dynasty, a name of God, half a name, another age's movement; with the
 * dynasties and sacred lineages the seat recalls (a list of exclusion only).
 */
const LEAVE = ['al-Baghdadi', 'al-Dimashqi', 'al-Misri', 'al-Masri', 'al-Basri', 'al-Mawsili', 'al-Halabi', 'al-Iraqi',
  'al-Andalusi', 'al-Maghribi', 'al-Najdi', 'al-Omani', 'al-Yamani', 'al-Suri', 'al-Fasi', 'al-Isfahani', 'al-Tusi', 'al-Bukhari',
  'al-Rumi', 'al-Libi', 'al-Yafi', 'al-Farabi', 'al-Ghazali', 'al-Jazari', 'al-Kindi', 'al-Tabari', 'al-Qurashi', 'al-Zubayri',
  'al-Hassan', 'al-Umayyad', 'al-Rahman', 'al-Malik', 'al-Qadir', 'al-Aziz', 'al-Jabbar', 'al-Amin', 'al-Hakim', 'al-Zahir',
  'al-Din', 'al-Dawla', 'al-Wahabi', 'al-Rifai', 'al-Waqqas', 'al-Rashidi',
  'al-Abbasi', 'al-Fatimi', 'al-Ayyubi', 'al-Hamdani', 'al-Tuluni', 'al-Bahri', 'al-Burji', 'al-Hashimi', 'al-Alawi',
  'al-Husayni', 'al-Hasani', 'al-Uthmani', 'al-Karaki', 'al-Madani'];
/** names of God, never a title of reign (N-20 point 3; NAME FORMS MEASURE 2's DATA line) */
/** struck by the chair (13:21 UTC on 2026-12-14) */
const STRUCK = ['al-Mujahid', 'al-Hallaj'];
const GOD = ['al-Zahir', 'al-Muizz', 'al-Nasir', 'al-Adil', 'al-Aziz', 'al-Malik', 'al-Hakim', 'al-Rahman', 'al-Qadir',
  'al-Jabbar', 'al-Amin'];
const COLOURS = /\b(White|Black|Red|Green|Blue|Yellow|Brown|Grey|Gray|Fair|Dark|Ruddy|Swarthy)\b/;

const GIVEN = { men: P.ARABIC_MEN, women: P.ARABIC_WOMEN };
const SECOND = {
  trades: P.ARABIC_TRADES, places: Object.values(P.ARABIC_PLACE_WORDS), families: P.ARABIC_FAMILIES,
  tribes: P.ARABIC_TRIBES, houses: P.ARABIC_HOUSES, regnal: [...P.ARABIC_REGNAL, P.ARABIC_REGNAL_WOMAN],
  honorifics: P.ARABIC_HONORIFICS, nicknames: P.ARABIC_NICKNAMES,
};
const ALL_GIVEN = [...P.ARABIC_MEN, ...P.ARABIC_WOMEN];
const ALL_SECOND = Object.values(SECOND).flat();
const ALL = [...ALL_GIVEN, ...ALL_SECOND];

describe('the Arabic-inspired pools: each pool holds its own kind', () => {
  it('no pool holds a word twice; no given name is both a man\'s and a woman\'s; no second part stands in two of the lists of belonging', () => {
    for (const [key, pool] of Object.entries({ ...GIVEN, ...SECOND })) expect(new Set(pool).size, key).toBe(pool.length);
    expect(new Set(ALL_GIVEN).size).toBe(ALL_GIVEN.length);
    const belonging = [...P.ARABIC_TRADES, ...SECOND.places, ...P.ARABIC_FAMILIES, ...P.ARABIC_TRIBES, ...P.ARABIC_HOUSES,
      ...SECOND.regnal];
    expect(new Set(belonging).size).toBe(belonging.length);
  });
  it('the given names meet the bar of 70 a sex; the women\'s are the list\'s and the research lane\'s thirty that stand', () => {
    expect(P.ARABIC_MEN.length).toBeGreaterThanOrEqual(70);
    expect(P.ARABIC_WOMEN.length).toBeGreaterThanOrEqual(70);
    expect(P.ARABIC_WOMEN_RESEARCHED.length).toBe(30);
    expect(P.ARABIC_MEN).toContain('Abdullah');
  });
  it('every name of belonging, title of reign and trade\'s word is one word after "al-"; an honorific ends in "al-Dawla"; a nickname is plain English after "the", no colour word', () => {
    for (const n of [...P.ARABIC_TRADES, ...SECOND.places, ...P.ARABIC_FAMILIES, ...P.ARABIC_TRIBES, ...P.ARABIC_HOUSES,
      ...SECOND.regnal]) expect(n, n).toMatch(/^al-[A-Z][a-z]+$/);
    for (const n of P.ARABIC_HONORIFICS) expect(n, n).toMatch(/^[A-Z][a-z]+ al-Dawla$/);
    for (const n of P.ARABIC_NICKNAMES) {
      expect(n, n).toMatch(/^the [A-Z][A-Za-z-]+$/);
      expect(n, n).not.toMatch(COLOURS);
    }
  });
  it('every own trade\'s word is a word of the trades; a home elsewhere is a town half of the lists made "al-<half>i"', () => {
    for (const w of Object.values(P.ARABIC_TRADE_OF)) expect(P.ARABIC_TRADES, w).toContain(w);
    for (const [half, word] of Object.entries(P.ARABIC_PLACE_WORDS)) {
      expect(LISTS.settlementPrefixes, half).toContain(half);
      expect(word).toBe(`al-${half}i`);
    }
  });
});

describe('the Arabic-inspired pools: the closed list holds none of the kinds that leave', () => {
  it('no second part is a real city or land, a famous person\'s own name, a sacred lineage, a dynasty, a name of God or half a name', () => {
    for (const n of [...LEAVE, ...STRUCK]) expect(ALL_SECOND, n).not.toContain(n);
  });
  it('no title of reign is a name of God', () => {
    for (const n of GOD) expect(P.ARABIC_REGNAL, n).not.toContain(n);
  });
  it('no family\'s, tribe\'s or house\'s name is a given name of the pools with "al-" before it (none is made by a rule over the given names)', () => {
    const kin = [...P.ARABIC_FAMILIES, ...P.ARABIC_TRIBES, ...P.ARABIC_HOUSES];
    for (const g of ALL_GIVEN) expect(kin, g).not.toContain(`al-${g}`);
  });
  it('the guard list of a sultan\'s whole name pairs a title of the pool with a given name, and holds those a pool\'s name would rebuild', () => {
    for (const pair of P.ARABIC_PAIRS_OF_HISTORY) expect(P.ARABIC_REGNAL.some((t) => pair.startsWith(`${t} `)), pair).toBe(true);
    for (const pair of ['al-Ashraf Musa', 'al-Mansur Ibrahim', 'al-Muzaffar Umar']) expect(P.ARABIC_PAIRS_OF_HISTORY).toContain(pair);
  });
});

describe('the Arabic-inspired pools: no authored word without its ground; nothing marked', () => {
  const listedUnmarked = new Set([...LISTS.maleNames, ...LISTS.femaleNames, ...LISTS.surnames].filter((n) => !MARKED_GIVEN.includes(n)));
  it('every word the culture\'s lists do not hold unmarked is the research lane\'s, a home elsewhere made by the device\'s rule, or has its ground', () => {
    const authored = ALL.filter((n) => !listedUnmarked.has(n) && !P.ARABIC_WOMEN_RESEARCHED.includes(n) && !SECOND.places.includes(n));
    expect(authored.length).toBeGreaterThan(0);
    for (const n of authored) expect(Object.hasOwn(P.ARABIC_GROUNDS, n), n).toBe(true);
  });
  it('every ground names a word of a pool that the lists do not hold unmarked', () => {
    for (const n of Object.keys(P.ARABIC_GROUNDS)) {
      expect(ALL, n).toContain(n);
      expect(listedUnmarked.has(n), n).toBe(false);
      expect(String(P.ARABIC_GROUNDS[/** @type {keyof typeof P.ARABIC_GROUNDS} */ (n)]).length, n).toBeGreaterThan(3);
    }
  });
  it('no name the record marks, and no second spelling held out, stands in a pool', () => {
    for (const n of MARKED_GIVEN) expect(ALL, n).not.toContain(n);
  });
  it('every given name of the lists that is unmarked and no second spelling stands in its pool (nothing dropped unsaid)', () => {
    for (const n of LISTS.maleNames.filter((x) => !MARKED_GIVEN.includes(x) && !LISTS.femaleNames.includes(x))) {
      expect(P.ARABIC_MEN, n).toContain(n);
    }
    for (const n of LISTS.femaleNames.filter((x) => !MARKED_GIVEN.includes(x))) expect(P.ARABIC_WOMEN, n).toContain(n);
  });
});
