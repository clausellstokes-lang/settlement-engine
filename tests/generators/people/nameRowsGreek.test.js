/**
 * THE GREEK-INSPIRED ROW (NAME FORMS B 3), ITS POOLS AS DATA (`src/data/people/nameFormPoolsGreek.js`): the given names the
 * row's own, the culture's lists as signed (N-41 point 7, N-43 point 10), what no search admitted staying out (N-138 point 4
 * (ii)); the guard's rows, never drawn alone (N-41 point 7 (e), N-43 point 10 (d)); the twenty kindreds of GR-K2 (N-34
 * point 4); the weights tabled once the trade's form and the house's name have left (N-29 point 4). THE GUARANTEE on the row
 * the maker reads (NAME FORMS B 4, the row wired): the given name the pool's own; "son of" and "daughter of"; "of" and a city of
 * the culture's own halves, never the card's own town; the kindred the noble's and the sovereign's alone, one per noble power;
 * no name of the guard's rows ever alone, one name alone the countryfolk's alone; no trade, no mark; every name read back
 * through the one reader of a name's parts and the family's reader.
 */
import { describe, expect, it } from 'vitest';
import { GREEK_KINDREDS, GREEK_NEVER_ALONE, GREEK_POOLS, GREEK_WEIGHTS } from '../../../src/data/people/nameFormPoolsGreek.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import * as maker from '../../../src/generators/people/nameMaker.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { familyNameOf } from '../../../src/domain/voices/roots.js';
import { laterMentionWords } from '../../../src/data/people/personMention.js';

/** The record's words, written here and not read from the data. */
const NOT_FOUND_WOMEN = ['Drosida', 'Melane', 'Melanthi', 'Sophia', 'Xenodoche', 'Zosime'];
/** the later empire's, another age's, a god's or a hero's, a title, a modern spelling: the cells the readers' tables took out */
const HELD_OUT = {
  male: ['Achilles', 'Alexios', 'Heracles', 'Ioannes', 'Georgios', 'Michael', 'Konstantinos', 'Basileios', 'Laskaris', 'Apokaukos',
    'Tryphon', 'Theophanes', 'Christos', 'Nikephoros', 'Zournaras', 'Michail', 'Pavlos', 'Thodoros', 'Raoul', 'Phokas'],
  female: ['Anna', 'Maria', 'Zoe', 'Hypatia', 'Irini', 'Irene', 'Trifena', 'Maroula', 'Despoina', 'Theophano', 'Eudokia', 'Helene',
    'Penelope', 'Kalliope', 'Basilissa', 'Makedonissa', 'Nikomedissa', 'Akakisa', 'Xenia', 'Pulcheria'],
};
/** the signed swaps the chair moved by name (N-41 point 7 (c), (d); N-43 point 10 (b), (c)) */
const CHAIRS_MOVES = { male: { 39: 'Thrasyboulos', 84: 'Euboulos', 87: 'Archidamos' }, female: ['Eirene', 'Phye', 'Pheretime', 'Thargelia'] };
const GUARD = {
  male: ['Agamemnon', 'Aischylos', 'Alexandros', 'Aristoteles', 'Diogenes', 'Philippos', 'Xenophon', 'Hippokrates', 'Lamachos',
    'Laches', 'Charmides', 'Timotheos', 'Menon', 'Hermippos', 'Agathon', 'Gylippos', 'Hermokrates', 'Kriton', 'Chairephon',
    'Kynegeiros', 'Tolmides', 'Euboulos', 'Phaidros', 'Thrasymachos', 'Demades', 'Thrasyboulos', 'Archidamos'],
  female: ['Myia', 'Lastheneia', 'Pythionike', 'Elpinike', 'Neaira', 'Telesilla', 'Praxilla', 'Myrtis', 'Kyniska', 'Hipparchia',
    'Axiothea', 'Kleoboulina', 'Damo', 'Glykera', 'Aristokleia', 'Timycha', 'Timandra', 'Kleonike', 'Ladike', 'Phye', 'Pheretime',
    'Thargelia'],
};
/** GR-K2's checked-against kindreds, clans and dynasties, which no kindred of the row may be */
const REAL_KINDREDS = ['Alcmaeonids', 'Philaids', 'Peisistratids', 'Bacchiads', 'Cypselids', 'Orthagorids', 'Penthilids', 'Basilids',
  'Neleids', 'Agiads', 'Eurypontids', 'Battiads', 'Deinomenids', 'Emmenids', 'Aleuads', 'Scopads', 'Iamids', 'Branchids', 'Heraclids',
  'Medontids', 'Kodrids', 'Argeads', 'Temenids', 'Aeacids', 'Seleucids', 'Antigonids', 'Attalids', 'Lagids', 'Spartocids',
  'Hekatomnids', 'Euthydemids', 'Diodotids', 'Bassids', 'Blepsiads', 'Meidylids', 'Psalychiads', 'Euxenids', 'Theandrids'];

