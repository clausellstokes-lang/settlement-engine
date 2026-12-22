/**
 * THE STEPPE-INSPIRED ROW'S POOLS (NAME FORMS C 1, the row's first push: the pools as data with their guard; nothing reads the
 * pools yet, so no birth moves). Read on NAME FORMS MEASURE 2's Steppe-inspired table as the nineteenth chair's N-20 points 2
 * and 4 accepted it, and on the Mongols' one list (N-127 point 3 (a)). THE GUARD: EACH POOL HOLDS ITS OWN KIND; NO PEOPLE'S NAME,
 * NO STATE AND NO TITLE AMONG THE CLANS (written here, not read from the data); NO AUTHORED WORD WITHOUT ITS GROUND; nothing
 * the record marks stands in a pool.
 */
import { describe, expect, it } from 'vitest';
import { TURKIC_PEOPLE } from '../../../src/data/people/nameFormPoolsTurkic.js';
import * as P from '../../../src/data/people/nameFormPoolsSteppe.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';

const LISTS = NAMING_DATA.steppe;
/** the peoples' count's marks that hold a name out, and the titles and second spellings held out */
// RE-AIMED 2026-12-21 by NAMES 4 (the owner's words of 05:54 UTC on 2026-12-21: names in English letters): every name here is written in
// English letters, as the lists and the pools now are; 'Borte', 'Hoelun' and 'Mongke' left this list, for the plain spelling is now the pool's one
// spelling of each (they were held out as second spellings of the accented names)
const HELD_GIVEN = ['Gantulga', 'Naiman', 'Rashid', 'Samarkand', 'Vachir', 'Yuan', 'Zanabazar', 'Noyans',
  'Abu Said', 'Shahrukh', 'Ulugh', 'Barlas', 'Enkhbold', 'Sükhbaatar', 'Fatima', 'Jalayir', 'Liqian', 'Oghul', 'Ughul',
  'Üljeytü', 'Borchigid', 'Dogshin', 'Khatan', 'Solongo', 'Sarnai',
  'Chinggis', 'Arslankhan', 'Khubilai', 'Ügedei', 'Yesükhei',
  'Temujin', 'Tolui', 'Güyük', 'Jochi', 'Qubilai', 'Ögedei', 'Chagatai',
  'Tayang', 'Buiruq', 'Abiqa', 'Ebegei', 'Kelmish', 'Güchü', 'Tolun', 'Qorijin', 'Quurchin', 'Mertei', 'Bayaujin'];
/** what leaves the clans (N-20 point 4 (e); the measure's DATA line): peoples, khanates, dynasties, cities and lands, titles */
const NOT_CLANS = ['Borjigin', 'Tayichi\'ud', 'Ongirad', 'Önggirad', 'Kereit', 'Naiman', 'Öngüt', 'Tanghud', 'Kipchak', 'Qipchaq',
  'Cumans', 'Oirat', 'Arlat', 'Dörbete', 'Nogai', 'Kazakh', 'Uzbek', 'Kyrgyz', 'Uighur', 'Tatar', 'Bashkir', 'Kalmyk', 'Zunghar', 'Dzungar',
  'Chagatai', 'Ilkhan', 'Seljuk', 'Timurid', 'Mughal', 'Samarkand', 'Bukhara', 'Merv'];
const COLOURS = /\b(White|Black|Red|Blue|Grey|Gray|Fair|Dark|Yellow|Green|Brown)\b/;
const ALL_GIVEN = [...P.STEPPE_MEN, ...P.STEPPE_WOMEN];
const ALL = [...ALL_GIVEN, ...P.STEPPE_CLANS, ...P.STEPPE_TRAITS];

