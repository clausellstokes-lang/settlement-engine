/** @vitest-environment jsdom */
/**
 * tests/store/idlessRecordKeepsItsId.test.js — POINT 124c, unit K6 (READER 124's finding 9; the twelfth chair's ruling of
 * 01:55 UTC on 2026-11-29; the measure `docs/chair/2026-11-28/twelfth/rename-tail/K6-MEASURE.md`).
 *
 * A record with no stored `id` and no `_seed` (a save from before ids, a hand-built record) is given its id by
 * `normalizeSettlement`, which hashes the NAME (`contentId`). Every load road normalizes first, so the id is minted under the
 * old name and the rename's own write stores it. Two roads did not: the persisted anonymous DRAFT was adopted raw
 * (`persistMerge.js :: mergePersistedState`), and a record handed to the store by hand reached the rename id-less; renamed,
 * its id became the hash of the NEW name and every page keyed on it re-dealt.
 *   (a) THE ROAD THAT ADOPTED RAW IS CLOSED: the adopted draft holds the id the normalize would stamp, before anything keys a
 *       page on it (the pick key is the id, not the name); a draft that holds an id is adopted as it was.
 *   (b) THE RENAME STORES THE ID THE RECORD DERIVES BEFORE THE NAME CHANGES, where none is stored (`renameTownInRecord`, the
 *       one place the four town-rename writers pass): after the store's rename and a reload, the id is the OLD name's and
 *       Daily Life does not re-deal.
 * WHAT STAYS TRUE AND IS NOT FIXED HERE: a record that reached a page id-less keyed that page on the name; after (a) no product
 * road hands one to a page.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { saves } from '../../src/lib/saves.js';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { mergePersistedState } from '../../src/store/persistMerge.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { pickKeyOf } from '../../src/domain/display/pickKey.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { deriveDailyLife } from '../../src/domain/dailyLife.js';

const NEW = 'Quillmarsh';
const HEAVY = 300_000;
/** @param {unknown} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
/** The born record made LEGACY: no id, no seed anywhere (K6-MEASURE's roads). @param {any} born */
const legacyOf = (born) => { const r = clone(born); delete r.id; delete r._seed; delete r._config; if (r.config) delete r.config._seed; return r; };
/** Daily Life with the town's name masked, so a rename's own word is not counted as a re-deal. @param {any} s @param {string} name */
const lifeOf = (s, name) => JSON.stringify(deriveDailyLife(s, { audience: 'owner' })).split(name).join('§');

/** @type {Array<{ seed: string, born: any }>} */
const births = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [seed, settType] of [['dp-thorp-0', 'thorp'], ['dp-hamlet-1', 'hamlet'], ['dp-village-2', 'village']]) {
    births.push({ seed, born: generateSettlementPipeline(birthConfig({ settType }), null, { seed, customContent: {} }) });
  }
}, HEAVY);

/** @param {any} settlement */
const adopt = (settlement) => mergePersistedState({ anonDraft: { settlement, lastSeed: null, generatedAt: new Date().toISOString() } }, { settlement: null }).settlement;

describe('(a) the persisted draft is adopted holding its id', () => {
  it('an id-less, seed-less draft holds the id the normalize stamps, and the page keys on it', () => {
    expectNoSeedFailures(collectSeedFailures(births, ({ seed, born }) => {
      const legacy = legacyOf(born);
      const adopted = adopt(clone(legacy));
      const minted = normalizeSettlement(clone(legacy)).id;
      expect(typeof minted, seed).toBe('string');
      expect(adopted.id, seed).toBe(minted);
      expect(pickKeyOf(adopted, adopted.name), `${seed}: the pick key is the id, not the name`).toBe(minted);
    }), 'every id-less, seed-less draft is adopted holding its id');
  });
  it('an id-less draft that holds its seed takes the seed\'s id (the born id)', () => {
    expectNoSeedFailures(collectSeedFailures(births, ({ seed, born }) => {
      const r = clone(born); delete r.id;
      expect(adopt(r).id, seed).toBe(born.id);
    }), 'every seed-holding draft takes the born id');
  });
  it('a draft that holds an id is adopted as it was, byte for byte', () => {
    expectNoSeedFailures(collectSeedFailures(births, ({ seed, born }) => {
      expect(JSON.stringify(adopt(clone(born))), seed).toBe(JSON.stringify(born));
    }), 'every id-holding draft is adopted as it was');
  });
});

const stub = () => ({
  auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
/** A store holding `entry` RAW (a hand-built record: road F) as the active save. @param {any} entry */
function storeWith(entry) {
  const store = create(immer((...a) => ({ ...stub(...a), ...createSettlementSlice(...a) })));
  store.setState((s) => {
    s.settlement = clone(entry.settlement); s.savedSettlements = [clone(entry)]; s.activeSaveId = entry.id;
    s.phase = 'draft'; s.eventLog = []; s.systemState = {};
  });
  return store;
}
const settle = () => new Promise((r) => setTimeout(r, 50));

describe('(b) the rename stores the id the record derives before the name changes', () => {
  it('a hand-built id-less record renamed by the store keeps the OLD name\'s id through a reload, and Daily Life', async () => {
    /** @type {string[]} */ const failures = [];
    for (const { seed, born } of births) { // seed-loop: collected — async, so each seed's failure is caught and gathered below
      try {
      const legacy = legacyOf(born);
      const minted = normalizeSettlement(clone(legacy)).id;
      localStorage.clear();
      const id = await saves.save({ name: born.name, tier: born.tier, settlement: clone(legacy), config: null, seed: null, aiData: {}, campaignState: { phase: 'draft', eventLog: [] }, versionHistory: [] });
      const store = storeWith({ id, name: born.name, tier: born.tier, settlement: clone(legacy), campaignState: { phase: 'draft', eventLog: [] } });
      expect(store.getState().savedSettlements[0].settlement.id, `${seed}: the premise, id-less in the store`).toBeUndefined();
      store.getState().renameSettlement(id, NEW);
      await settle();
      expect(store.getState().settlement.id, `${seed}: the live record`).toBe(minted);
      const back = (await saves.list()).find((e) => String(e.id) === String(id));
      expect(back?.settlement?.name, seed).toBe(NEW);
      expect(back?.settlement?.id, `${seed}: the id after the reload is the old name's`).toBe(minted);
      expect(lifeOf(back.settlement, NEW), `${seed}: Daily Life does not re-deal`).toBe(lifeOf(normalizeSettlement(clone(legacy)), born.name));
      } catch (e) { failures.push(`${seed}: ${e instanceof Error ? e.message : String(e)}`); }
    }
    expect(failures, 'every seed keeps its id through the rename and the reload').toEqual([]);
  });
});
