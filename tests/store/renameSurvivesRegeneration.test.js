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
 * (`settlementLifecycleFirstClass.js`: "regen-surviving"): the record's `config.customName` and `_config.customName` take the
 * new name, whether or not the DM named the town at creation.
 * K2-11 AMENDED (the twelfth chair, 04:30 UTC on 2026-11-29): THE RENAME LEAVES THE SAVE ROW's `config` COLUMN ALONE. The column
 * is the caller's value at create (the record's `_config`, a map import's resolved config, or null), so no derivation from the
 * record can rewrite it; instead THE ONE READER, `editSlice.js :: storedConfigFor`, still prefers the column and carries the
 * RECORD's name as `customName` over the column's: a town's name is the record's, a stored config never overrules it.
 *   (a) the tick, end to end through the store, a generated-name town and a DM-named one: the name after it is the new name;
 *   (b) the Library's road: the form and the town born from it carry the new name;
 *   (c) the record's two homes hold the new name; the row's column and the persisted partial are left as they were; the
 *       reader returns the new name;
 *   (d) the served document's `config.customName` is the current name, never the old one;
 *   (e) the Library's open detail copy (`renameDetailSettlement`) renames its record and leaves its `config` copies alone;
 *   (f) the reader's rule: a column naming the town otherwise yields to the record's name; on a born town the reader's
 *       `customName` is the town's own name and the town it re-derives is the same.
 */
import { describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), save: vi.fn(() => Promise.resolve('imported-1')), isConfigured: false } }));
vi.mock('../../src/lib/gallery.js', async (importOriginal) => ({ ...(await importOriginal()), fetchDossierForImport: vi.fn() })); // (j): the gallery's served dossier

import { saves } from '../../src/lib/saves.js';
import { applyDecreesToSaves } from '../../src/domain/worldPulse/decreeHook.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import * as editSlice from '../../src/store/editSlice.js';
const { addOpPayloadFor, applyRosterDecreesAtTick, selectDecrees, stageAddDecreeIntent } = editSlice;
import { poolValues } from '../../src/domain/edit/pools.js';
import { migrateConfig, renameDetailSettlement } from '../../src/components/settlements/helpers.js';
import { PUBLIC_TOPLEVEL_KEYS, toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil } from '../../src/domain/display/galleryVeil.js';
import { ownerSetNameOf, renameTownInRecord } from '../../src/domain/townRename.js';
import { buildAccountExport } from '../../src/lib/accountData.js';
import { ensureNormalizeLoaded, prepareSettlementEntry } from '../../src/lib/accountImport.js';
import { fetchDossierForImport } from '../../src/lib/gallery.js';
import { importGallerySettlementImpl } from '../../src/store/galleryImportSettlement.js';
import * as importScrub from '../../src/lib/importScrub.js';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as settlementsHelpers from '../../src/components/settlements/helpers.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { scrubImportedConfig, scrubImportedTreasury, scrubGalleryImportLivingContent, scrubImportedEditState } from '../../src/lib/importScrub.js';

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
  it('the generated town and the DM-named one: renamed by the store, then the tick mints a newcomer: the name is the new one', async () => { for (const k of Object.keys(WORLDS)) { // point 124c: the rows loop inside one plain test (the lighting census)
    const store = makeStore(WORLDS[k]);
    store.getState().renameSettlement(SAVE_ID, NEW);
    expect(store.getState().settlement.name, 'the premise: renamed').toBe(NEW);
    const staged = stageAndTick(store);
    const out = await applyRosterDecreesAtTick(store.getState, store.setState, { saveId: SAVE_ID });
    expect(staged.ok && out.ok && out.rederived, 'the premise: the tick re-derived the town').toBe(true);
    expect(store.getState().settlement.npcs.some((n) => n.name === 'Alda'), 'the premise: the newcomer stands').toBe(true);
    expect(store.getState().settlement.name).toBe(NEW);
  } });
});