describe('the Steppe-inspired pools: each pool holds its own kind', () => {
  it('no pool holds a word twice; no given name is both a man\'s and a woman\'s; no clan is a given name', () => {
    for (const pool of [P.STEPPE_MEN, P.STEPPE_WOMEN, P.STEPPE_CLANS, P.STEPPE_TRAITS]) expect(new Set(pool).size).toBe(pool.length);
    expect(new Set(ALL_GIVEN).size).toBe(ALL_GIVEN.length);
    for (const c of P.STEPPE_CLANS) expectAbsentWithAnchor(ALL_GIVEN, c, P.STEPPE_MEN[0]);
  });
  it('the men meet the bar of 70; the women stand at what the record gives; the research lane\'s 42 and 46 stand whole', () => {
    expect(P.STEPPE_MEN.length).toBeGreaterThanOrEqual(70);
    expect(P.STEPPE_WOMEN.length).toBeGreaterThanOrEqual(69);
    expect(P.STEPPE_MEN_RESEARCHED.length).toBe(39);
    expect(P.STEPPE_MEN.length).toBe(83); // SIGNED BY THE SEAT (NAMES 4): 84 less Babur, which ROWS-1b takes out of the list (Bolad stands for Maghan)
    expect(P.STEPPE_CLANS.length).toBe(77); // RE-AIMED 2026-12-21 by NAMES WIRE 2: 20 to 80, by exactly the 60 rows wired (the owner's order to quadruple the pools); 80 to 77, the three with no ground held out (Eljigin, Buyant, Dughlat)
    expect(P.STEPPE_WOMEN_RESEARCHED.length).toBe(46);
  });
  it('a trait is plain English after "the", no colour word; the consort clans are clans of the pool', () => {
    // RE-AIMED (NAMES 4, the owner's order of 18:39 UTC on 2026-12-20): a trait is one word of Middle Mongol (was plain English after "the")
    for (const t of P.STEPPE_TRAITS) { expect(t, t).toMatch(/^[A-ZÜ][a-zöü]+$/); expect(t, t).not.toMatch(COLOURS); } // anchored: the same trait is found a plain capitalised word on this line
    for (const c of P.STEPPE_CONSORT_CLANS) expect(P.STEPPE_CLANS, c).toContain(c);
    expect(P.STEPPE_GOLDEN_KIN).toBe('of the Golden Kin');
  });
});

