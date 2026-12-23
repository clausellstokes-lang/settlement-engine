/**
 * nameParts.test.js: THE ONE READER OF A NAME'S PARTS (NAME FORMS BUILD 1, unit 3; the nineteenth chair's N-18 point 5 (g),
 * N-19 point 8 (i), N-20). The reader reads a name from its string alone, by the particles and marks the table of forms
 * declares (src/data/people/nameForms.js); a later mention prints the family part, else the given name, never a particle, a
 * number, a mark or a father's name; a name of today's shape reads exactly as today; a culture's rows join as data.
 */
import { describe, expect, it } from 'vitest';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import { NAME_PART_DECLARATIONS } from '../../../src/data/people/nameForms.js';
import { laterMentionWords, secondMentions } from '../../../src/data/people/personMention.js';
import { NAMING_DATA } from '../../../src/data/namingData.js';
import { guardLineUnderTheLaw } from '../../../src/domain/display/guardLineUnderTheLaw.js';
import { makeName } from '../../../src/generators/people/nameMaker.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { everyRow } from '../../helpers/everyRow.js';

/** the peoples who write the family name first, as the table declares them (NAMES WIRE 4) */
const FAMILY_FIRST = (NAME_PART_DECLARATIONS.east_asian.familyFirst || []).map((f) => ({ families: new Set(f.families), givens: new Set(f.givens) }));

/** today's rule, as it stood before the reader (personMention.js at eff5c5af3e02), for the parity arm */
const todaysLaterWords = (/** @type {string} */ name) => {
  if (/^The\s/.test(name)) return [`the${name.slice(3)}`];
  const words = name.replace(/\s+\([^()]+\)$/, '').split(/\s+/);
  return words.length > 1 ? [words[words.length - 1], words[0]] : [];
};

/** made names of the six's forms to come (NAME FORMS MEASURE 1's tables, N-18 point 5 (f)): the name, its parts, the later words */
const FORMS = /** @type {Array<[string, Partial<import('../../../src/data/people/nameParts.js').NameParts>, string[]]>} */ ([
  ['Hans Schmidt', { given: 'Hans', second: 'Schmidt', particle: null }, ['Schmidt', 'Hans']],
  ['Grete Müllerin', { given: 'Grete', second: 'Müllerin' }, ['Müllerin', 'Grete']],
  ['Konrad von Falkenburg', { given: 'Konrad', particle: 'von', reads: 'house', second: 'Falkenburg' }, ['Falkenburg', 'Konrad']],
  ['Adelheid von Falkenburg', { given: 'Adelheid', particle: 'von', second: 'Falkenburg' }, ['Falkenburg', 'Adelheid']],
  ['Konrad III von Hohenburg', { given: 'Konrad', number: 'III', particle: 'von', second: 'Hohenburg' }, ['Hohenburg', 'Konrad']],
  ['Hans Schmidt the Younger', { given: 'Hans', second: 'Schmidt', mark: 'the Younger' }, ['Schmidt', 'Hans']],
  ['Thorvald Eiriksson', { given: 'Thorvald', second: 'Eiriksson' }, ['Eiriksson', 'Thorvald']],
  ['Gudrun Thorvaldsdottir', { given: 'Gudrun', second: 'Thorvaldsdottir' }, ['Thorvaldsdottir', 'Gudrun']],
  ['Ulf the Quiet', { given: 'Ulf', particle: 'the', reads: 'byname', second: 'Quiet' }, ['Ulf']],
  ['Grim of the Fjords', { given: 'Grim', particle: 'of', reads: 'place', second: 'the Fjords' }, ['Grim']],
  ['Haakon Haakonsson the Young', { given: 'Haakon', second: 'Haakonsson', mark: 'the Young' }, ['Haakonsson', 'Haakon']],
  ['Eochaidh mac Rory', { given: 'Eochaidh', particle: 'mac', reads: 'father', second: 'Rory' }, ['Eochaidh']],
  ['Clothra ingen Murdoch', { given: 'Clothra', particle: 'ingen', reads: 'father', second: 'Murdoch' }, ['Clothra']],
  ['Owen ap Dafydd', { given: 'Owen', particle: 'ap', reads: 'father', second: 'Dafydd' }, ['Owen']],
  ['Nest ferch Rhys', { given: 'Nest', particle: 'ferch', reads: 'father', second: 'Rhys' }, ['Nest']],
  ['Bé Bhinn ingen Murdoch', { given: 'Bé Bhinn', particle: 'ingen', second: 'Murdoch' }, ['Bé Bhinn']],
  ['Sorcha O\'Reilly', { given: 'Sorcha', second: 'O\'Reilly' }, ['O\'Reilly', 'Sorcha']],
  ['Aed the Red', { given: 'Aed', particle: 'the', reads: 'byname', second: 'Red' }, ['Aed']],
  ['Mikhail Stepanov', { given: 'Mikhail', second: 'Stepanov' }, ['Stepanov', 'Mikhail']],
  ['Yaroslav Vladimirovich', { given: 'Yaroslav', second: 'Vladimirovich' }, ['Vladimirovich', 'Yaroslav']],
  ['Gaius Terentius', { given: 'Gaius', second: 'Terentius' }, ['Terentius', 'Gaius']],
  ['Lucius Cornelius Vetus', { given: 'Lucius', second: 'Cornelius Vetus' }, ['Vetus', 'Lucius']],
  ['Felix son of Primus', { given: 'Felix', particle: 'son of', reads: 'father', second: 'Primus' }, ['Felix']],
  ['Prima daughter of Primus', { given: 'Prima', particle: 'daughter of', reads: 'father', second: 'Primus' }, ['Prima']],
  ['Symeon son of Basileios', { given: 'Symeon', particle: 'son of', second: 'Basileios' }, ['Symeon']],
  ['Irini of Hagiodion', { given: 'Irini', particle: 'of', reads: 'place', second: 'Hagiodion' }, ['Irini']],
  ['Nikon the Potter', { given: 'Nikon', particle: 'the', reads: 'byname', second: 'Potter' }, ['Nikon']],
  ['Hypatia Synadene', { given: 'Hypatia', second: 'Synadene' }, ['Synadene', 'Hypatia']],
  ['Agnes', { given: 'Agnes', second: null, particle: null }, []],
  ['Alexios II Komnenos', { given: 'Alexios', number: 'II', second: 'Komnenos' }, ['Komnenos', 'Alexios']],
]);

