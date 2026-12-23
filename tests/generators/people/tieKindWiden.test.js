/**
 * tieKindWiden.test.js: THE NEW KINDS OF TIE (TIES 2; the owner's order of 2026-12-21, "Update and expand ties and
 * quarrels"; the sheet docs/chair/2026-12-21/twenty-fifth/ties/NEW-LINES.md, parts A and B).
 *
 * A rolled kind may WIDEN into a new kind whose FACT holds of the two people; the choice among them is keyed (the
 * seed, the two people, the word "kind"), never drawn. A new kind is never dealt to a pair its fact does not hold
 * of, and the card its lines name first is the one its row of the sheet names.
 */
import { describe, expect, it } from 'vitest';
import { createPRNG } from '../../../src/kernel/prng.js';
import { REVERSED_TIE, STRESS_ECONOMIC_EFFECTS } from '../../../src/data/npcData.js';
import { TIE_WIDENS, WIDENED_TIE_LINES } from '../../../src/data/people/widenedTieLines.js';
import { WIDENED_TIE_FACTS, widenedTie } from '../../../src/generators/npc/tieWiden.js';
import { createTieProseDraw } from '../../../src/generators/power/relationshipArchetypes.js';
import { drawTies, RELATIONSHIP_STRENGTHS } from '../../../src/generators/people/ties.js';
import { everyRow } from '../../helpers/everyRow.js';

const S = /** @type {Record<string, any>} */ (STRESS_ECONOMIC_EFFECTS);
const card = (/** @type {string} */ id, /** @type {Record<string, any>} */ over = {}) => ({
  id, name: `Card ${id}`, role: 'the card', category: 'other', power: 5, personality: { dominant: 'stoic', flaw: null, modifier: 'plain' },
  physical: { age: 'late thirties' }, memberships: [], ...over,
});
/** Each new kind: a pair its fact holds of (the first is the one its lines name first) and a pair it does not. */
const PAIRS = /** @type {Record<string, { holds: [any, any], not: [any, any], directed?: boolean }>} */ ({
  patron_favour: { holds: [card('great', { power: 9 }), card('small', { power: 2 })], not: [card('a', { power: 6 }), card('b', { power: 4 })] },
  elder_counsel: { holds: [card('old', { physical: { age: 'mid-sixties' } }), card('young', { physical: { age: 'mid-twenties' } })], not: [card('a', { physical: { age: 'late thirties' } }), card('b', { physical: { age: 'mid-forties' } })] },
  shared_calling: { holds: [card('smith', { category: 'economy' }), card('weaver', { category: 'economy' })], not: [card('a', { category: 'economy' }), card('b', { category: 'military' })] },
  shared_allegiance: { holds: [card('one', { memberships: [{ power: 'The Guilds', rank: 2 }] }), card('two', { memberships: [{ power: 'The Guilds', rank: 5 }] })], not: [card('a', { memberships: [{ power: 'The Guilds', rank: 2, veiled: true }] }), card('b', { memberships: [{ power: 'The Guilds', rank: 3 }] })] },
  precedence_rivals: { holds: [card('higher', { memberships: [{ power: 'The Guilds', rank: 1 }] }), card('lower', { memberships: [{ power: 'The Guilds', rank: 2 }] })], not: [card('a', { memberships: [{ power: 'The Guilds', rank: 1 }] }), card('b', { memberships: [{ power: 'The Guilds', rank: 3 }] })] },
  long_acquaintance: { holds: [card('one', { physical: { age: 'late thirties' } }), card('two', { physical: { age: 'late thirties' } })], not: [card('a', { physical: { age: 'mid-twenties' } }), card('b', { physical: { age: 'mid-forties' } })] },
  conscience_counsel: { holds: [card('priest', { category: 'religious' }), card('smith', { category: 'economy' })], not: [card('a', { category: 'religious' }), card('b', { category: 'religious' })] },
  money_on_account: { directed: true, holds: [card('debtor', { category: 'other' }), card('creditor', { category: 'economy' })], not: [card('a', { category: 'other' }), card('b', { category: 'economy', secret: { what: 'Owes a great deal to a moneylender in the city.', stakes: 'The shop.' } })] },
  secret_between: { holds: [card('knows', {}), card('held', { secret: { what: 'Keeps a second household in another town.', stakes: 'A marriage.' } })], not: [card('a', {}), card('b', {})] },
});

