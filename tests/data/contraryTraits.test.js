/** TRAIT CHOICES: the traits that do not go together (`data/people/contraryTraits.js`), the chair's list: every word the forge's own, and every pair births keep apart. */
import { describe, expect, test } from 'vitest';
import { CONTRARY_WITHIN_A_LINE, FLAWS_CONTRARY_TO, contraryToAny } from '../../src/data/people/contraryTraits.js';
import { FLAWS_DENIED_BY_TEMPERAMENT, NPC_PERSONALITY_TRAITS, temperamentAdmitting } from '../../src/data/npcData.js';

const { positive, negative } = NPC_PERSONALITY_TRAITS;

describe('the traits that do not go together', () => {
  test('every word is one the forge gives, a temperament or a flaw as it stands there, none twice', () => {
    for (const [temperament, flaws] of Object.entries(FLAWS_CONTRARY_TO)) {
      expect(positive).toContain(temperament);
      expect(new Set(flaws).size, temperament).toBe(flaws.length);
      for (const flaw of flaws) expect(negative, `${temperament}: ${flaw}`).toContain(flaw);
    }
    for (const pair of CONTRARY_WITHIN_A_LINE) expect([positive, negative].some((pool) => pair.every((w) => pool.includes(w))), pair.join(' and ')).toBe(true);
    // the nine with no contrary flaw, by name: a temperament added to the forge is asked about here
    expect(positive.filter((t) => !FLAWS_CONTRARY_TO[t])).toEqual(['charismatic', 'clever', 'resourceful', 'scholarly', 'pious', 'intuitive', 'perceptive', 'discerning', 'astute']);
  });

  test('births and the editor read the one table: every pair that births keep apart stands in it', () => {
    expect(FLAWS_DENIED_BY_TEMPERAMENT).toBe(FLAWS_CONTRARY_TO); // 2026-12-25: births had a shorter table of their own
    const pairs = Object.entries(FLAWS_DENIED_BY_TEMPERAMENT).flatMap(([t, flaws]) => flaws.map((f) => [t, f]));
    expect(pairs.length).toBeGreaterThan(40);
    for (const [t, f] of pairs) expect(FLAWS_CONTRARY_TO[t], `${t}: ${f}`).toContain(f);
  });

  test('no temperament of the table is given beside a flaw it denies, whichever was drawn', () => {
    for (const flaw of negative) for (const drawn of positive) expect(contraryToAny(flaw, [String(temperamentAdmitting(drawn, flaw))]), `${drawn} drawn beside ${flaw}`).toBe(false);
  });

  test('a word and its near ones are kept from the same flaws: the ten pairs of the second reading, both ways round', () => {
    const added = [['compassionate', 'vengeful'], ['compassionate', 'vindictive'], ['warm-hearted', 'vengeful'], ['warm-hearted', 'vindictive'], ['gracious', 'imperious'], ['gracious', 'domineering'],
      ['forthright', 'hypocritical'], ['candid', 'hypocritical'], ['compassionate', 'dismissive'], ['magnanimous', 'cruel']];
    for (const [t, f] of added) expect([contraryToAny(t, [f]), contraryToAny(f, [t])], `${t} and ${f}`).toEqual([true, true]);
  });

  test('it reads both ways, and "stubborn" is contrary to nothing', () => {
    expect(contraryToAny('ruthless', ['wise', 'compassionate'])).toBe(true);
    expect(contraryToAny('compassionate', ['vain', 'ruthless'])).toBe(true);
    expect(contraryToAny('reckless', ['cowardly'])).toBe(true);
    expect(contraryToAny('forthright', ['diplomatic'])).toBe(true);
    expect(contraryToAny('compassionate', [])).toBe(false);
    expect(contraryToAny('stubborn', [...positive, ...negative])).toBe(false);
    expect(contraryToAny('stubborn as a mule', [...positive, ...negative])).toBe(false);
  });
});
