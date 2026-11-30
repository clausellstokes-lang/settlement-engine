/**
 * tests/store/townRenameCascade.test.js — POINT 124, unit K2: THE OLD NAME LEAVES THE STORED SENTENCES (RENAME-BUILD; the
 * measure `docs/chair/2026-11-27/eleventh/rename/build/M3-K2-stored.md`).
 *
 * A born town stores its own name in `arrivalScene`, `pressureSentence` and each crisis's `summary` (`stress` and its
 * `stressors` mirror). The town's rename wrote `name` alone, so every page went on printing the old name there
 * (RENAME-MEASURE (F): 300 / 295 of 300 pages). The rename now rewrites those sentences, by whole word, on every write
 * the one rename action makes:
 *   (a) a SAVED town (`renameSettlementImpl`): the saved row's record, the live record, and the persisted write;
 *   (b) an UNSAVED town (the pending edit's unsaved branch, `settlementPendingEdits.js`);
 *   (c) the saved view's detail copy (`renameDetailSettlement`).
 * On born towns of every size: no stored home holds the old name afterwards, nothing else in the record moved, and a
 * rename back restores the record byte for byte, save the config homes of the name, which then hold the born name (point
 * 124c, K2-11: the name is regen-surviving).
 */
import { describe, test, expect, beforeAll, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false },
}));

import { saves } from '../../src/lib/saves.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { renameDetailSettlement } from '../../src/components/settlements/helpers.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const NEW = 'Quillmarsh';
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const HEAVY = 600_000;
/** @param {unknown} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
/** @param {string} name @returns {RegExp} the name as a whole word (the helper's own rule) */
const word = (name) => new RegExp(`(?<![\\p{L}\\p{N}\\p{M}_])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}\\p{M}_])`, 'u');
/** Every stored sentence home of the town's name, as text. @param {any} s @returns {string[]} */
const homes = (s) => [s.arrivalScene, s.pressureSentence,
  ...[].concat(s.stress || []), ...[].concat(s.stressors || [])].map((x) => (typeof x === 'string' ? x : x?.summary)).filter((x) => typeof x === 'string');

const stubSlice = () => ({
  auth: { user: null, tier: 'free', loading: false },
  config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true,
  isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
const makeStore = () => create(immer((...a) => ({ ...stubSlice(...a), ...createSettlementSlice(...a) })));

/** @type {Array<{ seed: string, rec: any }>} */
const births = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const size of SIZES) {
    const seed = `town-rename-cascade-${size}-0`;
    births.push({ seed, rec: generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size }), null, { seed, customContent: {} }) });
  }
}, HEAVY);