describe('the new kinds of tie', () => {
  it('every new kind stands in the store with eight pairs of lines, a standing type word and a fact', () => {
    for (const [key, row] of Object.entries(WIDENED_TIE_LINES)) {
      expect(S[key]?.label, key).toBe(row.label);
      expect(Object.keys(RELATIONSHIP_STRENGTHS), key).toContain(S[key].type);
      expect([S[key].desc.size, S[key].tension.size], key).toEqual([8, 8]);
      expect(typeof WIDENED_TIE_FACTS[key]?.holds, key).toBe('function');
      expect(Object.keys(PAIRS), `${key}: a pair in this test`).toContain(key);
    }
    for (const [rolled, into] of Object.entries(TIE_WIDENS)) {
      expect(S[rolled], rolled).toBeTruthy();
      for (const key of into) expect(Object.keys(WIDENED_TIE_LINES), `${rolled} widens into ${key}`).toContain(key);
    }
  });

  it('%s: dealt where its fact holds, beside the rolled kind, and never where it does not', () => everyRow(Object.keys(PAIRS).length ? Object.keys(PAIRS) : ['(no new kind yet)'], (key) => {
    if (!PAIRS[key]) return;
    const { holds, not } = PAIRS[key];
    const rolledKeys = Object.keys(TIE_WIDENS).filter((k) => TIE_WIDENS[/** @type {keyof typeof TIE_WIDENS} */ (k)].includes(key));
    expect(rolledKeys.length, `${key}: some rolled kind widens into it`).toBeGreaterThan(0);
    expect(WIDENED_TIE_FACTS[key].holds(holds[0], holds[1])).toBe(true);
    if (PAIRS[key].directed) expect(WIDENED_TIE_FACTS[key].holds(holds[1], holds[0]), 'a directed fact').toBe(false);
    for (const rolledKey of rolledKeys) {
      const dealt = new Set(); const refused = new Set();
      for (let i = 0; i < 200; i += 1) {
        dealt.add(widenedTie(S[rolledKey], holds[0], holds[1], `widen-${i}`));
        dealt.add(widenedTie(S[rolledKey], holds[1], holds[0], `widen-${i}`));
        refused.add(widenedTie(S[rolledKey], not[0], not[1], `widen-${i}`));
        refused.add(widenedTie(S[rolledKey], not[1], not[0], `widen-${i}`));
      }
      expect(dealt.has(S[key]), `${rolledKey} widens into ${key}`).toBe(true);
      expect(dealt.has(S[rolledKey]), `${rolledKey} still stands`).toBe(true);
      expect(refused.has(S[key]), `${key} without its fact`).toBe(false);
    }
    expect(widenedTie(S[rolledKeys[0]], holds[0], holds[1], 'same')).toBe(widenedTie(S[rolledKeys[0]], holds[0], holds[1], 'same'));
  }));

  it('%s: its lines name first the card its row names, whichever way the tie was drawn', () => everyRow(Object.keys(PAIRS).length ? Object.keys(PAIRS) : ['(no new kind yet)'], (key) => {
    if (!PAIRS[key] || !WIDENED_TIE_FACTS[key].leads) return;
    const [first, second] = PAIRS[key].holds; // a kind written as drawn
    const drawn = createTieProseDraw()(S[key], first, second);
    const exchanged = createTieProseDraw()(S[key], second, first);
    expect(drawn.proseVariant, 'as drawn').toBeLessThan(REVERSED_TIE);
    expect(exchanged.proseVariant, 'exchanged').toBeGreaterThanOrEqual(REVERSED_TIE);
    expect(exchanged.description).toBe(S[key].desc(first, second, exchanged.proseVariant - REVERSED_TIE));
  }));

  it('a kind that does not widen stands as rolled', () => {
    const [a, b] = [card('great', { power: 9 }), card('small', { power: 2 })];
    for (const key of ['family_complication', 'bitter_history', 'gov_mil_friction']) expect(widenedTie(S[key], a, b, 'x')).toBe(S[key]);
  });

  it('in a drawn town a new kind joins only two cards its fact holds of', () => {
    const byLabel = new Map(Object.entries(WIDENED_TIE_LINES).map(([key, row]) => [row.label, key]));
    const seen = new Set();
    for (let i = 0; i < 40; i += 1) {
      const cast = Array.from({ length: 16 }, (_, n) => card(`c${n}`, { name: `Card ${String.fromCharCode(65 + n)}`, power: n % 2 ? 9 : 1 }));
      for (const t of drawTies(cast, { config: {}, institutions: [], tier: 'town', government: null }, createPRNG(`widen-town-${i}`))) {
        const key = byLabel.get(t.typeName);
        if (!key) continue;
        seen.add(key);
        const from = cast.find((c) => c.id === t.from); const to = cast.find((c) => c.id === t.to);
        expect(WIDENED_TIE_FACTS[key].holds(from, to) || (!PAIRS[key].directed && WIDENED_TIE_FACTS[key].holds(to, from)), `${t.id} of widen-town-${i}`).toBe(true);
        expect(t.archetypeKey).toBe(key);
      }
    }
    if (Object.hasOwn(WIDENED_TIE_LINES, 'patron_favour')) expect([...seen], 'the towns deal a new kind').toContain('patron_favour');
  });
});
