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
 * from the new file equals the one it prepared from the old file, field for field.
 * (Until ruling 129-S10 one exception was named: a version-history snapshot brought the
 * town's seed back in from an old file. The import now drops a snapshot's seed itself.)
 */
import { withoutAges } from '../../src/domain/people/ageStaysHere.js';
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
  it('the file is admitted as before, and each settlement entry prepares to the same record (no kept version is in it, and the import brings none in)', async () => {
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
      // RE-AIMED (VERSIONS, 2026-12-24): the line's file held an earlier version and the cut's holds none; the import brings
      // none in, so both prepare to the SAME record, and only the first is told that something was left out.
      expect(Object.hasOwn(cutEntry, 'versionHistory')).toBe(false);
      expect(fromCut.entry).toEqual(fromLine.entry);
      expect([fromCut.restoreNotices, (fromLine.restoreNotices || []).length]).toEqual([undefined, restoreLifecycle ? 1 : 0]);
      expect(JSON.stringify(fromLine).includes(TOWN_SEED), 'the line\'s file re-imports with no seed either').toBe(false);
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

// ── THE VALUE BAR (ruling 129-S4) ─────────────────────────────────────────────────────────
// A key list is not the bar: a born town's receipt and a realm's records carry seed VALUES under
// other names. Born towns and a composed realm (its members included) go through both files, and
// the written bytes are searched for every seed value they were born from, in every form.
describe('both files carry no seed VALUE (ruling 129-S4)', async () => {
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
  const { composeInstantWorld } = await import('../../src/lib/instantWorld/composeInstantWorld.js');
  await loadGenerationLawPayloads();
  const TOWN_SEEDS = ['valuebar-town-k3x9q2', 'valuebar-city-77m1zq'];
  const towns = TOWN_SEEDS.map((seed, i) => {
    const s = generateSettlementPipeline(birthConfig({ settType: i ? 'city' : 'town' }), null, { seed, customContent: {} });
    return { id: `t${i}`, name: s.name, tier: s.tier, seed, settlement: s, config: { ...(s.config || {}), _seed: seed } };
  });
  const REALM_SEED = 'valuebarrealm4q';
  const realm = composeInstantWorld({ seed: REALM_SEED, basicConfig: { realmSize: 'small' } });
  const members = realm.settlements.map((m) => ({ id: m.id, name: m.name, tier: m.tier, seed: m.seed, settlement: m.settlement, config: m.config }));
  const seedsOf = [...TOWN_SEEDS, REALM_SEED, ...members.map((m) => String(m.seed))];

  /** Every form a seed value takes: bare, and as the prefix of a member's own. */
  function seedHits(json) {
    return seedsOf.filter((seed) => json.includes(seed));
  }

  it('the fixture is live: the stored records carry each seed by value', () => {
    const missing = towns.filter((t) => !JSON.stringify(t.settlement.generationCoherenceReceipt).includes(t.seed)).map((t) => t.seed);
    expect(missing, 'towns whose stored receipt does not hold their seed').toEqual([]);
    expect(members.length).toBeGreaterThan(1);
    expect(members.every((m) => String(m.seed).startsWith(`${REALM_SEED}::iw`))).toBe(true);
  });

  it('the Account\'s file carries no seed value, for the towns and the realm', () => {
    const downloads = planAccountExportDownloads({
      auth: { user: { id: 'u1', email: 'me@x.test' }, tier: 'premium' },
      savedSettlements: [...towns, ...members],
      campaigns: [realm.campaign],
    });
    expect(downloads.flatMap(({ filename, json }) => seedHits(json).map((seed) => `${filename}: ${seed}`))).toEqual([]);
    expect(downloads[0].json, 'anchor: the towns travel').toContain(towns[0].name);
  });

  it('the Library\'s file carries no seed value', async () => {
    const written = [];
    const RealBlob = globalThis.Blob;
    vi.stubGlobal('Blob', class extends RealBlob { constructor(parts, opts) { super(parts, opts); written.push(parts.join('')); } });
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    const saves = [...towns, ...members];
    const { result } = renderHook(() => useLibraryBulkSelect({
      saves, addToCampaign: () => {}, canonizeSavedSettlement: () => {}, bulkDeleteConfirmed: async () => ({ ok: true }),
      isActive: () => true, isDraft: () => true,
    }));
    act(() => { result.current.toggleMode(); });
    for (const s of saves) act(() => { result.current.toggleSelect(s.id); });
    act(() => { result.current.exportBulk(); });
    expect(written).toHaveLength(1);
    expect(seedHits(written[0])).toEqual([]);
    expect(written[0], 'anchor: the towns travel').toContain(towns[0].name);
  });

  it('a born town re-imports to the line\'s record but for the receipt\'s seed and its evidence value', async () => {
    await ensureNormalizeLoaded();
    const [{ json }] = planAccountExportDownloads({ auth: { user: { email: 'me@x.test' } }, savedSettlements: [towns[0]], campaigns: [] });
    const meta = { importedAt: null, restoreLifecycle: true };
    const fromLine = prepareSettlementEntry(towns[0], meta);
    const fromCut = prepareSettlementEntry(JSON.parse(json).settlements[0], meta);
    expect(fromLine.ok && fromCut.ok).toBe(true);
    const lessSeeds = (r) => {
      const copy = JSON.parse(JSON.stringify(r, (k, v) => (k === 'seed' || k === '_seed' ? undefined : v)));
      for (const j of copy.entry.settlement.generationCoherenceReceipt?.judgments || []) {
        for (const row of j.evidence || []) if (row.path === 'seed') delete row.evidence;
      }
      return copy;
    };
    // RANKS A (2026-12-24): nobody's age leaves the record, so the file's people come back without it and the line's hold it
    expect(JSON.stringify(fromLine)).toMatch(/"physical":\{[^}]*"age":/);
    expect(JSON.stringify(fromCut)).not.toMatch(/"physical":\{[^}]*"age":/); // anchored: the same record from the line is found to hold it on the line above, and the two are held equal but for it on the line below
    expect(lessSeeds(fromCut)).toEqual(withoutAges(lessSeeds(fromLine)));
    expect(JSON.stringify(fromCut).includes(towns[0].seed), 'the re-imported record carries the seed').toBe(false);
  });

  it('a reader of the file loses only the receipt\'s seed and its evidence value', () => {
    const [{ json }] = planAccountExportDownloads({ auth: { user: { email: 'me@x.test' } }, savedSettlements: [towns[0]], campaigns: [] });
    const filed = JSON.parse(json).settlements[0].settlement.generationCoherenceReceipt;
    const stored = towns[0].settlement.generationCoherenceReceipt;
    const lessSeed = JSON.parse(JSON.stringify(stored, (k, v) => (k === 'seed' ? undefined : v)));
    for (const j of lessSeed.judgments) for (const row of j.evidence || []) if (row.path === 'seed') delete row.evidence;
    expect(filed).toEqual(lessSeed);
  });
});
