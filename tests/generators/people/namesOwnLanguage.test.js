/**
 * NAMES IN THEIR OWN LANGUAGES, ONE PEOPLE A TOWN (the owner's orders of 20:04:55 and 20:07:14 UTC on 2026-12-20; the
 * twenty-fourth chair's AA-19 point 9; NAMES 1's rows, ROWS-1 and ROWS-1b, shown to the owner in OWNER-NAMES.md and wired as
 * shown by the twenty-fifth chair's decision). Every word of a name is in its people's own language, in English letters; the
 * joining words and a person's trade stay in English. Each block is wired by its own unit and held here by its own case: the
 * rows' words are written here and not read from the data.
 */
import { describe, expect, it } from 'vitest';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import { LETTERS_OF, leftPlain } from '../../helpers/peoplesAccents.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { GERMANIC_NICKNAMES } from '../../../src/data/people/nameFormPoolsGermanic.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import * as maker from '../../../src/generators/people/nameMaker.js';
import { ZAPOTEC_DAYS } from '../../../src/data/people/nameFormPoolsMesoamerican.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

describe('the Germanic-inspired block (ROWS-1b; ROWS-1 (iii))', () => {
  const lists = /** @type {any} */ (NAMING_DATA).germanic;
  it("another people's names leave; each replacement is of the block's own people", () => {
    const replaced = /** @type {Array<[string, string, string]>} */ ([
      ['maleNames', 'Xavier', 'Hermann'], ['maleNames', 'Oskar', 'Wigand'],
      ['femaleNames', 'Xantippa', 'Gerhild'], ['femaleNames', 'Yolanda', 'Hildeburg'], ['femaleNames', 'Ingrid', 'Reinhed'],
      ['femaleNames', 'Sigrid', 'Heidindrud'], ['femaleNames', 'Dagmar', 'Alberad'], ['femaleNames', 'Eadgyth', 'Binhild'],
      ['femaleNames', 'Irene', 'Herlinde'], ['femaleNames', 'Nora', 'Isentrud'], ['femaleNames', 'Petra', 'Herburg'],
      ['femaleNames', 'Zita', 'Hildegund'], ['femaleNames', 'Devota', 'Bertrade'], ['surnames', 'Deutsch', 'Biber'],
    ]);
    for (const [list, gone, now] of replaced) {
      expect(lists[list], `${list}: ${gone} leaves`).not.toContain(gone); // anchored: the same list is found to hold its replacement once on the line below
      expect(lists[list].filter((/** @type {string} */ n) => n === now), `${list}: ${now} once`).toHaveLength(1);
    }
    expect(lists.maleNames, 'Yohan leaves (Werner already held)').not.toContain('Yohan'); // anchored: the same list is found to hold "Hermann" and "Wigand" above
    expect(GERMANIC_NICKNAMES).not.toContain('Deutsch'); // anchored: the same list is found to hold "Biber" on the line below
    expect(GERMANIC_NICKNAMES).toContain('Biber');
  });
  it('the town-name half "gate" leaves for "rode"', () => {
    expect(lists.settlementSuffixes).not.toContain('gate'); // anchored: the same list is found to hold "rode" on the line below
    expect(lists.settlementSuffixes).toContain('rode');
  });
  it('the marks of a generation are German: "der Junge" and "der Alte" for a man, "die Junge" and "die Alte" for a woman', () => {
    const marks = NAME_FORM_ROWS.germanic.marks.map((m) => `${m.sex}:${m.mark}`);
    expect(marks.sort()).toEqual(['female:die Alte', 'female:die Junge', 'male:der Alte', 'male:der Junge']);
    const made = [];
    for (let i = 0; i < 20000 && made.length < 4; i += 1) {
      const female = i % 2 === 1;
      const { name } = maker.makeName({ culture: 'germanic', gender: female ? 'female' : 'male', given: female ? 'Adelheid' : 'Ottmar', second: 'Brandt', value: (i * 7919) % 10007 / 10007, id: `npc_${i}`, title: 'the guild master', tier: 'town', age: 'in their sixties' });
      if (/ (der|die) (Junge|Alte)$/.test(name)) made.push(name);
      expect(name, 'a mark that asks an old bearer is dealt to nobody (RANKS A, 2026-12-24)').not.toMatch(/ (der|die) Alte$/); // anchored: the marks made are counted below
      expect(name).toMatch(/\S/);
      expect(name, 'no English mark').not.toMatch(/ the (Younger|Elder)$/); // anchored: the same name is found to hold words on the line above
    }
    expect(made.length).toBe(4);
    const parts = readNameParts('Eberhard Jaeger der Junge');
    expect([parts.given, parts.second, parts.mark]).toEqual(['Eberhard', 'Jaeger', 'der Junge']);
    expect(readNameParts('Adelheid Spitzhainer die Alte').mark).toBe('die Alte');
  });
});