/** A store holding `rec` as the active save (`saved`) or as an unsaved draft. @param {any} rec @param {boolean} saved */
function storeWith(rec, saved) {
  const store = makeStore();
  store.setState((s) => {
    s.settlement = clone(rec);
    s.savedSettlements = saved ? [{ id: 'save-1', name: rec.name, tier: rec.tier, settlement: clone(rec), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' }] : [];
    s.activeSaveId = saved ? 'save-1' : null;
    s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null;
  });
  return store;
}

/**
 * The record with its homes and name taken out: what the rename must leave as it was. K2-11 (point 124c): the two config homes
 * of the name (`config.customName`, `_config.customName`) are homes now, the name made regen-surviving, so they leave the
 * comparison here and are asserted to hold the new name on their own. @param {any} s
 */
const rest = (s) => { const r = clone(s); delete r.name; delete r.nameSetByOwner; delete r.arrivalScene; delete r.pressureSentence; delete r.stress; delete r.stressors; for (const k of ['config', '_config']) if (r[k] && typeof r[k] === 'object') delete r[k].customName; return r; }; // point 124c (C): the owner's mark is a home of the name
/** K2-11: the config homes hold `name` (where the record has them). @param {any} s @param {string} name */
const configHomesHold = (s, name) => ['config', '_config'].filter((k) => s[k] && typeof s[k] === 'object').every((k) => s[k].customName === name);
/**
 * THE ONE NAMED EXCEPTION to "a rename back restores the record byte for byte" (K2-11, the chair's ruling of 01:59 UTC on
 * 2026-11-29): after a rename the config homes hold the current name for good, so after a rename back they hold the BORN name
 * where they held none. @param {any} rec @returns {any}
 */
const backOf = (rec) => { const b = clone(rec); for (const k of ['config', '_config']) if (b[k] && typeof b[k] === 'object') b[k].customName = rec.name; b.nameSetByOwner = rec.name; return b; }; // point 124c (C): and the owner's mark holds the name set last

describe('(a) a saved town: the rename rewrites the stored sentences on the row, the live record and the write', () => {
  test('no home holds the old name; nothing else moved; a rename back restores the record', async () => {
    let homesSeen = 0;
    /** @type {string[]} */ const failures = [];
    // seed-loop: collected — the store's write is awaited, so the helper (synchronous only) cannot hold it: each seed's checks run in a try and push into `failures`, asserted once after the loop
    for (const { seed, rec } of births) try {
      const old = rec.name;
      homesSeen += homes(rec).filter((t) => word(old).test(t)).length;
      const store = storeWith(rec, true);
      vi.mocked(saves.update).mockClear();
      store.getState().renameSettlement('save-1', NEW);
      const row = store.getState().savedSettlements[0].settlement;
      const live = store.getState().settlement;
      for (const s of [row, live]) {
        expect(s.name, seed).toBe(NEW);
        expect(homes(s).filter((t) => word(old).test(t)), `${seed}: a home still holds ${old}`).toEqual([]);
        expect(rest(s), `${seed}: nothing else moved`).toEqual(rest(rec));
        expect(configHomesHold(s, NEW), `${seed}: the config homes hold the new name (K2-11)`).toBe(true);
      }
      await vi.waitFor(() => expect(saves.update).toHaveBeenCalled());
      const written = vi.mocked(saves.update).mock.calls.find((c) => c[0] === 'save-1')?.[1]?.settlement;
      expect(homes(written).filter((t) => word(old).test(t)), `${seed}: the persisted write`).toEqual([]);
      store.getState().renameSettlement('save-1', old);
      expect(JSON.stringify(store.getState().savedSettlements[0].settlement), `${seed}: a rename back (the config homes then hold the born name, K2-11)`).toBe(JSON.stringify(backOf(rec)));
    } catch (e) { failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message ?? e).split('\n')[0]}`); }
    expect(failures, 'the saved town\'s rename on every birth').toEqual([]);
    expect(homesSeen, 'the arm met stored sentences holding the name').toBeGreaterThan(0);
  }, HEAVY);
});

describe('(b) an unsaved town: the pending edit\'s rename rewrites them too', () => {
  test('the live record holds the new name in its homes and nothing else moved', async () => {
    /** @type {string[]} */ const failures = [];
    // seed-loop: collected — the pending edit is awaited, so the helper (synchronous only) cannot hold it: each seed's checks run in a try and push into `failures`, asserted once after the loop
    for (const { seed, rec } of births) try {
      const store = storeWith(rec, false);
      await store.getState().queueEdit('rename-settlement', { newName: NEW });
      await store.getState().commitPendingEdits();
      const live = store.getState().settlement;
      expect(live.name, seed).toBe(NEW);
      expect(homes(live).filter((t) => word(rec.name).test(t)), seed).toEqual([]);
      expect(rest(live), seed).toEqual(rest(rec));
      expect(configHomesHold(live, NEW), `${seed}: the config homes hold the new name (K2-11)`).toBe(true);
    } catch (e) { failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message ?? e).split('\n')[0]}`); }
    expect(failures, 'the unsaved town\'s rename on every birth').toEqual([]);
  }, HEAVY);
});

describe('(c) the saved view\'s detail copy says what the store holds', () => {
  test('renameDetailSettlement rewrites the homes of its settlement and its saveData', () => {
    const failures = collectSeedFailures(births, ({ seed, rec }) => {
      const detail = renameDetailSettlement({ settlement: clone(rec), saveData: { name: rec.name, settlement: clone(rec) } }, NEW);
      for (const s of [detail.settlement, detail.saveData.settlement]) {
        expect(s.name, seed).toBe(NEW);
        expect(homes(s).filter((t) => word(rec.name).test(t)), seed).toEqual([]);
      }
    });
    expectNoSeedFailures(failures, 'the detail copy says what the store holds on every birth');
  });
});

