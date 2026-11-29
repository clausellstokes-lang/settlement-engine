/**
 * tests/store/mapImportedTickIsTheLibrarys.test.js — POINT 124c, unit K11 (the twelfth chair's ruling of 18:48 UTC on
 * 2026-11-29; the measure `docs/chair/2026-11-28/twelfth/rename-tail/K11-MEASURE.md`).
 *
 * A MAP-IMPORTED TOWN's TICK IS THE LIBRARY's. The gallery map import writes the save row's `config` column as the RESOLVED
 * config (`galleryImportMap.js`: `scrubImportedConfig(sourceSettlement.config)`), and the DM layer's re-derivation at a tick
 * read the column first (`editSlice.js :: storedConfigFor`): the first tick turned the emergent stress into a FORCED one and
 * overwrote the record's raw `_config` with the resolved one (4 keys to 32). The reader now prefers the record's own `_config`
 * where the record holds one, then the column (the record's name still carried, K2-11 amended). It cures on read, so a row
 * already imported is cured without being rewritten; the import itself is not changed.
 */
import { describe, expect, it, vi } from 'vitest';
import { scrubImportedConfig } from '../../src/lib/importScrub.js';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { saves } from '../../src/lib/saves.js';
import { applyDecreesToSaves } from '../../src/domain/worldPulse/decreeHook.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import * as editSlice from '../../src/store/editSlice.js';
const { addOpPayloadFor, applyRosterDecreesAtTick, selectDecrees, stageAddDecreeIntent } = editSlice;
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


/** One tick of a town whose row column is `column`: the record after it. */
async function tickWith(column, world) {
  const store = makeStore({ config: column, world });
  stageAndTick(store);
  const res = await applyRosterDecreesAtTick(store.getState, store.setState, { saveId: SAVE_ID });
  expect(res.ok && res.rederived, 'the premise: the tick re-derived the town').toBe(true);
  return store.getState().settlement;
}

describe('K11: a map-imported town\'s tick is the library\'s', () => {
  it('the generated town and the DM-named one: one tick from the map import\'s column equals one from the library\'s, 0 keys moved', async () => {
    for (const k of Object.keys(WORLDS)) {
      const { world } = WORLDS[k];
      const library = await tickWith(structuredClone(world._config), world);
      const mapImport = await tickWith(scrubImportedConfig(structuredClone(world.config)), world);
      const moved = [...new Set([...Object.keys(library), ...Object.keys(mapImport)])].filter((key) => JSON.stringify(library[key]) !== JSON.stringify(mapImport[key]));
      expect(moved, `${k}: the top-level keys that differ`).toEqual([]);
      expect(Object.keys(mapImport._config || {}), `${k}: the record's raw _config is the library tick's (the born keys and the carried name), not the resolved one`).toEqual(Object.keys(library._config || {}));
      expect(Object.keys(mapImport._config || {}).length, `${k}: not the resolved config`).toBeLessThan(10);
    }
  });
  it('the reader prefers the record\'s _config, then the column', () => {
    const { world } = WORLDS.generated;
    const state = (config) => ({ savedSettlements: [{ id: SAVE_ID, config }] });
    const resolved = scrubImportedConfig(structuredClone(world.config));
    const { customName: _c, ...read } = editSlice.storedConfigFor(state(resolved), SAVE_ID, world);
    const { customName: _r, ...raw } = world._config;
    expect(read).toEqual(raw);
    const { _config: _drop, ...noRaw } = world;
    expect(editSlice.storedConfigFor(state(resolved), SAVE_ID, noRaw).priorityEconomy, 'a record with no _config: the column').toBe(resolved.priorityEconomy);
  });
});
