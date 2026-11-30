/**
 * faceKeyMatchers127.test.js — CULTURE-TRUE 127, U3 (i) (the thirteenth chair's ruling 127-3, 2026-11-30): A MATCHER READS
 * THE FACE KEY, NEVER THE FACE'S PRINTED WORDS. A card's `role` and `title` carry its holder's FORM (data/holderTitleForms.js:
 * "the abbess" of the face "the abbot"; with 127's forms, "the overseer" of "the reeve"); its `institution.title` keeps the
 * registry face. A matcher that reads the printed words would answer differently when a form changes (measured: the six
 * forms of 127 moved 551 of 1,800 C+V towns beyond the phrases while the birth matchers read `card.role`). The birth
 * matchers now read `faceOfRole` / `faceOfTitle` (npcStructure.js relevance, crisisCast.js's role tests, rareSecrets.js's
 * blood, elder and holder tests, tieKind.js, factionRoles.js) or, in the import-free sovereign leaf, the face beside them.
 * THE PROOF IS THE CORPUS: with the forms unchanged the re-point moved 0 of 1,800 births (today's answers kept); with the
 * forms, 0 towns move beyond the phrases (docs/chair/2026-11-30/culture-titles/). These arms pin the two readers a test can
 * reach without a birth.
 */
import { describe, expect, test } from 'vitest';
import { cultureTrueFaceOfRole, faceOfRole, faceOfTitle } from '../../src/data/holderTitleForms.js';
import { crisisHolderAdmits } from '../../src/data/stressInstitutionEffects.js';
import { sovereignOf } from '../../src/domain/facts/sovereign.js';

describe('127 U3 (i): the face key', () => {
  test('faceOfTitle reads the face where the title is its holder form, else the title as it stands', () => {
    expect(faceOfTitle({ title: 'the abbess', institution: { title: 'the abbot' } })).toBe('the abbot');
    expect(faceOfTitle({ title: 'the lady', institution: { title: 'the lord' } })).toBe('the lord');
    // an office's title on a dual-hat leader, or a title that is no form of its face, stands
    expect(faceOfTitle({ title: 'the senior guild master', role: 'Mayor', institution: { title: 'the senior guild master' } })).toBe('the senior guild master');
    expect(faceOfTitle({ title: 'Captain', institution: { title: 'the abbot' } })).toBe('Captain');
    expect(faceOfTitle({ title: 'the miller' })).toBe('the miller');
    // and it agrees with faceOfRole on the same card
    const card = { role: 'the abbess', title: 'the abbess', institution: { title: 'the abbot' } };
    expect(faceOfTitle(card)).toBe(faceOfRole(card));
  });
  test('the sovereign leaf reads a card\'s face: a reeve\'s house whose card prints another word still answers "sovereign"', () => {
    const reeve = { role: 'the overseer', title: 'the overseer', institution: { kind: 'house', key: 'Village reeve', title: 'the reeve' } };
    expect(sovereignOf({ npcs: [reeve] })).toBe(true);
    // the control: a card with no sovereign word in role, title or face
    expect(sovereignOf({ npcs: [{ role: 'the miller', title: 'the miller', institution: { title: 'the miller' } }] })).toBe(false);
  });
  test('the crisis holder test keeps TODAY\'s answers: 127\'s faces only (a woman headman, "the chief", is no head word today)', () => {
    const chief = { role: 'the chief', title: 'the chief', category: 'government', institution: { kind: 'house', title: 'the headman' } };
    expect(faceOfRole(chief)).toBe('the headman'); // the older form, read by the general face key...
    expect(cultureTrueFaceOfRole(chief)).toBe('the chief'); // ...but the crisis holder test reads 127's faces only
    expect(crisisHolderAdmits({ roles: ['headman'] }, chief)).toBe(false); // today's answer (named, not built: should she be a head?)
    expect(crisisHolderAdmits({ roles: ['headman'] }, { ...chief, role: 'the headman' })).toBe(true); // the control
  });
});
