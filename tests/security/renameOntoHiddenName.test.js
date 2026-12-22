/**
 * tests/security/renameOntoHiddenName.test.js: NO POWER IS RENAMED ONTO THE NAME OF A POWER THE TOWN KEEPS HIDDEN.
 * What is guaranteed, by label:
 *   R1  the rename is refused in every form that reads as that name: the name itself, with a leading article, in any
 *       letter case, with spaces about it or doubled inside it, with '_' for a space.
 *   R2  the refusal is one the page already prints for a name another power has.
 *   R3  a name that only shares a word with the hidden name is not refused by this rule, and a hidden power may itself be
 *       renamed.
 */
import { describe, it, expect } from 'vitest';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { refusalLine } from '../../src/copy/townPages.js';

const TOWN = (hidden) => ({
  name: 'Orderby', tier: 'village', population: 300,
  institutions: [{ name: 'Granary', category: 'Economy' }],
  npcs: [],
  powerStructure: { factions: [
    { faction: 'Merchant Council', category: 'merchant', power: 60 },
    { faction: 'Town Council', category: 'government', power: 40, isGoverning: true },
    { faction: hidden, category: 'other', power: 15, hidden: true },
  ] },
});
const rename = (hidden, from, to) => applyTownChange({ id: 's1', name: 'Orderby', settlement: TOWN(hidden) }, { kind: 'rename-powers', renames: [[from, to]] });
/** The forms that read as a name. @param {string} name the name without an article */
const formsOf = (name) => [
  name, `The ${name}`, `the ${name}`, `THE ${name.toUpperCase()}`, name.toUpperCase(), name.toLowerCase(),
  `  ${name}  `, `  The ${name} `, name.replace(' ', '  '), name.replaceAll(' ', '_'), `The ${name.replaceAll(' ', '_')}`,
];

describe('no power is renamed onto the name of a power the town keeps hidden', () => {
  for (const hidden of ['Quiet Hand', 'The Quiet Hand', 'quiet_hand']) {
    it(`R1 R2 every form that reads as the hidden name is refused (${hidden})`, () => {
      for (const form of formsOf('Quiet Hand')) {
        const answer = rename(hidden, 'Merchant Council', form);
        expect(answer.ok, JSON.stringify(form)).toBe(false);
        expect(answer.code, JSON.stringify(form)).toBe('name_held_power');
      }
    });
  }

  it('R2 the refusal is one the page prints', () => {
    const answer = rename('Quiet Hand', 'Merchant Council', 'The Quiet Hand');
    expect(refusalLine(answer.code, 'Orderby')).toBe('A power in Orderby already has this name. Choose another.');
  });

  it('R3 a name that only shares a word is not refused by this rule; a hidden power may itself be renamed', () => {
    expect(rename('Quiet Hand', 'Merchant Council', 'Quiet Handlers Bloc').ok).toBe(true);
    expect(rename('Quiet Hand', 'Quiet Hand', 'Zq Bloc').ok).toBe(true);
    expect(rename('Quiet Hand', 'Quiet Hand', 'The Quiet Hand').ok).toBe(true);
  });
});
