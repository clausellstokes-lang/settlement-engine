/**
 * importedPhantomSeed.test.js — a phantom with no seed forges from a seed the engine mints (point 129, ruling 129-S9).
 *
 * THE BAR (the owner, 2026-12-02): no easily accessible manual way, on the website, to put a seed in and generate. A phantom
 * (an off-stage counterparty) carries its own seed, and the Forge promotes it into the settlement that seed names. The
 * account's import dropped that seed and kept the row, so phantoms that came in from a file stand in accounts without one.
 * RE-AIMED: that import went on 2026-12-25; the rows it left are here to stay, and the Forge must still mint for them.
 *
 * Substrate: LOCAL mode, the real save service over a localStorage shim, the real settlement
 * slice and its generation lane (the phantomPromotion.test.js idiom).
 */
import { describe, expect, test, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/supabase.js', () => ({
  supabase: null, isConfigured: false, setSessionPersistence: () => {},
}));
{
  const data = new Map();
  globalThis.localStorage = {
    getItem: (k) => data.get(String(k)) ?? null,
    setItem: (k, v) => { data.set(String(k), String(v)); },
    removeItem: (k) => { data.delete(String(k)); },
    clear: () => data.clear(),
  };
}

import { saves } from '../../src/lib/saves.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { mintDmId } from '../../src/domain/edit/dmLayer.js';
import { rollFrom } from '../../src/domain/edit/pools.js';
import { isPhantomSave, mintPhantom } from '../../src/domain/edit/phantoms.js';

const TOOLS = Object.freeze({ mintId: mintDmId, roll: rollFrom });
const BASE_CONFIG = Object.freeze({
  settType: 'town', culture: 'germanic', terrainOverride: 'plains',
  tradeRouteAccess: 'road', monsterThreat: 'civilized', customName: '',
});

const storeWith = () => create(immer((...a) => ({
  auth: { user: { id: 'u-1' }, tier: 'premium', loading: false },
  config: { ...BASE_CONFIG },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true,
  isTierAllowed: () => true,
  canCustomizePreGeneration: () => true,
  canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
  ...createSettlementSlice(...a),
})));

/** A phantom's row as the import left it (no seed), or as this account made it (`seeded`), and the town the Forge makes of it. */
async function forge(name, rowId, seeded = false) {
  const minted = mintPhantom(`origin-${name}`, name, 0, TOOLS);
  const { seed, ...left } = minted;
  await saves.save({ id: rowId, name, tier: 'town', settlement: seeded ? minted : left, seed: null, config: null, aiData: {}, versionHistory: [] });
  const rows = await saves.list();
  const row = rows.find((r) => String(r.id) === rowId);
  expect(isPhantomSave(row), 'anchor: the row stands as a phantom, so the Forge is offered').toBe(true);
  const store = storeWith();
  store.setState((s) => { s.savedSettlements = rows; });
  const forged = await store.getState().generateSettlement(undefined, { promote: rowId });
  expect(forged, 'anchor: the Forge forged').toBeTruthy();
  return { seed, forged };
}

describe('a phantom without a seed forges from a minted one (129-S9)', () => {
  test('the Forge mints: neither the seed that was dropped nor the word "undefined"', async () => {
    const { seed, forged } = await forge('Chosenford', 'row-chosenford');
    expect(forged._seed).toBeTruthy();
    expect([String(seed), 'undefined', 'null']).not.toContain(String(forged._seed)); // anchored: a seed stands, just above
  });

  test('two of them forge two different towns: the minted seed is not a constant', async () => {
    const a = await forge('Eastholm', 'row-eastholm');
    const b = await forge('Westholm', 'row-westholm');
    expect(a.forged._seed).not.toBe(b.forged._seed);
  });

  test('the control: a phantom that kept its seed forges from it', async () => {
    const { seed, forged } = await forge('Honestmere', 'row-honest', true);
    expect(forged._seed).toBe(String(seed));
  });
});