describe('the Latin-inspired block (ROWS-1b; ROWS-1 (iii))', () => {
  const lists = /** @type {any} */ (NAMING_DATA).latin;
  it("the town-name halves in Latin; another people's names leave; an emperor's and the two halves of a dynasty leave", () => {
    const firsts = ['Mons', 'Castellum', 'Castra', 'Insula', 'Promontorium', 'Vallis', 'Silva', 'Portus', 'Arx', 'Turris', 'Caput', 'Lacus', 'Saltus', 'Forum', 'Collis', 'Fons', 'Litus', 'Pons'];
    const gone = ['Monte', 'Castel', 'Forte', 'Prato', 'Serra', 'Valle', 'Vento', 'Faro', 'Rocca', 'Torri', 'Capo', 'Lago', 'Salto', 'Piano', 'Colle', 'Fonte', 'Lido', 'Cerro'];
    for (const w of firsts) expect(lists.settlementPrefixes.filter((/** @type {string} */ x) => x === w), w).toHaveLength(1);
    for (const w of gone) expect(lists.settlementPrefixes, w).not.toContain(w); // anchored: the same list is found to hold each new half once on the line above
    expect(lists.settlementSuffixes.length).toBeGreaterThan(0);
    for (const w of ['polis', 'monte']) expect(lists.settlementSuffixes, w).not.toContain(w); // anchored: the same list is found non-empty on the line above
    expect(lists.maleNames).not.toContain('Hadrian'); // anchored: the same list is found to hold the new Latin names once below
    for (const [list, old, now] of /** @type {Array<[string, string, string]>} */ ([['maleNames', 'Tertullian', 'Tertullianus'], ['maleNames', 'Incitatus', 'Agrippa'],
      ['femaleNames', 'Walpurga', 'Calpurnia'], ['femaleNames', 'Xenia', 'Scribonia'], ['femaleNames', 'Yelena', 'Atia'], ['femaleNames', 'Isidora', 'Agrippina'],
      ['femaleNames', 'Zenobia', 'Marcia'], ['femaleNames', 'Egeria', 'Pomponia'], ['femaleNames', 'Perenna', 'Annia'],
      ['surnames', 'Quirinus', 'Crassus'], ['surnames', 'Caesar', 'Ahenobarbus']])) {
      expect(lists[list], old).not.toContain(old); // anchored: the same list is found to hold its replacement once on the line below
      expect(lists[list].filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
    }
    expect(lists.surnames, 'Orestes kept: a Roman cognomen').toContain('Orestes');
  });
  it('the mark of a generation is "Minor", read back by the one reader', () => {
    expect(NAME_FORM_ROWS.latin.marks.map((m) => m.mark)).toEqual(['Minor']);
    let marked = 0;
    for (let i = 0; i < 4000; i += 1) {
      const { name } = maker.makeName({ culture: 'latin', gender: 'male', given: 'Gaius', second: 'Today', value: (i * 7919) % 10007 / 10007, id: `npc_${i}`, title: 'the guild master', tier: 'town' });
      expect(name).toMatch(/\S/);
      expect(name).not.toMatch(/the Younger/); // anchored: the same name is found to hold words on the line above
      if (/ Minor$/.test(name)) { marked += 1; expect(readNameParts(name).mark, name).toBe('Minor'); }
    }
    expect(marked).toBeGreaterThan(0);
  });
});

describe('the Slavic-inspired blocks (ROWS-1b; ROWS-1 (iii))', () => {
  const lists = /** @type {any} */ (NAMING_DATA).slavic;
  it("another people's names leave; each replacement is of the East or the South block's own people", () => {
    const replaced = /** @type {Array<[string, string, string]>} */ ([
      ['maleNames', 'Timur', 'Yaropolk'], ['maleNames', 'Guido', 'Davyd'], ['maleNames', 'Xeno', 'Vasilko'], ['maleNames', 'Ezechiel', 'Volodar'],
      ['maleNames', 'Wojciech', 'Vojislav'], ['maleNames', 'Zdenek', 'Stracimir'], ['maleNames', 'Frantisek', 'Sviatopolk'], ['maleNames', 'Havel', 'Vukan'],
      ['maleNames', 'Vaclav', 'Viacheslav'], ['maleNames', 'Marek', 'Roman'],
      ['femaleNames', 'Angela', 'Predslava'], ['femaleNames', 'Filomena', 'Verkhuslava'], ['femaleNames', 'Karolina', 'Desislava'], ['femaleNames', 'Agata', 'Milica'],
    ]);
    for (const [list, gone, now] of replaced) {
      expect(lists[list], `${list}: ${gone} leaves`).not.toContain(gone); // anchored: the same list is found to hold its replacement once on the line below
      expect(lists[list].filter((/** @type {string} */ n) => n === now), `${list}: ${now} once`).toHaveLength(1);
    }
    // already held under the block's own form: the entry leaves and nothing stands in
    for (const gone of ['Wenceslas', 'Ctirad', 'Dalibor', 'Jiri', 'Lukas', 'Kamil']) expect(lists.maleNames, gone).not.toContain(gone); // anchored: the same list is found to hold the held names once on the line below
    for (const held of ['Vladislav', 'Miroslav', 'Radoslav', 'Yuri', 'Andrei', 'Dobroslav']) expect(lists.maleNames.filter((/** @type {string} */ n) => n === held), held).toHaveLength(1);
  });
  it('the town-name halves of other tongues leave for the blocks\' own', () => {
    for (const gone of ['burg', 'nick', 'pol', 'vich']) expect(lists.settlementSuffixes, gone).not.toContain(gone); // anchored: the same list is found to hold the new halves once on the line below
    for (const now of ['ozero', 'luki', 'pole', 'gora', 'brod', 'sad']) expect(lists.settlementSuffixes.filter((/** @type {string} */ n) => n === now), now).toHaveLength(1);
    expect(lists.settlementPrefixes).not.toContain('Raven'); // anchored: the same list is found to hold "Crna" once below
    expect(lists.settlementPrefixes).not.toContain('Stred'); // anchored: the same list is found to hold "Crna" once below
    expect(lists.settlementPrefixes.filter((/** @type {string} */ n) => n === 'Crna')).toHaveLength(1);
    expect(lists.settlementPrefixes.filter((/** @type {string} */ n) => n === 'Belo'), 'Belo, already held').toHaveLength(1);
  });
  it('a town\'s name from its own block (NAMES 5): an East town\'s halves are East or of both, a South town\'s South or of both', () => {
    const SOUTH = ['Veliko', 'Tiho', 'Veli', 'Breg', 'Plavi', 'Crna', 'ovo', 'gora', 'brod', 'sad'];
    const EAST = ['Vysoko', 'Cherno', 'Krasno', 'gorod', 'sk', 'ets', 'ichi', 'ino', 'tsy', 'ev', 'in', 'ozero', 'luki', 'pole'];
    const row = /** @type {any} */ (NAME_FORM_ROWS.slavic);
    const seen = { east: 0, south: 0 };
    for (let n = 0; n < 60; n += 1) {
      const seed = `names5-slavic-town-${n}`;
      const block = /** @type {'east' | 'south'} */ (Object.keys(row.blocks).find((k) => row.blocks[k].pools === maker.rowOfTown(row, seed)?.pools));
      const town = generateSettlementPipeline({ settType: ['village', 'town', 'city'][n % 3], culture: 'slavic' }, null, { seed, customContent: {} });
      const splits = lists.settlementPrefixes.flatMap((/** @type {string} */ a) => lists.settlementSuffixes.filter((/** @type {string} */ b) => `${a}${b}` === town.name).map((/** @type {string} */ b) => [a, b]));
      expect(splits.length, town.name).toBeGreaterThan(0);
      const other = block === 'east' ? SOUTH : EAST;
      expect(splits.some(([a, b]) => !other.includes(a) && !other.includes(b)), `${seed} (${block}): ${town.name}`).toBe(true);
      seen[block] += 1;
    }
    expect(seen.east).toBeGreaterThan(20);
    expect(seen.south).toBeGreaterThan(5);
  }, 180000);
  it('the mark of a generation: the East block\'s "Molodoy" on a man, the South block none; no English mark is drawn', () => {
    const blocks = /** @type {Record<string, any>} */ (NAME_FORM_ROWS.slavic.blocks);
    const birthOf = (/** @type {string} */ block) => { for (let i = 0; i < 500; i += 1) if (maker.rowOfTown(NAME_FORM_ROWS.slavic, `slav-${i}`)?.pools === blocks[block].pools) return `slav-${i}`; throw new Error(block); };
    /** @type {Record<string, number>} */ const marked = { east: 0, south: 0 };
    for (const block of ['east', 'south']) {
      const birth = birthOf(block);
      expect((maker.rowOfTown(NAME_FORM_ROWS.slavic, birth)?.marks || []).map((m) => `${m.sex}:${m.mark}`)).toEqual(block === 'east' ? ['male:Molodoy'] : []);
      for (let i = 0; i < 6000; i += 1) {
        const female = i % 3 === 2;
        const { name } = maker.makeName({ culture: 'slavic', gender: female ? 'female' : 'male', given: 'Ivan', second: 'Petrov', value: ((i * 7919) % 10007) / 10007, id: `npc_${i}`, title: 'the guild master', tier: 'town', birth });
        expect(name).toMatch(/\S/);
        expect(name, 'no English mark').not.toMatch(/ the (Younger|Elder)$/); // anchored: the same name is found to hold words on the line above
        if (/ Molodoy$/.test(name)) { marked[block] += 1; expect(female, name).toBe(false); }
      }
    }
    expect(marked.east).toBeGreaterThan(0);
    expect(marked.south).toBe(0);
    const parts = readNameParts('Yaropolk Petrov Molodoy');
    expect([parts.given, parts.second, parts.mark]).toEqual(['Yaropolk', 'Petrov', 'Molodoy']);
    expect(readNameParts('Ivan Petrov the Younger').mark, 'a stored name still reads').toBe('the Younger');
  });
});

describe('the Norse-inspired block (ROWS-1 (iii) and (vi); ROWS-1b)', () => {
  const lists = /** @type {any} */ (NAMING_DATA).norse;
  const pools = /** @type {any} */ (NAME_FORM_ROWS.norse.pools);
  const make = (/** @type {Record<string, any>} */ over) => maker.makeName({ culture: 'norse', gender: 'male', given: 'Ragnar', second: 'Today', value: 0.5, id: 'npc_x', tier: 'town', ...over });
  const many = (/** @type {number} */ n, /** @type {(i: number) => Record<string, any>} */ over) => Array.from({ length: n }, (_, i) => make({ id: `n${i}`, value: (i * 7919) % 10007 / 10007, ...over(i) }));

  it("another people's names and the meanings used as names leave; each replacement is the people's own", () => {
    const replaced = /** @type {Array<[string, string, string]>} */ ([
      ['maleNames', 'Conan', 'Thórd'], ['maleNames', 'Cormac', 'Kormák'], ['maleNames', 'Oswald', 'Thorgeir'], ['maleNames', 'Wiglaf', 'Grím'],
      ['maleNames', 'Amleth', 'Einar'], ['maleNames', 'Ulfric', 'Eyvind'], ['maleNames', 'Idunn', 'Thorbjörn'], ['maleNames', 'Drengr', 'Hallkel'],
      ['maleNames', 'Jorvik', 'Börk'], ['femaleNames', 'Walpurga', 'Gróa'], ['femaleNames', 'Nerthus', 'Thuríd'], ['femaleNames', 'Víðr', 'Hallveig'],
      ['femaleNames', 'Mörnir', 'Ásgerd'], ['surnames', 'Andersson', 'Thórdarson'], ['surnames', 'Svensson', 'Ásmundarson'],
    ]);
    for (const [list, gone, now] of replaced) {
      expect(lists[list], `${list}: ${gone} leaves`).not.toContain(gone); // anchored: the same list is found to hold its replacement once on the line below
      expect(lists[list].filter((/** @type {string} */ n) => n === now), `${list}: ${now} once`).toHaveLength(1);
    }
    expect(lists.maleNames, 'Jarl, a title, leaves').not.toContain('Jarl'); // anchored: the same list is found to hold its replacements above
    for (const gone of ['Nott', 'Lofthæna', 'Lofthaena']) expect(lists.femaleNames, `${gone} leaves`).not.toContain(gone); // anchored: the same list is found to hold its replacements above
    expect(pools.givens.male, 'the row draws no Amleth').not.toContain('Amleth'); // anchored: the same list is found to hold "Einar" once on the line below
    expect(pools.givens.male.filter((/** @type {string} */ n) => n === 'Einar')).toHaveLength(1);
  });
  it('the town-name halves of other tongues leave for Old Norse', () => {
    for (const [gone, now] of [['Raven', 'Hrafn'], ['Eis', 'Is'], ['Frost', 'Svart'], ['Storm', 'Breid'], ['Tyr', 'Lang']]) {
      expect(lists.settlementPrefixes, gone).not.toContain(gone); // anchored: the same list is found to hold its replacement once on the line below
      expect(lists.settlementPrefixes.filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
    }
    expect(lists.settlementSuffixes).not.toContain('thorpe'); // anchored: the same list is found to hold "thorp" on the line below
    expect(lists.settlementSuffixes).toContain('thorp');
  });
  it('every entry of the lists and the pools is written in English letters and the accents of its people', () => {
    const entries = [...lists.settlementPrefixes, ...lists.settlementSuffixes, ...lists.maleNames, ...lists.femaleNames, ...lists.surnames,
      ...pools.givens.male, ...pools.givens.female, ...pools.bynames, ...pools.bynamesWomen, ...pools.origins, ...(pools.originsWomen || []),
      ...pools.rulerBynames, ...(pools.rulerBynamesWomen || []), pools.skald.byname, ...Object.values(pools.tradeBynameOf), ...NAME_FORM_ROWS.norse.marks.map((m) => m.mark)];
    expect(entries.filter((e) => !LETTERS_OF.norse.test(e))).toEqual([]);
    expect(leftPlain('norse', entries)).toEqual([]);
  });
  it('a byname is Old Norse: "inn" and the weak form for a man, "in" for a woman; the trade alone stays English; each reads back as a byname, never a family', () => {
    expect(pools.bynames).toHaveLength(136); expect(pools.bynamesWomen).toHaveLength(39); // RE-AIMED 2026-12-21 by NAMES WIRE 2: 40 to 137, by exactly the 97 rows wired; 137 to 134, the three held out (kind (iv)); by NAMES WIRE 3, 134 to 133, the two back without their stray sign less the three with a capital held out; 133 to 136, the three back in lower case (the chair's word)
    expect(pools.bynames.slice(0, 3)).toEqual(['inn hávi', 'inn litli', 'inn kyrri']);
    expect(pools.bynamesWomen.slice(0, 3)).toEqual(['in háva', 'in litla', 'in kyrra']);
    expect(pools.bynames).toContain('skeggi'); expect(pools.bynamesWomen.join(' ')).not.toMatch(/skegg/); // anchored: the same women's list is found to open with its three bynames above
    // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): the 12 wired origins follow, in their order
    expect([pools.origins, pools.originsWomen]).toEqual([['inn austroeni', 'inn vestroeni', 'inn sudroeni', 'inn eyverski',
      'inn danski', 'inn norraeni', 'inn gauzki', 'inn juzki', 'inn fríski', 'inn sudreyski', 'inn faereyski', 'inn hjaltlendingr', // by NAMES WIRE 3: back without its stray sign (the chair's ruling of 22:15 UTC)
      'inn gotneski', 'inn egdski', 'inn raudsenzki'], ['in austroena', 'in vestroena', 'in sudroena', 'in eyverska']]);
    expect([pools.rulerBynames, pools.rulerBynamesWomen]).toEqual([['inn ríki', 'inn gódi', 'inn mildi', 'inn fridsami', 'inn strangi', 'inn réttláti'], ['in ríka', 'in góda', 'in milda', 'in fridsama', 'in stranga', 'in réttláta']]);
    const trades = new Set(Object.values(pools.tradeBynameOf));
    const seen = new Set();
    for (const r of many(12000, (i) => ({ gender: i % 2 ? 'female' : 'male', title: ['the smith', 'the abbot', 'the guild master'][i % 3], houseKey: i % 40 ? null : 'Royal seat' }))) {
      if (!['byname', 'tradeOrigin', 'sovereign'].includes(String(r.form))) continue;
      const p = readNameParts(r.name);
      expect(p.reads, r.name).toBe('byname');
      expect(p.later, r.name).toEqual([p.given]);
      const tail = r.name.slice(p.given.length + 1);
      if (trades.has(tail)) continue; // a person's trade stays in English, by the rule
      expect(tail, r.name).toMatch(/^(inn [a-záéíóúýö]+|in [a-záéíóúýö]+|skeggi|skáld)$/);
      seen.add(tail.split(' ')[0]);
    }
    expect([...seen].sort()).toEqual(['in', 'inn', 'skeggi', 'skáld']);
    for (const [i, r] of many(4000, (j) => ({ gender: j % 2 ? 'female' : 'male', title: 'the abbot' })).entries()) {
      if (/ in [a-z]+$/.test(r.name)) expect(i % 2, `${r.name}: "in" on a woman alone`).toBe(1);
      if (/ (inn [a-záéíóúýö]+|skeggi)$/.test(r.name)) expect(i % 2, `${r.name}: "inn" on a man alone`).toBe(0);
    }
    expect(readNameParts('Ásmund inn káti')).toMatchObject({ given: 'Ásmund', particle: 'inn', reads: 'byname', second: 'káti', later: ['Ásmund'] });
    expect(readNameParts('Gróa in sudroena')).toMatchObject({ given: 'Gróa', particle: 'in', reads: 'byname', second: 'sudroena', later: ['Gróa'] });
    expect(readNameParts('Thórd skeggi')).toMatchObject({ given: 'Thórd', reads: 'byname', second: 'skeggi', later: ['Thórd'] });
    expect(readNameParts('Ásmund the Merry').reads, 'a stored English byname still reads').toBe('byname');
  });
  it('the three wired bynames once written with a capital print after a given name in lower case, as the others do, and read back (NAMES WIRE 3, the chair\'s word of 2026-12-22)', () => {
    const wanted = new Set(['inn englandsfari', 'inn hlymreksfari', 'skáld']);
    for (const w of wanted) expect(pools.bynames.filter((/** @type {string} */ b) => b === w), w).toHaveLength(1);
    const seen = new Set();
    for (const r of many(20000, () => ({ gender: 'male', title: 'the abbot' }))) {
      if (r.form !== 'byname') continue;
      const p = readNameParts(r.name); const tail = r.name.slice(p.given.length + 1);
      if (!wanted.has(tail)) continue;
      expect([p.reads, p.later], r.name).toEqual(['byname', [p.given]]);
      expect(pools.givens.male, r.name).toContain(p.given);
      seen.add(tail);
    }
    expect([...seen].sort()).toEqual([...wanted].sort());
  });
  it('the mark of a generation, "inn ungi", is drawn no more; a stored one is read back by the one reader', () => {
    // RE-AIMED 2026-12-22 by NAMES WIRE 4 (the chair's word of 07:23 UTC: a father never bears the person's own name): only such a man's son bore it
    expect(NAME_FORM_ROWS.norse.marks).toEqual([]);
    for (const r of many(20000, (i) => ({ title: 'the guild master', gender: i % 3 ? 'male' : 'female' }))) {
      expect(r.name).toMatch(/\S/);
      expect(r.name, 'no English mark').not.toMatch(/ the (Young|Old)$/); // anchored: the same name is found to hold words on the line above
      expect(r.name).not.toMatch(/ inn ungi$/); // anchored: the same name is found to hold words above
    }
    const parts = readNameParts('Njál Njálsson inn ungi');
    expect([parts.given, parts.second, parts.mark]).toEqual(['Njál', 'Njálsson', 'inn ungi']);
    expect(readNameParts('Njál Njálsson the Young').mark, 'a stored English mark still reads').toBe('the Young');
  });
  it('no born name and no town\'s name of twenty-four Norse-inspired towns holds a thorn, an eth or an English byname, and none a letter outside its people\'s accents', () => {
    const english = /\bthe (Tall|Little|Quiet|Strong|Fair|Stately|Lucky|Learned|Far-Travelled|Bearded|Wise|Wealthy|Eloquent|Cheerful|Hardy|Handsome|Slender|Sly|Steadfast|Mild|Well-liked|Shrewd|Calm|Swift|Hasty|Proud|Gentle|Fierce|Keen|Unruly|Merry|Faithful|Truthful|Patient|Watchful|Thrifty|Sturdy|Restless|Fearless|Stubborn|Easterner|Westerner|Southerner|Islander|Mighty|Good|Generous|Peaceful|Stern|Just|Young|Skald)\b/;
    /** @type {string[]} */ const marked = []; let people = 0;
    for (let n = 0; n < 24; n += 1) {
      const town = generateSettlementPipeline({ settType: ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'][n % 6], culture: 'norse' }, null, { seed: `names4-norse-${n}`, customContent: {} });
      for (const name of [town.name, ...(town.npcs || []).map((/** @type {any} */ p) => p.name)]) {
        people += 1;
        if (!LETTERS_OF.norse.test(String(name)) || english.test(String(name))) marked.push(`names4-norse-${n}: ${name}`);
      }
    }
    expect(people).toBeGreaterThan(400);
    expect(marked).toEqual([]);
  }, 120000);
});

describe('the Celtic-inspired block, in its one pool (ROWS-1 (iii) and (vi); ROWS-1b): and each town one people\'s (NAMES WIRE 4)', () => {
  const lists = /** @type {any} */ (NAMING_DATA).celtic;
  const row = NAME_FORM_ROWS.celtic;
  const pools = /** @type {any} */ (row.pools);
  const GAELIC = [['Ruadh', 'Dubh', 'Fionn', 'Beag', 'Fada', 'Liath', 'Donn', 'Farranta', 'Tostach', 'Luath', 'Fial', 'Eagnaidh',
    // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): the wired rows follow, in their order
    'Maol', 'Ciotach', 'Cam', 'Mór', 'Caoch', 'Garbh', 'Ballach', 'Crosach', 'Riabhach', 'Reamhar', 'Bearnach', 'Cernach',
    'Gruamdha', 'Greannach', 'Sucach', 'Sotal', 'an Einigh', 'Cráibhdheach', 'Álainn', 'na Tuaighe', 'an Chobhlaigh', 'an Iarrainn',
    'na nAmus', 'an Dúnaidh', 'an Mhachaire', 'Clannach'],
    ['Ruadh', 'Dhubh', 'Fhionn', 'Bheag', 'Fhada', 'Liath', 'Dhonn', 'Fharranta', 'Thostach', 'Luath', 'Fhial', 'Eagnaidh']];
  // RE-AIMED 2026-12-22 by NAMES WIRE 4 (the chair's word of 07:23 UTC): the four English words with no Welsh form found leave both lists
  const WELSH = [['Goch', 'Ddu', 'Gwyn', 'Bach', 'Hir', 'Llwyd', 'Hael', 'Doeth',
    // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): the wired rows follow, in their order
    'Moel', 'Chwith', 'Mawr', 'Cryg', 'Hen', 'Cethin', 'Bongam', 'Cwtta', 'Melyn', 'Pengrych', 'Pen'],
    ['Goch', 'Ddu', 'Wen', 'Fach', 'Hir', 'Llwyd', 'Hael', 'Ddoeth']];
  const make = (/** @type {Record<string, any>} */ over) => maker.makeName({ culture: 'celtic', gender: 'male', given: 'Brian', second: 'Today', value: 0.5, id: 'npc_x', tier: 'town', ...over });
  const birthOf = (/** @type {string} */ people) => String(Array.from({ length: 200 }, (_, i) => `celtic-${i}`).find((b) => maker.peopleOfTown(row, b) === people));
  const births = [birthOf('gaelic'), birthOf('gaelic'), birthOf('gaelic'), birthOf('gaelic'), birthOf('brittonic'), birthOf('brittonic')]; // RE-AIMED 2026-12-22 by NAMES WIRE 4 (one people a town): the Gaels and the Welsh by their towns
  const many = (/** @type {number} */ n, /** @type {(i: number) => Record<string, any>} */ over) => Array.from({ length: n }, (_, i) => make({ birth: births[i % 6], id: `c${i}`, value: (i * 7919) % 10007 / 10007, ...over(i) }));

  it("another people's names and the meanings used as names leave; each replacement is a Gael's", () => {
    const replaced = /** @type {Array<[string, string, string]>} */ ([
      ['maleNames', 'Gareth', 'Cathal'], ['maleNames', 'Hugh', 'Áed'], ['maleNames', 'Ian', 'Conall'], ['maleNames', 'Hector', 'Cellach'], ['maleNames', 'Háken', 'Cerball'],
      ['maleNames', 'Wulfric', 'Cian'], ['maleNames', 'Vortigen', 'Cináed'], ['maleNames', 'Patrick', 'Bressal'], ['maleNames', 'Emmet', 'Art'], ['maleNames', 'Liam', 'Conn'],
      ['maleNames', 'Connor', 'Cormac'], ['maleNames', 'Malcolm', 'Dúnlang'], ['maleNames', 'Hamish', 'Fáelán'], ['maleNames', 'Alastair', 'Fergal'], ['maleNames', 'Murdoch', 'Flaithbertach'],
      ['maleNames', 'Teague', 'Gormán'], ['maleNames', 'Proinsias', 'Lochlainn'], ['maleNames', 'Uinseann', 'Loingsech'], ['maleNames', 'Seosamh', 'Murchad'], ['maleNames', 'Peadar', 'Amalgaid'],
      ['maleNames', 'Pól', 'Congalach'],
      ['femaleNames', 'Eileen', 'Cacht'], ['femaleNames', 'Kathleen', 'Coblaith'], ['femaleNames', 'Fiona', 'Dúnlaith'], ['femaleNames', 'Moira', 'Fedelm'], ['femaleNames', 'Erin', 'Gelgéis'],
      ['femaleNames', 'Cara', 'Lígach'], ['femaleNames', 'Isolde', 'Mór'], ['femaleNames', 'Treasa', 'Sáerlaith'], ['femaleNames', 'Peig', 'Sláine'], ['femaleNames', 'Honor', 'Gormlaith'],
      ['femaleNames', 'Inghean', 'Derbáil'], ['femaleNames', 'Réalt', 'Muirgel'],
      ['surnames', 'Fitzgerald', "O'Rourke"], ['surnames', 'Burke', 'MacLoughlin'], ['surnames', 'Walsh', "O'Toole"], ['surnames', 'Power', 'MacMurrough'], ['surnames', 'Roche', "O'Carroll"],
      ['surnames', 'Sweetman', "O'Duffy"], ['surnames', 'Thornton', "O'Higgins"], ['surnames', 'Clifford', "O'Cannon"], ['surnames', 'Jordan', "O'Lohan"], ['surnames', 'Ward', "O'Clery"],
      ['surnames', 'Dunbar', 'MacNulty'], ['surnames', 'Drummond', 'MacNamee'], ['surnames', 'Erskine', "O'Hession"], ['surnames', 'Forbes', "O'Cassidy"], ['surnames', 'Gordon', "O'Dowd"],
      ['surnames', 'Grant', "O'Donovan"], ['surnames', 'Hay', 'MacGillapatrick'], ['surnames', 'Innes', "O'Hagan"], ['surnames', 'Johnston', "O'Heyne"], ['surnames', 'Livingstone', "O'Dempsey"],
      ['surnames', 'Menzies', "O'Melaghlin"],
    ]);
    for (const [list, gone, now] of replaced) {
      expect(lists[list], `${list}: ${gone} leaves`).not.toContain(gone); // anchored: the same list is found to hold its replacement once on the line below
      expect(lists[list].filter((/** @type {string} */ n) => n === now), `${list}: ${now} once`).toHaveLength(1);
    }
    for (const gone of ['Ruadh', 'Waitling']) expect(lists.maleNames, `${gone} leaves`).not.toContain(gone); // anchored: the same list is found to hold its replacements above
    for (const gone of ['Cnoc', 'Liber', 'Vénus', 'Venus']) expect(lists.femaleNames, `${gone} leaves`).not.toContain(gone); // anchored: the same list is found to hold its replacements above
    // the row's own pool: the three it drew leave for their replacements; Isolde leaves (Mor is held)
    for (const gone of ['Alastair', 'Peadar', 'Pól', 'Pol']) expect(pools.givens.male, gone).not.toContain(gone); // anchored: the same list is found to hold the new names once on the line below
    for (const now of ['Fergal', 'Amalgaid', 'Congalach']) expect(pools.givens.male.filter((/** @type {string} */ n) => n === now), now).toHaveLength(1);
    expectAbsentWithAnchor(pools.givens.female, 'Isolde', pools.givens.female[0]); expectAbsentWithAnchor(pools.brittonic.givens, 'Isolde', pools.brittonic.givens[0]);
  });
  it('the thirty town-name endings are Irish, in English letters', () => {
    expect(lists.settlementSuffixes).toEqual(['mór', 'beag', 'dubh', 'rua', 'glas', 'doire', 'inis', 'bán', 'riabhach', 'caol', 'buí', 'breac', 'gorm', 'liath', 'fraoch',
      'loch', 'saileach', 'sceach', 'beith', 'nua', 'druim', 'garbh', 'teampall', 'tobar', 'tráigh', 'urlár', 'cill', 'dún', 'cnoc', 'dearg',
      // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): the wired rows follow, in their order
      'Fada', 'Maol', 'Geal', 'Gearr', 'Iochtar', 'Uachtar', 'Muc', 'Sionnach', 'Iolar', 'Fiach', 'Gabhar', 'Lao', 'Gamhain', 'Madra',
      'Feadóg', 'Cuileann', 'Iúr', 'Dair', 'Coll', 'Fearn', 'Uinse', 'Trom', 'Draighean', 'Aiteann', 'Luachair', 'Creamh', 'Leamhan',
      'Abhaill', 'Dris', 'Bile', 'Crann', 'Craobh', 'Gabha', 'Sagart', 'Gall', 'Uisce', 'Gaoth', 'Eo', 'Sian', 'Buaile', 'Glaise',
      'Cliath', 'Seisceann', 'Tuar', 'Tuairín', 'Leacain', 'Feadán', 'Móinín', 'Céibh', 'Bóthar', 'Ladhar', 'Coimín', 'Seisreach', 'Fiodh',
      'Trian', 'Móta', 'Gob', 'Eaglais', 'Liag', 'Cora', 'Lorgain', 'Scairt', 'Tonn', 'Bach', 'Bychan', 'Bras', 'Brith', 'Bedw', 'Blaidd',
      'Bwlch', 'Cain', 'Cadarn', 'Caled', 'Cam', 'Canol', 'Celyn', 'Coch', 'Cul', 'Clyd', 'Gwyn', 'Garw', 'Golau', 'Gwyrdd', 'Gwern',
      'Gwynt', 'Grug', 'Gwair', 'Gof', 'Mawr', 'Main', 'Melyn', 'Moel', 'Maen', 'March', 'Moch', 'Mynydd', 'Mynach', 'Medd', 'Mawn',
      'Coed', 'Croes', 'Celli', 'Bre', 'Cors']);
  });
  it('every entry of the lists, the pools and the marks is written in English letters and the accents of its people', () => {
    const entries = [...lists.settlementPrefixes, ...lists.settlementSuffixes, ...lists.maleNames, ...lists.femaleNames, ...lists.surnames,
      ...pools.givens.male, ...pools.givens.female, ...pools.fathers, ...pools.brittonic.givens, ...pools.brittonic.fathers, ...pools.kindreds, ...pools.trades,
      ...pools.seatPrefixes, ...pools.nicknames, ...pools.nicknamesWomen, ...pools.brittonic.nicknames, ...pools.brittonic.nicknamesWomen, ...row.marks.map((m) => m.mark), ...row.guard.words,
      maker.withDaughtersForm("O'Reilly"), maker.withDaughtersForm('MacQuarrie')];
    expect(entries.filter((e) => !LETTERS_OF.gaelic.test(e) && !LETTERS_OF.brittonic.test(e))).toEqual([]);
    expect(leftPlain('gaelic', entries)).toEqual([]); expect(leftPlain('brittonic', pools.brittonic.givens)).toEqual([]);
    expect(maker.withDaughtersForm("O'Reilly")).toBe('Ní Reilly');
  });
  it('an epithet is the bearer\'s own people\'s: a Gael\'s in Irish, a Welsh-named person\'s in Welsh, a woman\'s in the woman\'s form; read back as a byname', () => {
    expect([pools.nicknames, pools.nicknamesWomen]).toEqual(GAELIC);
    expect([pools.brittonic.nicknames, pools.brittonic.nicknamesWomen]).toEqual(WELSH);
    const seen = [new Set(), new Set(), new Set(), new Set()];
    for (const [i, r] of many(40000, (j) => ({ gender: j % 2 ? 'female' : 'male', title: 'the abbot' })).entries()) {
      if (r.form !== 'nickname') continue;
      const p = readNameParts(r.name);
      const welsh = pools.brittonic.givens.includes(p.given);
      const tail = r.name.slice(p.given.length + 1, p.mark ? -(p.mark.length + 1) : undefined);
      expect((welsh ? WELSH : GAELIC)[i % 2], r.name).toContain(tail);
      expect([p.reads, p.later], r.name).toEqual(['byname', [p.given]]);
      seen[(welsh ? 2 : 0) + (i % 2)].add(tail);
    }
    expect(seen.map((s) => s.size)).toEqual([38, 12, 19, 8]); // RE-AIMED 2026-12-21 by NAMES WIRE 3: men 12 to 38 and 12 to 23, every epithet of the pool seen, by exactly the rows wired
    expect(readNameParts('Áed Ruadh')).toMatchObject({ given: 'Áed', reads: 'byname', second: 'Ruadh', later: ['Áed'] });
    expect(readNameParts('Tuathflaith Fhionn').reads).toBe('byname');
    expect(readNameParts('Owain Goch').reads).toBe('byname');
    expect(readNameParts('Áed the Red').reads, 'a stored English epithet still reads').toBe('byname');
  });
  it('the mark of a generation: "Óg" on a Gael, "Fychan" on a Welsh-named man; no English mark is drawn; read back by the one reader', () => {
    expect(row.marks.map((m) => `${m.sex}:${m.mark}`).sort()).toEqual(['male:Fychan', 'male:Óg']);
    const marks = new Set();
    for (const r of many(40000, () => ({ title: 'the guild master' }))) {
      expect(r.name).toMatch(/\S/);
      expect(r.name, 'no English mark').not.toMatch(/ the Younger$/); // anchored: the same name is found to hold words on the line above
      const p = readNameParts(r.name);
      if (!p.mark) continue;
      expect(p.mark, r.name).toBe(pools.brittonic.givens.includes(p.given) ? 'Fychan' : 'Óg');
      marks.add(p.mark);
    }
    expect([...marks].sort()).toEqual(['Fychan', 'Óg']);
    const parts = readNameParts("Ualgarg O'Kelly Óg");
    expect([parts.given, parts.second, parts.mark]).toEqual(['Ualgarg', "O'Kelly", 'Óg']);
    expect(readNameParts("Ualgarg O'Kelly the Younger").mark, 'a stored English mark still reads').toBe('the Younger');
    expect(readNameParts('Máel Coluim mac Cináed').given, 'a given name of two words, in English letters').toBe('Máel Coluim');
    expect(readNameParts('Máel Coluim mac Cináed').given, 'a stored name in its accents still reads').toBe('Máel Coluim');
  });
  it('no born name and no town\'s name of twenty-four Celtic-inspired towns holds a letter outside its people\'s accents or an English epithet that has its own form', () => {
    const english = /\bthe (Red|Dark|Fair|Little|Tall|Grey|Generous|Wise|Younger)\b/;
    /** @type {string[]} */ const marked = []; let people = 0;
    for (let n = 0; n < 24; n += 1) {
      const town = generateSettlementPipeline({ settType: ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'][n % 6], culture: 'celtic' }, null, { seed: `names4-celtic-${n}`, customContent: {} });
      for (const name of [town.name, ...(town.npcs || []).map((/** @type {any} */ p) => p.name)]) {
        people += 1;
        if ((!LETTERS_OF.gaelic.test(String(name)) && !LETTERS_OF.brittonic.test(String(name))) || english.test(String(name))) marked.push(`names4-celtic-${n}: ${name}`);
      }
    }
    expect(people).toBeGreaterThan(400);
    expect(marked).toEqual([]);
  }, 120000);
});

describe('the Greek-inspired block (ROWS-1 (iii) and (vi); ROWS-1b)', () => {
  const lists = /** @type {any} */ (NAMING_DATA).greek;
  const pools = /** @type {any} */ (NAME_FORM_ROWS.greek.pools);
  const KINDREDS = ['Sostratidai', 'Nikostratidai', 'Phormionidai', 'Hipponikidai', 'Thrasyboulidai', 'Lysiklidai', 'Archestratidai', 'Xenoklidai', 'Mnesiklidai', 'Antiphontidai',
    'Damonidai', 'Philonidai', 'Euktemonidai', 'Lykonidai', 'Kleonidai', 'Nikiadai', 'Pasionidai', 'Charinidai', 'Aristoklidai', 'Lamponidai',
    // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the chair's ruling of 22:15 UTC): 20 to 79, the wired kindreds in the pool's own Greek form, in their order, less Euthydemidai (a real kindred's)
    'Philokratidai', 'Timokratidai', 'Menekratidai', 'Aristokratidai', 'Chariadai', 'Epigenidai', 'Ameinoklidai', 'Anaxikratidai',
    'Androsthenidai', 'Antigenidai', 'Antiklidai', 'Antikratidai', 'Antiphilidai', 'Aristonymidai', 'Aristophontidai', 'Archedemidai',
    'Deinokratidai', 'Deinostratidai', 'Demoklidai', 'Demophilidai', 'Epiklidai', 'Euthyklidai', 'Hippoklidai', 'Kalliklidai',
    'Kalliphontidai', 'Kallixenidai', 'Kleainetidai', 'Kleandridai', 'Kleiniadai', 'Kleonymidai', 'Ktesippidai', 'Lysistratidai',
    'Menexenidai', 'Mnesarchidai', 'Neoklidai', 'Nikarchidai', 'Nikeratidai', 'Pasiklidai', 'Thrasyllidai', 'Sosiadai', 'Sosigenidai',
    'Timodemidai', 'Timoxenidai', 'Timosthenidai', 'Philoxenidai', 'Charidemidai', 'Chariklidai', 'Demostratidai', 
    'Kallistratidai', 'Nikomachidai', 'Epikratidai', 'Lysaniadai', 'Ameiniadai', 'Philoklidai', 'Kallippidai', 'Antimachidai', 'Eudemidai',
    'Kallikratidai', 'Glaukonidai'];
  it('the seventy-nine great kindreds print in the Greek plural "-idai", after "of the"; read back as the house', () => {
    expect(pools.kindreds.map((/** @type {[string, string]} */ k) => k[1])).toEqual(KINDREDS);
    const seen = new Set();
    for (let i = 0; i < 4000; i += 1) {
      const gender = i % 2 ? 'female' : 'male';
      const { name } = maker.makeName({ culture: 'greek', gender, given: 'Kallias', second: 'Today', value: (i * 7919) % 10007 / 10007, id: `g${i}`, tier: 'city', houseKey: 'Noble governor', title: 'the governor' });
      expect(name).toMatch(/\S/);
      expect(name, name).not.toMatch(/ids$|iads$/); // anchored: the same name is found to hold words on the line above
      const m = / of the (\S+)$/.exec(name);
      if (!m) continue;
      expect(KINDREDS, name).toContain(m[1]);
      expect(readNameParts(name), name).toMatchObject({ reads: 'house', second: m[1] });
      seen.add(m[1]);
    }
    expect(seen.size).toBeGreaterThan(10);
  });
  it('the town-name half of another tongue, the family names of other peoples and of the dynasties, and a title leave', () => {
    expect(lists.settlementSuffixes).not.toContain('burg'); // anchored: the same list is found to hold "oros" once on the line below
    expect(lists.settlementSuffixes.filter((/** @type {string} */ x) => x === 'oros')).toHaveLength(1);
    for (const [gone, now] of [['Kalojan', 'Kamateros'], ['Zoe', 'Maleinos'], ['Alexios', 'Kourkouas'], ['Niketas', 'Gabras'], ['Comnenus', 'Branas'], ['Doukas', 'Taronites'],
      ['Komnenos', 'Petraliphas'], ['Angelos', 'Kekaumenos'], ['Laskaris', 'Aspietes'], ['Palaiologos', 'Pakourianos'], ['Vatatzes', 'Diogenes']]) {
      expect(lists.surnames, gone).not.toContain(gone); // anchored: the same list is found to hold its replacement once on the line below
      expect(lists.surnames.filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
    }
    expect(lists.surnames, 'Raoul, a family of the age, stays').toContain('Raoul');
    expect(lists.surnames, 'Protostrator, a title, leaves').not.toContain('Protostrator'); // anchored: the same list is found to hold "Raoul" on the line above
  });
  it('every entry of the lists and the pools is written in plain English letters', () => {
    const strings = (/** @type {unknown} */ v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flat(3).filter((x) => typeof x === 'string') : []);
    const entries = [...lists.settlementPrefixes, ...lists.settlementSuffixes, ...lists.maleNames, ...lists.femaleNames, ...lists.surnames, ...Object.values(pools).flatMap(strings)];
    expect(entries.length).toBeGreaterThan(400);
    expect(entries.filter((e) => !/^[A-Za-z' -]*$/.test(e))).toEqual([]);
  });
});

describe('the Arabic-inspired block (ROWS-1 (iii); ROWS-1b)', () => {
  const lists = /** @type {any} */ (NAMING_DATA).arabic;
  const pools = /** @type {any} */ (NAME_FORM_ROWS.arabic.pools);
  const NICK = [['al-Araj', 'al-Tawīl', 'al-Awar',
    // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): the wired rows follow, in their order
    'al-Darīr', 'al-Saghīr', 'al-Kabīr', 'al-Tayyib', 'al-Jamīl', 'al-Ashab', 'al-Musaffir', 'al-Thaghrī', 'al-Sanna'], ['al-Arjā', 'al-Tawīla', 'al-Awrā']];
  it('a nickname is Arabic, a woman\'s in the woman\'s form; read back as a byname, never a family; borne once in a town in either form', () => {
    expect([pools.nicknames, pools.nicknamesWomen]).toEqual(NICK);
    const seen = [new Set(), new Set()];
    for (let i = 0; i < 30000; i += 1) {
      const { name, form } = maker.makeName({ culture: 'arabic', gender: i % 2 ? 'female' : 'male', given: 'Sālim', second: 'Today', value: (i * 7919) % 10007 / 10007, id: `a${i}`, tier: 'city', title: 'the tailor' });
      expect(name).toMatch(/\S/);
      expect(name, name).not.toMatch(/ the (Lame|Tall|One-Eyed)$/); // anchored: the same name is found to hold words on the line above
      if (form !== 'nickname') continue;
      const p = readNameParts(name);
      expect(NICK[i % 2], name).toContain(p.second);
      expect([p.reads, p.later], name).toEqual(['byname', [p.given]]);
      seen[i % 2].add(p.second);
    }
    expect(seen.map((s) => s.size)).toEqual([12, 3]); // RE-AIMED 2026-12-21 by NAMES WIRE 2: the men's 3 to 12, by exactly the 9 nicknames wired
    // a woman of the town bears "al-Arja": no man of it is drawn "al-Araj"
    const taken = new Set(['āisha al-arjā']);
    for (let i = 0; i < 6000; i += 1) {
      const { name } = maker.makeName({ culture: 'arabic', gender: 'male', given: 'Sālim', second: 'Today', value: (i * 7919) % 10007 / 10007, id: `b${i}`, tier: 'city', title: 'the tailor', takenNames: taken });
      expect(name).toMatch(/\S/);
      expect(name).not.toMatch(/ al-Araj$/); // anchored: the same name is found to hold words on the line above
    }
    expect(readNameParts('Sālim the Lame').reads, 'a stored English nickname still reads').toBe('byname');
    expect(readNameParts('Yūsuf al-Tamīmī').reads, 'a name of belonging is no byname').toBe(null);
  });
  it('a town\'s second word is Arabic and stands after a space; the halves of other tongues leave', () => {
    const second = ['al-Ain', 'al-Nahr', 'al-Kabīr', 'al-Hayr', 'al-Jandal', 'al-Qamar', 'al-Ahmar', 'al-Tamr', 'al-Qurā', 'al-Balah', 'al-Khaimah', 'al-Hamrā', 'al-Hawā', 'al-Wādī', 'al-Tīn', 'al-Mandab'];
    expect(lists.settlementSuffixes).toEqual([' al-Ain', ' al-Nahr', ' al-Kabīr', ' al-Hayr', 'mahal', ' al-Jandal', ' al-Qamar', ' al-Ahmar', ' al-Tamr', ' al-Qurā', ' al-Balah', ' al-Khaimah', ' al-Hamrā',
      ' al-Hawā', ' al-Wādī', ' al-Tīn', ' al-Mandab', 'qila', 'qala', 'tappa', 'ziyārat',
      // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): the wired rows follow, in their order
      'al-Fawqā', 'al-Tahtā', 'al-Ayn', 'al-Baydā', 'al-Inab', 'al-Zaytūn', 'al-Annāb', 'al-Fawqānī', 'al-Tahtānī', 'al-Dayr', 'al-War',
      'al-Tayyiba', 'al-Aqra', 'al-Ras', 'al-Jisr', 'al-Zarqā', 'al-Khirba', 'al-Surar', 'al-Mastaba', 'al-Hajar', 'al-Khān', 'al-Burj',
      'al-Hummus', 'al-Tall', 'al-Luz', 'al-Yābis', 'al-Mazraa', 'al-Hayya', 'al-Milh', 'al-Nahl', 'al-Naqb', 'al-Madīna', 'al-Tūt',
      'al-Qasab', 'al-Shuqf', 'al-Mālih', 'al-Badd', 'al-Qasr', 'al-Tawīl', 'al-Bir', 'al-Qaws', 'al-Qutn', 'al-Qusayr', 'al-Najjār',
      'al-Sidd', 'al-Daraj', 'al-Saghīr', 'al-Sūq', 'al-Asad', 'al-Adas', 'al-Baqar', 'al-Gharbiya', 'al-Sharqiya', 'al-Qibliya',
      'al-Qiblī', 'al-Basal', 'al-Sidr', 'al-Zayt', 'al-Dhiāb', 'al-Ghor', 'al-Mudawwar', 'al-Ijjās', 'al-Far', 'al-Ghurāb', 'al-Jamal',
      'al-Safrā', 'al-Māliha', 'al-Sukkar', 'al-Ullayq', 'al-Zāgh', 'al-Bustān', 'al-Hilu', 'al-Sawdā', 'al-Ruz', 'al-Hatab', 'al-Dilba',
      'al-Sanawbar', 'al-Abyad', 'al-Maydān', 'al-Burayj', 'al-Qantara', 'al-Qunaytira', 'al-Sūr', 'al-Himā', 'al-Mashati']);
    expect(second).toHaveLength(16);
    expect(maker.townNameYielding(['Khān'], [' al-Hayr'], 0, 0, 'arabic', [])).toBe('Khān al-Hayr');
    expect(maker.townNameYielding(['Bāb-al-', 'Al-'], [' al-Hayr'], 0, 0, 'arabic', []), 'a first half that ends in the article bears it once').toBe('Bāb-al-Hayr');
    expect(maker.townNameYielding(['Bāb-al-', 'Al-'], [' al-Hayr'], 1, 0, 'arabic', [])).toBe('Al-Hayr');
    expect(maker.townNameYielding(['Qasr'], ['mahal'], 0, 0, 'arabic', [])).toBe('Qasrmahal');
    for (let n = 0; n < 24; n += 1) {
      const town = generateSettlementPipeline({ settType: ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'][n % 6], culture: 'arabic' }, null, { seed: `names4-arabic-${n}`, customContent: {} });
      expect(String(town.name), `names4-arabic-${n}`).toMatch(/^[A-ZĀĪ][A-Za-zāīūĀĪ'-]*( al-[A-ZĀĪ][a-zāīū]+)?$/);
      for (const p of town.npcs || []) expect(String(p.name), `names4-arabic-${n}`).toMatch(LETTERS_OF.arabic);
    }
  }, 120000);
  it("another people's names leave; each replacement is the people's own", () => {
    for (const [list, gone, now] of [['maleNames', 'Akhtar', 'Hishām'], ['femaleNames', 'Kausar', 'Ulayya'], ['femaleNames', 'Tabassum', 'Abbāsa'], ['femaleNames', 'Vidha', 'Nafīsa'],
      ['femaleNames', 'Zena', 'Rābia'], ['femaleNames', 'Zara', 'Hafsa'], ['surnames', 'al-Umayyad', 'al-Warrāq']]) {
      expect(lists[list], `${list}: ${gone} leaves`).not.toContain(gone); // anchored: the same list is found to hold its replacement once on the line below
      expect(lists[list].filter((/** @type {string} */ n) => n === now), `${list}: ${now} once`).toHaveLength(1);
    }
    expect(lists.maleNames).not.toContain('Ghulam'); // anchored: the same list is found to hold its replacements above
    for (const gone of ['Tamara', 'Selma', 'Uzma']) expect(lists.femaleNames, gone).not.toContain(gone); // anchored: the same list is found to hold its replacements above
    expect(lists.femaleNames, 'Fadl is a man\'s name of the row: no given name is both').not.toContain('Fadl'); // anchored: the same list is found to hold its replacements above
    expect([pools.givens.male.filter((/** @type {string} */ n) => n === 'Hishām').length, pools.givens.female.filter((/** @type {string} */ n) => n === 'Abbāsa').length]).toEqual([1, 1]);
  });
  it('every entry of the lists and the pools is written in English letters and the accents of its people', () => {
    const strings = (/** @type {unknown} */ v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flat(3).filter((x) => typeof x === 'string') : v && typeof v === 'object' ? Object.values(v).flat(3).filter((x) => typeof x === 'string') : []);
    const entries = [...lists.settlementPrefixes, ...lists.settlementSuffixes, ...lists.maleNames, ...lists.femaleNames, ...lists.surnames, ...Object.values(pools).flatMap(strings)];
    expect(entries.length).toBeGreaterThan(400);
    expect(entries.filter((e) => !LETTERS_OF.arabic.test(e))).toEqual([]);
    expect(leftPlain('arabic', entries)).toEqual([]);
  });
});

describe('the Steppe-inspired block (ROWS-1 (iii) and (vi); ROWS-1b): 26 of the 32 clans stand on a second source', () => {
  const lists = /** @type {any} */ (NAMING_DATA).steppe;
  const pools = /** @type {any} */ (NAME_FORM_ROWS.steppe.pools);
  it("the family list's cities, lands, peoples and dynasties leave: 26 for a clan the Secret History also names, 6 with nothing in their place", () => {
    // ROWS-1b's 32 proposed clans; the second source is the Secret History of the Mongols (de Rachewiltz's translation), each quoted in STATE (NAMES 6)
    const admitted = [['Urgench', 'Uriangkhai'], ['Samarkand', 'Khorilar'], ['Bukhara', 'Belgunot'], ['Fergana', 'Bugunot'], ['Chagatai', 'Adarkin'],
      ['Ilkhan', 'Chonos'], ['Kipchak', 'Telenggüt'], ['Oirat', "Uru'ut"], ['Nogai', 'Oronar'], ['Kazakh', 'Khongkhotan'], ['Uzbek', 'Sunud'],
      ['Kyrgyz', 'Khabturkhas'], ['Uighur', 'Tübegen'], ['Cumans', 'Dongqayit'], ['Qipchaq', 'Ubchikh'], ['Ghurid', 'Ongchijid'], ['Seljuk', "Airi'ut"],
      ['Ghaznavid', "Buiri'ut"], ['Timurid', 'Uduyid'], ['Shaybanid', 'Uvas'], ['Mughal', 'Tarkhut'], ['Dzungar', "Baya'ut"], ['Bashkir', 'Ikires'],
      ['Kumyk', 'Sakhait'], ['Karachay', 'Khorulas'], ['Balkar', "Tokhura'ut"]];
    expect(admitted).toHaveLength(26);
    for (const [gone, now] of admitted) {
      expect(lists.surnames, gone).not.toContain(gone); // anchored: the same list is found to hold its replacement once on the line below
      expect(lists.surnames.filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
      expect(lists.surnames.indexOf(now), `${now} stands where ${gone} stood`).toBeGreaterThan(lists.surnames.indexOf('Arlat'));
    }
    // the six without a second source leave, nothing in their place
    for (const gone of ['Merv', 'Khwarezm', 'Zunghar', 'Kalmyk', 'Tatar', 'Karakalpak']) expect(lists.surnames, gone).not.toContain(gone); // anchored: the same list is found to hold the new clans once above
    for (const unsourced of ['Eljigin', 'Jaruud', "Bishi'ut", 'Khinggiyad', 'Gorlos', 'Ebugejin']) expect(lists.surnames, unsourced).not.toContain(unsourced); // anchored: the same list is found to hold the new clans once above
  });
  it('a trait is Middle Mongol, in English letters, after the given name; read back as a byname; never "Bayan Bayan"', () => {
    expect(pools.traits).toEqual(['Sechen', 'Mergen', 'Böke', 'Bayan',
      // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): the wired rows follow, in their order
      'Soqor', 'Mungqaq', 'Ebügen', 'Yeke', 'Üchügen', 'Külük', 'Sem', 'Girte', 'Otchigin', 'Doqshin']);
    const seen = new Set();
    for (let i = 0; i < 30000; i += 1) {
      const { name, form } = maker.makeName({ culture: 'steppe', gender: i % 2 ? 'female' : 'male', given: 'Temür', second: 'Today', value: (i * 7919) % 10007 / 10007, id: `s${i}`, tier: 'city', title: 'the tailor' });
      expect(name).toMatch(/\S/);
      expect(name, name).not.toMatch(/ the (Wise|Clever|Strong|Rich)$/); // anchored: the same name is found to hold words on the line above
      expect(name).not.toBe('Bayan Bayan');
      if (form !== 'trait') continue;
      const p = readNameParts(name);
      expect(pools.traits, name).toContain(p.second);
      expect([p.reads, p.later], name).toEqual(['byname', [p.given]]);
      seen.add(p.second);
    }
    expect(seen.size).toBe(14); // RE-AIMED 2026-12-21 by NAMES WIRE 3: 4 to 14, every trait of the pool seen, by exactly the 10 rows wired
    expect(readNameParts('Önggür the Wise').reads, 'a stored English trait still reads').toBe('byname');
  });
  it("the town-name halves of other tongues and the famous persons' names leave for Mongol halves", () => {
    for (const [gone, now] of [['Zoltan', 'Tsagaan'], ['Jalal', 'Khökh'], ['Vatan', 'Shar'], ['Chinggis', 'Ikh'], ['Khutulun', 'Möngön'], ['Gantulga', 'Övör'], ['Gankhuu', 'Khüiten']]) {
      expect(lists.settlementPrefixes, gone).not.toContain(gone); // anchored: the same list is found to hold its replacement once on the line below
      expect(lists.settlementPrefixes.filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
    }
    for (const gone of ['Ögedei', 'Ögedei', 'Sübetei', 'Sübetei', 'Temür', 'Temür']) expect(lists.settlementPrefixes, gone).not.toContain(gone); // anchored: the same list is found to hold the new halves once on the line below
    for (const now of ['Baga', 'Altan', 'Dund']) expect(lists.settlementPrefixes.filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
    for (const [gone, now] of [['abad', 'khot'], ['khand', 'govi'], ['saray', 'khangai'], ['serai', 'tolgoi'], ['shari', 'us'], ['caravansarai', 'uul']]) {
      expect(lists.settlementSuffixes, gone).not.toContain(gone); // anchored: the same list is found to hold its replacement once on the line below
      expect(lists.settlementSuffixes.filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
    }
  });
  it("another people's names and the titles used as names leave; each replacement is the people's own", () => {
    for (const [list, gone, now] of [['maleNames', 'Abu Said', "Toqto'a"], ['maleNames', 'Naiman', 'Buqa'], ['maleNames', 'Yüan', 'Taghachar'], ['maleNames', 'Zanabazar', 'Toghon'],
      ['maleNames', 'Maghan', 'Bolad'], ['maleNames', 'Shahrukh', 'Baiju'], ['maleNames', 'Barlas', 'Kitbuqa'], ['femaleNames', 'Fatima', 'Bulughan'], ['femaleNames', 'Liqian', 'Kököchin'],
      ['femaleNames', 'Khatan', "Qada'an"]]) {
      expect(lists[list], `${list}: ${gone} leaves`).not.toContain(gone); // anchored: the same list is found to hold its replacement once on the line below
      expect(lists[list].filter((/** @type {string} */ n) => n === now), `${list}: ${now} once`).toHaveLength(1);
    }
    for (const gone of ['Rashid', 'Samarkand', 'Babur', 'Noyans']) expect(lists.maleNames, gone).not.toContain(gone); // anchored: the same list is found to hold its replacements above
  });
  it('every entry of the lists and the pools is written in English letters and the accents of its people; so is every born name of twenty-four towns', () => {
    const strings = (/** @type {unknown} */ v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flat(3).filter((x) => typeof x === 'string') : v && typeof v === 'object' ? Object.values(v).flat(3).filter((x) => typeof x === 'string') : []);
    const entries = [...lists.settlementPrefixes, ...lists.settlementSuffixes, ...lists.maleNames, ...lists.femaleNames, ...lists.surnames, ...Object.values(pools).flatMap(strings)];
    expect(entries.length).toBeGreaterThan(400);
    expect(entries.filter((e) => !LETTERS_OF.mongol.test(e))).toEqual([]);
    expect(leftPlain('mongol', entries)).toEqual([]);
    for (let n = 0; n < 24; n += 1) {
      const town = generateSettlementPipeline({ settType: ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'][n % 6], culture: 'steppe' }, null, { seed: `names4-steppe-${n}`, customContent: {} });
      for (const name of [town.name, ...(town.npcs || []).map((/** @type {any} */ p) => p.name)]) expect(String(name), `names4-steppe-${n}`).toMatch(/^[A-Za-zÖÜöü' ()-]+$/);
    }
  }, 120000);
});

describe('the South-Asian-inspired block (ROWS-1 (vi); ROWS-1b)', () => {
  const lists = /** @type {any} */ (NAMING_DATA).south_asian;
  it('the six town-name endings of another tongue leave for Sanskrit; a title used as a name leaves for a man\'s name', () => {
    for (const [gone, now] of [['puram', 'sthāna'], ['palli', 'prastha'], ['varam', 'pātaka'], ['valli', 'agrahāra'], ['mangalam', 'durga'], ['kudi', 'dvāra']]) {
      expect(lists.settlementSuffixes, gone).not.toContain(gone); // anchored: the same list is found to hold its replacement once on the line below
      expect(lists.settlementSuffixes.filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
    }
    expect(lists.maleNames).not.toContain('Pandit'); // anchored: the same list is found to hold "Somadeva" once on the line below
    expect(lists.maleNames.filter((/** @type {string} */ x) => x === 'Somadeva')).toHaveLength(1);
  });
  it('every entry of the lists and the pools is written in English letters and the accents of its people', () => {
    const strings = (/** @type {unknown} */ v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flat(3).filter((x) => typeof x === 'string') : v && typeof v === 'object' ? Object.values(v).flat(3).filter((x) => typeof x === 'string') : []);
    const entries = [...lists.settlementPrefixes, ...lists.settlementSuffixes, ...lists.maleNames, ...lists.femaleNames, ...lists.surnames, ...Object.values(NAME_FORM_ROWS.south_asian.pools).flatMap(strings)];
    expect(entries.length).toBeGreaterThan(400);
    expect(entries.filter((e) => !LETTERS_OF.south_asian.test(e))).toEqual([]);
    expect(leftPlain('south_asian', entries)).toEqual([]);
  });
});

describe('the Mesoamerican-inspired blocks (ROWS-1 (i), (ii), (iii) and (vi); ROWS-1b): the Maya-inspired built, the day names in their own tongues', () => {
  const lists = /** @type {any} */ (NAMING_DATA).mesoamerican;
  const pools = /** @type {any} */ (NAME_FORM_ROWS.mesoamerican.pools);
  const MAYA_MEN = ['Balam', 'Ceh', 'Itzam', 'Cuy', 'Op', 'Chacah', 'Dzulub', 'Kukum', 'Tok', 'Uitz', 'Dzun', 'Ziyah', 'Mochan', 'Macan', 'Kom', 'Tunal',
    'Naum', 'Culub', 'Batun', 'Tzab', 'Paal', 'Sulim', 'Chuen', 'Uitzil', 'Tzam', 'Kauil', 'Xupan', 'Uooh', 'Cun', 'Cot', 'Col', 'Pitz', 'Kukil', 'Tuz',
    'Ek', 'Chauil', 'Dza'].map((n) => `Ah ${n}`).concat(['Ixkil Itzam']);
  const MAYA_WOMEN = ['Chan', 'Cahum', 'Can', 'Cakuk', 'Kauil', 'Kukul', 'Nahau', 'Kukil', 'Kaual', 'Copocab', 'Chable', 'Zacbeliz'].map((n) => `Ix ${n}`);
  const LORDS = ['Nachan', 'Nachi', 'Naum', 'Napot', 'Napuc', 'Nahau', 'Natzin', 'Nappol', 'Namux', 'Nakuk', 'Namon', 'Namay', 'Naitza', 'Naun', 'Nabatun',
    'Nadzacab', 'Naobon', 'Nabich', 'Namo', 'Nacahun', 'Nacouoh', 'Napoot', 'Naium', 'Nacamal', 'Na'];
  const ZAPOTEC = ['Quiachilla', 'Pillaa', 'Pelaala', 'Nelachi', 'Peciguij', 'Quelana', 'Pillachina', 'Nelaba', 'Pelaqueca', 'Pillatela', 'Neloo', 'Pinopija',
    'Piciguij', 'Quiagueche', 'Palannaa', 'Peoloo', 'Calaxoo', 'Pelopa', 'Qualappe', 'Pillalao'];
  const NUMBERS = ['Ce', 'Ome', 'Yei', 'Nahui', 'Macuilli', 'Chicuace', 'Chicome', 'Chicuei', 'Chiconahui', 'Matlactli', 'Matlactli Once', 'Matlactli Omome', 'Matlactli Omei'];
  const SIGNS = ['Cipactli', 'Ehecatl', 'Calli', 'Cuetzpalin', 'Coatl', 'Miquiztli', 'Mazatl', 'Tochtli', 'Atl', 'Itzcuintli', 'Ozomatli', 'Malinalli', 'Acatl',
    'Ocelotl', 'Cuauhtli', 'Cozcacuauhtli', 'Ollin', 'Tecpatl', 'Quiahuitl', 'Xochitl'];
  const births = (/** @type {string} */ block) => Array.from({ length: 200 }, (_, i) => `names5-meso-${i}`).filter((b) => maker.mesoamericanBlockOf(b) === block);
  const make = (/** @type {Record<string, any>} */ over, /** @type {number} */ i) => maker.makeName({ culture: 'mesoamerican', gender: 'male', given: 'Xochitl', second: 'Coatl', value: (i * 7919) % 10007 / 10007, id: `ms${i}`, tier: 'city', title: 'the tailor', ...over });
  it('one block a town: a fifth the day-name block, two fifths the Maya-inspired, two fifths the Nahua-inspired', () => {
    const all = Array.from({ length: 2000 }, (_, i) => maker.mesoamericanBlockOf(`names5-share-${i}`));
    const share = (/** @type {string} */ b) => all.filter((x) => x === b).length / all.length;
    expect(share('day')).toBeGreaterThan(0.17); expect(share('day')).toBeLessThan(0.23);
    expect(share('maya')).toBeGreaterThan(0.36); expect(share('maya')).toBeLessThan(0.44);
    expect(share('nahua')).toBeGreaterThan(0.36); expect(share('nahua')).toBeLessThan(0.44);
  });
  it('the Maya-inspired block: "Ah Kom Pech", "Ix Kukil Xiu", the lord "Napot Xiu"; every part of its own lists; no "the Younger"', () => {
    expect(pools.maya.lineages).toHaveLength(113);
    expect([pools.maya.men.length, pools.maya.women.length, pools.maya.lords.length]).toEqual([38, 12, 25]);
    expect([...pools.maya.men].sort()).toEqual([...MAYA_MEN].sort());
    expect([...pools.maya.women].sort()).toEqual([...MAYA_WOMEN].sort());
    expect([...pools.maya.lords].sort()).toEqual([...LORDS].sort());
    for (const gone of ['Itza', 'Kinich', 'Motul']) expect(pools.maya.lineages, gone).not.toContain(gone); // anchored: the same list is found to hold its 113 lineages above
    const birth = births('maya')[0];
    const forms = new Set();
    for (let i = 0; i < 3000; i += 1) {
      const over = [{}, { gender: 'female' }, { houseKey: 'Noble governor' }, { houseKey: 'Noble governor', gender: 'female' }][i % 4];
      const { name, form } = make({ birth, ...over }, i);
      forms.add(form);
      expect(name).toMatch(/\S/);
      expect(name, name).not.toMatch(/the Younger/); // anchored: the same name is found to hold words on the line above
      const p = readNameParts(name);
      expect(pools.maya.lineages, name).toContain(p.second);
      if (form === 'lord') expect(LORDS, name).toContain(p.given);
      else expect(over.gender === 'female' ? MAYA_WOMEN : MAYA_MEN, name).toContain(p.given);
      if (over.gender === 'female') expect(name, name).toMatch(/^Ix /);
    }
    expect([...forms].sort()).toEqual(['lineage', 'lord']);
    expect(readNameParts('Ah Kom Pech')).toMatchObject({ given: 'Ah Kom', second: 'Pech' });
    expect(readNameParts('Ix Kukil Xiu')).toMatchObject({ given: 'Ix Kukil', second: 'Xiu' });
  });
  it('the Nahua-inspired block: a day name in Nahuatl, the number then the sign ("Macuilli Atl", "Matlactli Once Calli"), read whole; no "the Younger"', () => {
    expect(pools.dayNumbers).toEqual(NUMBERS);
    expect(pools.daySigns).toEqual(SIGNS);
    const birth = births('nahua')[0];
    let days = 0;
    for (let i = 0; i < 6000; i += 1) {
      const { name, form } = make({ birth, ...(i % 3 ? {} : { houseKey: 'Noble governor' }) }, i);
      expect(name).toMatch(/\S/);
      expect(name, name).not.toMatch(/the Younger/); // anchored: the same name is found to hold words on the line above
      if (form !== 'day') continue;
      days += 1;
      const p = readNameParts(name);
      expect(p.given, name).toBe(name);
      expect(NUMBERS.some((n) => name.startsWith(`${n} `)) && SIGNS.includes(name.split(' ').pop() || ''), name).toBe(true);
    }
    expect(days).toBeGreaterThan(50);
    expect(readNameParts('Matlactli Once Calli')).toMatchObject({ given: 'Matlactli Once Calli', second: null, later: [] });
    expect(readNameParts('Six Deer').given, 'a stored English day name still reads').toBe('Six Deer');
  });
  it('HELD: the day-name block keeps its numbered day names; the twenty whole day names written in 1578 stand as data, read by nothing', () => {
    expect(ZAPOTEC_DAYS).toEqual(ZAPOTEC);
    const birth = births('day')[0];
    for (let i = 0; i < 600; i += 1) {
      const { name, form } = make({ birth, gender: i % 2 ? 'female' : 'male' }, i);
      expect(form).toBe('day');
      expect(name, name).toMatch(/^(One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve|Thirteen) [A-Z][a-z]+$/);
    }
  });
  it('the lists: the English and Spanish entries leave for the people\'s own names; four Maya women\'s leave with none in their place; three halves', () => {
    for (const [list, gone, now] of [['femaleNames', 'Moon', 'Ix Cahum'], ['femaleNames', 'Rain', 'Ix Can'], ['femaleNames', 'Star', 'Ix Cakuk'], ['femaleNames', 'Flower', 'Ix Kauil'],
      ['femaleNames', 'Jade', 'Ix Kukul'], ['femaleNames', 'Morning Star', 'Ix Nahau'], ['femaleNames', 'Night', 'Ix Kukil'], ['femaleNames', 'Owl', 'Ix Kaual'],
      ['femaleNames', 'Rain Goddess', 'Ix Copocab'], ['femaleNames', 'Sky Woman', 'Ix Chable'], ['femaleNames', 'Thunder', 'Ix Zacbeliz'],
      ['maleNames', 'Jaguar', 'Ah Ceh'], ['maleNames', 'Puma', 'Ah Cuy'], ['maleNames', 'Jaguar Claw', 'Quiagueche'], ['maleNames', 'Rain', 'Qualappe'],
      ['maleNames', 'Smoke', 'Calaxoo'], ['maleNames', 'Storm', 'Pelaqueca'], ['maleNames', 'Veloz', 'Pelopa'], ['maleNames', 'Wind', 'Pillaa'],
      ['maleNames', 'Flint', 'Omacatl'], ['maleNames', 'Maize', 'Macuilmazatl'], ['maleNames', 'Reed', 'Matlacxochitl'], ['maleNames', 'Snake', 'Macuilcoatl'],
      ['surnames', 'Ramillete', 'Akhol'], ['surnames', 'Zapote', 'Batun'], ['settlementPrefixes', 'Mayan', 'Ox'], ['settlementPrefixes', 'Naranjo', 'Ek'],
      ['settlementPrefixes', 'Palenq', 'Sak']]) {
      expect(lists[list], `${list}: ${gone} leaves`).not.toContain(gone); // anchored: the same list is found to hold its replacement once on the line below
      expect(lists[list].filter((/** @type {string} */ n) => n === now), `${list}: ${now} once`).toHaveLength(1);
    }
    for (const gone of ['Underworld Queen', 'Venus Woman', 'Water Lily', 'Yellow Corn']) expect(lists.femaleNames, gone).not.toContain(gone); // anchored: the same list is found to hold its replacements above
  });
  it('a town\'s name from its own block: a Maya-inspired town\'s halves are Maya or of no block known, a Nahua-inspired town\'s Nahua or of no block known', () => {
    const tags = pools.townHalves;
    let seen = 0;
    for (let n = 0; n < 40; n += 1) {
      const seed = `names5-town-${n}`;
      const block = maker.mesoamericanBlockOf(seed);
      if (block === 'day') continue;
      const town = generateSettlementPipeline({ settType: ['village', 'town', 'city'][n % 3], culture: 'mesoamerican' }, null, { seed, customContent: {} });
      const splits = lists.settlementPrefixes.flatMap((/** @type {string} */ a) => lists.settlementSuffixes.filter((/** @type {string} */ b) => `${a}${b}` === town.name).map((/** @type {string} */ b) => [a, b]));
      expect(splits.length, town.name).toBeGreaterThan(0);
      expect(splits.some(([a, b]) => [a, b].every((h) => !tags[h] || tags[h] === block)), `${seed} (${block}): ${town.name}`).toBe(true);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(20);
  }, 120000);
  it('every entry of the lists and the pools is written in plain English letters; so is every born name of twenty-four towns', () => {
    const strings = (/** @type {unknown} */ v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flat(3).filter((x) => typeof x === 'string') : v && typeof v === 'object' ? Object.values(v).flat(3).filter((x) => typeof x === 'string') : []);
    const deep = (/** @type {unknown} */ v) => /** @type {string[]} */ (strings(v).concat(v && typeof v === 'object' ? Object.values(v).filter((x) => x && typeof x === 'object' && !Array.isArray(x)).flatMap(deep) : []));
    const entries = [...lists.settlementPrefixes, ...lists.settlementSuffixes, ...lists.maleNames, ...lists.femaleNames, ...lists.surnames, ...deep(pools)];
    expect(entries.length).toBeGreaterThan(400);
    expect(entries.filter((e) => !/^[A-Za-z' -]*$/.test(e))).toEqual([]);
    for (let n = 0; n < 24; n += 1) {
      const town = generateSettlementPipeline({ settType: ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'][n % 6], culture: 'mesoamerican' }, null, { seed: `names5-meso-${n}`, customContent: {} });
      for (const name of [town.name, ...(town.npcs || []).map((/** @type {any} */ p) => p.name)]) {
        expect(String(name), `names5-meso-${n}`).toMatch(/^[A-Za-z' ()-]+$/);
        // no English day name outside the day-name block (held)
        if (maker.mesoamericanBlockOf(`names5-meso-${n}`) !== 'day') expect(String(name), `names5-meso-${n}`).not.toMatch(/the Younger|^(One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve|Thirteen) /); // anchored: the same name is found written in plain letters on the line above
      }
    }
  }, 120000);
});
