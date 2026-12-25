/**
 * TRAIT CHOICES: a trait's line read by its words (`data/people/traitWords.js`), and every rule that looks a trait up reads every word of the line. A
 * line of one word reads as it always did.
 */
import { describe, expect, test } from 'vitest';
import { traitWords } from '../../src/data/people/traitWords.js';
import { DEALING_TRAIT_FAMILY, NPC_DEALING_BY_TRAIT, NPC_PERSONALITY_TRAITS, dealingLineFor } from '../../src/data/npcData.js';
import { TRAIT_ALIGNMENT } from '../../src/data/npcTraitWeights.js';
import { corruptibility, npcAlignmentScore, npcCorruptibleFlaw } from '../../src/domain/corruption.js';
import { corruptOfficialsOf } from '../../src/domain/facts/officialsInPay.js';
import { computeAggressiveness } from '../../src/domain/worldPulse/disposition.js';
import { npcTraitPlane } from '../../src/domain/worldPulse/clergyTraitPlane.js';
import { npcMomentumScore } from '../../src/domain/worldPulse/momentum.js';
import { oppositionOf } from '../../src/domain/worldPulse/npcGrowthKernel.js';
import { traitWordsOf } from '../../src/domain/worldPulse/npcLadderContest.js';
import { riskAppetiteOf, traitsOf } from '../../src/domain/worldPulse/npcLadderGoals.js';
import { CORRUPTIBLE_FLAWS } from '../../src/domain/corruption.js';
import { conversionFlawFactor, riskToleranceOf } from '../../src/domain/roads/state.js';
import { hasAcceptingTrait, hasRefusingTrait } from '../../src/domain/roads/thirdPartyRansom.js';
import { temperFamilyOf } from '../../src/domain/voices/personGrounds.js';
import { npcFacetOf } from '../../src/domain/npc/npcBank.js';
import { admitsSecretRow } from '../../src/generators/npc/factionLeaderSecret.js';

/** @param {string | null} dominant @param {string | null} [flaw] @param {string} [modifier] @returns {any} */
const npc = (dominant, flaw = null, modifier = '') => ({ id: 'a', name: 'A', category: 'government', personality: { dominant, flaw, modifier } });

