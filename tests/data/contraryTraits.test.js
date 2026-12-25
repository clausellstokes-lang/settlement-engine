/** TRAIT CHOICES: the traits that do not go together (`data/people/contraryTraits.js`), the chair's list: every word the forge's own, and every pair births keep apart. */
import { describe, expect, test } from 'vitest';
import { CONTRARY_WITHIN_A_LINE, FLAWS_CONTRARY_TO, contraryToAny } from '../../src/data/people/contraryTraits.js';
import { FLAWS_DENIED_BY_TEMPERAMENT, NPC_PERSONALITY_TRAITS, temperamentAdmitting, temperamentYieldsToSecret } from '../../src/data/npcData.js';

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

  test('every pair that births keep apart stands in it', () => {
    const pairs = Object.entries(FLAWS_DENIED_BY_TEMPERAMENT).flatMap(([t, flaws]) => flaws.map((f) => [t, f]));
    expect(pairs.length).toBeGreaterThan(40);
    for (const [t, f] of pairs) expect(FLAWS_CONTRARY_TO[t], `${t}: ${f}`).toContain(f);
  });

  test('a birth reads the same list: whatever is drawn, a temperament stands beside no flaw that is its contrary, and one that is none stands as drawn', () => {
    for (const t of positive) for (const f of negative) {
      const held = temperamentAdmitting(t, f);
      expect(contraryToAny(String(held), [f]), `${t} beside ${f}`).toBe(false);
      if (!contraryToAny(t, [f])) expect(held).toBe(t);
      const lied = temperamentYieldsToSecret({ personality: { dominant: 'honest', flaw: f }, secret: { what: 'Forged the charter' } }).personality.dominant;
      expect(contraryToAny(String(lied), [f]), `for a secret, beside ${f}`).toBe(false);
    }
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
