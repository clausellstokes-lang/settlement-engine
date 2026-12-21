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
