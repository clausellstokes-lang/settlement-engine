/**
 * THE SOUTH-ASIAN-INSPIRED ROW'S POOLS (NAME FORMS D 1, the row's first push: the pools as data with their guard; nothing reads
 * the pools yet, so no birth moves). Read on NAME FORMS MEASURE 3's South-Asian-inspired table as the nineteenth chair's N-19
 * point 8 accepted it and N-32 point 5 and N-34 point 3 amend it. THE GUARD: EACH POOL HOLDS ITS OWN KIND (a given name, a
 * town's half, a trade's plain word); NO AUTHORED NAME (every given name is the culture's list's or the research's that stands,
 * written here and not read from the data); NO SECOND NAME OF TODAY'S LIST SERVES AS A LABEL but the given names among them;
 * NOTHING THE RECORD MARKS STANDS IN A POOL (a god's bare name, the check's names beside the forms, the holy cities' halves).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as P from '../../../src/data/people/nameFormPoolsSouthAsian.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';

const LISTS = NAMING_DATA.south_asian;
/** NAMES CHECK 1's Indo-Aryan entries that stand (at `b046a89f8cde`), with N-125 point 4's six of a tale. */
const RESEARCH_MEN = ['Devapala', 'Dharmapala', 'Mahipala', 'Kumarapala', 'Vigraharaja', 'Nagabhata', 'Anangapala',
  'Govindachandra', 'Jayachandra', 'Padmagupta', 'Harsha', 'Kalhana', 'Bilhana', 'Rajyavardhana', 'Grahavarman', 'Bhoja'];
const RESEARCH_WOMEN = ['Didda', 'Sugandha', 'Yashovati', 'Vijjika', 'Shilabhattarika', 'Avantisundari', 'Kumaradevi',
  'Dhruvadevi', 'Prabhavati', 'Yashomati', 'Rajyashri', 'Mayanalla', 'Karpuradevi', 'Lilavati', 'Chandralekha', 'Kalyanadevi',
  'Vasavadatta', 'Ratnavali', 'Malavika', 'Kadambari', 'Mahashveta', 'Patralekha'];
/** N-19 point 8 (b): the given names among today's second names (NAME FORMS MEASURE 3's CHANGE POOL), as the count admits them. */
const MOVED_GIVENS = ['Anand', 'Rajan', 'Prasad', 'Lal', 'Narayanan', 'Balan', 'Oommen'];
/** THE RECORD'S MARKS: a god's or a goddess's bare name and the sacred syllable (the count's FAITH; N-19 point 8 (f)). */
const GODS = ['Ganesh', 'Hari', 'Krishna', 'Om', 'Ram', 'Shiv', 'Varun', 'Vishnu', 'Ishwar', 'Jagannath', 'Balarama',
  'Chitragupta', 'Harihara', 'Murugan', 'Omkara', 'Parshuram', 'Subramanya', 'Annapurna', 'Durga', 'Ganga', 'Gayatri', 'Lakshmi',
  'Parvati', 'Radha', 'Sita', 'Yamuna', 'Saraswati'];
/** The forms' check's names beside the forms (N-34 point 3 (e)), the research's struck and not found, the second spelling. */
const MARKED = ['Abhimanyu', 'Dharmaraj', 'Siddharth', 'Tukaram', 'Lopamudra', 'Jambavati', 'Hammira', 'Samyukta', 'Kamalavati',
  'Sharda', 'Kumar', 'Pandit', 'Kapildev', 'Ekaparnika', 'Kaikeyyi', 'Srinivasan', 'Subramanian', 'Devdas'];
/** The halves of a god, the scriptures, the holy river and the holy city (NAME FORMS MEASURE 3's AUTHOR line; the count's FAITH). */
const HOLY_HALVES = ['Vishnu', 'Shiva', 'Brahma', 'Indra', 'Radha', 'Uma', 'Kashi', 'Ganga', 'Surya', 'Veda'];
const MEN = P.SOUTH_ASIAN_MEN; const WOMEN = P.SOUTH_ASIAN_WOMEN;