describe('a trait line and its words', () => {
  test('one word is itself, several are split at the commas, trimmed and in lower case, and what is no line has none', () => {
    for (const word of Object.values(NPC_PERSONALITY_TRAITS).flat()) expect(traitWords(word)).toEqual([word]);
    expect(traitWords('honest, pious')).toEqual(['honest', 'pious']);
    expect(traitWords(' Honest ,pious,, stubborn as a mule, ')).toEqual(['honest', 'pious', 'stubborn as a mule']);
    expect(traitWords('')).toEqual(['']); // a reader that counts its words counts what it counted
    expect([null, undefined, 3, {}, ['honest']].map(traitWords)).toEqual([[], [], [], [], []]);
  });

  test('every reader reads each word of the line', () => {
    expect(npcCorruptibleFlaw(npc(null, 'stubborn, vain, greedy'))).toBe('vain');
    expect(npcCorruptibleFlaw(npc('greedy', 'stubborn, lazy'))).toBe(null);
    expect(corruptibility(npc(null, 'stubborn, greedy'))).toBe(1);
    const sum = (/** @type {Record<string, number>} */ table, /** @type {string[]} */ words) => Math.max(-1, Math.min(1, words.reduce((n, w) => n + (table[w] ?? 0), 0)));
    expect(npcAlignmentScore(npc('honest, pious', 'cruel, vain'))).toBeCloseTo(sum(TRAIT_ALIGNMENT, ['honest', 'pious', 'cruel', 'vain']));
    const fierce = (/** @type {any} */ person) => computeAggressiveness(/** @type {any} */ ({ id: 't', settlement: { npcs: [person] } }), /** @type {any} */ ({}));
    expect(fierce(npc('wise', 'vain, vengeful'))).toEqual(fierce({ ...npc(null), personality: ['wise', 'vain', 'vengeful'] }));
    expect(fierce(npc('wise', 'vain, vengeful'))).not.toEqual(fierce(npc('wise', 'vain')));
    expect(corruptOfficialsOf({ npcs: [npc(null, 'lazy, corrupt'), npc(null, 'lazy')] })).toEqual(['A']);
    expect(npcTraitPlane(npc('honest, compassionate', 'corrupt'))).toEqual(npcTraitPlane({ ...npc(null), personality: ['honest', 'compassionate', 'corrupt'] }));
    expect(npcMomentumScore(npc(null, 'stubborn, vengeful'), 'all')).toBe(npcMomentumScore(/** @type {any} */ ({ personality: ['stubborn', 'vengeful'] }), 'all'));
    expect(oppositionOf('cruel', npc('compassionate, merciful', null, 'proud'))).toBe(oppositionOf('cruel', /** @type {any} */ ({ personality: ['compassionate', 'merciful', 'proud'] })));
    expect(traitWordsOf(npc('honest, patient', 'vengeful, cruel', 'proud'))).toEqual(['honest', 'patient', 'vengeful', 'cruel', 'proud']);
    expect(traitsOf(npc('honest, patient', 'vengeful, cruel', 'proud'))).toEqual(['honest', 'patient', 'vengeful', 'cruel', 'proud']);
    expect(riskAppetiteOf(npc('honest, humble'))).toBe('low');
    expect(riskToleranceOf(npc('wise', 'vain, cowardly'))).toBe(riskToleranceOf(npc('wise', 'cowardly')));
    expect(conversionFlawFactor(npc('wise, principled'), CORRUPTIBLE_FLAWS)).toBe(conversionFlawFactor(npc('principled'), CORRUPTIBLE_FLAWS));
    expect(conversionFlawFactor(npc('wise', 'lazy, greedy'), CORRUPTIBLE_FLAWS)).toBe(conversionFlawFactor(npc('wise', 'greedy'), CORRUPTIBLE_FLAWS));
    expect([hasRefusingTrait(npc('wise, loyal')), hasRefusingTrait(npc('wise')), hasAcceptingTrait(npc('wise', 'lazy, greedy'), CORRUPTIBLE_FLAWS), hasAcceptingTrait(npc('wise', 'lazy'), CORRUPTIBLE_FLAWS)]).toEqual([true, false, true, false]);
    const venal = { secret: 'Takes a bribe from the carters' };
    expect([admitsSecretRow(venal, null, 'wise, principled'), admitsSecretRow(venal, null, 'principled'), admitsSecretRow(venal, null, 'wise')]).toEqual([false, false, true]);
  });

  test('where the first word that names a family decides, the flaw\'s come before the temperament\'s, in their order', () => {
    const line = (/** @type {string} */ word) => /** @type {any} */ (NPC_DEALING_BY_TRAIT).welcoming[/** @type {any} */ (DEALING_TRAIT_FAMILY)[word]];
    expect(dealingLineFor('welcoming', { flaw: 'greedy, vain', dominant: 'honest' })).toBe(line('greedy'));
    expect(dealingLineFor('welcoming', { flaw: 'stubborn as a mule, vain', dominant: 'honest' })).toBe(line('vain'));
    expect(dealingLineFor('welcoming', { flaw: null, dominant: 'wise, honest' })).toBe(line('wise'));
    expect(temperFamilyOf(npc('honest, wise', 'cruel, lazy'))).toBe(temperFamilyOf(npc(null, 'cruel')));
  });

  test('the bank\'s facet is one of its own values where the line holds one', () => {
    expect(npcFacetOf(npc('stubborn as a mule, pious, honest'), 'temperament')).toBe('pious');
    expect(npcFacetOf(npc('stubborn as a mule'), 'temperament')).toBe('stubborn as a mule');
  });
});
