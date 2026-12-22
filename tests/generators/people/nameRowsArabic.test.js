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
import * as maker from '../../../src/generators/people/nameMaker.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { NAME_PART_DECLARATIONS } from '../../../src/data/people/nameForms.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { laterMentionWords } from '../../../src/data/people/personMention.js';
import { familyNameOf } from '../../../src/domain/voices/roots.js';
import * as STEPPE from '../../../src/data/people/nameFormPoolsSteppe.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

const LISTS = NAMING_DATA.arabic;
/**
 * THE RECORD'S MARKS on the given names (the peoples' count: another age's, another culture's, another people's, invented, a
 * title worn as a name; the research lane's one name that does not stand) and the second spellings held out.
 */
const MARKED_GIVEN = ['Ahmed', 'Akhtar', 'Nasser', 'Sādeq', 'Sameer', 'Irfān', 'Jassim', 'Kāsim', 'Nūreddīn', 'Wissam', 'Chakīb',
  'Daoud', 'Emād', 'Ghulam', 'Hichām', 'Nādia', 'Yāsmīn', 'Īmān', 'Noura', 'Rānia', 'Selma', 'Sohā', 'Suhād', 'Tabassum', 'Widād',
  'Wijdān', 'Dīnā', 'Intisār', 'Kausar', 'Lujain', 'Nūr', 'Rīm', 'Shahd', 'Khulūd', 'Līnā', 'Maisā', 'Olā', 'Rand', 'Sawsan',
  'Taghrīd', 'Yārā', 'Zena', 'Abīr', 'Banān', 'Duhā', 'Hanīn', 'Ibtisām', 'Janā', 'Mais', 'Oula', 'Razān', 'Tamara', 'Uzma',
  'Vidha', 'Waad', 'Yasmeen', 'Zara', 'Alaa', 'Suād',
  'Dāūd', 'Hassan', 'Omar', 'Zaid', 'Maalik', 'Jamīlah', 'Mariam', "Rā'id", 'Dhul-Nūn'];
/**
 * THE KINDS THAT LEAVE (N-20 point 3 (d)), as NAME FORMS MEASURE 2's DATA line and the peoples' count name them: real cities and
 * lands, one famous person's own name, a sacred lineage, a dynasty, a name of God, half a name, another age's movement; with the
 * dynasties and sacred lineages the seat recalls (a list of exclusion only).
 */
const LEAVE = ['al-Baghdādī', 'al-Dimashqī', 'al-Misrī', 'al-Masrī', 'al-Basrī', 'al-Mawsilī', 'al-Halabī', 'al-Irāqī',
  'al-Andalusī', 'al-Maghribī', 'al-Najdī', 'al-Omānī', 'al-Yamanī', 'al-Sūrī', 'al-Fāsī', 'al-Isfahānī', 'al-Tūsī', 'al-Bukhārī',
  'al-Rūmī', 'al-Lībī', 'al-Yāfī', 'al-Fārābī', 'al-Ghazālī', 'al-Jazarī', 'al-Kindī', 'al-Tabarī', 'al-Qurashī', 'al-Zubayrī',
  'al-Hassan', 'al-Umayyad', 'al-Rahmān', 'al-Malik', 'al-Qādir', 'al-Azīz', 'al-Jabbār', 'al-Amīn', 'al-Hakīm', 'al-Zāhir',
  'al-Dīn', 'al-Dawla', 'al-Wahābī', 'al-Rifāī', 'al-Waqqās', 'al-Rashīdī',
  'al-Abbasi', 'al-Fatimi', 'al-Ayyubi', 'al-Hamdani', 'al-Tuluni', 'al-Bahri', 'al-Burji', 'al-Hashimi', 'al-Alawi',
  'al-Husayni', 'al-Hasani', 'al-Uthmani', 'al-Karaki', 'al-Madanī'];
