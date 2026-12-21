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
