/**
 * governmentPerson.test.js: a government named for a person takes a person's words. The one reading agrees with the grid name by name, and
 * every seam that turns a banked line's "it" is still in the banks, in a line that names the seat.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { CRISIS_GOVERNMENTS, GOVERNMENT_BOXES } from '../../../src/data/governmentGrid.js';
import { governmentPersonOf } from '../../../src/data/people/governmentPerson.js';
import { fillAgreement, powerVerb } from '../../../src/data/people/powerSentenceName.js';
import { RULER_SEAMS, seamSaid, withRulerPronouns } from '../../../src/domain/display/stateProse/rulerPronouns.js';

describe('a government named for a person', () => {
  test('is every box with two forms, but the one that names an authority; nothing else', () => {
    for (const b of GOVERNMENT_BOXES) {
      const person = !!b.femaleName && !b.name.endsWith("'s Authority");
      expect(governmentPersonOf(b.name)?.its ?? null, b.name).toBe(person ? 'his' : null);
      if (b.femaleName) expect(governmentPersonOf(b.femaleName)?.its ?? null, b.femaleName).toBe(person ? 'her' : null);
    }
    for (const c of CRISIS_GOVERNMENTS) expect(governmentPersonOf(c.name), c.name).toBe(null);
  });

  test('takes "she", "her" and "herself" where another takes "it", "its" and "itself"; every other name is as it was', () => {
    expect([powerVerb('Warrior Queen', 'it', 'they'), powerVerb('Warrior Queen', 'it', 'them'), powerVerb('the Priest King', 'its', 'their'), powerVerb('Priest King', 'is itself', 'are themselves'), powerVerb('Priest King', 'wants', 'want')])
      .toEqual(['she', 'her', 'his', 'is himself', 'wants']);
    expect(fillAgreement('they expect little of {gov|it|them}', { gov: 'High Priestess' })).toBe('they expect little of her');
    expect([powerVerb('Elder Council', 'it', 'they'), powerVerb('Merchants', 'its', 'their')]).toEqual(['it', 'their']);
  });

  test('each seam stands in a banked line that names the seat, and turns there', () => {
    const banks = ['power', 'general'].map((k) => readFileSync(new URL(`../../../src/data/dossierStateProse/${k}.generated.js`, import.meta.url), 'utf8')).join('\n').split('\n').filter((l) => /\{(seat|governing)\}/.test(l));
    for (const seam of RULER_SEAMS) {
      const line = banks.find((l) => l.includes(seamSaid(seam, { it: 'it', them: 'it', its: 'its' })));
      expect(line, seam).toBeTruthy();
      expect(withRulerPronouns({ text: line }, 'Warrior Queen')?.text).toContain(seamSaid(seam, { it: 'she', them: 'her', its: 'her' }));
      expect(withRulerPronouns({ text: line }, 'Town Council')?.text).toBe(line);
    }
  });
});
