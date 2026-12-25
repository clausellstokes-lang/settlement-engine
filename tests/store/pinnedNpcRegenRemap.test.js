/**
 * pinnedNpcRegenRemap.test.js — the PIN half of the roster-reroll id remap.
 *
 * NPC ids are POSITIONAL (`npc_N` = roster slot), so a preserved keeper does not
 * rejoin the roster — it TAKES OVER a fresh slot and inherits that slot's id. Two
 * durable maps are keyed on those ids: `state.locks.npcs` (covered by
 * tests/store/locksEngine.test.js) and the save row's `aiData.pinnedNpcs`, which
 * is the one that crosses a persistence boundary. Only the lock map was ever
 * remapped, so a DM's pin silently transferred to whichever stranger the roll put
 * in the old slot — and rode to Supabase that way.
 *
 * Driven through the STORE against the REAL pipeline, for the same reason the
 * locks lifecycle suite is: the remap runs beside the Immer `set()` that folds the
 * roster in, and the write has to reach the save row AND the network, neither of
 * which a pure-function test can observe.
 *
 * ⛔ THE SURVIVAL LEVER IS AN AUTHORED CHARACTER, NOT A LOCK (owner orders 2026-09-17,
 * "remove the other padlocks"). These arms used to keep the keeper with a stored
 * `locks.npcs` id; no stored lock is read any more, so the keeper is a user-authored
 * character, which the reroll's entity policy (rebalance) carries into the same slot
 * the lock used to (npc_6 -> npc_8 under the pinned seeds). A stored lock id rides
 * beside it in the first arm to prove the stored map is still kept true as data.
 *
 * The fixture is JSON round-tripped before use. `factions[].members[]` ARE the
 * `npcs[]` objects in memory; only serialization splits the alias, so an
 * in-memory fixture can hide a reload-only defect in exactly this lane.
 *
 * @enforced-by this test
 */
import { describe, test, expect, beforeEach, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

// The durable seam: the pin remap fires persistSaveUpdate → saves.update. Stub it
// so the assertions are about WHAT was written, not about the cloud.
vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false },
}));

// The reroll mints its seed through generateSeed() (the sanctioned wall-clock
// seam, generateSettlementPipeline.js:416), which would turn the slot-moves
// guard below into a coin flip per run. Pin the mint: under this fixed reroll
// seed, paired with the FIXTURE seed below, the npcs[10] keeper provably moves
// npc_monastery_or_friary → npc_small_hospital (it was npc_inn_multiple → npc_carriers_guild since PEOPLE-1 CAST, npc_6 → npc_8, re-probed 2026-08-01, and
// npc_7 → npc_8 on the pre-I1 tree).
vi.mock('../../src/kernel/prng.js', async (importOriginal) => ({
  ...(await importOriginal()),
  generateSeed: () => 'pins-regen-remap-fixed',
}));

import { saves } from '../../src/lib/saves.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';

