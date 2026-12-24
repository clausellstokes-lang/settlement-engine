/**
 * tests/security/storeBacksLineArticle.test.js: THE STORE'S GUARD OF A HOUSE'S BACKS LINE READS A HIDDEN POWER'S NAME AS EVERY OTHER
 * ROAD THAT NAMES A POWER READS IT (RENAME 1, label S10): one fold, `domain/powerNameHidden.js :: readsAsHiddenPowerName`. A line
 * that names a power the town keeps hidden is refused with or without a leading article, in any letter case, with '_' for a
 * space, in the old form and in the pushed one; nothing is written. A line of powers that stand openly is written as before.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import { useStore } from '../../src/store/index.js';
import '../../src/domain/powerNameHidden.js'; // the Institutions page brings the reading; this file does it in the page's place

const TOWN = () => ({
  name: 'Orderby', tier: 'village', population: 300,
  institutions: [{ name: 'Granary', category: 'Economy', desc: 'Stores the grain.' }],
  powerStructure: { factions: [
    { faction: 'Merchant Council', category: 'merchant', power: 60 },
    { faction: 'The Town Council', category: 'government', power: 40, isGoverning: true },
    { faction: 'Quiet Hand', category: 'other', power: 15, hidden: true },
  ] },
});
const house = () => useStore.getState().settlement.institutions[0];
const write = (line) => useStore.getState().applyUserEditAction('institution', 0, 'backs', line);

describe('the store\'s guard of a backs line reads a hidden power\'s name as every other road does', () => {
  beforeEach(() => { useStore.setState({ settlement: TOWN(), activeSaveId: null }); });
  afterEach(() => { useStore.setState({ settlement: null }); });

  it('ANCHOR: the hidden power\'s name as written is refused', () => {
    for (const line of ['Quiet Hand', 'quiet_hand', 'Merchant Council · QUIET HAND', 'Quiet Hand +40 · Merchant Council -40']) {
      write(line);
      expect(Object.hasOwn(house(), 'backs'), line).toBe(false);
    }
  });

  it('the hidden power\'s name with a leading article is refused in each form tried: nothing is written', () => {
    for (const line of ['The Quiet Hand', 'the quiet hand', 'THE QUIET_HAND', 'Merchant Council · The Quiet Hand', 'The  Quiet Hand',
      'The Quiet Hand +40 · Merchant Council -40', 'Merchant Council -40 · the quiet_hand +40']) {
      write(line);
      expect(Object.hasOwn(house(), 'backs'), line).toBe(false);
      expect(house()._userEdits, line).toBeUndefined();
    }
  });

  it('a line of powers that stand openly is written as before, an article in a name or not', () => {
    for (const line of ['Merchant Council', 'The Town Council', 'Town Council', 'Merchant Council -40 · The Town Council +40']) {
      write(line);
      expect(house().backs, line).toBe(line);
    }
  });
});