describe('(b) the Library\'s "Apply Saved Configuration & Regenerate" keeps the new name', () => {
  it('the generated town and the DM-named one: the form takes the new name, and the town born from it bears it', async () => { for (const k of Object.keys(WORLDS)) { // point 124c: the rows loop inside one plain test (the lighting census)
    const store = makeStore(WORLDS[k]);
    store.getState().renameSettlement(SAVE_ID, NEW);
    const save = store.getState().savedSettlements[0];
    const form = migrateConfig(save.settlement?._config || save.config); // SettlementsPanel.jsx :: onLoad, its own rule
    expect(form.customName).toBe(NEW);
    expect(generateSettlementPipeline(form, null, { seed: 'k211-regen', customContent: {} }).name).toBe(NEW);
  } });
});

describe('(c) the record\'s two homes hold the new name; the row\'s column is left; the reader returns the new name', () => {
  it('the generated town and the DM-named one: config.customName, _config.customName, the row\'s column untouched, the reader', async () => { for (const k of Object.keys(WORLDS)) { // point 124c: the rows loop inside one plain test (the lighting census)
    saves.update.mockClear();
    const store = makeStore(WORLDS[k]);
    const columnBefore = structuredClone(store.getState().savedSettlements[0].config);
    store.getState().renameSettlement(SAVE_ID, NEW);
    const save = store.getState().savedSettlements[0];
    expect(save.settlement.config.customName, 'config.customName').toBe(NEW);
    if (WORLDS[k].world._config) expect(save.settlement._config.customName, '_config.customName').toBe(NEW);
    expect(store.getState().settlement.config.customName, 'the live record').toBe(NEW);
    expect(save.config, 'the row\'s config column, left as it was').toEqual(columnBefore);
    await vi.waitFor(() => expect(saves.update).toHaveBeenCalled());
    const partial = saves.update.mock.calls.at(-1)[1];
    expect('config' in partial, 'the persisted partial writes no config column').toBe(false);
    expect(partial.settlement?.config?.customName, 'the persisted record').toBe(NEW);
    expect(editSlice.storedConfigFor(store.getState(), SAVE_ID, store.getState().settlement).customName, 'the reader').toBe(NEW);
  } });
});

describe('(d) the served document names the town by its current name', () => {
  it('the generated town and the DM-named one: config.customName in the shared document is the new name', async () => { for (const k of Object.keys(WORLDS)) { // point 124c: the rows loop inside one plain test (the lighting census)
    const store = makeStore(WORLDS[k]);
    store.getState().renameSettlement(SAVE_ID, NEW);
    const served = projectShareVeil(toPublicSafe(store.getState().savedSettlements[0].settlement, { full: false, memberOverrides: null }), null);
    expect(served.config?.customName).toBe(NEW);
    expect(JSON.stringify(served).includes(WORLDS[k].world.name), 'the old name served nowhere').toBe(false);
  } });
});

describe('(e) the Library\'s detail copy renames its record and leaves its config copies alone', () => {
  it('the generated town and the DM-named one: detail.config and saveData.config untouched; the record renamed', async () => { for (const k of Object.keys(WORLDS)) { // point 124c: the rows loop inside one plain test (the lighting census)
    const { config, world } = WORLDS[k];
    const d = renameDetailSettlement({ config: { ...config }, settlement: structuredClone(world), saveData: { name: world.name, config: { ...config }, settlement: structuredClone(world) } }, NEW);
    expect(d.config).toEqual(config);
    expect(d.saveData.config).toEqual(config);
    expect(d.settlement.config.customName).toBe(NEW);
    expect(d.saveData.settlement.config.customName).toBe(NEW);
  } });
});

