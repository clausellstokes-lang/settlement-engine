/**
 * TRAIT CHOICES, the door: SEVERAL TEMPERAMENTS AND SEVERAL FLAWS ON ONE PERSON (`townEdit/personAttribute.js`; the owner's words of 2026-12-25). A
 * line is written whole; nothing contrary to a word that stands is offered, either way; what a maker types stands; the other line is never touched;
 * and a second word moves nothing that still fits.
 */
import { beforeAll, describe, expect, test } from 'vitest';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { personAttributeOptions } = await import('../../../src/domain/townEdit/personAttribute.js');
const { TYPED_BOUNDS } = await import('../../../src/domain/townEdit/typedWords.js');
const { traitLine, traitWords } = await import('../../../src/data/people/traitWords.js');
const { contraryToAny } = await import('../../../src/data/people/contraryTraits.js');
const { DEALING_TRAIT_FAMILY, NPC_DEALING_BY_TRAIT, NPC_PERSONALITY_TRAITS } = await import('../../../src/data/npcData.js');
const { PERSONALITY_CLUSTER_OF } = await import('../../../src/data/people/goalFamilies.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');

/** @type {any} */
let s;
beforeAll(() => { s = forgeTowns()[5].settlement; }, 120_000);

/** The settlement with one person's lines, and whatever else of the card, as given. @param {any} card @param {any} personality @param {any} [more] */
const withLines = (card, personality, more = {}) => ({ ...s, npcs: s.npcs.map((/** @type {any} */ p) => (p === card ? { ...p, ...more, personality: { ...p.personality, ...personality } } : p)) });
/** @param {any} town @param {unknown} id @param {'temperament' | 'flaw'} part @param {string} typed */
const write = (town, id, part, typed) => {
  const out = applyTownChange(frozenSave(town), { kind: 'set-person-attribute', id, attribute: 'temperament', part, typed });
  expect(out.ok, out.code).toBe(true);
  expect(unlistedDifferences(town, out.town.settlement, out.delta)).toEqual([]);
  return { ...out, card: out.town.settlement.npcs.find((/** @type {any} */ p) => p.id === id) };
};
/** @param {any} town @param {unknown} id @param {'temperament' | 'flaw'} part */
const offered = (town, id, part) => /** @type {any} */ (personAttributeOptions(town, id, 'temperament', { part }));
/** Anybody whose card has its category. */
const plainOne = () => s.npcs.find((/** @type {any} */ p) => p.id != null && p.category);