describe('the Greek-inspired row\'s pools: the given names', () => {
  it('the men\'s are the culture\'s list as signed, whole and in its order; the held-out never', () => {
    const men = GREEK_POOLS.givens.male;
    expect(men).toEqual([...NAMING_DATA.greek.maleNames]);
    expect(men).toHaveLength(366); // RE-AIMED 2026-12-21 by NAMES WIRE 2: 89 to 366, by exactly the 277 rows wired
    for (const [i, name] of Object.entries(CHAIRS_MOVES.male)) expect(men[Number(i)]).toBe(name);
    for (const g of HELD_OUT.male) expect(men, g).not.toContain(g); // anchored: the same list is held equal to the culture's own list above
  });

  it('the women\'s are the culture\'s list as signed without its six NOT FOUND cells; the held-out never', () => {
    const women = GREEK_POOLS.givens.female;
    expect(women).toEqual(NAMING_DATA.greek.femaleNames.filter((n) => !NOT_FOUND_WOMEN.includes(n)));
    expect(women).toHaveLength(322); // RE-AIMED 2026-12-21 by NAMES WIRE 2: 76 to 322, by exactly the 246 rows wired
    for (const g of NOT_FOUND_WOMEN) { expect(NAMING_DATA.greek.femaleNames, g).toContain(g); expect(women, g).not.toContain(g); } // anchored: the same list is held equal to the culture's own list above
    for (const g of CHAIRS_MOVES.female) expect(women, g).toContain(g);
    for (const g of HELD_OUT.female) expect(women, g).not.toContain(g); // anchored: the same list is held equal to the culture's own list above
  });

  it('one name once, of one word, in either pool', () => {
    for (const sex of /** @type {const} */ (['male', 'female'])) {
      const all = GREEK_POOLS.givens[sex];
      expect(new Set(all).size, sex).toBe(all.length);
      for (const g of all) expect(g, 'one word').toMatch(/^\p{Lu}\p{Ll}+$/u);
    }
  });
});

describe('the guard\'s rows: one famous person\'s name, never drawn alone (N-41 point 7 (e), N-43 point 10 (d))', () => {
  it('the men\'s 27 and the women\'s 22, each a name of its own pool', () => {
    expect([...GREEK_NEVER_ALONE.male].sort()).toEqual([...GUARD.male].sort());
    expect([...GREEK_NEVER_ALONE.female].sort()).toEqual([...GUARD.female].sort());
    for (const sex of /** @type {const} */ (['male', 'female'])) for (const g of GREEK_NEVER_ALONE[sex]) expect(GREEK_POOLS.givens[sex], g).toContain(g);
    expect(GREEK_POOLS.neverAlone).toBe(GREEK_NEVER_ALONE);
  });
});