describe('(f) the reader carries the OWNER\'s name over the column\'s, and no other (point 124c (C): the rule REWRITTEN from K2-11 amended)', () => {
  it('a column naming the town otherwise (a stale or legacy row) yields to the name the owner set by a rename; an unrenamed record reads it as stored', () => {
    const { world } = WORLDS.generated;
    const state = { savedSettlements: [{ id: SAVE_ID, config: { ...CONFIG, customName: 'Fordwick' } }] };
    expect(editSlice.storedConfigFor(state, SAVE_ID, world).customName, 'no rename: the column as stored').toBe('Fordwick');
    const renamed = renameTownInRecord(structuredClone(world), world.name, NEW);
    expect(renamed.nameSetByOwner, 'the rename writes the owner\'s mark').toBe(NEW);
    expect(editSlice.storedConfigFor(state, SAVE_ID, renamed).customName, 'renamed: the owner\'s name').toBe(NEW);
  });
  it('on a born town the reader returns the column as stored, and the town it re-derives is the base\'s, byte for byte', () => {
    const { world } = WORLDS.generated;
    const state = { savedSettlements: [{ id: SAVE_ID, config: structuredClone(world._config) }] };
    const read = editSlice.storedConfigFor(state, SAVE_ID, world);
    expect(read).toEqual(world._config);
    const viaReader = generateSettlementPipeline(read, null, { seed: world._seed, customContent: {} });
    const viaColumn = generateSettlementPipeline(structuredClone(world._config), null, { seed: world._seed, customContent: {} });
    expect(viaReader.name).toBe(world.name);
    expect(JSON.stringify(viaReader)).toBe(JSON.stringify(viaColumn));
  });
});

describe('(i) the owner\'s mark: no shared road carries it, and every owner road keeps it (the chair\'s conditions (b) and (c), 21:20)', () => {
  it('no public road: the top-level allowlist leaves it out, and the served document holds none; the DM-full share carries it, equal to the name', () => {
    expect(PUBLIC_TOPLEVEL_KEYS.includes('nameSetByOwner'), 'publicSafe.js :: PUBLIC_TOPLEVEL_KEYS (the SQL sanitizer\'s twin, pinned by gallerySanitizeAllowlist.contract)').toBe(false);
    for (const k of Object.keys(WORLDS)) {
      const store = makeStore(WORLDS[k]);
      store.getState().renameSettlement(SAVE_ID, NEW);
      const rec = store.getState().savedSettlements[0].settlement;
      expect(rec.nameSetByOwner, `${k}: the premise: the saved record holds the mark`).toBe(NEW);
      const served = projectShareVeil(toPublicSafe(rec, { full: false, memberOverrides: null }), null);
      expect('nameSetByOwner' in served, `${k}: the shared document`).toBe(false);
      // THE DM-FULL SHARE CARRIES IT (the twelfth chair's ruling of 22:26 UTC: its value equals `name`, which that share
      // prints; the owner's own `gallery_share_dm` opt-in), and the gallery import scrubs it (test (j))
      const full = toPublicSafe(rec, { full: true, memberOverrides: null });
      expect(full.nameSetByOwner === full.name, `${k}: the DM-full share: the mark, equal to the name it prints`).toBe(true);
    }
  });
  it('it survives save, reload, normalize, the account export and its import', async () => {
    await loadGenerationLawPayloads();
    await ensureNormalizeLoaded();
    for (const k of Object.keys(WORLDS)) {
      saves.update.mockClear();
      const store = makeStore(WORLDS[k]);
      store.getState().renameSettlement(SAVE_ID, NEW);
      await vi.waitFor(() => expect(saves.update).toHaveBeenCalled());
      const written = saves.update.mock.calls.at(-1)[1].settlement;
      expect(written.nameSetByOwner, `${k}: the persisted write (save)`).toBe(NEW);
      const reloaded = JSON.parse(JSON.stringify(written));
      expect(reloaded.nameSetByOwner, `${k}: reload`).toBe(NEW);
      const normalized = normalizeSettlement(reloaded);
      expect(normalized.nameSetByOwner, `${k}: normalize`).toBe(NEW);
      const save = store.getState().savedSettlements[0];
      const exported = JSON.parse(JSON.stringify(buildAccountExport({ auth: { user: { id: 'u-1', email: 'dm@example.test' }, displayName: 'DM', tier: 'premium' }, savedSettlements: [{ ...save, user_id: 'u-1' }], campaigns: [] })));
      expect(exported.settlements[0].settlement.nameSetByOwner, `${k}: the account export`).toBe(NEW);
      const imported = prepareSettlementEntry(exported.settlements[0]);
      expect(imported.ok, `${k}: the import admits the entry`).toBe(true);
      expect(imported.entry.settlement.nameSetByOwner, `${k}: the account import`).toBe(NEW);
      expect(ownerSetNameOf(imported.entry.settlement), `${k}: the reader reads it after the import`).toBe(NEW);
    }
  }, 600_000);
  it('THE GUARD: one writer writes the mark (renameTownInRecord), and the town renames that reach it are the four, by source', () => {
    const SRC = join(dirname(fileURLToPath(import.meta.url)), '../../src');
    /** @param {string} dir @returns {string[]} */
    const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(join(dir, d.name)) : /\.(?:m?js|jsx)$/.test(d.name) ? [join(dir, d.name)] : []));
    const all = files(SRC).map((f) => ({ rel: f.slice(SRC.length + 1).split('\\').join('/'), text: readFileSync(f, 'utf8') }));
    const naming = all.filter(({ text }) => /nameSetByOwner/.test(text)).map(({ rel }) => rel);
    expect(naming, 'the only source that spells the mark').toEqual(['domain/townRename.js']);
    const writes = (all.find(({ rel }) => rel === 'domain/townRename.js')?.text.match(/nameSetByOwner\s*:/g) || []).length;
    expect(writes, 'one write: the object-literal key inside renameTownInRecord').toBe(1);
    const callers = all.flatMap(({ rel, text }) => (rel === 'domain/townRename.js' ? [] : (text.match(/renameTownInRecord\(/g) || []).map(() => rel))).sort();
    // the four writers of a town's rename: renameSettlementImpl (the saved row, the open record), the pending edit's unsaved branch, the Library's detail copy (its record, its saveData)
    // PLACE (2026-12-24): and a settlement laid back to its first place, which is walked back under its name of then and takes its name of today again
    expect(callers).toEqual(['components/settlements/helpers.js', 'components/settlements/helpers.js', 'domain/townEdit/firstPlace.js', 'domain/townEdit/firstPlace.js', 'store/settlementPendingEdits.js', 'store/settlementRenameHelpers.js', 'store/settlementRenameHelpers.js']);
  });
});

