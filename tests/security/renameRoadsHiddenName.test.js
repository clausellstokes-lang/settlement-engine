/**
 * tests/security/renameRoadsHiddenName.test.js: EVERY ROAD THAT NAMES A POWER REFUSES A HIDDEN POWER'S NAME ALIKE.
 * What is guaranteed, by label:
 *   W1  the one reading every rename's place asks refuses a name that reads as the name of another power the town keeps
 *       hidden, in every form, as the name of a power: the same refusal, the same words, whatever form was typed.
 *   W2  the reading asked of the store's state refuses alike.
 *   W3  the store's own rename writes nothing and answers with that refusal.
 *   W4  the library's rename of a saved town gives the save back unmoved.
 *   W5  a hidden power may itself be renamed, and a name that only shares a word is not refused by this rule.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import { powerNameHeldBy, powerNameHeldInState, powerNameHeldSentence } from '../../src/domain/powerNameHeld.js';
import { withFactionRenamed } from '../../src/components/settlements/helpers.js';
import { useStore } from '../../src/store/index.js';

const TOWN = (hidden) => ({
  name: 'Orderby', tier: 'village', population: 300,
  institutions: [{ name: 'Granary', category: 'Economy' }],
  npcs: [],
  powerStructure: { factions: [
    { faction: 'Merchant Council', category: 'merchant', power: 60 },
    { faction: 'Town Council', category: 'government', power: 40, isGoverning: true },
    { faction: hidden, category: 'other', power: 15, hidden: true },
  ] },
});
/** The forms that read as a name. @param {string} name the name without an article */
const formsOf = (name) => [
  name, `The ${name}`, `the ${name}`, `THE ${name.toUpperCase()}`, name.toUpperCase(), name.toLowerCase(),
  `  ${name}  `, `  The ${name} `, name.replace(' ', '  '), name.replaceAll(' ', '_'), `The ${name.replaceAll(' ', '_')}`,
  name.toUpperCase().replaceAll('I', '\u0130'),
];
const HIDDEN = ['Quiet Hand', 'The Quiet Hand', 'quiet_hand'];
const each = (run) => { for (const hidden of HIDDEN) for (const form of formsOf('Quiet Hand')) run(hidden, form, `${hidden} / ${JSON.stringify(form)}`); };

describe('every road that names a power refuses a hidden power\'s name alike', () => {
  it('W1 the one reading refuses every form as the name of a power, in the same words', () => {
    each((hidden, form, at) => {
      const held = powerNameHeldBy(TOWN(hidden), 'Merchant Council', form, null);
      expect(held?.kind, at).toBe('power');
      expect(powerNameHeldSentence(held), at).toMatch(/^Another power here is already called /);
    });
  });

  it('W2 the reading asked of the store\'s state refuses alike', () => {
    each((hidden, form, at) => {
      expect(powerNameHeldInState({ settlement: TOWN(hidden), savedSettlements: [], activeSaveId: null }, 'Merchant Council', form)?.kind, at).toBe('power');
    });
  });

  describe('the store', () => {
    beforeEach(() => { useStore.setState({ settlement: null, activeSaveId: null }); });
    afterEach(() => { useStore.setState({ settlement: null }); });
    it('W3 the store\'s own rename writes nothing and answers with that refusal', async () => {
      for (const hidden of HIDDEN) {
        for (const form of formsOf('Quiet Hand')) {
          useStore.setState({ settlement: TOWN(hidden), activeSaveId: null });
          const answer = await useStore.getState().renameFaction(0, form);
          const at = `${hidden} / ${JSON.stringify(form)}`;
          expect(answer?.refused?.kind, at).toBe('power');
          expect(useStore.getState().settlement.powerStructure.factions.map((f) => f.faction), at).toEqual(['Merchant Council', 'Town Council', hidden]);
        }
      }
    });
  });

  it('W4 the library\'s rename of a saved town gives the save back unmoved', () => {
    each((hidden, form, at) => {
      const save = { id: 's1', name: 'Orderby', settlement: TOWN(hidden) };
      expect(withFactionRenamed(save, true, 'Orderby', 'Merchant Council', form.trim()), at).toBe(save);
    });
  });

  it('W5 a hidden power may itself be renamed; a name that only shares a word is not refused by this rule', () => {
    expect(powerNameHeldBy(TOWN('Quiet Hand'), 'Quiet Hand', 'Zq Bloc', null)).toBeNull();
    expect(powerNameHeldBy(TOWN('Quiet Hand'), 'Merchant Council', 'Zq Handlers Bloc', null)).toBeNull();
  });
});
