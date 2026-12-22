/**
 * NAMES IN THEIR OWN LANGUAGES, ONE PEOPLE A TOWN (the owner's orders of 20:04:55 and 20:07:14 UTC on 2026-12-20; the
 * twenty-fourth chair's AA-19 point 9; NAMES 1's rows, ROWS-1 and ROWS-1b, shown to the owner in OWNER-NAMES.md and wired as
 * shown by the twenty-fifth chair's decision). Every word of a name is in its people's own language, in English letters; the
 * joining words and a person's trade stay in English. Each block is wired by its own unit and held here by its own case: the
 * rows' words are written here and not read from the data.
 */
import { describe, expect, it } from 'vitest';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { GERMANIC_NICKNAMES } from '../../../src/data/people/nameFormPoolsGermanic.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import * as maker from '../../../src/generators/people/nameMaker.js';
import { ZAPOTEC_DAYS } from '../../../src/data/people/nameFormPoolsMesoamerican.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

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
      expect(lists[list], `${list}: ${gone} leaves`).not.toContain(gone);
      expect(lists[list].filter((/** @type {string} */ n) => n === now), `${list}: ${now} once`).toHaveLength(1);
    }
    expect(lists.maleNames, 'Yohan leaves (Werner already held)').not.toContain('Yohan');
    expect(GERMANIC_NICKNAMES).not.toContain('Deutsch');
    expect(GERMANIC_NICKNAMES).toContain('Biber');
  });
  it('the town-name half "gate" leaves for "rode"', () => {
    expect(lists.settlementSuffixes).not.toContain('gate');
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
      expect(name, 'no English mark').not.toMatch(/ the (Younger|Elder)$/);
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
    for (const w of gone) expect(lists.settlementPrefixes, w).not.toContain(w);
    for (const w of ['polis', 'monte']) expect(lists.settlementSuffixes, w).not.toContain(w);
    expect(lists.maleNames).not.toContain('Hadrian');
    for (const [list, old, now] of /** @type {Array<[string, string, string]>} */ ([['maleNames', 'Tertullian', 'Tertullianus'], ['maleNames', 'Incitatus', 'Agrippa'],
      ['femaleNames', 'Walpurga', 'Calpurnia'], ['femaleNames', 'Xenia', 'Scribonia'], ['femaleNames', 'Yelena', 'Atia'], ['femaleNames', 'Isidora', 'Agrippina'],
      ['femaleNames', 'Zenobia', 'Marcia'], ['femaleNames', 'Egeria', 'Pomponia'], ['femaleNames', 'Perenna', 'Annia'],
      ['surnames', 'Quirinus', 'Crassus'], ['surnames', 'Caesar', 'Ahenobarbus']])) {
      expect(lists[list], old).not.toContain(old);
      expect(lists[list].filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
    }
    expect(lists.surnames, 'Orestes kept: a Roman cognomen').toContain('Orestes');
  });
  it('the mark of a generation is "Minor", read back by the one reader', () => {
    expect(NAME_FORM_ROWS.latin.marks.map((m) => m.mark)).toEqual(['Minor']);
    let marked = 0;
    for (let i = 0; i < 4000; i += 1) {
      const { name } = maker.makeName({ culture: 'latin', gender: 'male', given: 'Gaius', second: 'Today', value: (i * 7919) % 10007 / 10007, id: `npc_${i}`, title: 'the guild master', tier: 'town' });
      expect(name).not.toMatch(/the Younger/);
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
      expect(lists[list], `${list}: ${gone} leaves`).not.toContain(gone);
      expect(lists[list].filter((/** @type {string} */ n) => n === now), `${list}: ${now} once`).toHaveLength(1);
    }
    // already held under the block's own form: the entry leaves and nothing stands in
    for (const gone of ['Wenceslas', 'Ctirad', 'Dalibor', 'Jiri', 'Lukas', 'Kamil']) expect(lists.maleNames, gone).not.toContain(gone);
    for (const held of ['Vladislav', 'Miroslav', 'Radoslav', 'Yuri', 'Andrei', 'Dobroslav']) expect(lists.maleNames.filter((/** @type {string} */ n) => n === held), held).toHaveLength(1);
  });
  it('the town-name halves of other tongues leave for the blocks\' own', () => {
    for (const gone of ['burg', 'nick', 'pol', 'vich']) expect(lists.settlementSuffixes, gone).not.toContain(gone);
    for (const now of ['ozero', 'luki', 'pole', 'gora', 'brod', 'sad']) expect(lists.settlementSuffixes.filter((/** @type {string} */ n) => n === now), now).toHaveLength(1);
    expect(lists.settlementPrefixes).not.toContain('Raven');
    expect(lists.settlementPrefixes).not.toContain('Stred');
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
        expect(name, 'no English mark').not.toMatch(/ the (Younger|Elder)$/);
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
  const PLAIN = /^[A-Za-z' -]+$/;
  const make = (/** @type {Record<string, any>} */ over) => maker.makeName({ culture: 'norse', gender: 'male', given: 'Ragnar', second: 'Today', value: 0.5, id: 'npc_x', tier: 'town', ...over });
  const many = (/** @type {number} */ n, /** @type {(i: number) => Record<string, any>} */ over) => Array.from({ length: n }, (_, i) => make({ id: `n${i}`, value: (i * 7919) % 10007 / 10007, ...over(i) }));

  it("another people's names and the meanings used as names leave; each replacement is the people's own", () => {
    const replaced = /** @type {Array<[string, string, string]>} */ ([
      ['maleNames', 'Conan', 'Thord'], ['maleNames', 'Cormac', 'Kormak'], ['maleNames', 'Oswald', 'Thorgeir'], ['maleNames', 'Wiglaf', 'Grim'],
      ['maleNames', 'Amleth', 'Einar'], ['maleNames', 'Ulfric', 'Eyvind'], ['maleNames', 'Idunn', 'Thorbjorn'], ['maleNames', 'Drengr', 'Hallkel'],
      ['maleNames', 'Jorvik', 'Bork'], ['femaleNames', 'Walpurga', 'Groa'], ['femaleNames', 'Nerthus', 'Thurid'], ['femaleNames', 'Víðr', 'Hallveig'],
      ['femaleNames', 'Mörnir', 'Asgerd'], ['surnames', 'Andersson', 'Thordarson'], ['surnames', 'Svensson', 'Asmundarson'],
    ]);
    for (const [list, gone, now] of replaced) {
      expect(lists[list], `${list}: ${gone} leaves`).not.toContain(gone);
      expect(lists[list].filter((/** @type {string} */ n) => n === now), `${list}: ${now} once`).toHaveLength(1);
    }
    expect(lists.maleNames, 'Jarl, a title, leaves').not.toContain('Jarl');
    for (const gone of ['Nott', 'Lofthæna', 'Lofthaena']) expect(lists.femaleNames, `${gone} leaves`).not.toContain(gone);
    expect(pools.givens.male, 'the row draws no Amleth').not.toContain('Amleth');
    expect(pools.givens.male.filter((/** @type {string} */ n) => n === 'Einar')).toHaveLength(1);
  });
  it('the town-name halves of other tongues leave for Old Norse', () => {
    for (const [gone, now] of [['Raven', 'Hrafn'], ['Eis', 'Is'], ['Frost', 'Svart'], ['Storm', 'Breid'], ['Tyr', 'Lang']]) {
      expect(lists.settlementPrefixes, gone).not.toContain(gone);
      expect(lists.settlementPrefixes.filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
    }
    expect(lists.settlementSuffixes).not.toContain('thorpe');
    expect(lists.settlementSuffixes).toContain('thorp');
  });
  it('every entry of the lists and the pools is written in plain English letters', () => {
    const entries = [...lists.settlementPrefixes, ...lists.settlementSuffixes, ...lists.maleNames, ...lists.femaleNames, ...lists.surnames,
      ...pools.givens.male, ...pools.givens.female, ...pools.bynames, ...pools.bynamesWomen, ...pools.origins, ...(pools.originsWomen || []),
      ...pools.rulerBynames, ...(pools.rulerBynamesWomen || []), pools.skald.byname, ...Object.values(pools.tradeBynameOf), ...NAME_FORM_ROWS.norse.marks.map((m) => m.mark)];
    expect(entries.filter((e) => !PLAIN.test(e))).toEqual([]);
  });
  it('a byname is Old Norse: "inn" and the weak form for a man, "in" for a woman; the trade alone stays English; each reads back as a byname, never a family', () => {
    expect(pools.bynames).toHaveLength(136); expect(pools.bynamesWomen).toHaveLength(39); // RE-AIMED 2026-12-21 by NAMES WIRE 2: 40 to 137, by exactly the 97 rows wired; 137 to 134, the three held out (kind (iv)); by NAMES WIRE 3, 134 to 133, the two back without their stray sign less the three with a capital held out; 133 to 136, the three back in lower case (the chair's word)
    expect(pools.bynames.slice(0, 3)).toEqual(['inn havi', 'inn litli', 'inn kyrri']);
    expect(pools.bynamesWomen.slice(0, 3)).toEqual(['in hava', 'in litla', 'in kyrra']);
    expect(pools.bynames).toContain('skeggi'); expect(pools.bynamesWomen.join(' ')).not.toMatch(/skegg/);
    // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): the 12 wired origins follow, in their order
    expect([pools.origins, pools.originsWomen]).toEqual([['inn austroeni', 'inn vestroeni', 'inn sudroeni', 'inn eyverski',
      'inn danski', 'inn norraeni', 'inn gauzki', 'inn juzki', 'inn friski', 'inn sudreyski', 'inn faereyski', 'inn hjaltlendingr', // by NAMES WIRE 3: back without its stray sign (the chair's ruling of 22:15 UTC)
      'inn gotneski', 'inn egdski', 'inn raudsenzki'], ['in austroena', 'in vestroena', 'in sudroena', 'in eyverska']]);
    expect([pools.rulerBynames, pools.rulerBynamesWomen]).toEqual([['inn riki', 'inn godi', 'inn mildi', 'inn fridsami', 'inn strangi', 'inn rettlati'], ['in rika', 'in goda', 'in milda', 'in fridsama', 'in stranga', 'in rettlata']]);
    const trades = new Set(Object.values(pools.tradeBynameOf));
    const seen = new Set();
    for (const r of many(12000, (i) => ({ gender: i % 2 ? 'female' : 'male', title: ['the smith', 'the abbot', 'the guild master'][i % 3], houseKey: i % 40 ? null : 'Royal seat' }))) {
      if (!['byname', 'tradeOrigin', 'sovereign'].includes(String(r.form))) continue;
      const p = readNameParts(r.name);
      expect(p.reads, r.name).toBe('byname');
      expect(p.later, r.name).toEqual([p.given]);
      const tail = r.name.slice(p.given.length + 1);
      if (trades.has(tail)) continue; // a person's trade stays in English, by the rule
      expect(tail, r.name).toMatch(/^(inn [a-z]+|in [a-z]+|skeggi|skald)$/);
      seen.add(tail.split(' ')[0]);
    }
    expect([...seen].sort()).toEqual(['in', 'inn', 'skald', 'skeggi']);
    for (const [i, r] of many(4000, (j) => ({ gender: j % 2 ? 'female' : 'male', title: 'the abbot' })).entries()) {
      if (/ in [a-z]+$/.test(r.name)) expect(i % 2, `${r.name}: "in" on a woman alone`).toBe(1);
      if (/ (inn [a-z]+|skeggi)$/.test(r.name)) expect(i % 2, `${r.name}: "inn" on a man alone`).toBe(0);
    }
    expect(readNameParts('Asmund inn kati')).toMatchObject({ given: 'Asmund', particle: 'inn', reads: 'byname', second: 'kati', later: ['Asmund'] });
    expect(readNameParts('Groa in sudroena')).toMatchObject({ given: 'Groa', particle: 'in', reads: 'byname', second: 'sudroena', later: ['Groa'] });
    expect(readNameParts('Thord skeggi')).toMatchObject({ given: 'Thord', reads: 'byname', second: 'skeggi', later: ['Thord'] });
    expect(readNameParts('Asmund the Merry').reads, 'a stored English byname still reads').toBe('byname');
  });
  it('the three wired bynames once written with a capital print after a given name in lower case, as the others do, and read back (NAMES WIRE 3, the chair\'s word of 2026-12-22)', () => {
    const wanted = new Set(['inn englandsfari', 'inn hlymreksfari', 'skald']);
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
  it('the mark of a generation is "inn ungi", on a man whose father\'s name is his own; read back by the one reader', () => {
    expect(NAME_FORM_ROWS.norse.marks.map((m) => `${m.sex}:${m.mark}`)).toEqual(['male:inn ungi']);
    let marked = 0;
    for (const r of many(20000, (i) => ({ title: 'the guild master', gender: i % 3 ? 'male' : 'female' }))) {
      expect(r.name, 'no English mark').not.toMatch(/ the (Young|Old)$/);
      if (/ inn ungi$/.test(r.name)) marked += 1;
    }
    expect(marked).toBeGreaterThan(0);
    const parts = readNameParts('Njal Njalsson inn ungi');
    expect([parts.given, parts.second, parts.mark]).toEqual(['Njal', 'Njalsson', 'inn ungi']);
    expect(readNameParts('Njal Njalsson the Young').mark, 'a stored English mark still reads').toBe('the Young');
  });
  it('no born name and no town\'s name of twenty-four Norse-inspired towns holds a thorn, an eth, an accent or an English byname', () => {
    const english = /\bthe (Tall|Little|Quiet|Strong|Fair|Stately|Lucky|Learned|Far-Travelled|Bearded|Wise|Wealthy|Eloquent|Cheerful|Hardy|Handsome|Slender|Sly|Steadfast|Mild|Well-liked|Shrewd|Calm|Swift|Hasty|Proud|Gentle|Fierce|Keen|Unruly|Merry|Faithful|Truthful|Patient|Watchful|Thrifty|Sturdy|Restless|Fearless|Stubborn|Easterner|Westerner|Southerner|Islander|Mighty|Good|Generous|Peaceful|Stern|Just|Young|Skald)\b/;
    /** @type {string[]} */ const marked = []; let people = 0;
    for (let n = 0; n < 24; n += 1) {
      const town = generateSettlementPipeline({ settType: ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'][n % 6], culture: 'norse' }, null, { seed: `names4-norse-${n}`, customContent: {} });
      for (const name of [town.name, ...(town.npcs || []).map((/** @type {any} */ p) => p.name)]) {
        people += 1;
        if (!/^[A-Za-z' ()-]+$/.test(String(name)) || english.test(String(name))) marked.push(`names4-norse-${n}: ${name}`);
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
  const PLAIN = /^[A-Za-z' -]+$/;
  const GAELIC = [['Ruadh', 'Dubh', 'Fionn', 'Beag', 'Fada', 'Liath', 'Donn', 'Farranta', 'Tostach', 'Luath', 'Fial', 'Eagnaidh',
    // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): the wired rows follow, in their order
    'Maol', 'Ciotach', 'Cam', 'Mor', 'Caoch', 'Garbh', 'Ballach', 'Crosach', 'Riabhach', 'Reamhar', 'Bearnach', 'Cernach',
    'Gruamdha', 'Greannach', 'Sucach', 'Sotal', 'an Einigh', 'Craibhdheach', 'Alainn', 'na Tuaighe', 'an Chobhlaigh', 'an Iarrainn',
    'na nAmus', 'an Dunaidh', 'an Mhachaire', 'Clannach'],
    ['Ruadh', 'Dhubh', 'Fhionn', 'Bheag', 'Fhada', 'Liath', 'Dhonn', 'Fharranta', 'Thostach', 'Luath', 'Fhial', 'Eagnaidh']];
  // the four with no Welsh form of the age found stay as they are (ROWS-1 (iii): NOT FOUND)
  const WELSH = [['Goch', 'Ddu', 'Gwyn', 'Bach', 'Hir', 'Llwyd', 'the Brown', 'the Strong', 'the Quiet', 'the Swift', 'Hael', 'Doeth',
    // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): the wired rows follow, in their order
    'Moel', 'Chwith', 'Mawr', 'Cryg', 'Hen', 'Cethin', 'Bongam', 'Cwtta', 'Melyn', 'Pengrych', 'Pen'],
    ['Goch', 'Ddu', 'Wen', 'Fach', 'Hir', 'Llwyd', 'the Brown', 'the Strong', 'the Quiet', 'the Swift', 'Hael', 'Ddoeth']];
  const make = (/** @type {Record<string, any>} */ over) => maker.makeName({ culture: 'celtic', gender: 'male', given: 'Brian', second: 'Today', value: 0.5, id: 'npc_x', tier: 'town', ...over });
  const birthOf = (/** @type {string} */ people) => String(Array.from({ length: 200 }, (_, i) => `celtic-${i}`).find((b) => maker.peopleOfTown(row, b) === people));
  const births = [birthOf('gaelic'), birthOf('gaelic'), birthOf('gaelic'), birthOf('gaelic'), birthOf('brittonic'), birthOf('brittonic')]; // RE-AIMED 2026-12-22 by NAMES WIRE 4 (one people a town): the Gaels and the Welsh by their towns
  const many = (/** @type {number} */ n, /** @type {(i: number) => Record<string, any>} */ over) => Array.from({ length: n }, (_, i) => make({ birth: births[i % 6], id: `c${i}`, value: (i * 7919) % 10007 / 10007, ...over(i) }));

  it("another people's names and the meanings used as names leave; each replacement is a Gael's", () => {
    const replaced = /** @type {Array<[string, string, string]>} */ ([
      ['maleNames', 'Gareth', 'Cathal'], ['maleNames', 'Hugh', 'Aed'], ['maleNames', 'Ian', 'Conall'], ['maleNames', 'Hector', 'Cellach'], ['maleNames', 'Háken', 'Cerball'],
      ['maleNames', 'Wulfric', 'Cian'], ['maleNames', 'Vortigen', 'Cinaed'], ['maleNames', 'Patrick', 'Bressal'], ['maleNames', 'Emmet', 'Art'], ['maleNames', 'Liam', 'Conn'],
      ['maleNames', 'Connor', 'Cormac'], ['maleNames', 'Malcolm', 'Dunlang'], ['maleNames', 'Hamish', 'Faelan'], ['maleNames', 'Alastair', 'Fergal'], ['maleNames', 'Murdoch', 'Flaithbertach'],
      ['maleNames', 'Teague', 'Gorman'], ['maleNames', 'Proinsias', 'Lochlainn'], ['maleNames', 'Uinseann', 'Loingsech'], ['maleNames', 'Seosamh', 'Murchad'], ['maleNames', 'Peadar', 'Amalgaid'],
      ['maleNames', 'Pól', 'Congalach'],
      ['femaleNames', 'Eileen', 'Cacht'], ['femaleNames', 'Kathleen', 'Coblaith'], ['femaleNames', 'Fiona', 'Dunlaith'], ['femaleNames', 'Moira', 'Fedelm'], ['femaleNames', 'Erin', 'Gelgeis'],
      ['femaleNames', 'Cara', 'Ligach'], ['femaleNames', 'Isolde', 'Mor'], ['femaleNames', 'Treasa', 'Saerlaith'], ['femaleNames', 'Peig', 'Slaine'], ['femaleNames', 'Honor', 'Gormlaith'],
      ['femaleNames', 'Inghean', 'Derbail'], ['femaleNames', 'Réalt', 'Muirgel'],
      ['surnames', 'Fitzgerald', "O'Rourke"], ['surnames', 'Burke', 'MacLoughlin'], ['surnames', 'Walsh', "O'Toole"], ['surnames', 'Power', 'MacMurrough'], ['surnames', 'Roche', "O'Carroll"],
      ['surnames', 'Sweetman', "O'Duffy"], ['surnames', 'Thornton', "O'Higgins"], ['surnames', 'Clifford', "O'Cannon"], ['surnames', 'Jordan', "O'Lohan"], ['surnames', 'Ward', "O'Clery"],
      ['surnames', 'Dunbar', 'MacNulty'], ['surnames', 'Drummond', 'MacNamee'], ['surnames', 'Erskine', "O'Hession"], ['surnames', 'Forbes', "O'Cassidy"], ['surnames', 'Gordon', "O'Dowd"],
      ['surnames', 'Grant', "O'Donovan"], ['surnames', 'Hay', 'MacGillapatrick'], ['surnames', 'Innes', "O'Hagan"], ['surnames', 'Johnston', "O'Heyne"], ['surnames', 'Livingstone', "O'Dempsey"],
      ['surnames', 'Menzies', "O'Melaghlin"],
    ]);
    for (const [list, gone, now] of replaced) {
      expect(lists[list], `${list}: ${gone} leaves`).not.toContain(gone);
      expect(lists[list].filter((/** @type {string} */ n) => n === now), `${list}: ${now} once`).toHaveLength(1);
    }
    for (const gone of ['Ruadh', 'Waitling']) expect(lists.maleNames, `${gone} leaves`).not.toContain(gone);
    for (const gone of ['Cnoc', 'Liber', 'Vénus', 'Venus']) expect(lists.femaleNames, `${gone} leaves`).not.toContain(gone);
    // the row's own pool: the three it drew leave for their replacements; Isolde leaves (Mor is held)
    for (const gone of ['Alastair', 'Peadar', 'Pól', 'Pol']) expect(pools.givens.male, gone).not.toContain(gone);
    for (const now of ['Fergal', 'Amalgaid', 'Congalach']) expect(pools.givens.male.filter((/** @type {string} */ n) => n === now), now).toHaveLength(1);
    expect(pools.givens.female).not.toContain('Isolde'); expect(pools.brittonic.givens).not.toContain('Isolde');
  });
  it('the thirty town-name endings are Irish, in English letters', () => {
    expect(lists.settlementSuffixes).toEqual(['mor', 'beag', 'dubh', 'rua', 'glas', 'doire', 'inis', 'ban', 'riabhach', 'caol', 'bui', 'breac', 'gorm', 'liath', 'fraoch',
      'loch', 'saileach', 'sceach', 'beith', 'nua', 'druim', 'garbh', 'teampall', 'tobar', 'traigh', 'urlar', 'cill', 'dun', 'cnoc', 'dearg',
      // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): the wired rows follow, in their order
      'Fada', 'Maol', 'Geal', 'Gearr', 'Iochtar', 'Uachtar', 'Muc', 'Sionnach', 'Iolar', 'Fiach', 'Gabhar', 'Lao', 'Gamhain', 'Madra',
      'Feadog', 'Cuileann', 'Iur', 'Dair', 'Coll', 'Fearn', 'Uinse', 'Trom', 'Draighean', 'Aiteann', 'Luachair', 'Creamh', 'Leamhan',
      'Abhaill', 'Dris', 'Bile', 'Crann', 'Craobh', 'Gabha', 'Sagart', 'Gall', 'Uisce', 'Gaoth', 'Eo', 'Sian', 'Buaile', 'Glaise',
      'Cliath', 'Seisceann', 'Tuar', 'Tuairin', 'Leacain', 'Feadan', 'Moinin', 'Ceibh', 'Bothar', 'Ladhar', 'Coimin', 'Seisreach', 'Fiodh',
      'Trian', 'Mota', 'Gob', 'Eaglais', 'Liag', 'Cora', 'Lorgain', 'Scairt', 'Tonn', 'Bach', 'Bychan', 'Bras', 'Brith', 'Bedw', 'Blaidd',
      'Bwlch', 'Cain', 'Cadarn', 'Caled', 'Cam', 'Canol', 'Celyn', 'Coch', 'Cul', 'Clyd', 'Gwyn', 'Garw', 'Golau', 'Gwyrdd', 'Gwern',
      'Gwynt', 'Grug', 'Gwair', 'Gof', 'Mawr', 'Main', 'Melyn', 'Moel', 'Maen', 'March', 'Moch', 'Mynydd', 'Mynach', 'Medd', 'Mawn',
      'Coed', 'Croes', 'Celli', 'Bre', 'Cors']);
  });
  it('every entry of the lists, the pools and the marks is written in plain English letters', () => {
    const entries = [...lists.settlementPrefixes, ...lists.settlementSuffixes, ...lists.maleNames, ...lists.femaleNames, ...lists.surnames,
      ...pools.givens.male, ...pools.givens.female, ...pools.fathers, ...pools.brittonic.givens, ...pools.brittonic.fathers, ...pools.kindreds, ...pools.trades,
      ...pools.seatPrefixes, ...pools.nicknames, ...pools.nicknamesWomen, ...pools.brittonic.nicknames, ...pools.brittonic.nicknamesWomen, ...row.marks.map((m) => m.mark), ...row.guard.words,
      maker.withDaughtersForm("O'Reilly"), maker.withDaughtersForm('MacQuarrie')];
    expect(entries.filter((e) => !PLAIN.test(e))).toEqual([]);
    expect(maker.withDaughtersForm("O'Reilly")).toBe('Ni Reilly');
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
    expect(seen.map((s) => s.size)).toEqual([38, 12, 23, 12]); // RE-AIMED 2026-12-21 by NAMES WIRE 3: men 12 to 38 and 12 to 23, every epithet of the pool seen, by exactly the rows wired
    expect(readNameParts('Aed Ruadh')).toMatchObject({ given: 'Aed', reads: 'byname', second: 'Ruadh', later: ['Aed'] });
    expect(readNameParts('Tuathflaith Fhionn').reads).toBe('byname');
    expect(readNameParts('Owain Goch').reads).toBe('byname');
    expect(readNameParts('Aed the Red').reads, 'a stored English epithet still reads').toBe('byname');
  });
  it('the mark of a generation: "Og" on a Gael, "Fychan" on a Welsh-named man; no English mark is drawn; read back by the one reader', () => {
    expect(row.marks.map((m) => `${m.sex}:${m.mark}`).sort()).toEqual(['male:Fychan', 'male:Og']);
    const marks = new Set();
    for (const r of many(40000, () => ({ title: 'the guild master' }))) {
      expect(r.name, 'no English mark').not.toMatch(/ the Younger$/);
      const p = readNameParts(r.name);
      if (!p.mark) continue;
      expect(p.mark, r.name).toBe(pools.brittonic.givens.includes(p.given) ? 'Fychan' : 'Og');
      marks.add(p.mark);
    }
    expect([...marks].sort()).toEqual(['Fychan', 'Og']);
    const parts = readNameParts("Ualgarg O'Kelly Og");
    expect([parts.given, parts.second, parts.mark]).toEqual(['Ualgarg', "O'Kelly", 'Og']);
    expect(readNameParts("Ualgarg O'Kelly the Younger").mark, 'a stored English mark still reads').toBe('the Younger');
    expect(readNameParts('Mael Coluim mac Cinaed').given, 'a given name of two words, in English letters').toBe('Mael Coluim');
    expect(readNameParts('Máel Coluim mac Cináed').given, 'a stored name in its accents still reads').toBe('Máel Coluim');
  });
  it('no born name and no town\'s name of twenty-four Celtic-inspired towns holds an accent or an English epithet that has its own form', () => {
    const english = /\bthe (Red|Dark|Fair|Little|Tall|Grey|Generous|Wise|Younger)\b/;
    /** @type {string[]} */ const marked = []; let people = 0;
    for (let n = 0; n < 24; n += 1) {
      const town = generateSettlementPipeline({ settType: ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'][n % 6], culture: 'celtic' }, null, { seed: `names4-celtic-${n}`, customContent: {} });
      for (const name of [town.name, ...(town.npcs || []).map((/** @type {any} */ p) => p.name)]) {
        people += 1;
        if (!/^[A-Za-z' ()-]+$/.test(String(name)) || english.test(String(name))) marked.push(`names4-celtic-${n}: ${name}`);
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
      expect(name, name).not.toMatch(/ids$|iads$/);
      const m = / of the (\S+)$/.exec(name);
      if (!m) continue;
      expect(KINDREDS, name).toContain(m[1]);
      expect(readNameParts(name), name).toMatchObject({ reads: 'house', second: m[1] });
      seen.add(m[1]);
    }
    expect(seen.size).toBeGreaterThan(10);
  });
  it('the town-name half of another tongue, the family names of other peoples and of the dynasties, and a title leave', () => {
    expect(lists.settlementSuffixes).not.toContain('burg');
    expect(lists.settlementSuffixes.filter((/** @type {string} */ x) => x === 'oros')).toHaveLength(1);
    for (const [gone, now] of [['Kalojan', 'Kamateros'], ['Zoe', 'Maleinos'], ['Alexios', 'Kourkouas'], ['Niketas', 'Gabras'], ['Comnenus', 'Branas'], ['Doukas', 'Taronites'],
      ['Komnenos', 'Petraliphas'], ['Angelos', 'Kekaumenos'], ['Laskaris', 'Aspietes'], ['Palaiologos', 'Pakourianos'], ['Vatatzes', 'Diogenes']]) {
      expect(lists.surnames, gone).not.toContain(gone);
      expect(lists.surnames.filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
    }
    expect(lists.surnames, 'Raoul, a family of the age, stays').toContain('Raoul');
    expect(lists.surnames, 'Protostrator, a title, leaves').not.toContain('Protostrator');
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
  const NICK = [['al-Araj', 'al-Tawil', 'al-Awar',
    // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): the wired rows follow, in their order
    'al-Darir', 'al-Saghir', 'al-Kabir', 'al-Tayyib', 'al-Jamil', 'al-Ashab', 'al-Musaffir', 'al-Thaghri', 'al-Sanna'], ['al-Arja', 'al-Tawila', 'al-Awra']];
  it('a nickname is Arabic, a woman\'s in the woman\'s form; read back as a byname, never a family; borne once in a town in either form', () => {
    expect([pools.nicknames, pools.nicknamesWomen]).toEqual(NICK);
    const seen = [new Set(), new Set()];
    for (let i = 0; i < 30000; i += 1) {
      const { name, form } = maker.makeName({ culture: 'arabic', gender: i % 2 ? 'female' : 'male', given: 'Salim', second: 'Today', value: (i * 7919) % 10007 / 10007, id: `a${i}`, tier: 'city', title: 'the tailor' });
      expect(name, name).not.toMatch(/ the (Lame|Tall|One-Eyed)$/);
      if (form !== 'nickname') continue;
      const p = readNameParts(name);
      expect(NICK[i % 2], name).toContain(p.second);
      expect([p.reads, p.later], name).toEqual(['byname', [p.given]]);
      seen[i % 2].add(p.second);
    }
    expect(seen.map((s) => s.size)).toEqual([12, 3]); // RE-AIMED 2026-12-21 by NAMES WIRE 2: the men's 3 to 12, by exactly the 9 nicknames wired
    // a woman of the town bears "al-Arja": no man of it is drawn "al-Araj"
    const taken = new Set(['aisha al-arja']);
    for (let i = 0; i < 6000; i += 1) expect(maker.makeName({ culture: 'arabic', gender: 'male', given: 'Salim', second: 'Today', value: (i * 7919) % 10007 / 10007, id: `b${i}`, tier: 'city', title: 'the tailor', takenNames: taken }).name).not.toMatch(/ al-Araj$/);
    expect(readNameParts('Salim the Lame').reads, 'a stored English nickname still reads').toBe('byname');
    expect(readNameParts('Yusuf al-Tamimi').reads, 'a name of belonging is no byname').toBe(null);
  });
  it('a town\'s second word is Arabic and stands after a space; the halves of other tongues leave', () => {
    const second = ['al-Ain', 'al-Nahr', 'al-Kabir', 'al-Hayr', 'al-Jandal', 'al-Qamar', 'al-Ahmar', 'al-Tamr', 'al-Qura', 'al-Balah', 'al-Khaimah', 'al-Hamra', 'al-Hawa', 'al-Wadi', 'al-Tin', 'al-Mandab'];
    expect(lists.settlementSuffixes).toEqual([' al-Ain', ' al-Nahr', ' al-Kabir', ' al-Hayr', 'mahal', ' al-Jandal', ' al-Qamar', ' al-Ahmar', ' al-Tamr', ' al-Qura', ' al-Balah', ' al-Khaimah', ' al-Hamra',
      ' al-Hawa', ' al-Wadi', ' al-Tin', ' al-Mandab', 'qila', 'qala', 'tappa', 'ziyarat',
      // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): the wired rows follow, in their order
      'al-Fawqa', 'al-Tahta', 'al-Ayn', 'al-Bayda', 'al-Inab', 'al-Zaytun', 'al-Annab', 'al-Fawqani', 'al-Tahtani', 'al-Dayr', 'al-War',
      'al-Tayyiba', 'al-Aqra', 'al-Ras', 'al-Jisr', 'al-Zarqa', 'al-Khirba', 'al-Surar', 'al-Mastaba', 'al-Hajar', 'al-Khan', 'al-Burj',
      'al-Hummus', 'al-Tall', 'al-Luz', 'al-Yabis', 'al-Mazraa', 'al-Hayya', 'al-Milh', 'al-Nahl', 'al-Naqb', 'al-Madina', 'al-Tut',
      'al-Qasab', 'al-Shuqf', 'al-Malih', 'al-Badd', 'al-Qasr', 'al-Tawil', 'al-Bir', 'al-Qaws', 'al-Qutn', 'al-Qusayr', 'al-Najjar',
      'al-Sidd', 'al-Daraj', 'al-Saghir', 'al-Suq', 'al-Asad', 'al-Adas', 'al-Baqar', 'al-Gharbiya', 'al-Sharqiya', 'al-Qibliya',
      'al-Qibli', 'al-Basal', 'al-Sidr', 'al-Zayt', 'al-Dhiab', 'al-Ghor', 'al-Mudawwar', 'al-Ijjas', 'al-Far', 'al-Ghurab', 'al-Jamal',
      'al-Safra', 'al-Maliha', 'al-Sukkar', 'al-Ullayq', 'al-Zagh', 'al-Bustan', 'al-Hilu', 'al-Sawda', 'al-Ruz', 'al-Hatab', 'al-Dilba',
      'al-Sanawbar', 'al-Abyad', 'al-Maydan', 'al-Burayj', 'al-Qantara', 'al-Qunaytira', 'al-Sur', 'al-Hima', 'al-Mashati']);
    expect(second).toHaveLength(16);
    expect(maker.townNameYielding(['Khan'], [' al-Hayr'], 0, 0, 'arabic', [])).toBe('Khan al-Hayr');
    expect(maker.townNameYielding(['Bab-al-', 'Al-'], [' al-Hayr'], 0, 0, 'arabic', []), 'a first half that ends in the article bears it once').toBe('Bab-al-Hayr');
    expect(maker.townNameYielding(['Bab-al-', 'Al-'], [' al-Hayr'], 1, 0, 'arabic', [])).toBe('Al-Hayr');
    expect(maker.townNameYielding(['Qasr'], ['mahal'], 0, 0, 'arabic', [])).toBe('Qasrmahal');
    for (let n = 0; n < 24; n += 1) {
      const town = generateSettlementPipeline({ settType: ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'][n % 6], culture: 'arabic' }, null, { seed: `names4-arabic-${n}`, customContent: {} });
      expect(String(town.name), `names4-arabic-${n}`).toMatch(/^[A-Z][A-Za-z'-]*( al-[A-Z][a-z]+)?$/);
      for (const p of town.npcs || []) expect(String(p.name), `names4-arabic-${n}`).toMatch(/^[A-Za-z' ()-]+$/);
    }
  }, 120000);
  it("another people's names leave; each replacement is the people's own", () => {
    for (const [list, gone, now] of [['maleNames', 'Akhtar', 'Hisham'], ['femaleNames', 'Kausar', 'Ulayya'], ['femaleNames', 'Tabassum', 'Abbasa'], ['femaleNames', 'Vidha', 'Nafisa'],
      ['femaleNames', 'Zena', 'Rabia'], ['femaleNames', 'Zara', 'Hafsa'], ['surnames', 'al-Umayyad', 'al-Warraq']]) {
      expect(lists[list], `${list}: ${gone} leaves`).not.toContain(gone);
      expect(lists[list].filter((/** @type {string} */ n) => n === now), `${list}: ${now} once`).toHaveLength(1);
    }
    expect(lists.maleNames).not.toContain('Ghulam');
    for (const gone of ['Tamara', 'Selma', 'Uzma']) expect(lists.femaleNames, gone).not.toContain(gone);
    expect(lists.femaleNames, 'Fadl is a man\'s name of the row: no given name is both').not.toContain('Fadl');
    expect([pools.givens.male.filter((/** @type {string} */ n) => n === 'Hisham').length, pools.givens.female.filter((/** @type {string} */ n) => n === 'Abbasa').length]).toEqual([1, 1]);
  });
  it('every entry of the lists and the pools is written in plain English letters', () => {
    const strings = (/** @type {unknown} */ v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flat(3).filter((x) => typeof x === 'string') : v && typeof v === 'object' ? Object.values(v).flat(3).filter((x) => typeof x === 'string') : []);
    const entries = [...lists.settlementPrefixes, ...lists.settlementSuffixes, ...lists.maleNames, ...lists.femaleNames, ...lists.surnames, ...Object.values(pools).flatMap(strings)];
    expect(entries.length).toBeGreaterThan(400);
    expect(entries.filter((e) => !/^[A-Za-z' -]*$/.test(e))).toEqual([]);
  });
});

describe('the Steppe-inspired block (ROWS-1 (iii) and (vi); ROWS-1b): 26 of the 32 clans stand on a second source', () => {
  const lists = /** @type {any} */ (NAMING_DATA).steppe;
  const pools = /** @type {any} */ (NAME_FORM_ROWS.steppe.pools);
  it("the family list's cities, lands, peoples and dynasties leave: 26 for a clan the Secret History also names, 6 with nothing in their place", () => {
    // ROWS-1b's 32 proposed clans; the second source is the Secret History of the Mongols (de Rachewiltz's translation), each quoted in STATE (NAMES 6)
    const admitted = [['Urgench', 'Uriangkhai'], ['Samarkand', 'Khorilar'], ['Bukhara', 'Belgunot'], ['Fergana', 'Bugunot'], ['Chagatai', 'Adarkin'],
      ['Ilkhan', 'Chonos'], ['Kipchak', 'Telenggut'], ['Oirat', "Uru'ut"], ['Nogai', 'Oronar'], ['Kazakh', 'Khongkhotan'], ['Uzbek', 'Sunud'],
      ['Kyrgyz', 'Khabturkhas'], ['Uighur', 'Tubegen'], ['Cumans', 'Dongqayit'], ['Qipchaq', 'Ubchikh'], ['Ghurid', 'Ongchijid'], ['Seljuk', "Airi'ut"],
      ['Ghaznavid', "Buiri'ut"], ['Timurid', 'Uduyid'], ['Shaybanid', 'Uvas'], ['Mughal', 'Tarkhut'], ['Dzungar', "Baya'ut"], ['Bashkir', 'Ikires'],
      ['Kumyk', 'Sakhait'], ['Karachay', 'Khorulas'], ['Balkar', "Tokhura'ut"]];
    expect(admitted).toHaveLength(26);
    for (const [gone, now] of admitted) {
      expect(lists.surnames, gone).not.toContain(gone);
      expect(lists.surnames.filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
      expect(lists.surnames.indexOf(now), `${now} stands where ${gone} stood`).toBeGreaterThan(lists.surnames.indexOf('Arlat'));
    }
    // the six without a second source leave, nothing in their place
    for (const gone of ['Merv', 'Khwarezm', 'Zunghar', 'Kalmyk', 'Tatar', 'Karakalpak']) expect(lists.surnames, gone).not.toContain(gone);
    for (const unsourced of ['Eljigin', 'Jaruud', "Bishi'ut", 'Khinggiyad', 'Gorlos', 'Ebugejin']) expect(lists.surnames, unsourced).not.toContain(unsourced);
  });
  it('a trait is Middle Mongol, in English letters, after the given name; read back as a byname; never "Bayan Bayan"', () => {
    expect(pools.traits).toEqual(['Sechen', 'Mergen', 'Boke', 'Bayan',
      // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): the wired rows follow, in their order
      'Soqor', 'Mungqaq', 'Ebugen', 'Yeke', 'Uchugen', 'Kuluk', 'Sem', 'Girte', 'Otchigin', 'Doqshin']);
    const seen = new Set();
    for (let i = 0; i < 30000; i += 1) {
      const { name, form } = maker.makeName({ culture: 'steppe', gender: i % 2 ? 'female' : 'male', given: 'Temur', second: 'Today', value: (i * 7919) % 10007 / 10007, id: `s${i}`, tier: 'city', title: 'the tailor' });
      expect(name, name).not.toMatch(/ the (Wise|Clever|Strong|Rich)$/);
      expect(name).not.toBe('Bayan Bayan');
      if (form !== 'trait') continue;
      const p = readNameParts(name);
      expect(pools.traits, name).toContain(p.second);
      expect([p.reads, p.later], name).toEqual(['byname', [p.given]]);
      seen.add(p.second);
    }
    expect(seen.size).toBe(14); // RE-AIMED 2026-12-21 by NAMES WIRE 3: 4 to 14, every trait of the pool seen, by exactly the 10 rows wired
    expect(readNameParts('Onggur the Wise').reads, 'a stored English trait still reads').toBe('byname');
  });
  it("the town-name halves of other tongues and the famous persons' names leave for Mongol halves", () => {
    for (const [gone, now] of [['Zoltan', 'Tsagaan'], ['Jalal', 'Khokh'], ['Vatan', 'Shar'], ['Chinggis', 'Ikh'], ['Khutulun', 'Mongon'], ['Gantulga', 'Ovor'], ['Gankhuu', 'Khuiten']]) {
      expect(lists.settlementPrefixes, gone).not.toContain(gone);
      expect(lists.settlementPrefixes.filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
    }
    for (const gone of ['Ögedei', 'Ogedei', 'Sübetei', 'Subetei', 'Temür', 'Temur']) expect(lists.settlementPrefixes, gone).not.toContain(gone);
    for (const now of ['Baga', 'Altan', 'Dund']) expect(lists.settlementPrefixes.filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
    for (const [gone, now] of [['abad', 'khot'], ['khand', 'govi'], ['saray', 'khangai'], ['serai', 'tolgoi'], ['shari', 'us'], ['caravansarai', 'uul']]) {
      expect(lists.settlementSuffixes, gone).not.toContain(gone);
      expect(lists.settlementSuffixes.filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
    }
  });
  it("another people's names and the titles used as names leave; each replacement is the people's own", () => {
    for (const [list, gone, now] of [['maleNames', 'Abu Said', "Toqto'a"], ['maleNames', 'Naiman', 'Buqa'], ['maleNames', 'Yüan', 'Taghachar'], ['maleNames', 'Zanabazar', 'Toghon'],
      ['maleNames', 'Maghan', 'Bolad'], ['maleNames', 'Shahrukh', 'Baiju'], ['maleNames', 'Barlas', 'Kitbuqa'], ['femaleNames', 'Fatima', 'Bulughan'], ['femaleNames', 'Liqian', 'Kokochin'],
      ['femaleNames', 'Khatan', "Qada'an"]]) {
      expect(lists[list], `${list}: ${gone} leaves`).not.toContain(gone);
      expect(lists[list].filter((/** @type {string} */ n) => n === now), `${list}: ${now} once`).toHaveLength(1);
    }
    for (const gone of ['Rashid', 'Samarkand', 'Babur', 'Noyans']) expect(lists.maleNames, gone).not.toContain(gone);
  });
  it('every entry of the lists and the pools is written in plain English letters; so is every born name of twenty-four towns', () => {
    const strings = (/** @type {unknown} */ v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flat(3).filter((x) => typeof x === 'string') : v && typeof v === 'object' ? Object.values(v).flat(3).filter((x) => typeof x === 'string') : []);
    const entries = [...lists.settlementPrefixes, ...lists.settlementSuffixes, ...lists.maleNames, ...lists.femaleNames, ...lists.surnames, ...Object.values(pools).flatMap(strings)];
    expect(entries.length).toBeGreaterThan(400);
    expect(entries.filter((e) => !/^[A-Za-z' -]*$/.test(e))).toEqual([]);
    for (let n = 0; n < 24; n += 1) {
      const town = generateSettlementPipeline({ settType: ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'][n % 6], culture: 'steppe' }, null, { seed: `names4-steppe-${n}`, customContent: {} });
      for (const name of [town.name, ...(town.npcs || []).map((/** @type {any} */ p) => p.name)]) expect(String(name), `names4-steppe-${n}`).toMatch(/^[A-Za-z' ()-]+$/);
    }
  }, 120000);
});

describe('the South-Asian-inspired block (ROWS-1 (vi); ROWS-1b)', () => {
  const lists = /** @type {any} */ (NAMING_DATA).south_asian;
  it('the six town-name endings of another tongue leave for Sanskrit; a title used as a name leaves for a man\'s name', () => {
    for (const [gone, now] of [['puram', 'sthana'], ['palli', 'prastha'], ['varam', 'pataka'], ['valli', 'agrahara'], ['mangalam', 'durga'], ['kudi', 'dvara']]) {
      expect(lists.settlementSuffixes, gone).not.toContain(gone);
      expect(lists.settlementSuffixes.filter((/** @type {string} */ x) => x === now), now).toHaveLength(1);
    }
    expect(lists.maleNames).not.toContain('Pandit');
    expect(lists.maleNames.filter((/** @type {string} */ x) => x === 'Somadeva')).toHaveLength(1);
  });
  it('every entry of the lists and the pools is written in plain English letters', () => {
    const strings = (/** @type {unknown} */ v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flat(3).filter((x) => typeof x === 'string') : v && typeof v === 'object' ? Object.values(v).flat(3).filter((x) => typeof x === 'string') : []);
    const entries = [...lists.settlementPrefixes, ...lists.settlementSuffixes, ...lists.maleNames, ...lists.femaleNames, ...lists.surnames, ...Object.values(NAME_FORM_ROWS.south_asian.pools).flatMap(strings)];
    expect(entries.length).toBeGreaterThan(400);
    expect(entries.filter((e) => !/^[A-Za-z' -]*$/.test(e))).toEqual([]);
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
    for (const gone of ['Itza', 'Kinich', 'Motul']) expect(pools.maya.lineages, gone).not.toContain(gone);
    const birth = births('maya')[0];
    const forms = new Set();
    for (let i = 0; i < 3000; i += 1) {
      const over = [{}, { gender: 'female' }, { houseKey: 'Noble governor' }, { houseKey: 'Noble governor', gender: 'female' }][i % 4];
      const { name, form } = make({ birth, ...over }, i);
      forms.add(form);
      expect(name, name).not.toMatch(/the Younger/);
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
      expect(name, name).not.toMatch(/the Younger/);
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
      expect(lists[list], `${list}: ${gone} leaves`).not.toContain(gone);
      expect(lists[list].filter((/** @type {string} */ n) => n === now), `${list}: ${now} once`).toHaveLength(1);
    }
    for (const gone of ['Underworld Queen', 'Venus Woman', 'Water Lily', 'Yellow Corn']) expect(lists.femaleNames, gone).not.toContain(gone);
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
        if (maker.mesoamericanBlockOf(`names5-meso-${n}`) !== 'day') expect(String(name), `names5-meso-${n}`).not.toMatch(/the Younger|^(One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve|Thirteen) /);
      }
    }
  }, 120000);
});
