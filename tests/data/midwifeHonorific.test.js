/**
 * midwifeHonorific.test.js — COHERENCE-POWERS-7 (the cold list REVIEW-W2A-3, MEDIUM #543 #569 #593 #657): AN HONORIFIC
 * NAMES NO GENDER ITS CARD DOES NOT HAVE. The midwife's pool held "Goodwife" as a plain form, so a male midwife read
 * "Connection: Goodwife Tomislav Krylov" (rw3-town-calm-1) and "Goodwife" on his card (rw3-city-infiltrated-1, Erdenebayar
 * Jadaran). The form is gendered, as the registry's other gendered forms are ({ male, female }, read by the card's
 * gender): a man is "Goodman", the word the registry already gives the eldest householder. The pool keeps its two places,
 * so every other card keeps the form its seed picks.
 *
 * Before the cure, at the lane's base 714381934: 120 towns of the census's 720 and the reviewer's 20 give a male midwife
 * "Goodwife". Every expected word a literal.
 */
import { describe, expect, it } from 'vitest';
import { FACE_HONORIFICS, honorificOfTitle } from '../../src/data/faceHonorifics.js';

// CULTURE-TRUE 127 (the chair's 127-2, D1; re-pointed by meaning): "Goodman"/"Goodwife" are English forms of address, so the
// pool's two places are now the gendered { male: "Birth-Attendant", female: "Midwife" } and the plain "Birth-Attendant" (a
// word for either sex). The law pinned is unchanged: no word that names a sex the card does not have, at either place.
describe('COHERENCE-POWERS-7 · the midwife\'s honorific reads the card\'s gender', () => {
  // POWERS-9 (re-keyed by identity, the cause: the chair's ruling, no "midwife" of a man, pf#288): the first place is
  // gendered too, a woman's "Midwife" and a man's "Goodman"
  it('the pool keeps two places: "Midwife" (a man: "Birth-Attendant"), then the plain "Birth-Attendant"', () => {
    expect(FACE_HONORIFICS['the midwife']).toHaveLength(2);
    expect(FACE_HONORIFICS['the midwife'][0]).toEqual({ male: 'Birth-Attendant', female: 'Midwife' });
    expect(FACE_HONORIFICS['the midwife'][1]).toBe('Birth-Attendant');
  });
  it('every seed gives a man "Birth-Attendant", and a woman "Midwife" or (the second place) "Birth-Attendant"', () => {
    let second = 0;
    for (let i = 0; i < 200; i += 1) {
      const seed = `npc_midwife_${i}::Midwife`;
      const man = honorificOfTitle('the midwife', 'male', seed);
      const woman = honorificOfTitle('the midwife', 'female', seed);
      expect(man).toBe('Birth-Attendant'); // POWERS-9: no "Midwife" for a man, at either place; CULTURE-TRUE 127: no "Goodman"
      if (woman === 'Midwife') continue;
      second += 1;
      expect(woman).toBe('Birth-Attendant');
    }
    expect(second, 'non-vacuity: the second form is picked').toBeGreaterThan(20);
  });
});
