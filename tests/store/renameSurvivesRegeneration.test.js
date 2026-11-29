/**
 * tests/store/renameSurvivesRegeneration.test.js — POINT 124c, unit K2-11 WIDENED (READER 124's notes of 23:01; the twelfth chair's
 * ruling of 01:59 UTC on 2026-11-29; the measure `docs/chair/2026-11-28/twelfth/rename-tail/K2-11-MEASURE.md`).
 *
 * A RENAME SURVIVES A REGENERATION. The rename wrote the record's `name` and its sentences, and left the generation config as it
 * was: `config.customName` and `_config.customName` (the DM's name at creation, or empty) and the save row's own `config`
 * column. Every road that re-generates a town from its config then named it as before:
 *   - THE DM LAYER's RE-DERIVATION (`editSlice.js :: applyRosterDecreesAtTick`, the tick that mints an applied add-decree's
 *     newcomer): the same town, re-generated from its seed and stored config, took back its BORN name (a generated name is drawn
 *     again from the seed) or the DM's OLD custom name;
 *   - THE LIBRARY's "Apply Saved Configuration & Regenerate" (`SettlementsPanel.jsx :: onLoad`: the form takes
 *     `settlement._config || save.config`): the form held the old name, and the town born from it bore it.
 * The rename now makes the new name REGEN-SURVIVING, ALWAYS, by the lifecycle re-founding's own rule
 * (`settlementLifecycleFirstClass.js`: "regen-surviving"): `config.customName`, `_config.customName` and the save row's `config`
 * column take the new name, whether or not the DM named the town at creation.
 *   (a) the tick, end to end through the store, a generated-name town and a DM-named one: the name after it is the new name;
 *   (b) the Library's road: the form and the town born from it carry the new name;
 *   (c) the three homes and the row's persisted write hold the new name;
 *   (d) the served document's `config.customName` is the current name, never the old one;
 *   (e) the Library's open detail copy (`renameDetailSettlement`) gives its row `config` the new name, as the store gives the
 *       row's column (its "Apply Saved Configuration & Regenerate" reads `detail.config`).
 */
import { describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { saves } from '../../src/lib/saves.js';
import { applyDecreesToSaves } from '../../src/domain/worldPulse/decreeHook.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { addOpPayloadFor, applyRosterDecreesAtTick, selectDecrees, stageAddDecreeIntent } from '../../src/store/editSlice.js';
import { poolValues } from '../../src/domain/edit/pools.js';
import { migrateConfig, renameDetailSettlement } from '../../src/components/settlements/helpers.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil } from '../../src/domain/display/galleryVeil.js';

const SAVE_ID = 'save-1';
const NOW = '2026-09-23T12:00:00.000Z';
const NEW = 'Quillmarsh';
const CONFIG = Object.freeze({ settType: 'thorp', culture: 'germanic', terrain: 'grassland' });
const stubSlice = () => ({
  auth: { user: null, tier: 'free', loading: false }, config: { ...CONFIG }, institutionToggles: {}, categoryToggles: {},
  goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true,
  isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});

/** The two towns: one the generator named, one the DM named at creation (as `rosterOpsAtTick.test.js` bears its world). */
const WORLDS = {
  generated: { config: { ...CONFIG }, world: generateSettlementPipeline({ ...CONFIG }, null, { seed: 'golden-master-v3', customContent: {} }) },
  dmNamed: { config: { ...CONFIG, customName: 'Fordwick' }, world: generateSettlementPipeline({ ...CONFIG, customName: 'Fordwick' }, null, { seed: 'golden-master-v3', customContent: {} }) },
};

/** A store with the REAL settlement slice, hydrated as opening a DRAFT library save (its row carries its `config`). */
function makeStore({ config, world }) {
  const store = create(immer((...a) => ({ ...stubSlice(...a), ...createSettlementSlice(...a) })));
  store.setState((state) => {
    state.settlement = structuredClone(world);
    state.savedSettlements = [{ id: SAVE_ID, name: world.name, tier: world.tier, config: { ...config }, settlement: structuredClone(world), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' }];
    state.activeSaveId = SAVE_ID; state.phase = 'draft';
  });
  return store;
}
/** Stage ONE add-npc decree and run the tick's hook, exactly as `rosterOpsAtTick.test.js` does. */
function stageAndTick(store) {
  const world = store.getState().settlement;
  const pools = Object.fromEntries(addOpPayloadFor('npc').filter((row) => typeof row.pool === 'string').map((row) => [row.pool, poolValues(row.pool, world)]));
  const staged = stageAddDecreeIntent(store.getState, store.setState, { cardType: 'npc', values: { name: 'Alda', role: poolValues('npc.role', world)[0] }, pools, orderedAt: NOW });
  const applied = applyDecreesToSaves({ tick: 1 }, [{ id: SAVE_ID, settlement: { decrees: selectDecrees(store.getState()) } }], 'world_pulse.campaign-1.1', { now: NOW });
  store.setState((state) => { state.settlement.decrees = applied.saves[0].settlement.decrees; });
  return staged;
}

describe('(a) the DM layer\'s re-derivation at a tick keeps the new name', () => {
  it.each(Object.keys(WORLDS))('%s town: renamed by the store, then the tick mints a newcomer: the name is the new one', async (k) => {
    const store = makeStore(WORLDS[k]);
    store.getState().renameSettlement(SAVE_ID, NEW);
    expect(store.getState().settlement.name, 'the premise: renamed').toBe(NEW);
    const staged = stageAndTick(store);
    const out = await applyRosterDecreesAtTick(store.getState, store.setState, { saveId: SAVE_ID });
    expect(staged.ok && out.ok && out.rederived, 'the premise: the tick re-derived the town').toBe(true);
    expect(store.getState().settlement.npcs.some((n) => n.name === 'Alda'), 'the premise: the newcomer stands').toBe(true);
    expect(store.getState().settlement.name).toBe(NEW);
  });
});

describe('(b) the Library\'s "Apply Saved Configuration & Regenerate" keeps the new name', () => {
  it.each(Object.keys(WORLDS))('%s town: the form takes the new name, and the town born from it bears it', (k) => {
    const store = makeStore(WORLDS[k]);
    store.getState().renameSettlement(SAVE_ID, NEW);
    const save = store.getState().savedSettlements[0];
    const form = migrateConfig(save.settlement?._config || save.config); // SettlementsPanel.jsx :: onLoad, its own rule
    expect(form.customName).toBe(NEW);
    expect(generateSettlementPipeline(form, null, { seed: 'k211-regen', customContent: {} }).name).toBe(NEW);
  });
});

describe('(c) the three homes and the row\'s write hold the new name', () => {
  it.each(Object.keys(WORLDS))('%s town: config.customName, _config.customName, the row\'s config, and what is persisted', async (k) => {
    saves.update.mockClear();
    const store = makeStore(WORLDS[k]);
    store.getState().renameSettlement(SAVE_ID, NEW);
    const save = store.getState().savedSettlements[0];
    expect(save.settlement.config.customName, 'config.customName').toBe(NEW);
    if (WORLDS[k].world._config) expect(save.settlement._config.customName, '_config.customName').toBe(NEW);
    expect(store.getState().settlement.config.customName, 'the live record').toBe(NEW);
    expect(save.config.customName, 'the row\'s config column').toBe(NEW);
    await vi.waitFor(() => expect(saves.update).toHaveBeenCalled());
    const partial = saves.update.mock.calls.at(-1)[1];
    expect(partial.config?.customName, 'the persisted row config').toBe(NEW);
    expect(partial.settlement?.config?.customName, 'the persisted record').toBe(NEW);
  });
});

describe('(d) the served document names the town by its current name', () => {
  it.each(Object.keys(WORLDS))('%s town: config.customName in the shared document is the new name', (k) => {
    const store = makeStore(WORLDS[k]);
    store.getState().renameSettlement(SAVE_ID, NEW);
    const served = projectShareVeil(toPublicSafe(store.getState().savedSettlements[0].settlement, { full: false, memberOverrides: null }), null);
    expect(served.config?.customName).toBe(NEW);
    expect(JSON.stringify(served).includes(WORLDS[k].world.name), 'the old name served nowhere').toBe(false);
  });
});

describe('(e) the Library\'s detail copy gives its row config the new name', () => {
  it.each(Object.keys(WORLDS))('%s town: detail.config and saveData.config', (k) => {
    const { config, world } = WORLDS[k];
    const d = renameDetailSettlement({ config: { ...config }, settlement: structuredClone(world), saveData: { name: world.name, config: { ...config }, settlement: structuredClone(world) } }, NEW);
    expect(d.config.customName).toBe(NEW);
    expect(d.saveData.config.customName).toBe(NEW);
    expect(d.settlement.config.customName).toBe(NEW);
  });
});