/** names of God, never a title of reign (N-20 point 3; NAME FORMS MEASURE 2's DATA line) */
/** struck by the chair (13:21 UTC on 2026-12-14) */
const STRUCK = ['al-Mujahid', 'al-Hallaj'];
const GOD = ['al-Zāhir', 'al-Muizz', 'al-Nasir', 'al-Adil', 'al-Azīz', 'al-Malik', 'al-Hakīm', 'al-Rahmān', 'al-Qādir',
  'al-Jabbār', 'al-Amīn'];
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
    expect(P.ARABIC_MEN).toContain('Abdullāh');
  });
  it('every name of belonging, title of reign and trade\'s word is one word after "al-"; an honorific ends in "al-Dawla"; a nickname is plain English after "the", no colour word', () => {
    for (const n of [...P.ARABIC_TRADES, ...SECOND.places, ...P.ARABIC_FAMILIES, ...P.ARABIC_TRIBES, ...P.ARABIC_HOUSES,
      ...SECOND.regnal]) expect(n, n).toMatch(/^al-[A-ZĀĪ][a-zāīū]+$/);
    for (const n of P.ARABIC_HONORIFICS) expect(n, n).toMatch(/^[A-Z][a-zāīū]+ al-Dawla$/);
    // RE-AIMED 2026-12-21 by NAMES 4 (the owner's order of 18:39 UTC on 2026-12-20): a nickname is Arabic, one word after "al-", a man's and a woman's form (was plain English after "the")
    for (const n of [...P.ARABIC_NICKNAMES, ...P.ARABIC_NICKNAMES_WOMEN]) {
      expect(n, n).toMatch(/^al-[A-ZĀĪ][a-zāīū]+$/);
      expect(n, n).not.toMatch(COLOURS); // anchored: the same nickname is found to be an "al-" word on the line above
    }
  });
  it('every own trade\'s word is a word of the trades; a home elsewhere is a town half of the lists made "al-<half>ī"', () => {
    for (const w of Object.values(P.ARABIC_TRADE_OF)) expect(P.ARABIC_TRADES, w).toContain(w);
    for (const [half, word] of Object.entries(P.ARABIC_PLACE_WORDS)) {
      expect(LISTS.settlementPrefixes, half).toContain(half);
      expect(word).toBe(`al-${half}ī`);
    }
  });
});

describe('the Arabic-inspired pools: the closed list holds none of the kinds that leave', () => {
  it('no second part is a real city or land, a famous person\'s own name, a sacred lineage, a dynasty, a name of God or half a name', () => {
    for (const n of [...LEAVE, ...STRUCK]) expectAbsentWithAnchor(ALL_SECOND, n, SECOND.regnal[0]);
  });
  it('no title of reign is a name of God', () => {
    for (const n of GOD) expectAbsentWithAnchor(P.ARABIC_REGNAL, n, SECOND.regnal[0]);
  });
  it('no family\'s, tribe\'s or house\'s name is a given name of the pools with "al-" before it (none is made by a rule over the given names)', () => {
    const kin = [...P.ARABIC_FAMILIES, ...P.ARABIC_TRIBES, ...P.ARABIC_HOUSES];
    for (const g of ALL_GIVEN) expectAbsentWithAnchor(kin, `al-${g}`, P.ARABIC_FAMILIES[0], g);
  });
  it('the guard list of a sultan\'s whole name pairs a title of the pool with a given name, and holds those a pool\'s name would rebuild', () => {
    for (const pair of P.ARABIC_PAIRS_OF_HISTORY) expect(P.ARABIC_REGNAL.some((t) => pair.startsWith(`${t} `)), pair).toBe(true);
    for (const pair of ['al-Ashraf Mūsā', 'al-Mansūr Ibrāhīm', 'al-Muzaffar Umar']) expect(P.ARABIC_PAIRS_OF_HISTORY).toContain(pair);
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
    for (const n of MARKED_GIVEN) expectAbsentWithAnchor(ALL, n, P.ARABIC_MEN[0]);
  });
  it('every given name of the lists that is unmarked and no second spelling stands in its pool (nothing dropped unsaid)', () => {
    for (const n of LISTS.maleNames.filter((x) => !MARKED_GIVEN.includes(x) && !LISTS.femaleNames.includes(x))) {
      expect(P.ARABIC_MEN, n).toContain(n);
    }
    for (const n of LISTS.femaleNames.filter((x) => !MARKED_GIVEN.includes(x))) expect(P.ARABIC_WOMEN, n).toContain(n);
  });
});

