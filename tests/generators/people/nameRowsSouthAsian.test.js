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
import { withAccents } from '../../helpers/peoplesAccents.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import * as maker from '../../../src/generators/people/nameMaker.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { familyNameOf } from '../../../src/domain/voices/roots.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

const LISTS = NAMING_DATA.south_asian;
/** NAMES CHECK 1's Indo-Aryan entries that stand (at `b046a89f8cde`), with N-125 point 4's six of a tale. */
const RESEARCH_MEN = ['Devapāla', 'Dharmapāla', 'Mahīpāla', 'Kumārapāla', 'Vigraharāja', 'Nāgabhata', 'Anangapāla',
  'Govindachandra', 'Jayachandra', 'Padmagupta', 'Harsha', 'Kalhana', 'Bilhana', 'Rājyavardhana', 'Grahavarman', 'Bhoja'];
const RESEARCH_WOMEN = ['Diddā', 'Sugandhā', 'Yashovatī', 'Vijjikā', 'Shīlābhattārikā', 'Avantisundarī', 'Kumāradevī',
  'Dhruvadevī', 'Prabhāvatī', 'Yashomatī', 'Rājyashrī', 'Mayanallā', 'Karpūradevī', 'Līlāvatī', 'Chandralekhā', 'Kalyānadevī',
  'Vāsavadattā', 'Ratnāvalī', 'Mālavikā', 'Kādambarī', 'Mahāshvetā', 'Patralekhā'];
/** N-19 point 8 (b): the given names among today's second names (NAME FORMS MEASURE 3's CHANGE POOL), as the count admits them. */
const MOVED_GIVENS = ['Ānand', 'Rājan', 'Prasād', 'Lāl', 'Nārāyanan', 'Bālan', 'Oommen'];
/** THE RECORD'S MARKS: a god's or a goddess's bare name and the sacred syllable (the count's FAITH; N-19 point 8 (f)). */
const GODS = ['Ganesh', 'Hari', 'Krishna', 'Om', 'Rām', 'Shiv', 'Varun', 'Vishnu', 'Īshwar', 'Jagannāth', 'Balarāma',
  'Chitragupta', 'Harihara', 'Murugan', 'Omkāra', 'Parshurām', 'Subramanya', 'Annapūrnā', 'Durgā', 'Gangā', 'Gāyatrī', 'Lakshmī',
  'Pārvatī', 'Rādhā', 'Sītā', 'Yamunā', 'Saraswatī'];
/** The forms' check's names beside the forms (N-34 point 3 (e)), the research's struck and not found, the second spelling. */
const MARKED = ['Abhimanyu', 'Dharmarāj', 'Siddhārth', 'Tukārām', 'Lopāmudrā', 'Jāmbavatī', 'Hammira', 'Samyukta', 'Kamalavati',
  'Shārdā', 'Kumār', 'Pandit', 'Kapildev', 'Ekaparnikā', 'Kaikeyyī', 'Srīnivāsan', 'Subramanian', 'Devdās'];
/** The halves of a god, the scriptures, the holy river and the holy city (NAME FORMS MEASURE 3's AUTHOR line; the count's FAITH). */
const HOLY_HALVES = ['Vishnu', 'Shiva', 'Brahma', 'Indra', 'Rādhā', 'Umā', 'Kāshī', 'Gangā', 'Sūrya', 'Veda'];
const MEN = P.SOUTH_ASIAN_MEN; const WOMEN = P.SOUTH_ASIAN_WOMEN;
/** THE WIRED ROWS' GROUNDS (NAMES WIRE 2, WIRE-STATE kind (iii)): a row the name pools wired stands on its row in the wire
 * file, shown to the owner before it was wired; read here as the ground list, never a looser check. */
const WIRE = new URL('../../../docs/chair/2026-12-21/twenty-fifth/name-pools/wire/', import.meta.url);
const wired = (/** @type {string} */ id) => readFileSync(new URL(`${id}.txt`, WIRE), 'utf8').split('\n').filter(Boolean).map((r) => withAccents('south_asian', r));
const WIRED_MEN = wired('SOUTH_ASIAN_MEN'); const WIRED_WOMEN = wired('SOUTH_ASIAN_WOMEN');