describe('the reader of a name\'s parts reads every form of the six from its string alone', () => {
  it('every row: %s', () => everyRow(FORMS, (name, parts, later) => {
    const read = readNameParts(name);
    for (const [k, v] of Object.entries(parts)) expect(read[/** @type {keyof typeof read} */ (k)], `${name}: ${k}`).toEqual(v);
    expect(read.later).toEqual(later);
    expect(laterMentionWords(name), `${name}: the later mention's words`).toEqual(later);
  }));

  it('a later mention never prints a particle, a number, a mark or a father\'s name', () => {
    let checked = 0;
    for (const [name] of FORMS) {
      const read = readNameParts(name);
      const banned = [read.particle, read.number, read.mark, read.reads === 'father' ? read.second : null, ...(read.mark || '').split(' ')].filter(Boolean);
      for (const w of laterMentionWords(name)) { if (banned.length) checked += 1; expect(banned, `${name}: ${w}`).not.toContain(w); } // anchored: the count after the walk shows forms with banned words were held against it
    }
    expect(checked, 'NOT VACUOUS: a banned word was held against a later mention').toBeGreaterThan(0);
  });

  it('the veiled card\'s epithet of today is a mark, not a surname (a line it cures: "Younger" was printed)', () => {
    expect(laterMentionWords('Ivan Petrov the Younger')).toEqual(['Petrov', 'Ivan']);
    expect(laterMentionWords('Anuradha Basu the Elder')).toEqual(['Basu', 'Anuradha']);
    expect(laterMentionWords('Christophoros Laskaris the Younger II')).toEqual(['Laskaris', 'Christophoros']);
    expect(readNameParts('Christophoros Laskaris the Younger II').mark).toBe('the Younger II');
    expect(secondMentions('Ivan Petrov the Younger owes Olga Petrova money, and Ivan Petrov the Younger knows it.', [
      { name: 'Ivan Petrov the Younger', gender: 'male', role: 'the clerk' }, { name: 'Olga Petrova', gender: 'female', role: 'the clerk' },
    ])).toBe('Ivan Petrov the Younger owes Olga Petrova money, and he knows it.');
    expect(secondMentions('Ivan Petrov the Younger owes Pavel Sokolov money, and Ivan Petrov the Younger knows it.', [
      { name: 'Ivan Petrov the Younger', gender: 'male', role: 'the clerk' }, { name: 'Pavel Sokolov', gender: 'male', role: 'the clerk' },
    ])).toBe('Ivan Petrov the Younger owes Pavel Sokolov money, and Petrov knows it.');
  });

  it('a later mention of a father\'s form takes the given name, and its possessive the given name\'s (N-20 point 1: a later mention\'s alone)', () => {
    const cards = [{ name: 'Symeon son of Basileios', gender: 'male', role: 'the clerk' }, { name: 'Nikon the Potter', gender: 'male', role: 'the clerk' }];
    expect(secondMentions('Symeon son of Basileios owes Nikon the Potter a debt, and Symeon son of Basileios\'s seal is on it.', cards))
      .toBe('Symeon son of Basileios owes Nikon the Potter a debt, and Symeon\'s seal is on it.');
    expect(secondMentions('Symeon son of Basileios\'s seal binds Nikon the Potter.', cards)).toBe('Symeon son of Basileios\'s seal binds Nikon the Potter.');
  });
});