/**
 * THE ROW WIRED (NAME FORMS C 2, the row's second push): THE GUARANTEE'S CASES. The given names are the people's own; no one
 * bears one name alone (N-20 point 3 (c)); a man "ibn", a woman "bint" and "-iyya"; the noble a house's name after the father's,
 * the sovereign a title of reign before the name ("al-Malika" for a woman who rules), never a pair of history; six in ten of the
 * lord's servants the house served; a fifth of the high a house, a fifth of the high men a court's honorific; the name of honour
 * after a son at double weight for women; the own trade's word only where the face has one, never on a veiled card. THE PART
 * BEFORE THE GIVEN NAME IS DECLARED DATA OF THE ROW (N-141 point 4 (d)): the one reader finds the given name after it, and the
 * later mention, the family's reader and the town's ledger read that given name.
 */
const ROW = NAME_FORM_ROWS.arabic;
const make = (/** @type {Record<string, any>} */ over) => maker.makeName({ culture: 'arabic', gender: 'male', given: 'Ahmed', second: 'al-Rashīdī', value: 0.5, id: 'npc_x', tier: 'town', ...over });
const many = (/** @type {number} */ n, /** @type {(i: number) => Record<string, any>} */ over) => Array.from({ length: n }, (_, i) => make({ id: `a${i}`, value: (i * 7919) % 10007 / 10007, ...over(i) }));
const HELD = new Set(['al-Bahīrī']); // a town whose governing power holds a house
const STANDINGS = /** @type {Array<[string, Record<string, any>]>} */ ([
  ['country', { tier: 'thorp' }], ['country', { tier: 'town', title: 'the miller' }], ['middling', { tier: 'city', title: 'the tailor' }],
  ['middling', { tier: 'city', title: 'the guild master' }], ['high', { tier: 'city', title: 'the castellan' }],
  ['servant', { houseKey: "Lord's reeve", heldSeats: HELD }], ['noble', { houseKey: 'Noble governor' }], ['sovereign', { houseKey: 'Royal seat' }],
]);
const iyya = (/** @type {string} */ w) => w.replace(/[iī]$/, 'iyya');
const NISBAS = [...Object.values(P.ARABIC_PLACE_WORDS), ...P.ARABIC_FAMILIES, ...P.ARABIC_TRIBES, ...P.ARABIC_HOUSES];
const share = (/** @type {Array<{ form: string | null }>} */ xs, /** @type {string} */ f) => xs.filter((x) => x.form === f).length / xs.length;
/** the given name of a made name, by its form: after a declared leading part, else the first word */
const LEADS = [...P.ARABIC_REGNAL, P.ARABIC_REGNAL_WOMAN, ...P.ARABIC_HONORIFICS];