describe('the great kindred\'s name (GR-K2, N-34 point 4)', () => {
  it('seventy-nine founders, each once, each kindred in the histories\' English form and no real kindred\'s', () => {
    // RE-AIMED 2026-12-21 by NAMES WIRE 2: 20 to 80 by the 60 pairs wired, then 80 to 20: all 60 wired kindreds print "-ids", not "-idai", and are held out;
    // by NAMES WIRE 3, 20 to 79: 59 of the 60 written in the pool's own "-idai" (the chair's ruling of 22:15 UTC); Euthydemidai, a real kindred's, stays out
    expect(GREEK_KINDREDS).toHaveLength(79);
    expect(GREEK_POOLS.kindreds).toBe(GREEK_KINDREDS);
    expect(new Set(GREEK_KINDREDS.map(([f]) => f)).size).toBe(79);
    expect(new Set(GREEK_KINDREDS.map(([, k]) => k)).size).toBe(79);
    for (const [founder, kindred] of GREEK_KINDREDS) {
      expect(founder).toMatch(/^\p{Lu}\p{Ll}+$/u);
      // RE-AIMED 2026-12-21 by NAMES 4 (the owner's order of 18:39 UTC on 2026-12-20): the kindred in the Greek plural "-idai" (was "-ids", "-iads");
      // a real kindred is still refused, read in the form the list above spells
      expect(kindred, founder).toMatch(/^\p{Lu}\p{Ll}+(?:idai|iadai)$/u);
      expect(REAL_KINDREDS, kindred).not.toContain(kindred); // anchored: a literal list written at the head of this file, not a collection the code builds
      expect(REAL_KINDREDS, kindred).not.toContain(kindred.replace(/dai$/, 'ds')); // anchored: a literal list written at the head of this file, not a collection the code builds
    }
    expect(Object.fromEntries(GREEK_KINDREDS)).toMatchObject({ Sostratos: 'Sostratidai', Nikias: 'Nikiadai', Antiphon: 'Antiphontidai', Lysikles: 'Lysiklidai' });
  });
});

describe('the weights, tabled (N-29 point 4 (d) to (g))', () => {
  it('the father\'s and the city\'s forms for the free, the kindred for the noble alone; no trade, no house, no mark', () => {
    const { standings, alone } = GREEK_WEIGHTS;
    expect(Object.keys(standings).sort()).toEqual(['bishop', 'country', 'high', 'middling', 'noble', 'servant', 'sovereign']);
    for (const [standing, weights] of Object.entries(standings)) {
      for (const form of Object.keys(weights)) expect(['father', 'origin', 'kindred'], `${standing}: ${form}`).toContain(form);
      if (standing === 'noble' || standing === 'sovereign') expect(weights).toEqual({ kindred: 1 });
      else { expect(weights).not.toHaveProperty('kindred'); expect(Object.values(weights).reduce((a, b) => a + b, 0)).toBe(100); } // anchored: the same weights are found to sum to a hundred on this line
    }
    expect(alone).toEqual({ thorp: 1 / 2, hamlet: 1 / 2, village: 1 / 3, town: 1 / 5, city: 1 / 10, metropolis: 1 / 10 });
  });
});

/** THE GUARANTEE (NAME FORMS B 4, the row wired): the maker on the product's table. */
const make = (/** @type {Record<string, any>} */ over) => maker.makeName({ culture: 'greek', gender: 'male', given: 'Kallias', second: 'Today', value: 0.5, id: 'npc_x', tier: 'town', birth: 'b0', townName: 'Neapolis', ...over });
const value = (/** @type {number} */ i) => ((i * 7919) % 10007) / 10007;
const KINDREDS = GREEK_KINDREDS.map(([, k]) => k);
const HALVES = { prefixes: NAMING_DATA.greek.settlementPrefixes, suffixes: NAMING_DATA.greek.settlementSuffixes };
const isCity = (/** @type {string} */ c) => HALVES.prefixes.some((p) => c.startsWith(p) && HALVES.suffixes.includes(c.slice(p.length)));
const TITLES = ['the miller', 'the guild master', 'the potter', 'the abbot', 'the bishop', 'the smith'];
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];