/** every row's declared given names of more than one word (rule 3 of the reader) */
const DECLARED_TWO_WORDS = Object.values(NAME_PART_DECLARATIONS).flatMap((d) => [...(d.compoundGiven || [])]);

describe('a given name of two words is read whole in a later mention (the nineteenth chair\'s N-138 point 4 (b))', () => {
  it('a born person whose given name is two words and whose second part has no particle: the later mention prints the given name whole, never its first word alone', () => {
    const born = [];
    for (let i = 0; i < 3000 && born.length < 40; i += 1) {
      const gender = i % 2 ? 'female' : 'male';
      const { name } = makeName({ culture: 'celtic', gender, given: 'Cormac', second: 'Today', value: ((i * 7919) % 10007) / 10007, id: `npc_${i}`, tier: 'city', title: ['the potter', 'the guild master', 'the smith'][i % 3] });
      const parts = readNameParts(name);
      // RE-AIMED (NAMES 4): an epithet in Irish stands with no particle and reads as a byname (`reads`), so the premise names the kindred's second part alone (was: no particle)
      if (/\s/.test(parts.given) && parts.second && !parts.particle && !parts.reads) born.push({ name, given: parts.given, family: parts.second.split(' ').at(-1) });
    }
    expect(born.length).toBeGreaterThan(10);
    for (const { name, given, family } of born) {
      expect(laterMentionWords(name), name).toEqual([family, given]);
      expect(laterMentionWords(name), name).not.toContain(given.split(' ')[0]); // anchored: the same words are found to be the family and the whole given name on the line above
    }
    const [{ name, given, family }] = born;
    const kin = `Cormac ${family}`;
    const cards = [{ name, gender: 'male', role: 'the clerk' }, { name: kin, gender: 'male', role: 'the clerk' }];
    expect(secondMentions(`${name} owes ${kin} a debt, and ${name} knows it.`, cards)).toBe(`${name} owes ${kin} a debt, and ${given} knows it.`);
  });

  it('the reader knows a given name of two words from the rows\' own pools alone: every such name a row draws is declared, and no other', () => {
    const pooled = new Set();
    for (const row of Object.values(NAME_FORM_ROWS)) for (const list of Object.values(row?.pools?.givens || {})) for (const g of list) if (/\s/.test(g)) pooled.add(g);
    for (const g of pooled) expect(DECLARED_TWO_WORDS, g).toContain(g);
    expect(pooled.size).toBeGreaterThan(0);
  });
});

