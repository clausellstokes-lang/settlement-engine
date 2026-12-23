/**
 * governmentPerson.test.js: a government named for a person takes a person's words. The one reading agrees with the grid name by name, and
 * every seam that turns a banked line's "it" is still in the banks, in a line that names the seat.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { CRISIS_GOVERNMENTS, GOVERNMENT_BOXES } from '../../../src/data/governmentGrid.js';
import { NAMES_A_PERSON, governmentPersonOf, personWord } from '../../../src/data/people/governmentPerson.js';
import { fillAgreement } from '../../../src/data/people/powerSentenceName.js';
import { RULER_SEAMS, seamSaid, withRulerPronouns } from '../../../src/domain/display/stateProse/rulerPronouns.js';
import { variantByVid } from '../../helpers/drawnProse.js';

describe('a government named for a person', () => {
  // where one rules, by a crown, an office or a post, but the name is a body's or an authority's
  const NOT_A_PERSON = ['Royal Authority', 'Noble Governorship', 'Priestly Guidance', 'Militia Command', 'Watch Command', 'Garrison Command', "Headman's Authority", 'Occupation Authority'];

  test('every government of the grid by which one rules is decided, a person or not; the two forms say the sex, one form takes it from the seat', () => {
    const met = new Set();
    for (const b of GOVERNMENT_BOXES) {
      const person = ['crown', 'office'].includes(b.way) && !NOT_A_PERSON.includes(b.name);
      expect(NAMES_A_PERSON[b.name] ?? null, `${b.name}: a new name of the grid is decided here`).toBe(!person ? null : b.femaleName ? 'male' : 'either');
      if (person && b.femaleName) expect(NAMES_A_PERSON[b.femaleName], b.femaleName).toBe('female');
      met.add(b.name).add(b.femaleName);
    }
    expect(Object.keys(NAMES_A_PERSON).filter((name) => !met.has(name))).toEqual([]);
    for (const c of CRISIS_GOVERNMENTS) expect(governmentPersonOf(c.name, 'female'), c.name).toBe(null);
    expect([governmentPersonOf('Warrior Queen')?.its, governmentPersonOf('Town Mayor', 'female')?.its, governmentPersonOf('Town Mayor', 'male')?.its, governmentPersonOf('Town Mayor'), governmentPersonOf('Town Council', 'male')]).toEqual(['her', 'her', 'his', null, null]);
  });

  test('takes "she", "her" and "herself" where another takes "it", "its" and "itself"; every other name is as it was', () => {
    const [her, him] = [governmentPersonOf('Warrior Queen'), governmentPersonOf('Priest King')];
    expect([personWord('it', 'they', her), personWord('it', 'them', her), personWord('its', 'their', him), personWord('is itself', 'are themselves', him), personWord('wants', 'want', him)])
      .toEqual(['she', 'her', 'his', 'is himself', 'wants']);
    expect(fillAgreement('they expect little of {gov|it|them}', { gov: 'High Priestess' }, { gov: governmentPersonOf('High Priestess') })).toBe('they expect little of her');
    expect(fillAgreement('they expect little of {gov|it|them}', { gov: 'Elder Council' }, { gov: null })).toBe('they expect little of it');
  });

  test('each seam stands in a banked line that names the seat, and turns there', () => {
    const banks = ['power', 'general'].map((k) => readFileSync(new URL(`../../../src/data/dossierStateProse/${k}.generated.js`, import.meta.url), 'utf8')).join('\n').split('\n').filter((l) => /\{(seat|governing)\}/.test(l));
    for (const seam of RULER_SEAMS) {
      const line = banks.find((l) => l.includes(seamSaid(seam, { it: 'it', them: 'it', its: 'its' })));
      expect(line, seam).toBeTruthy();
      expect(withRulerPronouns({ text: line }, { name: 'Warrior Queen', person: governmentPersonOf('Warrior Queen'), ofPerson: true })?.text).toContain(seamSaid(seam, { it: 'she', them: 'her', its: 'her' }));
      expect(withRulerPronouns({ text: line }, { name: 'Town Council', person: null, ofPerson: false })?.text).toBe(line);
    }
  });

  test('a ruler who is shown and whose sex is not known is "they", with the verb in its number', () => {
    const their = governmentPersonOf('Town Mayor', 'unsaid');
    expect([their?.its, governmentPersonOf('Warrior Queen', 'unsaid')?.its, governmentPersonOf('Town Council', 'unsaid')]).toEqual(['their', 'her', null]);
    const said = (/** @type {string} */ text) => withRulerPronouns({ text }, { name: 'Town Mayor', person: their, ofPerson: true })?.text;
    const tolerated = variantByVid({ leaf: 'power', blockId: 'DS-POW-1', poolKey: 'Tolerated', vid: 2, slots: { settlement: 'Weide', seat: 'Town Mayor' } });
    expect(tolerated.match(/\bit asks\b/g)).toHaveLength(2);
    expect(said(tolerated)).toBe(tolerated.replaceAll('it asks', 'they ask'));
    expect(said('The Town Mayor has the town on its side; what it asks for it generally gets.')).toBe('The Town Mayor has the town on its side; what they ask for they generally get.');
    for (const seam of RULER_SEAMS) {
      const line = seamSaid(seam, /** @type {any} */ (their));
      expect(line).toMatch(/\b(they|them|their)\b/i);
      expect(line).not.toMatch(/\bthey (generally )?[a-z]+s\b/); // anchored: the same line is found to speak of them, one line above
    }
  });

  test('a ruler nobody sees: the banked line speaks of the office', () => {
    const office = { name: 'office of Town Mayor', person: null, ofPerson: true };
    const banked = variantByVid({ leaf: 'power', blockId: 'DS-POW-1', poolKey: 'Tolerated', vid: 2, slots: { settlement: 'Weide', seat: 'Town Mayor' } });
    expect(banked).toContain('the Town Mayor');
    expect(withRulerPronouns({ text: banked }, office)?.text).toBe(banked.replace('the Town Mayor', 'the office of Town Mayor'));
    expect(withRulerPronouns({ text: "The Town Mayor's writ runs to the gate." }, office)?.text).toBe('The writ of the office of Town Mayor runs to the gate.');
  });
});
