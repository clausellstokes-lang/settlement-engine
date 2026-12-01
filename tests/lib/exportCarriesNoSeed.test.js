/**
 * @vitest-environment jsdom
 *
 * exportCarriesNoSeed.test.js — A PERSON'S OWN EXPORT FILES CARRY NO SEED (point 129,
 * decision SEED-3), AND THE OWNER'S EXPORT STILL RE-IMPORTS AS IT DID.
 *
 * The two files a person downloads: the Library's "Export JSON" (useLibraryBulkSelect
 * :: exportBulk) and the Account's "Download JSON" (accountData ::
 * planAccountExportDownloads, the bytes downloadAccountExport writes). Each is built
 * from a fixture that carries the town's seed in every place a saved town holds one
 * (the seed column, the settlement, both configs, a version-history snapshot) and a
 * campaign that holds the realm's seeds and a parked member, and the written bytes
 * are searched for the seed itself, not only for its key names.
 *
 * THE ROUND TRIP. The account import never read a top-level seed back (it writes
 * `_seed: undefined`, `seed: null`, and scrubs the config's). So the entry it prepares
 * from the new file equals the one it prepared from the old file, field for field,
 * with ONE named exception: a version-history snapshot no longer brings the town's
 * seed back in with it (the import already dropped the live settlement's).
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';

vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: false, supabase: null }));

import { planAccountExportDownloads } from '../../src/lib/accountData.js';
import { useLibraryBulkSelect } from '../../src/hooks/useLibraryBulkSelect.js';
import { ensureNormalizeLoaded, prepareSettlementEntry, validateAccountImport } from '../../src/lib/accountImport.js';

const TOWN_SEED = 'mx4zsgk30004-town-seed';
const REALM_MAP_SEED = 'realm-map-seed-7q';
const REALM_SEED = 'realm-record-seed-3k';

function ashSettlement(extra = {}) {
  return {
    id: 'a', name: 'Ash', tier: 'town', population: 120,
    _seed: TOWN_SEED,
    config: { settType: 'town', _seed: TOWN_SEED },
    ...extra,
  };
}

function savedAsh() {
  return {
    id: 'a', name: 'Ash', tier: 'town',
    seed: TOWN_SEED,
    config: { settType: 'town', _seed: TOWN_SEED },
    settlement: ashSettlement(),
    versionHistory: [{ id: 'snap_1', ts: 1, kind: 'manual', label: 'Before', settlement: ashSettlement({ population: 110 }) }],
  };
}

function realm() {
  return {
    id: 'c1', name: 'Riverhold', settlementIds: ['a'],
    mapState: { seed: REALM_MAP_SEED, placements: {} },
    instantWorld: { seed: REALM_SEED, realmSize: 'small' },
    worldState: {
      tick: 4,
      pausedAdvance: {
        interval: 'one_year',
        preIntervalUndo: { campaignId: 'c1', saves: [{ id: 'a', settlement: ashSettlement() }], active: { saveId: 'a', settlement: ashSettlement() } },
      },
    },
  };
}

const accountState = () => ({
  auth: { user: { id: 'u1', email: 'me@x.test' }, tier: 'premium' },
  savedSettlements: [savedAsh()],
  campaigns: [realm()],
});

/** Every key name in a parsed JSON value, at any depth. */
function keysOf(value, acc = new Set()) {
  if (Array.isArray(value)) value.forEach((v) => keysOf(v, acc));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) { acc.add(k); keysOf(v, acc); }
  return acc;
}