describe('the South-Asian-inspired pools: each pool holds its own kind', () => {
  it('no pool holds a name twice, and no name is both a man\'s and a woman\'s', () => {
    for (const pool of [MEN, WOMEN, P.SOUTH_ASIAN_FAMOUS_ALONE, P.SOUTH_ASIAN_PLACE_PREFIXES, P.SOUTH_ASIAN_PLACE_ENDINGS]) {
      expect(new Set(pool).size).toBe(pool.length);
    }
    expect(MEN.filter((n) => WOMEN.includes(n))).toEqual([]);
  });
  it('no authored name: a man\'s given name is the men\'s list\'s, a moved given name or the research\'s; a woman\'s the women\'s list\'s or the research\'s', () => {
    for (const n of MEN) expect(LISTS.maleNames.includes(n) || MOVED_GIVENS.includes(n) || RESEARCH_MEN.includes(n) || WIRED_MEN.includes(n), n).toBe(true);
    for (const n of WOMEN) expect(LISTS.femaleNames.includes(n) || RESEARCH_WOMEN.includes(n) || WIRED_WOMEN.includes(n), n).toBe(true);
    for (const n of RESEARCH_MEN) expect(MEN, n).toContain(n);
    for (const n of RESEARCH_WOMEN) expect(WOMEN, n).toContain(n);
  });
  it('no second name of today\'s list serves as a label: of the 82, only the given names among them stand, as given names', () => {
    const second = LISTS.surnames.filter((n) => MEN.includes(n) || WOMEN.includes(n));
    for (const n of second) expect(MOVED_GIVENS, n).toContain(n);
    for (const n of P.SOUTH_ASIAN_HOUSES_NOT_BUILT) expectAbsentWithAnchor([...MEN, ...WOMEN], n, MEN[0]);
  });
  it('nothing the record marks stands in a pool: no god\'s bare name, none of the check\'s names beside the forms', () => {
    for (const n of [...GODS, ...MARKED]) {
      expectAbsentWithAnchor(MEN, n, MEN[0]);
      expectAbsentWithAnchor(WOMEN, n, WOMEN[0]);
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
    for (const h of HOLY_HALVES) expectAbsentWithAnchor(P.SOUTH_ASIAN_PLACE_PREFIXES, h, P.SOUTH_ASIAN_PLACE_PREFIXES[0]);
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
    expect(P.SOUTH_ASIAN_POOLS.devi).toEqual({ ending: 'devī', share: 1 / 4 });
  });
  it('the row alone reads the pools: the only importer under src is the table of rows (the row\'s second push)', () => {
    /** @param {string} dir @returns {string[]} */
    const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
    const readers = walk('src').filter((f) => /\.(m?js|jsx|ts|tsx)$/.test(f) && readFileSync(f, 'utf8').includes('nameFormPoolsSouthAsian'));
    expect(readers.filter((f) => !f.endsWith('nameFormPoolsSouthAsian.js'))).toEqual([join('src', 'data', 'people', 'nameFormRows.js')]);
  });
});

/**
 * THE ROW WIRED (NAME FORMS D 1, the row's second push): THE GUARANTEE'S CASES. A person bears a given name of the row's pools and
 * no family name, with one part in plain English: "son of" or "daughter of" a man of the men's pool, "the" and the card's own
 * trade, "from" a village of the halves, "of" a seat, or nothing. The noble and the ruler bear "of" a seat, a lady her given
 * name in "-devi"; no other woman bears "-devi" as a mark of rank. No mark of a generation and no number. Every name reads back
 * to its first word as its given name; the later mention is the given name; the family's reader reads a father's form as today.
 */
const make = (/** @type {Record<string, any>} */ over) => maker.makeName({ culture: 'south_asian', gender: 'male', given: 'Arjun', second: 'Sharmā', value: 0.5, id: 'npc_x', tier: 'town', ...over });
const many = (/** @type {number} */ n, /** @type {(i: number) => Record<string, any>} */ over) => Array.from({ length: n }, (_, i) => make({ id: `s${i}`, value: (i * 7919) % 10007 / 10007, ...over(i) }));
const ROW = NAME_FORM_ROWS.south_asian;
const STANDINGS = /** @type {Array<[string, Record<string, any>]>} */ ([
  ['country', { tier: 'thorp' }], ['country', { tier: 'town', title: 'the miller' }], ['middling', { tier: 'city', title: 'the guild master' }],
  ['middling', { tier: 'city', title: 'the master weaver' }], ['high', { tier: 'city', title: 'the castellan' }],
  ['servant', { houseKey: "Lord's reeve" }], ['noble', { houseKey: 'Noble governor' }], ['sovereign', { houseKey: 'Royal seat' }],
]);
const SECONDS = new Set(LISTS.surnames.filter((w) => !MOVED_GIVENS.includes(w)));
const devi = (/** @type {string} */ g) => (g.endsWith('devī') ? g : `${g}devī`);
const VILLAGES = maker.formedCompounds(P.SOUTH_ASIAN_POOLS, 'origin');
/** @param {string} name @param {string} sex @returns {{ given: string, part: string | null, rest: string | null }} the name taken apart by its own pools */
function partsOf(name, sex) {
  const m = /^(\S+)(?: (son of|daughter of|the|from|of) (.+))?$/.exec(name);
  expect(m, name).toBeTruthy();
  const given = /** @type {RegExpExecArray} */ (m)[1];
  const pool = sex === 'female' ? WOMEN : MEN;
  expect(pool.includes(given) || (sex === 'female' && pool.map(devi).includes(given)), name).toBe(true);
  return { given, part: /** @type {RegExpExecArray} */ (m)[2] || null, rest: /** @type {RegExpExecArray} */ (m)[3] || null };
}

describe('the South-Asian-inspired row, wired: the guarantee', () => {
  it('the row stands in the table and reads the pools', () => {
    expect(ROW).toBeTruthy();
    expect(ROW.pools).toBe(P.SOUTH_ASIAN_POOLS);
  });
  it('a given name of the row\'s pools and no family name: one plain part, of its own kind, or none; no mark, no number', () => {
    for (const [, over] of STANDINGS) {
      for (const sex of ['male', 'female']) {
        for (const { name, form } of many(400, () => ({ gender: sex, ...over }))) {
          const { given, part, rest } = partsOf(name, sex);
          if (form === 'alone') expect(part, name).toBe(null);
          if (form === 'father') { expect(part, name).toBe(sex === 'female' ? 'daughter of' : 'son of'); expect(MEN, name).toContain(rest); expect(rest, name).not.toBe(given); }
          if (form === 'trade') { expect(part, name).toBe('the'); expect(rest, name).toBe(P.SOUTH_ASIAN_TRADE_OF[over.title]); }
          if (form === 'from') { expect(part, name).toBe('from'); expect(VILLAGES, name).toContain(rest); }
          if (form === 'house') { expect(part, name).toBe('of'); expect(maker.formedCompounds(P.SOUTH_ASIAN_POOLS, 'seat'), name).toContain(rest); }
          expect(name.split(' ').filter((w) => SECONDS.has(w)), name).toEqual([]);
          expect(name, name).not.toMatch(/\b[IVX]+$|the Younger|the Elder/); // anchored: the same name is read into its parts above
        }
      }
    }
  });
  it('the noble and the ruler bear "of" a seat, a lady her given name in "-devi"; the noble power\'s card its power\'s seat; the high a quarter', () => {
    for (const over of [{ houseKey: 'Noble governor' }, { houseKey: 'Royal seat' }]) {
      for (const { name, form } of many(500, () => ({ gender: 'female', ...over }))) { expect(form, name).toBe('house'); expect(name.split(' ')[0], name).toMatch(/devī$/); }
      for (const { form } of many(500, () => ({ gender: 'male', ...over }))) expect(form).toBe('house');
    }
    expect(make({ houseKey: 'Noble governor', noblePower: 'the Rājā', seat: 'Navapura' }).name).toMatch(/ of Navapura$/);
    const high = many(4000, () => ({ tier: 'city', title: 'the castellan' }));
    const houses = high.filter((x) => x.form === 'house').length / high.length;
    expect(houses).toBeGreaterThan(0.2);
    expect(houses).toBeLessThan(0.3);
    for (const [standing, over] of STANDINGS) {
      if (['noble', 'sovereign', 'high'].includes(standing)) continue;
      for (const { form } of many(500, () => over)) expect(form).not.toBe('house');
    }
  });
  it('"-devi" is no mark of rank: about one woman in four of any other standing bears it', () => {
    const women = many(4000, () => ({ gender: 'female', tier: 'city', title: 'the guild master' }));
    const share = women.filter((x) => x.name.split(' ')[0].endsWith('devī') && !WOMEN.includes(x.name.split(' ')[0])).length / women.length;
    expect(share).toBeGreaterThan(0.18);
    expect(share).toBeLessThan(0.3);
    for (const { name } of many(500, () => ({ gender: 'male', tier: 'city' }))) {
      expect(name).toMatch(/\S/);
      expect(name.split(' ')[0]).not.toMatch(/dev[iī]$/); // anchored: the same name is found to hold words on the line above
    }
  });
  it('the one name alone is the countryfolk\'s half, never a name of fewer than four letters, a famous whole name or a given name borne alone', () => {
    const thorp = many(4000, () => ({ tier: 'thorp' }));
    const alone = thorp.filter((x) => x.form === 'alone');
    // the half is of the men whose given name may stand alone (the guard's own are never drawn alone)
    const free = thorp.filter((x) => { const g = x.name.split(' ')[0]; return g.length >= 4 && !P.SOUTH_ASIAN_FAMOUS_ALONE.includes(g); });
    expect(alone.length / free.length).toBeGreaterThan(0.42);
    expect(alone.length / free.length).toBeLessThan(0.58);
    for (const { name } of alone) { expect(name.length, name).toBeGreaterThanOrEqual(4); expectAbsentWithAnchor(P.SOUTH_ASIAN_FAMOUS_ALONE, name, P.SOUTH_ASIAN_FAMOUS_ALONE[0]); }
    for (const [standing, over] of STANDINGS) if (standing !== 'country') for (const { form } of many(500, () => over)) expect(form).not.toBe('alone');
    const first = make({ tier: 'thorp', id: 'a0' });
    const takenGivens = new Set([first.name.split(' ')[0]]);
    for (const x of many(500, () => ({ tier: 'thorp', takenGivens }))) if (x.form === 'alone') expect(takenGivens.has(x.name)).toBe(false);
  });
  it('the trade is the card\'s own, the crafts and the trade alone, never on a veiled card; a village is never the town\'s own name', () => {
    for (const { form } of many(1000, () => ({ tier: 'city', title: 'the guild master' }))) expect(form).not.toBe('trade');
    const weavers = many(2000, () => ({ tier: 'city', title: 'the master weaver' }));
    expect(weavers.filter((x) => x.form === 'trade').length / weavers.length).toBeGreaterThan(0.2);
    for (const { form } of many(1000, () => ({ tier: 'city', title: 'the master weaver', veiled: true }))) { expect(form).not.toBe('trade'); expect(form).not.toBe('house'); }
    for (const { name, form } of many(2000, () => ({ tier: 'city', townName: 'Navapura' }))) {
      expect(name).toMatch(/\S/);
      if (form === 'from') expect(name, name).not.toMatch(/ from Navapura$/); // anchored: the same name is found to hold words on the line above
    }
  });
  it('no whole name twice at the draw', () => {
    const taken = new Set();
    for (let i = 0; i < 300; i += 1) {
      const { name } = make({ id: `t${i}`, value: (i * 7919) % 10007 / 10007, tier: 'town', takenNames: taken });
      expect(taken.has(name.toLowerCase()), name).toBe(false);
      taken.add(name.toLowerCase());
    }
  });
  it('every name reads back to its first word as its given name, the later mention its given name; the family\'s reader reads a father\'s form as today and a place, a trade or a seat as no family', () => {
    for (const [, over] of STANDINGS) {
      for (const sex of ['male', 'female']) {
        for (const { name, form } of many(500, () => ({ gender: sex, ...over }))) {
          const parts = readNameParts(name);
          expect(parts.given, name).toBe(name.split(' ')[0]);
          if (form === 'alone') { expect(parts.second, name).toBe(null); expect(familyNameOf(name), name).toBe(''); continue; }
          expect(parts.later, name).toEqual([parts.given]);
          if (form === 'father') expect(familyNameOf(name), name).toBe(name.split(' ').at(-1));
          else expect(familyNameOf(name), name).toBe('');
        }
      }
    }
    expect(familyNameOf('Mādhav son of Govind')).toBe('Govind');
    expect(familyNameOf('Kamalā from Navapura')).toBe('');
    expect(familyNameOf('Vikram of Suryapat')).toBe('');
  });
});