describe('the Steppe-inspired pools: what leaves stays out', () => {
  it('no people\'s name, khanate, dynasty, city, title or second spelling stands among the clans', () => {
    for (const n of NOT_CLANS) expectAbsentWithAnchor(P.STEPPE_CLANS, n, P.STEPPE_CONSORT_CLANS[0]);
  });
  it('no name the record marks, no title worn as a name and no second spelling held out stands in a pool', () => {
    for (const n of HELD_GIVEN) expectAbsentWithAnchor(ALL_GIVEN, n, 'Batu');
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

/**
 * THE ROW WIRED (NAME FORMS C 4, the row's second push; N-20 points 4 and 6, N-34 point 3 (b), T-12 point 4 (c)): THE GUARANTEE, a
 * case a rule. A person bears ONE name and no family name; every tag prints in plain English. Its weights are NAME FORMS MEASURE
 * 2's table "standing (Steppe)"; the office's form (T6) prints the father's in its place, since every face of an office the table
 * names bears an honorific that names it (N-20 point 6 (e), N-19 point 8 (k)).
 */
import * as maker from '../../../src/generators/people/nameMaker.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { NAME_PART_DECLARATIONS } from '../../../src/data/people/nameForms.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { laterMentionWords } from '../../../src/data/people/personMention.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

const ROW = NAME_FORM_ROWS.steppe;
const make = (/** @type {Record<string, any>} */ over) => maker.makeName({ culture: 'steppe', gender: 'male', given: 'Batu', second: 'Jalayir', value: 0.5, id: 'npc_x', tier: 'town', ...over });
const many = (/** @type {number} */ n, /** @type {(i: number) => Record<string, any>} */ over) => Array.from({ length: n }, (_, i) => make({ id: `s${i}`, value: (i * 7919) % 10007 / 10007, ...over(i) }));
const share = (/** @type {Array<{ form: string | null }>} */ xs, /** @type {string} */ f) => xs.filter((x) => x.form === f).length / xs.length;
const HELD = new Set(['Qatagin']); // a town whose noble power holds the Qatagin
const STANDINGS = /** @type {Array<Record<string, any>>} */ ([
  { tier: 'thorp' }, { tier: 'village', title: 'the miller' }, { tier: 'city', title: 'the tailor', heldSeats: HELD },
  { tier: 'city', title: 'the castellan' }, { houseKey: "Lord's steward", title: 'the steward', heldSeats: HELD },
  { houseKey: 'Noble governor', noblePower: 'the Ordu', seat: 'Qatagin' }, { houseKey: 'Royal seat' },
]);
const TAGS = /^(of the |son of |daughter of |of |the |(Sechen|Mergen|Böke|Bayan|Soqor|Mungqaq|Ebügen|Yeke|Üchügen|Külük|Sem|Girte|Otchigin|Doqshin)$)/; // RE-AIMED (NAMES 4): a trait is its own word, no "the"; 2026-12-21 by NAMES WIRE 3: 4 to 14, by exactly the 10 rows wired

describe('the Steppe-inspired row, wired: the guarantee', () => {
  it('the row stands in the table and reads the pools; the two given names of two words are never drawn', () => {
    expect(ROW).toBeTruthy();
    expect(ROW.pools).toBe(P.STEPPE_POOLS);
    expect(P.STEPPE_POOLS.givens.male).toBe(P.STEPPE_MEN);
    expect(P.STEPPE_POOLS.givens.female).toEqual(P.STEPPE_WOMEN.filter((n) => !P.STEPPE_NOT_DRAWN.includes(n)));
    for (const over of STANDINGS) for (const sex of ['male', 'female']) for (const { name } of many(300, () => ({ gender: sex, ...over }))) {
      for (const n of P.STEPPE_NOT_DRAWN) expect(name.startsWith(n), name).toBe(false);
    }
  });
  it('one name and a tag in plain English: the given name is the people\'s own and reads back; a man "son of", a woman "daughter of"; the later mention is the one name, always', () => {
    for (const over of STANDINGS) for (const sex of ['male', 'female']) for (const { name, form } of many(400, () => ({ gender: sex, ...over }))) {
      const parts = readNameParts(name);
      expect(sex === 'female' ? P.STEPPE_WOMEN : P.STEPPE_MEN, name).toContain(parts.given);
      const tag = name.slice(parts.given.length).trim();
      if (form === 'alone') expect(tag, name).toBe('');
      else expect(tag, name).toMatch(TAGS);
      expect(name, name).not.toMatch(sex === 'female' ? / son of / : / daughter of /); // anchored: the given name read off this same name is found in the people's pool above
      expect(laterMentionWords(name), name).toEqual(form === 'alone' ? [] : [parts.given]);
      expect(parts.lead, name).toBe(null);
    }
  });
  it('one name alone: three in ten of the countryfolk (the lord\'s servants\' rest as theirs), never of the middling, the high, the noble or the ruler, never a given name another card of the town bears', () => {
    const country = many(4000, () => ({ tier: 'hamlet' }));
    expect(share(country, 'alone')).toBeGreaterThan(0.27);
    expect(share(country, 'alone')).toBeLessThan(0.33);
    for (const over of [STANDINGS[2], STANDINGS[3], STANDINGS[5], STANDINGS[6]]) expect(share(many(600, () => over), 'alone')).toBe(0);
    const servants = share(many(4000, () => STANDINGS[4]), 'alone');
    expect(servants).toBeGreaterThan(0.1);
    expect(servants).toBeLessThan(0.14);
    for (const { name, form } of many(400, () => ({ tier: 'hamlet', takenGivens: new Set(P.STEPPE_MEN.slice(0, 80)) }))) {
      if (form === 'alone') expectAbsentWithAnchor(P.STEPPE_MEN.slice(0, 80), name, P.STEPPE_MEN[0]);
    }
  });
  it('the clan: "of the" a clan of the pool, a woman her birth clan; the lord\'s poorer clansmen bear his clan only where the town holds that power, and no other clan form draws it', () => {
    for (const sex of ['male', 'female']) {
      const country = many(4000, () => ({ tier: 'hamlet', gender: sex, heldSeats: HELD }));
      expect(share(country, 'lordClan')).toBeGreaterThan(0.07);
      expect(share(country, 'lordClan')).toBeLessThan(0.1);
      const middling = many(4000, () => ({ tier: 'city', title: 'the tailor', gender: sex, heldSeats: HELD }));
      expect(share(middling, 'lordClan')).toBeGreaterThan(0.06);
      expect(share(middling, 'lordClan')).toBeLessThan(0.09);
      for (const { name, form } of [...country, ...middling]) {
        if (form === 'lordClan') expect(name, name).toMatch(/^\S+ of the Qatagin$/);
        if (form === 'clan') { expect(name, name).not.toMatch(/of the Qatagin$/); expect(P.STEPPE_CLANS, name).toContain(name.split(' of the ')[1]); } // anchored: the same name's clan is found among the pool's on this line
      }
      for (const { form } of many(1000, () => ({ tier: 'hamlet', gender: sex }))) expect(form).not.toBe('lordClan');
    }
  });
  it('the noble bears the house\'s great clan, one clan a noble power; a noble woman half her house\'s, half a consort clan; "of the Golden Kin" the ruler\'s alone', () => {
    const men = many(800, () => ({ houseKey: 'Noble governor', noblePower: 'the Ordu', seat: 'Qatagin' }));
    for (const { name, form } of men) { expect(form, name).toBe('house'); expect(name, name).toMatch(/^\S+ of the Qatagin$/); }
    const women = many(2000, () => ({ gender: 'female', houseKey: 'Noble governor', noblePower: 'the Ordu', seat: 'Qatagin' }));
    const consort = women.filter((w) => !w.name.endsWith(' of the Qatagin'));
    expect(consort.length / women.length).toBeGreaterThan(0.45);
    expect(consort.length / women.length).toBeLessThan(0.55);
    for (const { name } of consort) expect(P.STEPPE_CONSORT_CLANS, name).toContain(name.split(' of the ')[1]);
    for (const sex of ['male', 'female']) for (const { name, form } of many(400, () => ({ gender: sex, houseKey: 'Royal seat' }))) {
      expect(form, name).toBe('sovereign');
      expect(name, name).toMatch(/^\S+ of the Golden Kin$/);
    }
    for (const over of STANDINGS.slice(0, 6)) for (const { name } of many(400, () => over)) {
      expect(name).toMatch(/\S/);
      expect(name, name).not.toMatch(/Golden Kin/); // anchored: the same name is found to hold words on the line above
    }
    const seats = maker.seatsFor('steppe', ['the Ordu', 'the Horde', 'the Camp'], NAME_FORM_ROWS, new Set(), 'seed-1');
    expect(new Set(seats.values()).size).toBe(3);
    for (const s of seats.values()) expect(P.STEPPE_CLANS).toContain(s);
  });
  it('a quarter of the high bear a great clan of their own as its younger kin, never the town\'s noble power\'s; a veiled card bears none', () => {
    const high = many(4000, () => ({ tier: 'city', title: 'the castellan', heldSeats: HELD }));
    expect(share(high, 'house')).toBeGreaterThan(0.22);
    expect(share(high, 'house')).toBeLessThan(0.28);
    for (const { name, form } of high) if (form === 'house') { expect(name, name).not.toMatch(/Qatagin$/); expect(P.STEPPE_CLANS).toContain(name.split(' of the ')[1]); } // anchored: the same name's clan is found among the pool's on this line
    for (const { form } of many(1000, () => ({ tier: 'city', title: 'the castellan', veiled: true }))) expect(form).not.toBe('house');
  });
  it('the office\'s form prints the father\'s under the office\'s own honorific: six in ten of the lord\'s servants and more bear the father\'s; no name prints an office', () => {
    const servants = many(4000, () => ({ houseKey: "Lord's steward", title: 'the steward' }));
    expect(share(servants, 'father')).toBeGreaterThan(0.6);
    for (const over of STANDINGS) for (const { name } of many(400, () => over)) {
      expect(name).toMatch(/\S/);
      expect(name, name).not.toMatch(/the (Steward|Reeve|Overseer|Scribe|Judge)\b/); // anchored: the same name is found to hold words on the line above
    }
  });
  it('a trait in plain English of the pool, and never "Bayan the Rich"; a town "of" a place of the culture\'s own halves, never the town\'s own name, read back as a home', () => {
    const traits = many(6000, () => ({ tier: 'city', title: 'the tailor' })).filter((x) => x.form === 'trait');
    expect(traits.length).toBeGreaterThan(600);
    for (const { name } of traits) { expect(P.STEPPE_TRAITS, name).toContain(name.slice(name.indexOf(' ') + 1)); expect(name).not.toBe('Bayan Bayan'); } // RE-AIMED (NAMES 4): "Bayan the Rich" in the trait's own word
    const halves = new Set(maker.formedCompounds(P.STEPPE_POOLS, 'origin'));
    const towns = many(6000, () => ({ tier: 'city', title: 'the tailor', townName: 'Qaratala' })).filter((x) => x.form === 'town');
    expect(towns.length).toBeGreaterThan(600);
    for (const { name } of towns) {
      const place = name.split(' of ')[1];
      expect(halves.has(place), name).toBe(true);
      expect(place, name).not.toBe('Qaratala');
      expect([...maker.originPlacesOf('steppe', [{ name }])], name).toEqual([place.toLowerCase()]);
    }
    expect(halves.has('Qaratala')).toBe(true);
  });
  it('no whole name twice at the draw; no father\'s name the bearer\'s own', () => {
    const taken = new Set();
    for (let i = 0; i < 400; i += 1) {
      const { name } = make({ id: `t${i}`, value: (i * 7919) % 10007 / 10007, tier: 'thorp', gender: i % 2 ? 'female' : 'male', takenNames: taken });
      expect(taken.has(name.toLowerCase()), name).toBe(false);
      taken.add(name.toLowerCase());
    }
    for (const { name, form } of many(4000, () => ({ tier: 'city', title: 'the tailor' }))) if (form === 'father') expect(name.split(' ')[0], name).not.toBe(name.split(' ').at(-1));
  });
  it('the declaration: "of the" with each clan of the pool and the ruling kin\'s name after them, declared whole as data and read as kin; every name of today\'s lists reads as today ("Grim of the Fjords")', () => {
    const kin = NAME_PART_DECLARATIONS.steppe.kin;
    expect(kin?.words).toEqual(['of the']);
    expect(kin?.names).toEqual([...P.STEPPE_CLANS, 'Golden Kin', ...TURKIC_PEOPLE.tribes]); // RE-AIMED 2026-12-22 by NAMES WIRE 4: and the Turkic people's tribes, by exactly those 21
    for (const n of kin?.names || []) {
      const read = readNameParts(`Badai of the ${n}`);
      expect(read, n).toMatchObject({ given: 'Badai', particle: 'of the', reads: 'father', second: n, later: ['Badai'] });
    }
    expect(readNameParts('Grim of the Fjords')).toMatchObject({ given: 'Grim', particle: 'of', reads: 'place', second: 'the Fjords', later: ['Grim'] });
    expect(readNameParts('Badai of the Jalayir the Younger')).toMatchObject({ particle: 'of the', second: 'Jalayir', mark: 'the Younger' });
    const lists = Object.values(NAMING_DATA).flatMap((d) => [...(d.maleNames || []), ...(d.femaleNames || []), ...(d.surnames || [])]);
    for (const w of lists) {
      expect(String(w)).toMatch(/\S/);
      expect(String(w), String(w)).not.toMatch(/\bof the\b/); // anchored: the same entry is found to hold words on the line above
    }
  });
});
