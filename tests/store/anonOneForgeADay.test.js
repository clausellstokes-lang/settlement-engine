/** @vitest-environment jsdom */
/**
 * tests/store/anonOneForgeADay.test.js: THE GATE REFUSES A SIGNED-OUT VISITOR'S SECOND FORGE OF THE DAY, BY THE STORE'S OWN ACTION
 * (CURES LOOK 3, unit (27) a1 and the chair's ruling of 11:46 UTC on 2026-12-16, its condition (2) (b)): no road passes through the
 * draft's Actions here. The store's generation action (store/settlementGenerateAction.js) is called directly after the day's one
 * forge, once with no settlement on screen (the road of "Start over" then the first screen) and once with one (the road of a
 * re-forge): each returns nothing, records the day's cap as its reason, and spends nothing more. The draft's line only chooses
 * its words; the gate is the one that refuses.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { REFUSAL_REASONS } from '../../src/lib/refusalReasons.js';
import { incrementAnonFull, resetAnonGenCounter, getAnonGenCount } from '../../src/lib/anonGenCounter.js';

function anonStore(settlement = null) {
  const stub = () => ({
    auth: { user: null, tier: 'anon', loading: false },
    config: { ...DEFAULT_CONFIG },
    randomSliderMode: true, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {},
    importedNeighbour: null, campaigns: [], campaignsLoaded: true, setCampaignRegionalGraph: () => {},
    isTierAllowed: () => true, canCustomizePreGeneration: () => false, canSave: () => false, maxSaves: () => 0,
    setPurchaseModalOpen: () => {},
  });
  const store = create(immer((/** @type {any[]} */ ...a) => ({ ...stub(), ...createSettlementSlice(...a) })));
  if (settlement) store.setState((s) => { s.settlement = settlement; });
  return store;
}

beforeEach(() => { resetAnonGenCounter(); });
afterEach(() => { resetAnonGenCounter(); });

describe('one forge a day without an account: the gate refuses the second, whatever the road', () => {
  for (const [road, onScreen] of [['"Start over" then the first screen (no settlement on screen)', null],
    ['a re-forge (a settlement on screen)', { name: 'Lyssoka', tier: 'town' }]]) {
    test(road, async () => {
      incrementAnonFull(); // the day's one forge
      const store = anonStore(onScreen);
      // anchored: the store is signed out and the day's forge is counted
      expect(store.getState().auth.tier).toBe('anon');
      expect(getAnonGenCount()).toBe(1);
      const forged = await store.getState().generateSettlement();
      expect(forged).toBeNull();
      expect(store.getState().lastRefusal?.reason).toBe(REFUSAL_REASONS.DAILY_CAP);
      expect(getAnonGenCount(), 'a refused forge spends nothing').toBe(1);
    });
  }
});