function expectNoSeed(json) {
  expect(json.includes(TOWN_SEED), 'the town\'s seed is written into the file').toBe(false);
  expect(json.includes(REALM_MAP_SEED), 'the realm map\'s seed is written into the file').toBe(false);
  expect(json.includes(REALM_SEED), 'the realm record\'s seed is written into the file').toBe(false);
  const keys = keysOf(JSON.parse(json));
  expect(keys.has('seed'), 'a "seed" key is written').toBe(false);
  expect(keys.has('_seed'), 'a "_seed" key is written').toBe(false);
  // anchored: the file is the town (its name and population travel).
  expect(json).toContain('"Ash"');
  expect(json).toContain('120');
}

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('the Account\'s "Download JSON" carries no seed', () => {
  it('the bytes written for the account carry no seed anywhere', () => {
    const downloads = planAccountExportDownloads(accountState());
    expect(downloads.length).toBeGreaterThan(0);
    for (const { json } of downloads) expectNoSeed(json);
  });

  it('the live store is untouched by the strip', () => {
    const state = accountState();
    planAccountExportDownloads(state);
    expect(state.savedSettlements[0].seed).toBe(TOWN_SEED);
    expect(state.savedSettlements[0].settlement._seed).toBe(TOWN_SEED);
    expect(state.savedSettlements[0].versionHistory[0].settlement._seed).toBe(TOWN_SEED);
    expect(state.campaigns[0].mapState.seed).toBe(REALM_MAP_SEED);
    expect(state.campaigns[0].instantWorld.seed).toBe(REALM_SEED);
  });
});

describe('the Library\'s "Export JSON" carries no seed', () => {
  it('the bytes written for the selected towns carry no seed anywhere', async () => {
    const written = [];
    const RealBlob = globalThis.Blob;
    vi.stubGlobal('Blob', class extends RealBlob {
      constructor(parts, opts) { super(parts, opts); written.push(parts.join('')); }
    });
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    const { result } = renderHook(() => useLibraryBulkSelect({
      saves: [savedAsh()],
      addToCampaign: () => {}, canonizeSavedSettlement: () => {}, bulkDeleteConfirmed: async () => ({ ok: true }),
      isActive: () => true, isDraft: () => true,
    }));
    act(() => { result.current.toggleMode(); });
    act(() => { result.current.toggleSelect('a'); });
    act(() => { result.current.exportBulk(); });
    expect(written, 'anchor: the export wrote one file').toHaveLength(1);
    expectNoSeed(written[0]);
  });
});

describe('the owner\'s own export still re-imports as it did', () => {
  it('the file is admitted as before, and each settlement entry prepares to the same record but for a snapshot\'s seed', async () => {
    await ensureNormalizeLoaded();
    const [{ json }] = planAccountExportDownloads(accountState());
    const admitted = validateAccountImport(json);
    expect(admitted.ok, admitted.error).toBe(true);

    // The line wrote the saved entry as it stood (this fixture carries no edit keys,
    // so the line's veil moved nothing): that is the file the line produced.
    const lineEntry = savedAsh();
    const cutEntry = JSON.parse(json).settlements[0];
    for (const restoreLifecycle of [false, true]) {
      const meta = { importedAt: null, restoreLifecycle };
      const fromLine = prepareSettlementEntry(lineEntry, meta);
      const fromCut = prepareSettlementEntry(cutEntry, meta);
      expect(fromLine.ok && fromCut.ok).toBe(true);
      // The one named difference: a history snapshot brought the seed back in.
      const stripHistorySeeds = (r) => JSON.parse(JSON.stringify(r, (k, v) => (k === '_seed' ? undefined : v)));
      expect(stripHistorySeeds(fromCut)).toEqual(stripHistorySeeds(fromLine));
      expect(JSON.stringify(fromCut).includes(TOWN_SEED), 'the re-imported record carries the seed').toBe(false);
      // and the live settlement was seedless on BOTH roads (the import's own drop).
      expect(fromLine.entry.settlement._seed).toBeUndefined();
      expect(fromLine.entry.seed).toBeNull();
    }
  });

  it('the import is untouched, so a malformed file is refused as before', () => {
    for (const bad of ['', '{}', '{"settlements": 3}', 'not json']) {
      const r = validateAccountImport(bad);
      expect(r.ok, bad).toBe(false);
    }
  });
});