describe('(d) the AI narrative follows too (the chair\'s ruling K2-1): the town\'s rename hands it to applyCosmeticRename', () => {
  test('the saved town\'s rename asks the narrative\'s own writer for the old name and the new, once', async () => {
    const { rec } = births[0];
    const store = storeWith(rec, true);
    const cosmetic = vi.fn();
    store.setState((s) => { s.applyCosmeticRename = cosmetic; });
    store.getState().renameSettlement('save-1', NEW);
    expect(cosmetic).toHaveBeenCalledTimes(1);
    // RE-POINTED (the chair's ruling K2-3 (B)): the town's rename names its kind, so the narrative's writer takes the town's rule
    expect(cosmetic).toHaveBeenCalledWith({ saveId: 'save-1', oldName: rec.name, newName: NEW, kind: 'town' });
    // anchored: a rename to the name it already holds asks nothing
    store.getState().renameSettlement('save-1', NEW);
    expect(cosmetic).toHaveBeenCalledTimes(1);
  }, HEAVY);
});

describe('(e) the town\'s event log follows (READER 124c\'s finding (A); the twelfth chair, 20:17 UTC on 2026-11-29)', () => {
  test('a DM\'s canon event that names the town says the new name after the rename; the rename\'s own record keeps both', async () => {
    /** @param {unknown} v @param {string} name @returns {number} the string leaves holding the name as a word */
    const leaves = (v, name) => { let n = 0; const walk = (x) => { if (typeof x === 'string') { if (word(name).test(x)) n += 1; } else if (x && typeof x === 'object') for (const y of Object.values(x)) walk(y); }; walk(v); return n; };
    const isRecord = (e) => e?.type === 'RENAME_SETTLEMENT';
    let applied = 0;
    /** @type {string[]} */ const failures = [];
    // seed-loop: collected — the store's write is awaited, so the helper (synchronous only) cannot hold it: each seed's checks run in a try and push into `failures`, asserted once after the loop
    for (const { seed, rec } of births) try {
      const old = rec.name;
      const store = storeWith(rec, true);
      store.setState((s) => { s.phase = 'canon'; s.savedSettlements[0].campaignState.phase = 'canon'; });
      const fac = rec.powerStructure?.factions?.[1]?.faction || rec.powerStructure?.factions?.[0]?.faction;
      const res = store.getState().applyEvent({ id: `ev-${seed}`, type: 'CHANGE_RULING_POWER', targetId: fac, payload: { cause: 'coup' }, timestamp: '2026-01-02T00:00:00.000Z' });
      if (!res?.ok) continue; // the coup is refused on this birth (no other power to take the seat)
      applied += 1;
      const logBefore = clone(store.getState().savedSettlements[0].campaignState.eventLog);
      expect(leaves(logBefore, old), `${seed}: the premise: the event's line names the town`).toBeGreaterThan(0);
      vi.mocked(saves.update).mockClear();
      store.getState().renameSettlement('save-1', NEW);
      const st = store.getState();
      for (const [home, log] of [['the row', st.savedSettlements[0].campaignState.eventLog], ['the live log', st.eventLog]]) {
        expect(log.filter((e) => !isRecord(e)).filter((e) => leaves(e, old) > 0).map((e) => e.narrativeSummary), `${seed}: ${home}: an event still names ${old}`).toEqual([]);
        expect(log.filter((e) => !isRecord(e)).some((e) => word(NEW).test(String(e.narrativeSummary))), `${seed}: ${home}: the event says the new name`).toBe(true);
        expect(log.filter(isRecord).map((e) => e.narrativeSummary), `${seed}: ${home}: the rename's own record keeps both names`).toEqual([`${old} is now known as ${NEW}.`]);
      }
      await vi.waitFor(() => expect(saves.update).toHaveBeenCalled());
      const written = vi.mocked(saves.update).mock.calls.find((c) => c[0] === 'save-1')?.[1]?.campaignState?.eventLog;
      expect((written || []).filter((e) => !isRecord(e)).filter((e) => leaves(e, old) > 0).length, `${seed}: the persisted log`).toBe(0);
      store.getState().renameSettlement('save-1', old);
      const back = store.getState().savedSettlements[0].campaignState.eventLog;
      expect(JSON.stringify(back.filter((e) => !isRecord(e))), `${seed}: a rename back restores the events byte for byte`).toBe(JSON.stringify(logBefore));
    } catch (e) { failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message ?? e).split('\n')[0]}`); }
    expect(failures, 'the event log follows on every birth the coup applies to').toEqual([]);
    expect(applied, 'the arm met applied events').toBeGreaterThan(0);
  }, HEAVY);
  /** A canon store holding `rec` with a DM's coup applied (CHANGE_RULING_POWER, the slice's own applyEvent), or null where it is refused. @param {any} rec @param {string} seed */
  const canonWithCoup = (rec, seed) => {
    const store = storeWith(rec, true);
    store.setState((s) => { s.phase = 'canon'; s.savedSettlements[0].campaignState.phase = 'canon'; });
    const fac = rec.powerStructure?.factions?.[1]?.faction || rec.powerStructure?.factions?.[0]?.faction;
    const res = store.getState().applyEvent({ id: `ev-${seed}`, type: 'CHANGE_RULING_POWER', targetId: fac, payload: { cause: 'coup' }, timestamp: '2026-01-02T00:00:00.000Z' });
    return res?.ok ? store : null;
  };
  /** Every rename record of a log, as written. @param {any[]} log */
  const recordsOf = (log) => log.filter((e) => e?.type === 'RENAME_SETTLEMENT').map((e) => e.narrativeSummary);
  test('EVERY rename record keeps the words it was written with: A -> B -> C and A -> B -> A (the chair, 21:33; READER 124c, 21:48)', async () => {
    await loadGenerationLawPayloads();
    const MID = 'Morrowfen'; const LAST = 'Ölbrück';
    // the births here and READER 124c's two (lane/reader-124c-2026-11-29, probes/a-back.test.js.txt): dp-town-60, dp-city-30
    const towns = [...births, ...[['dp-town-60', { settType: 'town' }], ['dp-city-30', { settType: 'city' }]].map(([seed, cfg]) => ({ seed, rec: generateSettlementPipeline(birthConfig(cfg), null, { seed, customContent: {} }) }))];
    let applied = 0;
    /** @type {string[]} */ const failures = [];
    // seed-loop: collected — each seed's checks run in a try and push into `failures`, asserted once after the loop
    for (const { seed, rec } of towns) try {
      const A = rec.name;
      for (const [label, third] of [['A -> B -> C', LAST], ['A -> B -> A', A]]) {
        const store = canonWithCoup(rec, seed);
        if (!store) continue;
        applied += 1;
        store.getState().renameSettlement('save-1', MID);
        store.getState().renameSettlement('save-1', third);
        for (const [home, log] of [['the row', store.getState().savedSettlements[0].campaignState.eventLog], ['the live log', store.getState().eventLog]]) {
          expect(recordsOf(log), `${seed} ${label}: ${home}: two records, each as written`).toEqual([`${A} is now known as ${MID}.`, `${MID} is now known as ${third}.`]);
          const others = log.filter((e) => e?.type !== 'RENAME_SETTLEMENT');
          const stale = [A, MID].filter((n) => n !== third);
          expect(others.filter((e) => stale.some((n) => word(n).test(JSON.stringify(e)))).map((e) => e.narrativeSummary), `${seed} ${label}: ${home}: no other old name`).toEqual([]);
          expect(others.some((e) => word(third).test(String(e.narrativeSummary))), `${seed} ${label}: ${home}: the event says today's name`).toBe(true);
        }
      }
    } catch (e) { failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message ?? e).split('\n')[0]}`); }
    expect(failures, 'the rename records on every town the coup applies to').toEqual([]);
    expect(applied, 'the arm met applied events').toBeGreaterThan(2);
  }, HEAVY);
});
