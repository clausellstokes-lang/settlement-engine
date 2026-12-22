/**
 * THE FAMILY OF A NAME, READ THROUGH THE ONE READER OF A NAME'S PARTS (NAME FORMS BUILD 6, unit 3's cure; the nineteenth
 * chair's ruling of 2026-12-14, 07:27 UTC). `voices/roots.js :: familyNameOf` cut the string at its last word, so a mark
 * ("the Younger"), a ruler's number ("III") or a stranger's place or byname read as a family, and strangers drew one root
 * and spoke of one another as family. WHAT A FAMILY IS: the qualifier, the mark and the number set aside; a house's form
 * gives its second part; a second part with no particle gives its last word, as today; a second part opened by a particle
 * of a place or of a byname is no family; a father's form gives its second part; one name alone and a description have
 * none. On made names.
 */
import { describe, expect, it } from 'vitest';
import { familyNameOf } from '../../../src/domain/voices/roots.js';

describe('familyNameOf reads a name through its parts', () => {
  it('a mark and a ruler\'s number are no family, and strangers of one mark are not kin', () => {
    expect(familyNameOf('Joachim Wulfram the Younger')).toBe('Wulfram');
    expect(familyNameOf('Benedikt Fischer the Elder')).toBe('Fischer');
    expect(familyNameOf('Konrad III')).toBe('');
    expect(familyNameOf('Oda the Younger')).toBe('');
    expect(familyNameOf('Yolanda Koch the Younger')).not.toBe(familyNameOf('Joachim Wulfram the Younger'));
  });

  it('a second part opened by a place\'s or a byname\'s particle is no family', () => {
    expect(familyNameOf('Hans of Breitenthal')).toBe('');
    expect(familyNameOf('Erik the Red')).toBe('');
    expect(familyNameOf('Hans of Breitenthal')).toBe(familyNameOf('Uta of Breitenthal'));
    expect(familyNameOf('Uta of Breitenthal')).toBe('');
  });

  it('one name alone and a description have none; a house\'s form and a father\'s form give their second part', () => {
    expect(familyNameOf('Otto')).toBe('');
    expect(familyNameOf('The Old Miller')).toBe('');
    expect(familyNameOf('Gregor von Hartburg')).toBe('Hartburg');
    expect(familyNameOf('Niall mac Cormac')).toBe('Cormac');
  });

  it('today\'s shape reads as before: the last word, a bracket set aside', () => {
    expect(familyNameOf('Gregor Weber')).toBe('Weber');
    expect(familyNameOf('Gregor Weber (the miller)')).toBe('Weber');
    expect(familyNameOf('Ghalia al-Jabbar')).toBe('al-Jabbar');
    expect(familyNameOf('')).toBe('');
  });
});