describe('the Arabic-inspired row, wired: the guarantee', () => {
  it('the row stands in the table and reads the pools', () => {
    expect(ROW).toBeTruthy();
    expect(ROW.pools).toBe(P.ARABIC_POOLS);
    expect(P.ARABIC_POOLS.givens.male).toBe(P.ARABIC_MEN);
    expect(P.ARABIC_POOLS.givens.female).toBe(P.ARABIC_WOMEN);
  });
  it('the given name is the people\'s own and reads back through the one reader; no one bears one name alone; a man bears "ibn", a woman "bint" and "-iyya"', () => {
    for (const [, over] of STANDINGS) {
      for (const sex of ['male', 'female']) {
        const pool = sex === 'female' ? P.ARABIC_WOMEN : P.ARABIC_MEN;
        for (const { name } of many(600, () => ({ gender: sex, ...over }))) {
          const parts = readNameParts(name);
          expect(pool, name).toContain(parts.given);
          expect(name.split(' ').length, name).toBeGreaterThan(1);
          const words = name.split(' ');
          if (sex === 'female') {
            expect(words, name).not.toContain('ibn'); // anchored: the same name is found to split into more than one word above
            expect(words[0], name).not.toBe('Abū');
            for (const w of NISBAS) expect(words, name).not.toContain(w); // anchored: the same name is found to split into more than one word above
          } else {
            expect(words, name).not.toContain('bint'); // anchored: the same name is found to split into more than one word above
            expect(words[0], name).not.toBe('Umm');
            expect(name, name).not.toMatch(/iyya\b/); // anchored: the same name is read and its given name found in the pool above
          }
        }
      }
    }
  });
  it('the noble bears the house after the father\'s, one house a noble power; the sovereign a title of reign before the name, "al-Malika" for a woman, never a pair of history', () => {
    for (const sex of ['male', 'female']) {
      for (const { name, form } of many(800, () => ({ gender: sex, houseKey: 'Noble governor', noblePower: 'the Diwan', seat: 'al-Balawī' }))) {
        expect(form, name).toBe('house');
        expect(name, name).toMatch(sex === 'female' ? / bint \S+ al-Balawiyya$/ : / ibn \S+ al-Balawī$/);
      }
      for (const { name, form } of many(800, () => ({ gender: sex, houseKey: 'Royal seat' }))) {
        expect(form, name).toBe('sovereign');
        const lead = readNameParts(name).lead;
        expect(sex === 'female' ? [P.ARABIC_REGNAL_WOMAN] : P.ARABIC_REGNAL, name).toContain(lead);
        expect(name.split(' ').length, name).toBe(2);
        for (const pair of P.ARABIC_PAIRS_OF_HISTORY) expect(name.toLowerCase(), name).not.toBe(pair.toLowerCase());
      }
    }
    const seats = maker.seatsFor('arabic', ['the Diwan', 'the Emirate'], NAME_FORM_ROWS, new Set(), 'seed-1');
    expect(new Set(seats.values()).size).toBe(2);
    for (const s of seats.values()) expect(P.ARABIC_HOUSES).toContain(s);
  });
  it('six in ten of the lord\'s servants bear the house served where the town holds one, and none where it holds none', () => {
    const served = many(4000, () => ({ houseKey: "Lord's steward", heldSeats: HELD }));
    expect(share(served, 'client')).toBeGreaterThan(0.55);
    expect(share(served, 'client')).toBeLessThan(0.65);
    for (const { name, form } of served) if (form === 'client') expect(name, name).toMatch(/^\S+ al-Bahīrī$/);
    for (const { form } of many(1000, () => ({ houseKey: "Lord's steward" }))) expect(form).not.toBe('client');
  });
  it('a fifth of the high bear a house of their own and a fifth of the high men a court\'s honorific; no woman and no other standing bears one', () => {
    const men = many(4000, () => ({ tier: 'city', title: 'the castellan' }));
    const women = many(4000, () => ({ tier: 'city', title: 'the castellan', gender: 'female' }));
    for (const xs of [men, women]) { expect(share(xs, 'house')).toBeGreaterThan(0.17); expect(share(xs, 'house')).toBeLessThan(0.23); }
    expect(share(men, 'honorific')).toBeGreaterThan(0.17);
    expect(share(men, 'honorific')).toBeLessThan(0.23);
    expect(share(women, 'honorific')).toBe(0);
    for (const { name, form } of men) if (form === 'honorific') expect(P.ARABIC_HONORIFICS, name).toContain(readNameParts(name).lead);
    for (const [standing, over] of STANDINGS) {
      if (standing === 'high') continue;
      for (const { form } of many(500, () => over)) expect(form === 'honorific' || (form === 'house' && standing !== 'noble')).toBe(false);
    }
  });
  it('the name of honour after a son: one in twenty of the middling men, one in ten of the women; one in ten of the countryfolk men, one in five of the women; an elder or headman four in ten; never "Abu Said", never the bearer\'s own name', () => {
    const at = (/** @type {Record<string, any>} */ over) => share(many(6000, () => over), 'kunya');
    expect(at({ tier: 'city', title: 'the guild master' })).toBeGreaterThan(0.035); expect(at({ tier: 'city', title: 'the guild master' })).toBeLessThan(0.065);
    expect(at({ tier: 'city', title: 'the guild master', gender: 'female' })).toBeGreaterThan(0.085); expect(at({ tier: 'city', title: 'the guild master', gender: 'female' })).toBeLessThan(0.115);
    expect(at({ tier: 'thorp' })).toBeGreaterThan(0.085); expect(at({ tier: 'thorp' })).toBeLessThan(0.115);
    expect(at({ tier: 'thorp', gender: 'female' })).toBeGreaterThan(0.18); expect(at({ tier: 'thorp', gender: 'female' })).toBeLessThan(0.22);
    expect(at({ tier: 'village', title: 'the village elder' })).toBeGreaterThan(0.37); expect(at({ tier: 'village', title: 'the village elder' })).toBeLessThan(0.43);
    for (const sex of ['male', 'female']) {
      for (const { name, form } of many(3000, () => ({ tier: 'thorp', gender: sex }))) {
        if (form !== 'kunya') continue;
        const w = name.split(' ');
        expect(w[0], name).toBe(sex === 'female' ? 'Umm' : 'Abū');
        expect(`${w[0]} ${w[1]}`, name).not.toBe('Abū Saīd');
        expect(w[1], name).not.toBe(w[2]);
        expect(P.ARABIC_MEN, name).toContain(w[1]);
      }
    }
  });
  it('the own trade\'s word only where the face has one, and never on a veiled card; a veiled card bears no house, no honorific and no title', () => {
    for (const { name, form } of many(2000, () => ({ tier: 'city', title: 'the tailor' }))) if (form === 'tradeOwn') expect(name, name).toMatch(/ al-Khayyāt$/);
    for (const { form } of many(2000, () => ({ tier: 'city', title: 'the guild master' }))) expect(form).not.toBe('tradeOwn');
    for (const over of [{ tier: 'city', title: 'the tailor' }, { tier: 'city', title: 'the castellan' }, { houseKey: 'Noble governor' }, { houseKey: 'Royal seat' }]) {
      for (const { name, form } of many(1500, () => ({ veiled: true, ...over }))) {
        expect(form, name).toBeTruthy();
        expect(['tradeOwn', 'house', 'honorific', 'sovereign', 'client'], name).not.toContain(form); // anchored: a literal list written here; the drawn form is found on the line above
        expect(name).toMatch(/\S/);
        if (over.title === 'the tailor') expect(name, name).not.toMatch(/al-Khayy[aā]t/); // anchored: the same name is found to hold words on the line above
      }
    }
  });
  it('the readers: the later mention is the given name where the form ends in a father\'s name or trade, a nickname or opens with a part before the name, the last name where it ends in a name of belonging; the family\'s reader; the town\'s ledger reads the given name', () => {
    const cards = [];
    for (const [, over] of STANDINGS) for (const sex of ['male', 'female']) cards.push(...many(300, () => ({ gender: sex, ...over })));
    for (const { name, form } of cards) {
      const parts = readNameParts(name);
      const last = name.split(' ').at(-1);
      const byLast = ['tradeOwn', 'origin', 'family', 'tribe', 'client'].includes(String(form));
      expect(laterMentionWords(name), name).toEqual(byLast ? [last, parts.given] : [parts.given]);
      if (['kunya', 'sovereign', 'honorific'].includes(String(form))) { expect(parts.lead, name).toBeTruthy(); expect(familyNameOf(name), name).toBe(''); }
      else expect(parts.lead, name).toBe(null);
    }
    const ledger = maker.townNamesOf([{ name: 'Abū Hasan Yūsuf' }, { name: 'al-Mansūr Hārūn' }, { name: 'Amīn al-Dawla Bilāl' }, { name: 'Umm Hasan Laylā' }]);
    expect([...ledger.takenGivens].sort()).toEqual(['Bilāl', 'Hārūn', 'Laylā', 'Yūsuf']);
  });
  it('no whole name twice at the draw', () => {
    const taken = new Set();
    for (let i = 0; i < 400; i += 1) {
      const { name } = make({ id: `t${i}`, value: (i * 7919) % 10007 / 10007, tier: 'thorp', gender: i % 2 ? 'female' : 'male', takenNames: taken });
      expect(taken.has(name.toLowerCase()), name).toBe(false);
      taken.add(name.toLowerCase());
    }
  });
  it('the part before the given name is declared whole as data of the row: the titles, "al-Malika" and the honorifics, and the name of honour with each son\'s name; none is a given name of any culture\'s list or pool', () => {
    const decl = NAME_PART_DECLARATIONS.arabic;
    expect([...(decl.leading || [])].sort()).toEqual([...LEADS].sort());
    expect(decl.kunya?.words).toEqual(['Abū', 'Umm']);
    expect(decl.kunya?.names).toEqual(P.ARABIC_POOLS.kunyaSons);
    expect(P.ARABIC_POOLS.kunyaSons).toEqual(P.ARABIC_MEN.filter((n) => n !== 'Saīd'));
    const phrases = [...LEADS, ...(decl.kunya?.words || []).flatMap((w) => (decl.kunya?.names || []).map((n) => `${w} ${n}`))];
    const givens = new Set([...Object.values(NAMING_DATA).flatMap((d) => [...(d.maleNames || []), ...(d.femaleNames || [])]),
      ...Object.values(NAME_FORM_ROWS).flatMap((r) => [...(r.pools.givens?.male || []), ...(r.pools.givens?.female || [])]),
      ...STEPPE.STEPPE_MEN, ...STEPPE.STEPPE_WOMEN]);
    for (const p of phrases) {
      expect(givens.has(p), p).toBe(false);
      for (const g of givens) expect(g.startsWith(`${p} `), `${p} / ${g}`).toBe(false);
    }
    expect(readNameParts('Abū Saīd Temur').given).toBe('Abū'); // a given name of two words of today's lists reads as today
  }, 120000); // RAISED 2026-12-21 by NAMES WIRE 2 (the chair's ruling): the grown pools; measured alone 59.9 s; was the default 20000
  it('a nickname is borne once in a town; the form\'s weight is the pool\'s count in a hundred, the freed weight the father\'s (the chair, 17:02 UTC on 2026-12-14)', () => {
    const n = P.ARABIC_NICKNAMES.length;
    // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the chair's word of 22:48 UTC; the owner's order to quadruple the pools): n / 100 to min(n, 10) / 100 on the
    // city's card and min(n, 15) / 100 on the thorp's, and the tailor's father share 0.34 to 0.40 to 0.27 to 0.33 (40 less 10, was 40 less 3): the old
    // figures assumed the pool of 3, below the measure's own cap (10 of the middling, 15 of the country), which the pool of 12 now meets
    for (const [over, cap] of /** @type {Array<[Record<string, string>, number]>} */ ([[{ tier: 'city', title: 'the guild master' }, 10], [{ tier: 'thorp' }, 15]])) {
      const xs = many(8000, () => over); const w = Math.min(n, cap) / 100;
      expect(share(xs, 'nickname')).toBeGreaterThan(w - 0.012); expect(share(xs, 'nickname')).toBeLessThan(w + 0.012);
    }
    const mid = many(8000, () => ({ tier: 'city', title: 'the tailor' })); // a face whose every form is open
    expect(share(mid, 'father')).toBeGreaterThan(0.27); expect(share(mid, 'father')).toBeLessThan(0.33);
    const taken = new Set(); const borne = [];
    for (let i = 0; i < 600; i += 1) {
      const { name, form } = make({ id: `k${i}`, value: (i * 7919) % 10007 / 10007, tier: 'thorp', takenNames: taken });
      if (form === 'nickname') borne.push(name.split(' ').slice(1).join(' '));
      taken.add(name.toLowerCase());
    }
    expect(borne.length).toBeGreaterThan(0);
    expect(new Set(borne).size, borne.join(', ')).toBe(borne.length);
  });
  it('no second part is formed on the bearer\'s own given name, and no father\'s name is the bearer\'s own (the chair, 17:02 UTC on 2026-12-14)', () => {
    const stem = (/** @type {string} */ w) => w.replace(/^al-/, '').replace(/iyya$|i$/, '').toLowerCase();
    for (const [, over] of STANDINGS) {
      for (const sex of ['male', 'female']) {
        for (const { name, form } of many(1500, () => ({ gender: sex, ...over }))) {
          const parts = readNameParts(name);
          const given = parts.given.toLowerCase().replace(/a$/, '');
          if (['family', 'tribe', 'origin', 'client', 'house'].includes(String(form))) expect(stem(name.split(' ').at(-1)), name).not.toBe(given);
          if (form === 'father' || form === 'house') expect(name.split(' ')[2], name).not.toBe(parts.given);
        }
      }
    }
  });
});