describe('several temperaments and several flaws on one person', () => {
  test('a line is one string, its words in the order written, a comma and a space between, the maker\'s own among them, each as it was written', () => {
    const { id } = plainOne();
    const out = write(s, id, 'temperament', '  Pious ,honest,, stubborn  as a mule ,');
    expect(out.card.personality.dominant).toBe('Pious, honest, stubborn as a mule');
    expect(out.delta[0]).toEqual({ op: 'change', thing: { kind: 'person', id }, field: 'personality', cause: 'attribute_typed' });
    expect(write(s, id, 'temperament', 'pious, honest').delta[0].cause).toBe('attribute_set');
    expect(offered(out.town.settlement, id, 'temperament').chosen).toEqual(['pious', 'honest']);
    expect('dominant' in write(out.town.settlement, id, 'temperament', ' , ').card.personality).toBe(false);
    expect(traitLine('honest')).toBe('honest');
  });

  test('nothing contrary to any word of either line is offered, both ways, nor a word that stands', () => {
    const card = plainOne();
    const { positive, negative } = NPC_PERSONALITY_TRAITS;
    const lines = [['honest, compassionate', 'vain'], ['wise', 'cowardly, ruthless'], ['stubborn as a mule, diplomatic', 'greedy, wrathful, bitter'], ['', 'paranoid'], ['compassionate', 'ruthless']];
    for (const [dominant, flaw] of lines) {
      const town = withLines(card, { dominant, flaw }, { secret: null });
      const all = [...traitWords(dominant), ...traitWords(flaw)];
      expect(offered(town, card.id, 'flaw').options).toEqual(negative.filter((w) => !all.includes(w) && !contraryToAny(w, all)));
      expect(offered(town, card.id, 'temperament').options).toEqual(positive.filter((w) => !all.includes(w) && !contraryToAny(w, all)));
      expect(offered(town, card.id, 'flaw').options.length).toBeGreaterThan(5);
    }
  });

  test('a flaw never moves the temperament, even one its maker typed against it, and the other way round', () => {
    const card = plainOne();
    const brave = withLines(card, { dominant: 'brave, honest', flaw: null });
    const both = write(brave, card.id, 'flaw', 'cowardly, corrupt');
    expect(both.card.personality).toMatchObject({ dominant: 'brave, honest', flaw: 'cowardly, corrupt' });
    expect(write(both.town.settlement, card.id, 'temperament', 'brave, honest, incorruptible').card.personality.flaw).toBe('cowardly, corrupt');
  });

  test('how they deal is said anew only when what stands fits none of the chosen words any more, the flaw\'s first word before the temperament\'s', () => {
    const says = (/** @type {string} */ word) => /** @type {any} */ (NPC_DEALING_BY_TRAIT).welcoming[/** @type {any} */ (DEALING_TRAIT_FAMILY)[word]];
    const card = plainOne();
    const lone = { ...s, npcs: [{ ...card, institution: undefined, role: 'keeper of the gate', title: undefined, category: 'military', secret: null, goal: undefined,
      personality: { ...card.personality, dominant: 'honest', flaw: null }, presentation: { impression: 'Relaxed and sure of themselves, and not careless with it.', disposition: 'welcoming', behaviour: says('honest') } }] };
    const greedy = write(lone, card.id, 'flaw', 'greedy, vain');
    expect(greedy.card.presentation.behaviour, 'it still fits "honest"').toBe(says('honest'));
    const without = write(greedy.town.settlement, card.id, 'temperament', '');
    expect(without.card.presentation.behaviour, 'the flaw\'s first').toBe(says('greedy'));
    expect(without.delta.map((/** @type {any} */ l) => l.cause)).toEqual(['attribute_typed', 'temperament_dealing_redealt']);
    expect(write(without.town.settlement, card.id, 'flaw', 'vain, greedy').card.presentation.behaviour, 'it still fits "greedy"').toBe(says('greedy'));
    expect(write(without.town.settlement, card.id, 'flaw', 'stubborn as a mule, vain').card.presentation.behaviour).toBe(says('vain'));
    expect(write(without.town.settlement, card.id, 'flaw', 'stubborn as a mule').card.presentation.behaviour, 'no chosen word speaks of it: it stands').toBe(says('greedy'));
    const own = { ...lone, npcs: [{ ...lone.npcs[0], presentation: { ...lone.npcs[0].presentation, behaviour: 'Laughs too loudly' } }] };
    expect(write(own, card.id, 'temperament', 'patient').card.presentation.behaviour, 'the maker\'s own words stand').toBe('Laughs too loudly');
  });

  test('a want of the personality moves only when it fits none of the chosen words any more', () => {
    const wants = s.npcs.filter((/** @type {any} */ p) => p.goal?.intent?.short?.family === 'PERSONALITY');
    expect(wants.length, 'NOT VACUOUS').toBeGreaterThan(0);
    const wordsOf = (/** @type {string} */ kind, /** @type {readonly string[]} */ pool, yes = true) => pool.filter((w) => (/** @type {any} */ (PERSONALITY_CLUSTER_OF)[w] === kind) === yes);
    let anew = 0;
    for (const card of wants) {
      const kind = card.goal.intent.short.kind;
      const [fits] = [...wordsOf(kind, NPC_PERSONALITY_TRAITS.negative), ...wordsOf(kind, NPC_PERSONALITY_TRAITS.positive)];
      if (!fits) continue;
      const part = NPC_PERSONALITY_TRAITS.negative.includes(fits) ? 'flaw' : 'dominant';
      const other = wordsOf(kind, part === 'flaw' ? NPC_PERSONALITY_TRAITS.negative : NPC_PERSONALITY_TRAITS.positive, false)[0];
      const town = withLines(card, { dominant: null, flaw: null, [part]: fits });
      const beside = write(town, card.id, part === 'flaw' ? 'flaw' : 'temperament', `${other}, ${fits}`);
      expect(beside.card.goal).toEqual(card.goal);
      expect(beside.card.stressNote).toBe(card.stressNote);
      const gone = write(beside.town.settlement, card.id, part === 'flaw' ? 'flaw' : 'temperament', other);
      if (gone.delta.some((/** @type {any} */ l) => l.cause === 'temperament_goal_redealt')) { anew += 1; expect(gone.card.goal.short).not.toBe(card.goal.short); }
      else expect(gone.left.some((/** @type {any} */ l) => l.cause === 'goal_unfit')).toBe(true);
    }
    expect(anew).toBeGreaterThan(0);
  });

  test('the line holds eight of the longest words, no word is cut, and one that finds no room is not offered', () => {
    const card = plainOne();
    for (const part of /** @type {const} */ (['temperament', 'flaw'])) {
      const pool = [...(part === 'flaw' ? NPC_PERSONALITY_TRAITS.negative : NPC_PERSONALITY_TRAITS.positive)].sort((a, b) => b.length - a.length);
      const eight = pool.slice(0, 8).join(', ');
      expect(eight.length).toBeLessThanOrEqual(TYPED_BOUNDS[part]);
      const full = write(s, card.id, part, eight);
      expect(full.card.personality[part === 'flaw' ? 'flaw' : 'dominant']).toBe(eight);
      for (const word of offered(full.town.settlement, card.id, part).options) expect(`${eight}, ${word}`.length).toBeLessThanOrEqual(TYPED_BOUNDS[part]);
      // written without spaces to the very end of the room, it is laid with them and can be written again
      const tight = Array.from({ length: 60 }, () => 'a').join(',');
      expect(write(write(s, card.id, part, tight).town.settlement, card.id, part, tight.replaceAll(',', ', ')).ok).toBe(true);
    }
  });
});
