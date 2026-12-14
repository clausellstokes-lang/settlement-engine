/**
 * THE GREEK-INSPIRED ROW (NAME FORMS B 3), ITS POOLS AS DATA (`src/data/people/nameFormPoolsGreek.js`): the given names the
 * row's own, the culture's lists as signed (N-41 point 7, N-43 point 10), what no search admitted staying out (N-138 point 4
 * (ii)); the guard's rows, never drawn alone (N-41 point 7 (e), N-43 point 10 (d)); the twenty kindreds of GR-K2 (N-34
 * point 4); the weights tabled once the trade's form and the house's name have left (N-29 point 4).
 */
import { describe, expect, it } from 'vitest';
import { GREEK_KINDREDS, GREEK_NEVER_ALONE, GREEK_POOLS, GREEK_WEIGHTS } from '../../../src/data/people/nameFormPoolsGreek.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';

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
    expect(men).toHaveLength(89);
    for (const [i, name] of Object.entries(CHAIRS_MOVES.male)) expect(men[Number(i)]).toBe(name);
    for (const g of HELD_OUT.male) expect(men, g).not.toContain(g);
  });

  it('the women\'s are the culture\'s list as signed without its six NOT FOUND cells; the held-out never', () => {
    const women = GREEK_POOLS.givens.female;
    expect(women).toEqual(NAMING_DATA.greek.femaleNames.filter((n) => !NOT_FOUND_WOMEN.includes(n)));
    expect(women).toHaveLength(76);
    for (const g of NOT_FOUND_WOMEN) { expect(NAMING_DATA.greek.femaleNames, g).toContain(g); expect(women, g).not.toContain(g); }
    for (const g of CHAIRS_MOVES.female) expect(women, g).toContain(g);
    for (const g of HELD_OUT.female) expect(women, g).not.toContain(g);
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
  it('twenty founders, each once, each kindred in the histories\' English form and no real kindred\'s', () => {
    expect(GREEK_KINDREDS).toHaveLength(20);
    expect(GREEK_POOLS.kindreds).toBe(GREEK_KINDREDS);
    expect(new Set(GREEK_KINDREDS.map(([f]) => f)).size).toBe(20);
    expect(new Set(GREEK_KINDREDS.map(([, k]) => k)).size).toBe(20);
    for (const [founder, kindred] of GREEK_KINDREDS) {
      expect(founder).toMatch(/^\p{Lu}\p{Ll}+$/u);
      expect(kindred, founder).toMatch(/^\p{Lu}\p{Ll}+(?:ids|iads)$/u);
      expect(REAL_KINDREDS, kindred).not.toContain(kindred);
    }
    expect(Object.fromEntries(GREEK_KINDREDS)).toMatchObject({ Sostratos: 'Sostratids', Nikias: 'Niciads', Antiphon: 'Antiphontids', Lysikles: 'Lysiclids' });
  });
});

describe('the weights, tabled (N-29 point 4 (d) to (g))', () => {
  it('the father\'s and the city\'s forms for the free, the kindred for the noble alone; no trade, no house, no mark', () => {
    const { standings, alone } = GREEK_WEIGHTS;
    expect(Object.keys(standings).sort()).toEqual(['bishop', 'country', 'high', 'middling', 'noble', 'servant', 'sovereign']);
    for (const [standing, weights] of Object.entries(standings)) {
      for (const form of Object.keys(weights)) expect(['father', 'origin', 'kindred'], `${standing}: ${form}`).toContain(form);
      if (standing === 'noble' || standing === 'sovereign') expect(weights).toEqual({ kindred: 1 });
      else { expect(weights).not.toHaveProperty('kindred'); expect(Object.values(weights).reduce((a, b) => a + b, 0)).toBe(100); }
    }
    expect(alone).toEqual({ thorp: 1 / 2, hamlet: 1 / 2, village: 1 / 3, town: 1 / 5, city: 1 / 10, metropolis: 1 / 10 });
  });
});
