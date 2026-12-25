/**
 * importedPhantomSeed.test.js — an imported phantom forges from a seed the engine mints,
 * never from one a file names (point 129, ruling 129-S9).
 *
 * THE BAR (the owner, 2026-12-02): no easily accessible manual way, on the website, to put a
 * seed in and generate. A phantom (an off-stage counterparty) carries its own seed, and the
 * Forge promotes it into the settlement that seed names. Before this cure the import cleared a
 * town row's seeds but left a phantom record's own seed in place, so a seed written into a file
 * survived the import and the Forge generated from it.
 *
 * THE CURE: the import function both account imports share (`prepareSettlementEntry`) drops a
 * phantom record's seed and keeps the row (an honest export holds a DM's off-stage
 * counterparties; refusing the row would lose them). The Forge, handed a phantom with no seed,
 * mints one.
 *
 * THE NAMED COST, measured below: an honest phantom imported from the DM's own export forges a
 * DIFFERENT town than it would have before the export.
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
import { prepareSettlementEntry, ensureNormalizeLoaded } from '../../src/lib/accountImport.js';

const TOOLS = Object.freeze({ mintId: mintDmId, roll: rollFrom });
const TYPED = 'a-seed-typed-into-the-file';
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

/** Every string a JSON value holds, keys and values alike. */
function stringsOf(value, out = new Set()) {
  if (typeof value === 'string') out.add(value);
  else if (Array.isArray(value)) value.forEach((v) => stringsOf(v, out));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) { out.add(k); stringsOf(v, out); }
  }
  return out;
}

/** Import one file row through the shared import function, land it, and Forge it. */
async function importAndForge(fileRow, rowId, meta = {}) {
  const prepared = prepareSettlementEntry(fileRow, meta);
  expect(prepared.ok, 'anchor: the import admitted the row').toBe(true);
  await saves.save({ ...prepared.entry, id: rowId });
  const rows = await saves.list();
  const row = rows.find((r) => String(r.id) === rowId);
  expect(isPhantomSave(row), 'anchor: the row landed as a phantom, so the Forge is offered').toBe(true);
  const store = storeWith();
  store.setState((s) => { s.savedSettlements = rows; });
  const forged = await store.getState().generateSettlement(undefined, { promote: rowId });
  expect(forged, 'anchor: the Forge forged').toBeTruthy();
  return { prepared, forged };
}

const editedRow = (name, seed) => ({
  id: `file-${name}`, name, tier: 'town',
  settlement: { ...mintPhantom(`origin-${name}`, name, 0, TOOLS), seed },
});

describe('an imported phantom forges from a minted seed (129-S9)', () => {
  test('a seed edited into the file is dropped on import and the Forge does not generate from it', async () => {
    await ensureNormalizeLoaded();
    const fileRow = editedRow('Chosenford', TYPED);
    const { prepared, forged } = await importAndForge(fileRow, 'row-chosenford');
    expect(Object.hasOwn(prepared.entry.settlement, 'seed') && prepared.entry.settlement.seed !== undefined).toBe(false);
    expect(forged._seed).not.toBe(TYPED);
    expect(stringsOf(fileRow).has(forged._seed), 'the forged seed is a value the file names').toBe(false);
    expect(forged._seed).not.toBe('undefined');
  });

  test('both callers of the import function drop it (the account surface restores the lifecycle; the reconciliation does not)', async () => {
    await ensureNormalizeLoaded();
    for (const meta of [{ restoreLifecycle: true }, { importedAt: null }]) {
      const prepared = prepareSettlementEntry(editedRow('Twofold', TYPED), meta);
      expect(prepared.ok, 'anchor: admitted').toBe(true);
      expect(prepared.entry.settlement.kind, 'anchor: still a phantom record').toBe('phantom');
      expect(prepared.entry.settlement.seed, JSON.stringify(meta)).toBeUndefined();
    }
  });

  test('two imported phantoms forge two different towns: the minted seed is not a constant', async () => {
    await ensureNormalizeLoaded();
    const a = await importAndForge(editedRow('Eastholm', TYPED), 'row-eastholm');
    const b = await importAndForge(editedRow('Westholm', TYPED), 'row-westholm');
    expect(a.forged._seed).not.toBe(b.forged._seed);
  });

  test('THE NAMED COST: an honest phantom from the DM\'s own export forges a different town than before the export', async () => {
    await ensureNormalizeLoaded();
    const honest = mintPhantom('origin-honest', 'Honestmere', 0, TOOLS);
    // Before the export: the phantom on the DM's own shelf forges from its own seed.
    await saves.save({ id: 'row-honest-home', name: 'Honestmere', tier: String(honest.traits.size), settlement: honest, seed: String(honest.seed), config: null, aiData: {}, versionHistory: [] });
    const home = storeWith();
    home.setState((s) => { s.savedSettlements = []; });
    home.setState((s) => { s.savedSettlements = JSON.parse(JSON.stringify([{ id: 'row-honest-home', name: 'Honestmere', settlement: honest }])); });
    const before = await home.getState().generateSettlement(undefined, { promote: 'row-honest-home' });
    expect(before._seed, 'anchor: before the export the Forge used the phantom\'s own seed').toBe(String(honest.seed));
    // After the export and the import: the same phantom forges from a minted seed.
    const { forged: after } = await importAndForge({ id: 'file-honest', name: 'Honestmere', tier: 'town', settlement: honest }, 'row-honest-imported');
    expect(after._seed).not.toBe(String(honest.seed));
  });
});
