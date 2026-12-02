/**
 * tieKeyFace127.test.js — CULTURE-TRUE 127, U3 (ii) (the thirteenth chair's rulings 127-3 and 127-8, 2026-11-30): THE TIE
 * DRAW'S KEY READS THE FACE, NEVER ITS PRINTED FORM. At the draw, a card whose name another card shares carries its title
 * as a disambiguator ("Safiya al-Tusi (the dean)"), and the cycle's base and the door's key hash that name
 * (`relationshipArchetypes.js :: createTieProseDraw`). With 127's forms the bracket prints "(the senior priestess)": read
 * raw, the hash moved, and with it the variant of every later tie of the archetype in the town (measured on C 900 + V 900:
 * 5 towns, C dp-metropolis-73, -81, -138, V dp-city-132, dp-metropolis-101; the first changed tie in each was the dean's
 * or the bishop's). The key now maps the bracketed form of one of 127's six faces back to its face, so the draw is the
 * face's; the line prints the form. Measured with the key re-pointed: 984 births move, 0 towns beyond the phrases.
 */
import { describe, expect, test } from 'vitest';
import { createTieProseDraw } from '../../src/generators/power/relationshipArchetypes.js';
import { STRESS_ECONOMIC_EFFECTS } from '../../src/data/npcData.js';

const ARCHETYPE = STRESS_ECONOMIC_EFFECTS.peer_rivalry ?? Object.values(STRESS_ECONOMIC_EFFECTS)[0];
const partner = { id: 'npc_tailor', name: 'Hasan al-Basri', gender: 'male', role: 'the tailor', title: 'the tailor', institution: { kind: 'house', key: 'Tailor', title: 'the tailor' } };
const asDean = { id: 'npc_parish_churches_10_30', name: 'Safiya al-Tusi (the dean)', gender: 'female', role: 'the dean', title: 'the dean', institution: { kind: 'house', key: 'Parish churches (10-30)', title: 'the dean' } };
const asForm = { ...asDean, name: 'Safiya al-Tusi (the senior priestess)', role: 'the senior priestess', title: 'the senior priestess' };

describe('127 U3 (ii): the tie draw keys on the face, so a face\'s form draws the face\'s variant', () => {
  test('the dean\'s card and her senior-priestess form draw the same variant, first tie and the next', () => {
    // over 24 partners (one cycle each): a key that read the printed form would move the variant for most of them
    const partners = Array.from({ length: 24 }, (_, i) => ({ ...partner, id: `npc_p${i}`, name: `Partner ${String.fromCharCode(65 + i)} al-Basri` }));
    expect(partners.map((p) => createTieProseDraw()(ARCHETYPE, asForm, p).proseVariant))
      .toEqual(partners.map((p) => createTieProseDraw()(ARCHETYPE, asDean, p).proseVariant));
    const a = createTieProseDraw(); const b = createTieProseDraw();
    const first = [a(ARCHETYPE, asDean, partner), b(ARCHETYPE, asForm, partner)];
    expect(first[1].proseVariant).toBe(first[0].proseVariant);
    // the cycle opened at the same base: the next tie of the archetype draws the same variant too
    const other = { id: 'npc_x', name: 'Lina al-Fasi', gender: 'female', role: 'the potter', title: 'the potter', institution: { kind: 'house', key: 'Potter', title: 'the potter' } };
    expect(b(ARCHETYPE, other, partner).proseVariant).toBe(a(ARCHETYPE, other, partner).proseVariant);
    // and the line prints the form, never the face
    expect(first[1].description).toContain('the senior priestess');
    expect(first[1].description).not.toContain('the dean'); // anchored: the line above reads the form in this same description
  });
});

describe('127-35: a dean born as 127-35 births her (role the face word, the name\'s bracket her printed title) keys as the face', () => {
  // RED at 156f81e18: the key mapped a bracket only where it equalled the STORED role, so "(the senior priestess)" beside the role
  // "the dean" was hashed raw and 6 towns of C + V re-drew a tie's prose (C dp-metropolis-73, -81, -138, V dp-city-132,
  // dp-metropolis-101, dp-village-91)
  const as35 = { ...asDean, name: 'Safiya al-Tusi (the senior priestess)', role: 'the dean', title: 'the senior priestess' };
  test('the same variants as the dean\'s card, first tie and the next; the line prints her printed name', () => {
    const partners = Array.from({ length: 24 }, (_, i) => ({ ...partner, id: `npc_p${i}`, name: `Partner ${String.fromCharCode(65 + i)} al-Basri` }));
    expect(partners.map((p) => createTieProseDraw()(ARCHETYPE, as35, p).proseVariant))
      .toEqual(partners.map((p) => createTieProseDraw()(ARCHETYPE, asDean, p).proseVariant));
    const a = createTieProseDraw(); const b = createTieProseDraw();
    const first = [a(ARCHETYPE, asDean, partner), b(ARCHETYPE, as35, partner)];
    expect(first[1].proseVariant).toBe(first[0].proseVariant);
    const other = { id: 'npc_x', name: 'Lina al-Fasi', gender: 'female', role: 'the potter', title: 'the potter', institution: { kind: 'house', key: 'Potter', title: 'the potter' } };
    expect(b(ARCHETYPE, other, partner).proseVariant).toBe(a(ARCHETYPE, other, partner).proseVariant);
    expect(first[1].description).toContain('the senior priestess');
  });
});