describe('a name of today\'s shape reads exactly as today', () => {
  it('every culture\'s given names with every second name of its list, both sexes, and a bracket qualifier', () => {
    let read = 0;
    for (const [key, d] of Object.entries(NAMING_DATA)) {
      if (!Array.isArray(d?.surnames) || !Array.isArray(d?.maleNames) || !Array.isArray(d?.femaleNames)) continue;
      for (const given of [...d.maleNames, ...d.femaleNames]) for (const second of d.surnames) {
        const name = `${given} ${second}`;
        // NAME FORMS C 2: the Arabic-inspired row declares "ibn" a father's particle, so the list's "ibn X" reads as the father's
        // form, the given name alone (N-20 point 6 (c): never "ibn" and a father's name alone); every other name as today
        const father = key === 'arabic' && /^ibn\s/.test(second);
        // a given name that already carries a ruler's number reads the same words either way (the later words agree);
        // a declared given name of two words is read whole, today's first word re-aimed (N-138 point 4 (b), signed by the chair)
        // RE-AIMED 2026-12-22 by NAMES WIRE 4 (the owner's order, one people a town): where one East-Asian-inspired people's lists hold the two
        // words as a family name and then a given name ("Li Wei"), they read so and the whole name prints again; every other name as today
        const familyFirst = key === 'east_asian' && FAMILY_FIRST.some((f) => f.families.has(given) && f.givens.has(second));
        if (familyFirst) { expect(laterMentionWords(name), `${key}: ${name}`).toEqual([]); expect(laterMentionWords(`${name} (the miller)`)).toEqual([]); read++; continue; }
        const todays = (/** @type {string} */ n) => { const w = todaysLaterWords(n); return DECLARED_TWO_WORDS.includes(given) && w.length === 2 ? [w[0], given] : w; };
        expect(laterMentionWords(name), `${key}: ${name}`).toEqual(father ? [given] : todays(name));
        expect(laterMentionWords(`${name} (the miller)`), `${key}: ${name} (the miller)`).toEqual(father ? [given] : todays(`${name} (the miller)`));
        read++;
      }
    }
    expect(read).toBeGreaterThan(100000);
  }, 900000); // RAISED 2026-12-21 by NAMES WIRE 2 (the chair's ruling of 22:15 UTC): the lists the owner ordered grown; measured alone 426.7 s; was the default 20000
});

describe('a culture\'s rows join as data, with no change of code (N-19 point 8 (l))', () => {
  it('a particle, a plain phrase, a mark and a given name of more words, declared in a row, are read', () => {
    const table = {
      ...NAME_PART_DECLARATIONS,
      joining: {
        particles: [{ words: 'ibn', reads: /** @type {const} */ ('father') }, { words: 'wife of', reads: /** @type {const} */ ('father'), plain: true }, { words: 'from', reads: /** @type {const} */ ('place'), plain: true }],
        marks: ['the Lesser'],
        compoundGiven: ['Six Deer'],
      },
    };
    expect(readNameParts('Ahmad ibn Rushd', table)).toMatchObject({ given: 'Ahmad', particle: 'ibn', reads: 'father', second: 'Rushd', later: ['Ahmad'] });
    expect(readNameParts('Lakshmi wife of Madhava', table)).toMatchObject({ given: 'Lakshmi', particle: 'wife of', second: 'Madhava', later: ['Lakshmi'] });
    expect(readNameParts('Jai from Suryapat', table)).toMatchObject({ given: 'Jai', particle: 'from', reads: 'place', later: ['Jai'] });
    expect(readNameParts('Six Deer', table)).toMatchObject({ given: 'Six Deer', second: null, later: [] });
    expect(readNameParts('Odo Weber the Lesser', table)).toMatchObject({ given: 'Odo', second: 'Weber', mark: 'the Lesser', later: ['Weber', 'Odo'] });
    // the product's own table does not read them until a row declares them ("ibn" is declared by the Arabic-inspired row since
    // NAME FORMS C 2, so the case reads a particle no row declares)
    expect(readNameParts('Lakshmi wife of Madhava')).toMatchObject({ particle: null, second: 'wife of Madhava', later: ['Madhava', 'Lakshmi'] });
  });
});

describe('the families guard reads no person\'s name (NF-3)', () => {
  it('a person whose name holds "the Elder" does not make the place read as naming its families', () => {
    const line = 'There is no watch. The old families keep the peace, and anyone who breaks it answers to all the neighbours at once; when the families fall out among themselves, nobody keeps it.';
    const record = {
      tier: 'village',
      npcs: [{ name: 'Ivan Petrov the Elder' }, { name: 'Olga Petrova' }],
      powerStructure: { factions: [] },
      conflicts: [{ description: 'Ivan Petrov the Elder quarrels with Olga Petrova over the mill.', parties: ['Ivan Petrov the Elder', 'Olga Petrova'] }],
    };
    expect(guardLineUnderTheLaw(line, record)).toBe(guardLineUnderTheLaw(line, { ...record, npcs: [], conflicts: [] }));
    // the control: a tension that names the families keeps the line
    const held = { ...record, conflicts: [{ description: 'The old families quarrel over the mill.' }] };
    expect(guardLineUnderTheLaw(line, held)).toBe(line);
  });
});