const SAVE_ID = 'save.pins';
const CFG = { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' };

const stubSlice = () => ({
  auth: { user: null, tier: 'free', loading: false },
  config: { ...CFG },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true,
  isTierAllowed: () => true,
  canSave: () => true,
  maxSaves: () => 50,
  setPurchaseModalOpen: () => {},
  setActivePricingMoment: () => {},
});

function makeStore() {
  return create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
}

/** The reload boundary — the only thing that splits the npcs/members alias. */
const reloaded = (value) => JSON.parse(JSON.stringify(value));

/** The ai_data blob a pinned save actually carries (aiPersistenceEnvelope shape). */
const aiDataWith = (pinnedNpcs) => ({
  aiSettlement: null, aiDailyLife: null, narrativeMode: 'raw',
  chronicle: [{ reason: 'initial' }], pinnedNpcs, eventNarrativeSnapshots: [], dossierNotes: null,
});

/** Every durable write this run made that carried the ai_data column. */
const aiDataWrites = () => saves.update.mock.calls.filter(([, partial]) => partial?.aiData !== undefined);

/** @type {ReturnType<typeof makeStore>} */
let store;

beforeEach(() => {
  vi.clearAllMocks();
  store = makeStore();
});

describe('REGEN — a pin follows its subject through the roster reroll', () => {
  test('a pinned, authored NPC keeps its pin when the reroll moves its id', async () => {
    const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
    // FIXTURE SEED re-pinned `pins-store-regen` to `pins-store-regen-1` on 2026-08-01.
    // Wave I1 added four information-brokerage entries to the town/city catalogs and
    // assembleInstitutions draws once per candidate clearing its gates, so this town's
    // stream translated and the old seed now leaves the keeper in slot npc_4 — which
    // would make the non-vacuity guard below fail exactly as designed, because with the
    // keeper standing still every later assertion would also hold with the remap
    // deleted. Re-pinned to a seed that still MOVES the keeper (6 of the first 21 do).
    // Re-pinned `-1` to `-0` on 2026-11-04 (X-46 car 3, the institution budget; the chair's ruling
    // 6(b)): the density factor reshaped this town's roster, and `-1` now leaves the keeper in its
    // slot (the guard below fails as designed); `-0` moves it again. Re-pinned to `-20` the same
    // day, same cause (the chair's inverse calibration): -20 is the first of -0..-40 that moves it.
    // Re-pinned `-20` to `-3` on 2026-11-04 (rung-1 pins, unit 1; the composed base): composed onto
    // the window branch beneath x46-3 (x46-2's renames and the town Money changers floor, the
    // sibling lanes' generation), `-20` leaves the keeper in npc_8; of -0..-60, -3 is the first
    // that moves it (npc_6 → npc_8; also -22, -23, -24, -39, -44, -46, -48, -58).
    // Re-seated `-3`/npcs[2] to `-50`/npcs[9] on 2026-11-07 (PEOPLE-1 CAST dc655f712): ids are the houses' `npc_<slug>`,
    // stable across a reroll, so a keeper moves only when chooseSlot lands it on another house; of -0..-60 -50's innkeeper is the first
    // move off the leader's slot (npc_inn_multiple → npc_carriers_guild; also -13 at npcs[0], -53 at npcs[6]).
    // The keeper re-keyed BY IDENTITY npcs[9] -> npcs[3] on 2026-11-12 (COHERENCE-POWERS-4): the same seed and the same keeper, -50's innkeeper (npc_inn_multiple -> npc_carriers_guild, the first of -0..-60 under this mint still), moved in the roster's order by the COHERENCE-POWERS lane's deal (rule A, 23a2015d4: 9 -> 2; cure (i), 04334d6ef: 2 -> 3), measured at each commit.
    // RE-SEATED `-50`/npcs[3] to `-5`/npcs[11] on 2026-12-22 (the names by people and the powers of today re-deal the roster): under this mint -5's keeper of npc_monastery_or_friary moves to npc_almshouse, the first keeper of a house in -0..-8 that moves.
    // RE-SEATED `-5`/npcs[11] to `-0`/npcs[8] on 2026-12-23 (RUN 25; 3d53e4737e, other houses stand and the roster is dealt anew): under this mint -0's keeper of npc_monastery_or_friary moves to npc_small_hospital, the lowest of -0..-60.
    // RE-KEYED 2026-12-25: npcs[8] -> npcs[10], the same seed and the same keeper by identity; the powers' ranks moved in the join, so the roster stands in another order.
    const town = reloaded(generateSettlementPipeline(CFG, null, { seed: 'pins-store-regen-0', customContent: {} }));
    expect(town.npcs[10].id, 'premise: the keeper, by identity').toBe('npc_monastery_or_friary');
    town.npcs[10]._authored = true;
    const target = town.npcs[10];
    store.setState({
      settlement: town,
      config: town.config,
      // Stored data, not the survival ground: see the header.
      locks: { npcs: [String(target.id)] },
      activeSaveId: SAVE_ID,
      savedSettlements: [{
        id: SAVE_ID, name: town.name, settlement: town,
        aiData: aiDataWith([String(target.id)]),
      }],
    });

    await store.getState().regenSection('npcs');

    const after = store.getState();
    const survivor = after.settlement.npcs.find(n => String(n.name) === String(target.name));
    expect(survivor, 'the authored character survived the reroll').toBeTruthy();
    // NON-VACUITY GUARD: the defect only exists when the keeper inherits a
    // DIFFERENT slot id. If a future seed stops moving it, every assertion below
    // would hold with the remap deleted — so pin the move itself first.
    expect(String(survivor.id), 'the keeper must inherit a different slot id')
      .not.toBe(String(target.id));

    const row = after.savedSettlements.find(s => s.id === SAVE_ID);
    expect(row.aiData.pinnedNpcs).toEqual([String(survivor.id)]);
    // The two id-keyed maps are folded in one step and must never disagree (the stored
    // lock map is data now, and it still follows its subject).
    expect(after.locks.npcs).toEqual([String(survivor.id)]);
    // A pin is save-row state: an in-memory-only rewrite ghosts on reload.
    const writes = aiDataWrites();
    expect(writes).toHaveLength(1);
    expect(writes[0][0]).toBe(SAVE_ID);
    expect(writes[0][1].aiData.pinnedNpcs).toEqual([String(survivor.id)]);
    // Sibling durable collections ride along untouched — the remap rewrites one key.
    expect(writes[0][1].aiData.chronicle).toEqual([{ reason: 'initial' }]);
    // The report is a TRACE. In the blob it would persist, export and diff forever.
    expect(after.settlement._preservation).toBeUndefined();
  }, 90_000);

  test('an unmoved pin is left alone and writes no ai_data at all', async () => {
    // The dormancy half. With nobody authored the reroll preserves nobody, so the
    // report moves no id — and a remap that wrote anyway would burn a cloud write
    // (and a fresh outbox op) on every single reroll.
    const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
    const town = reloaded(generateSettlementPipeline(CFG, null, { seed: 'pins-store-dormant', customContent: {} }));
    store.setState({
      settlement: town,
      config: town.config,
      activeSaveId: SAVE_ID,
      savedSettlements: [{
        id: SAVE_ID, name: town.name, settlement: town,
        aiData: aiDataWith(['npc_does_not_exist']),
      }],
    });

    await store.getState().regenSection('npcs');

    const row = store.getState().savedSettlements.find(s => s.id === SAVE_ID);
    expect(row.aiData.pinnedNpcs).toEqual(['npc_does_not_exist']);
    expect(aiDataWrites()).toHaveLength(0);
    // The reroll's own settlement write still happened — this is a dormant pin
    // remap, not a dormant regenerate.
    expect(saves.update.mock.calls.some(([, p]) => p?.settlement !== undefined)).toBe(true);
  }, 90_000);

  test('a DRAFT reroll (no active save) touches no pin and does not throw', async () => {
    const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
    const town = reloaded(generateSettlementPipeline(CFG, null, { seed: 'pins-store-draft', customContent: {} }));
    town.npcs[2]._authored = true;
    const target = town.npcs[2];
    store.setState({
      settlement: town,
      config: town.config,
      activeSaveId: null,
      // A pinned row for a save that is NOT the one on screen. Pins are per-save;
      // rerolling a draft must never reach into another save's blob.
      savedSettlements: [{ id: 'save.other', aiData: aiDataWith([String(target.id)]) }],
    });

    await store.getState().regenSection('npcs');

    const other = store.getState().savedSettlements.find(s => s.id === 'save.other');
    expect(other.aiData.pinnedNpcs).toEqual([String(target.id)]);
    expect(saves.update).not.toHaveBeenCalled();
  }, 90_000);
});