/**
 * "APPLY SAVED CONFIGURATION & REGENERATE"'s form (`SettlementsPanel.jsx :: onLoad`): the one reader's form where the helpers
 * module exports it (point 124c (D)), else the panel's own rule as it stands at d41511438 (`settlement._config || config`).
 * @param {{ settlement?: any, config?: any }} data
 */
const applySavedForm = (data) => migrateConfig(typeof settlementsHelpers.applySavedConfigOf === 'function'
  ? settlementsHelpers.applySavedConfigOf(data) : (data.settlement?._config || data.config));

describe('(g) a town NEVER renamed: its tick writes no name, and the Library\'s regeneration draws as the base does (point 124c (C))', () => {
  // READER 124c's three generated towns (results/c-regen-unrenamed-tick-*.jsonl): a born library save, no rename, one tick.
  it('the first decree tick leaves the config homes as born, and the form is the born form (3 towns)', async () => {
    await loadGenerationLawPayloads();
    const towns = [
      { seed: 'golden-master-v3', config: { ...CONFIG } },
      { seed: 'dp-town-2', config: birthConfig({ settType: 'town' }) },
      { seed: 'dp-city-21', config: birthConfig({ settType: 'city' }) },
    ];
    /** @type {string[]} */ const failures = [];
    // seed-loop: collected — the tick is awaited, so the helper (synchronous only) cannot hold it: each town's checks run in a try and push into `failures`, asserted once after the loop
    for (const { seed, config } of towns) try {
      const world = generateSettlementPipeline(config, null, { seed, customContent: {} });
      const store = makeStore({ config: structuredClone(world._config), world });
      const before = applySavedForm({ settlement: world, config: world._config });
      const staged = stageAndTick(store);
      const out = await applyRosterDecreesAtTick(store.getState, store.setState, { saveId: SAVE_ID });
      expect(staged.ok && out.ok && out.rederived, `${seed}: the premise: the tick re-derived the town`).toBe(true);
      const after = store.getState().settlement;
      expect(after.name, `${seed}: the premise: the town keeps its born name`).toBe(world.name);
      expect([after.config?.customName, after._config?.customName], `${seed}: the tick wrote no name into the config homes`).toEqual([world.config?.customName, world._config?.customName]);
      const save = store.getState().savedSettlements[0];
      expect(applySavedForm({ settlement: after, config: save.config }).customName, `${seed}: the form after the tick`).toBe(before.customName);
    } catch (e) { failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message ?? e).split('\n')[0]}`); }
    expect(failures, 'a never-renamed town on every one of the three').toEqual([]);
  }, 600_000);
  it('the reader carries no name for a born town', () => {
    const { world } = WORLDS.generated;
    const state = { savedSettlements: [{ id: SAVE_ID, config: structuredClone(world._config) }] };
    expect(editSlice.storedConfigFor(state, SAVE_ID, world).customName, 'a born town: the base\'s own config').toBe(world._config.customName);
  });
  it('the reader carries the name only while the owner\'s mark equals the record\'s name (the chair\'s condition (a), 21:20)', () => {
    const { world } = WORLDS.generated;
    const state = { savedSettlements: [{ id: SAVE_ID, config: structuredClone(world._config) }] };
    const stale = { ...structuredClone(world), name: 'Fordwick', nameSetByOwner: NEW };
    expect(editSlice.storedConfigFor(state, SAVE_ID, stale).customName, 'the mark names another name: nothing carried').toBe(world._config.customName);
    const marked = { ...structuredClone(world), name: NEW, nameSetByOwner: NEW };
    expect(editSlice.storedConfigFor(state, SAVE_ID, marked).customName, 'the mark equals the name: carried').toBe(NEW);
  });
});

describe('(h) a MAP-IMPORTED town: the rename survives "Apply Saved Configuration & Regenerate" (point 124c (D))', () => {
  it('the generated town and the DM-named one, imported as galleryImportMap.js builds the entry: the form and the town born from it bear the new name', async () => { for (const k of Object.keys(WORLDS)) { // point 124c: the rows loop inside one plain test (the lighting census)
    const { world } = WORLDS[k];
    // the served record (the gallery sanitizer drops `_config` and `_seed`, READER 124c in pglite at migration 211), then the entry
    const served = structuredClone(world); delete served._config; delete served._seed; if (served.config) delete served.config._seed;
    const settlement = scrubImportedEditState(scrubGalleryImportLivingContent(scrubImportedTreasury(normalizeSettlement({ ...served, neighbourNetwork: [], neighborRelationship: null, interSettlementRelationships: [] }))));
    const imported = { config: scrubImportedConfig(served.config) || null, world: settlement };
    expect(imported.world._config, `${k}: the premise: the imported record holds no _config`).toBeUndefined();
    const store = makeStore(imported);
    store.getState().renameSettlement(SAVE_ID, NEW);
    const save = store.getState().savedSettlements[0];
    const form = applySavedForm({ settlement: save.settlement, config: save.config });
    expect(form.customName, `${k}: the form`).toBe(NEW);
    const { seed: _s, ...cfg } = form;
    expect(generateSettlementPipeline(birthConfig(cfg), null, { seed: 'k211-map-regen', customContent: {} }).name, `${k}: the town born from it`).toBe(NEW);
  } }, 600_000);
  it('the panel\'s onLoad takes its form from the one reader (SettlementsPanel.jsx, by source)', () => {
    const panel = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../src/components/SettlementsPanel.jsx'), 'utf8');
    const onLoad = panel.slice(panel.indexOf('const onLoad = (data) =>'), panel.indexOf('onNavigate?.(\'generate\');', panel.indexOf('const onLoad = (data) =>')));
    expect(onLoad).toMatch(/const rawConfig = applySavedConfigOf\(data\);/);
    expect(onLoad.includes('_config ||'), 'no second spelling of the form\'s rule').toBe(false);
  });
});

describe('(j) THE GALLERY IMPORT SCRUBS THE OWNER\'s MARK (the twelfth chair\'s ruling of 22:26 UTC on 2026-11-29): an imported copy is not "owner-renamed" by its importer', () => {
  /** A renamed library town's DM-full share (the owner's `gallery_share_dm` opt-in; `toPublicSafe(full)`, the client twin of `_gallery_dm_full_json`). */
  const fullShareOfRenamed = (k) => {
    const store = makeStore(WORLDS[k]);
    store.getState().renameSettlement(SAVE_ID, NEW);
    return toPublicSafe(store.getState().savedSettlements[0].settlement, { full: true, memberOverrides: null });
  };
  it('the single-town road (importGallerySettlementImpl, driven): the copy holds no mark, and its tick reads the config as stored', async () => {
    for (const k of Object.keys(WORLDS)) {
      const share = fullShareOfRenamed(k);
      expect(share.nameSetByOwner, `${k}: the premise: the DM-full share carries the mark`).toBe(NEW);
      vi.mocked(fetchDossierForImport).mockResolvedValueOnce({ settlement: share, name: share.name, tier: share.tier });
      /** @type {any} */ const state = { auth: { user: { id: 'u-importer' }, tier: 'premium' }, maxSaves: () => 50, savedSettlements: [] };
      await importGallerySettlementImpl(() => state, (fn) => fn(state), 'slug-1');
      const imported = state.savedSettlements.at(-1);
      expect('nameSetByOwner' in imported.settlement, `${k}: the imported copy holds no mark`).toBe(false);
      expect(ownerSetNameOf(imported.settlement), `${k}: no owner's name`).toBe(null);
      expect(editSlice.storedConfigFor(state, imported.id, imported.settlement).customName, `${k}: the tick's config, as stored`).toBe(imported.settlement._config?.customName);
    }
  });
  it('the map road (the entry as galleryImportMap.js builds it): the copy holds no mark, and "Apply Saved Configuration" reads the column as stored', () => {
    const scrub = typeof importScrub.scrubGalleryImportOwnerMark === 'function' ? importScrub.scrubGalleryImportOwnerMark : (/** @type {any} */ x) => x;
    for (const k of Object.keys(WORLDS)) {
      const src = fullShareOfRenamed(k);
      const settlement = scrub(scrubImportedEditState(scrubGalleryImportLivingContent(scrubImportedTreasury(normalizeSettlement({ ...src, neighbourNetwork: [], neighborRelationship: null, interSettlementRelationships: [] })))));
      const column = scrubImportedConfig(src.config) || null;
      expect('nameSetByOwner' in settlement, `${k}: the imported copy holds no mark`).toBe(false);
      expect(settlementsHelpers.applySavedConfigOf({ settlement, config: column })?.customName, `${k}: the form, the column as stored`).toBe(column?.customName);
    }
  });
  it('by source: both gallery roads call the scrub, and the account import does not (it keeps the mark: test (i))', () => {
    const src = (rel) => readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../src', rel), 'utf8');
    for (const rel of ['store/galleryImportSettlement.js', 'store/galleryImportMap.js']) expect((src(rel).match(/scrubGalleryImportOwnerMark\(/g) || []).length, rel).toBe(1);
    expect(src('lib/accountImport.js').includes('scrubGalleryImportOwnerMark'), 'lib/accountImport.js').toBe(false);
  });
});