describe('the Greek-inspired row: the guarantee (the row wired)', () => {
  it('the given name the pool\'s own; "son of" a man, "daughter of" a woman, the father of the men\'s pool; "of" a city of the culture\'s own halves, never the card\'s own town', () => {
    const seen = new Set();
    for (let i = 0; i < 4000; i += 1) {
      const gender = i % 2 ? 'female' : 'male';
      const { name, form } = make({ id: `g${i}`, value: value(i), gender, title: TITLES[i % 6], tier: TIERS[i % 6] });
      const parts = readNameParts(name);
      expect(GREEK_POOLS.givens[gender], name).toContain(parts.given);
      seen.add(`${gender}-${form}`);
      if (form === 'father') {
        expect(parts.particle, name).toBe(gender === 'male' ? 'son of' : 'daughter of');
        expect(GREEK_POOLS.givens.male, name).toContain(parts.second);
      }
      if (form === 'origin') {
        expect(parts.particle, name).toBe('of');
        expect(isCity(String(parts.second)), name).toBe(true);
        expect(parts.second).not.toBe('Neapolis');
      }
    }
    expect([...seen]).toEqual(expect.arrayContaining(['male-father', 'female-father', 'male-origin', 'female-origin', 'male-alone', 'female-alone']));
  });

  it('no name of the guard\'s rows is ever drawn alone; one name alone the countryfolk\'s alone, by the tier\'s share', () => {
    const share = (/** @type {string} */ tier, title = 'the potter') => {
      let alone = 0;
      for (let i = 0; i < 6000; i += 1) {
        const gender = i % 2 ? 'female' : 'male';
        const { name, form } = make({ id: `a${i}`, value: value(i), tier, title, gender });
        if (form === 'alone') expect(GREEK_NEVER_ALONE[gender].length).toBeGreaterThan(0);
        if (form === 'alone') { alone += 1; expect(GREEK_NEVER_ALONE[gender], name).not.toContain(name); expect(name).toMatch(/^\S+$/); } // anchored: the list is found non-empty on the line above
      }
      return alone / 6000;
    };
    expect(share('thorp')).toBeGreaterThan(0.3); expect(share('thorp')).toBeLessThan(0.5);
    expect(share('city')).toBeGreaterThan(0.04); expect(share('city')).toBeLessThan(0.12);
    expect(share('town', 'the guild master')).toBe(0);
  });

  it('the kindred, "X son of Y of the Z", the noble\'s and the sovereign\'s alone, one per noble power; no trade, no house, no mark', () => {
    for (let i = 0; i < 300; i += 1) {
      const gender = i % 2 ? 'female' : 'male';
      const lord = make({ id: `l${i}`, value: value(i), gender, houseKey: 'Noble governor', title: 'the governor', noblePower: 'Noble Governorship', seat: 'Sostratidai' });
      expect(lord.name, lord.name).toMatch(new RegExp(`^\\S+ ${gender === 'male' ? 'son' : 'daughter'} of \\S+ of the Sostratidai$`));
      const ruler = make({ id: `r${i}`, value: value(i), gender, houseKey: 'Royal seat', title: 'the monarch' });
      expect(KINDREDS, ruler.name).toContain(readNameParts(ruler.name).second);
    }
    for (let b = 0; b < 200; b += 1) {
      const seats = maker.seatsFor('greek', ['Noble Governorship', 'Feudal Stewardship'], undefined, new Set(), `seat-${b}`);
      const [first, second] = [...seats.values()];
      expect(first).not.toBe(second);
      for (const seat of seats.values()) expect(KINDREDS).toContain(seat);
    }
    for (let i = 0; i < 4000; i += 1) {
      const { name, form } = make({ id: `n${i}`, value: value(i), gender: i % 2 ? 'female' : 'male', title: TITLES[i % 6], tier: TIERS[i % 6] });
      expect(['father', 'origin', 'alone'], name).toContain(form);
      expect(name).toMatch(/\S/);
      expect(name, name).not.toMatch(/ of the | the (?:Younger|Elder)$|^\S+ the /); // anchored: the same name is found to hold words on the line above
    }
  });

  it('every name reads back: the given name, the family by the family\'s reader (the kindred, not the father), a later mention the given name alone or the one name itself', () => {
    for (let i = 0; i < 4000; i += 1) {
      const gender = i % 2 ? 'female' : 'male';
      const noble = i % 5 === 0;
      const { name, form } = make({ id: `b${i}`, value: value(i), gender, title: noble ? 'the governor' : TITLES[i % 6], tier: TIERS[i % 6],
        ...(noble ? { houseKey: 'Noble governor', noblePower: 'Noble Governorship', seat: KINDREDS[i % 20] } : {}) });
      const parts = readNameParts(name);
      expect(name.startsWith(`${parts.given} `) || name === parts.given, name).toBe(true);
      if (form === 'alone') { expect(parts.second).toBeNull(); expect(familyNameOf(name)).toBe(''); expect(laterMentionWords(name)).toEqual([]); continue; }
      expect(laterMentionWords(name), name).toEqual([parts.given]);
      if (form === 'father') expect(familyNameOf(name), name).toBe(parts.second);
      if (form === 'origin') expect(familyNameOf(name), name).toBe('');
      if (form === 'kindred') { expect(parts.reads, name).toBe('house'); expect(familyNameOf(name), name).toBe(KINDREDS[i % 20]); }
    }
  });
});