describe('the South-Asian-inspired pools: each pool holds its own kind', () => {
  it('no pool holds a name twice, and no name is both a man\'s and a woman\'s', () => {
    for (const pool of [MEN, WOMEN, P.SOUTH_ASIAN_FAMOUS_ALONE, P.SOUTH_ASIAN_PLACE_PREFIXES, P.SOUTH_ASIAN_PLACE_ENDINGS]) {
      expect(new Set(pool).size).toBe(pool.length);
    }
    expect(MEN.filter((n) => WOMEN.includes(n))).toEqual([]);
  });
  it('no authored name: a man\'s given name is the men\'s list\'s, a moved given name or the research\'s; a woman\'s the women\'s list\'s or the research\'s', () => {
    for (const n of MEN) expect(LISTS.maleNames.includes(n) || MOVED_GIVENS.includes(n) || RESEARCH_MEN.includes(n), n).toBe(true);
    for (const n of WOMEN) expect(LISTS.femaleNames.includes(n) || RESEARCH_WOMEN.includes(n), n).toBe(true);
    for (const n of RESEARCH_MEN) expect(MEN, n).toContain(n);
    for (const n of RESEARCH_WOMEN) expect(WOMEN, n).toContain(n);
  });
  it('no second name of today\'s list serves as a label: of the 82, only the given names among them stand, as given names', () => {
    const second = LISTS.surnames.filter((n) => MEN.includes(n) || WOMEN.includes(n));
    for (const n of second) expect(MOVED_GIVENS, n).toContain(n);
    for (const n of P.SOUTH_ASIAN_HOUSES_NOT_BUILT) expect([...MEN, ...WOMEN], n).not.toContain(n);
  });
  it('nothing the record marks stands in a pool: no god\'s bare name, none of the check\'s names beside the forms', () => {
    for (const n of [...GODS, ...MARKED]) {
      expect(MEN, n).not.toContain(n);
      expect(WOMEN, n).not.toContain(n);
    }
    for (const n of GODS) expect(P.SOUTH_ASIAN_HELD_OUT, n).toContain(n);
  });
  it('a name one famous person bore whole is listed, never drawn alone: every research entry, and each listed name is a given name', () => {
    for (const n of [...RESEARCH_MEN, ...RESEARCH_WOMEN]) expect(P.SOUTH_ASIAN_FAMOUS_ALONE, n).toContain(n);
    for (const n of P.SOUTH_ASIAN_FAMOUS_ALONE) expect([...MEN, ...WOMEN], n).toContain(n);
    expect(P.SOUTH_ASIAN_POOLS.famousAlone).toBe(P.SOUTH_ASIAN_FAMOUS_ALONE);
  });
  it('the places are made of the culture\'s town halves as they stand, no holy half among them', () => {
    for (const h of P.SOUTH_ASIAN_PLACE_PREFIXES) expect(LISTS.settlementPrefixes, h).toContain(h);
    for (const h of P.SOUTH_ASIAN_PLACE_ENDINGS) expect(LISTS.settlementSuffixes, h).toContain(h);
    for (const h of HOLY_HALVES) expect(P.SOUTH_ASIAN_PLACE_PREFIXES, h).not.toContain(h);
    for (const h of LISTS.settlementPrefixes) expect(P.SOUTH_ASIAN_PLACE_PREFIXES.includes(h) || P.SOUTH_ASIAN_PLACE_HELD_OUT.includes(h), h).toBe(true);
    const pools = P.SOUTH_ASIAN_POOLS;
    expect([pools.seatPrefixes, pools.seatEndings, pools.originPrefixes, pools.originEndings])
      .toEqual([P.SOUTH_ASIAN_PLACE_PREFIXES, P.SOUTH_ASIAN_PLACE_ENDINGS, P.SOUTH_ASIAN_PLACE_PREFIXES, P.SOUTH_ASIAN_PLACE_ENDINGS]);
  });
  it('a trade is the card\'s own title\'s plain word, one lower-case word, after a title of "the"', () => {
    for (const [title, word] of Object.entries(P.SOUTH_ASIAN_TRADE_OF)) {
      expect(title, title).toMatch(/^the [a-z -]+$/);
      expect(word, title).toMatch(/^[a-z]+$/);
      expect(title.endsWith(word) || title === 'the woodcarver', title).toBe(true);
    }
  });
  it('the pools carry no family name and no second name of any kind: a person is a given name and a plain English part', () => {
    expect(Object.keys(P.SOUTH_ASIAN_POOLS).sort()).toEqual(['devi', 'famousAlone', 'fathers', 'givens', 'houseParticle',
      'officeOf', 'originEndings', 'originPrefixes', 'seatEndings', 'seatPrefixes', 'tradeOf'].sort());
    expect(P.SOUTH_ASIAN_POOLS.fathers).toBe(MEN);
    expect(P.SOUTH_ASIAN_POOLS.devi).toEqual({ ending: 'devi', share: 1 / 4 });
  });
  it('nothing reads the pools yet: the only importer is this guard (the row joins in its second push)', () => {
    /** @param {string} dir @returns {string[]} */
    const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
    const readers = walk('src').filter((f) => /\.(m?js|jsx|ts|tsx)$/.test(f) && readFileSync(f, 'utf8').includes('nameFormPoolsSouthAsian'));
    expect(readers.filter((f) => !f.endsWith('nameFormPoolsSouthAsian.js'))).toEqual([]);
  });
});
