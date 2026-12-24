/**
 * @vitest-environment jsdom
 *
 * Smoke tests for src/lib/saves.js — the save/load service that backs
 * the campaign library.
 *
 * Architecture note: `saves.*` is bound at module-load time to either
 * the supabase* or local* implementations based on `isConfigured` from
 * supabase.js. Tests therefore need to mock supabase.js BEFORE importing
 * saves.js, and reset modules between describe blocks to swap mock
 * variants. We use vi.doMock + vi.resetModules + a fresh dynamic import
 * in each beforeEach.
 *
 * Coverage:
 *   1. Local backend (vi.doMock returns isConfigured: false)
 *      - round-trip via localStorage (real jsdom impl)
 *      - migrateSaveToV2 default-fills for old saves
 *      - migrateSaveToV2 is idempotent
 *      - update / delete / count / writeAll behaviour
 *   2. Supabase backend (vi.doMock returns mock fluent client + isConfigured: true)
 *      - save shapes the row to supabase schema (verifies serialization)
 *      - list maps supabase rows back to entry shape (verifies deserialization)
 *      - update sends only the partial fields that changed
 *      - toggle bundle round-trip
 */

import { describe, test, expect, beforeEach, vi } from 'vitest';

// ── Test 1: local backend (supabase mocked to unconfigured) ────────────
describe('saves — local backend round-trip', () => {
  let saves;

  beforeEach(async () => {
    localStorage.clear();
    vi.resetModules();
    // Force isConfigured=false so saves.* bind to local* implementations.
    vi.doMock('../../src/lib/supabase.js', () => ({
      supabase: null,
      isConfigured: false,
    }));
    ({ saves } = await import('../../src/lib/saves.js'));
  });

  test('isConfigured is false → local backend selected', () => {
    expect(saves.isConfigured).toBe(false);
    expect(saves.writeAll).toBeTruthy();  // local-only API surface
  });

  test('list returns [] on fresh start', async () => {
    expect(await saves.list()).toEqual([]);
  });

  test('save → list round-trips the entry shape', async () => {
    const entry = {
      name: 'Test Town',
      tier: 'village',
      settlement: { name: 'Test Town', tier: 'village', population: 800 },
      config: { settType: 'village', culture: 'germanic' },
      institutionToggles: { 'village::Economy::Marketplace': { require: true } },
      seed: 'seed-123',
    };
    const id = await saves.save(entry);
    expect(id).toBeDefined();

    const list = await saves.list();
    expect(list).toHaveLength(1);
    const loaded = list[0];
    expect(loaded.name).toBe('Test Town');
    expect(loaded.tier).toBe('village');
    // saves.list() runs migrateSettlementShape (normalizeSettlement) at
    // the boundary, so the loaded settlement carries version stamps +
    // default canonical containers in addition to the original fields.
    // toMatchObject asserts the original keys survive without requiring
    // exact equality.
    expect(loaded.settlement).toMatchObject(entry.settlement);
    expect(loaded.settlement.schemaVersion).toBeGreaterThan(0);
    expect(loaded.settlement.id).toMatch(/^s_/);
    expect(loaded.seed).toBe('seed-123');
    // Local path stores toggles at top level; institutionToggles survives.
    expect(loaded.institutionToggles).toEqual(entry.institutionToggles);
  });

  test('the day of the first save does not move on an update or an upsert', async () => {
    const id = await saves.save({ name: 'Kept Day', tier: 'town', settlement: { name: 'Kept Day' } });
    const rows = JSON.parse(localStorage.getItem('dnd_settlement_saves'));
    rows[0].savedAt = 1700000000000;
    localStorage.setItem('dnd_settlement_saves', JSON.stringify(rows));
    await saves.update(id, { name: 'Kept Day Two', timestamp: '2026-12-21T12:00:00Z' });
    await saves.upsert({ id, name: 'Kept Day Three', settlement: { name: 'Kept Day Three' } });
    const [e] = await saves.list();
    expect(e.name, 'positive control: both writes landed').toBe('Kept Day Three');
    expect(e.savedAt).toBe(1700000000000);
    expect(e.createdAt, 'a save kept in the browser has no such field').toBeUndefined();
  });

  test('migration default-fills campaignState on v1 entries at load time', async () => {
    // Plant a v1-shaped entry directly in localStorage to simulate an
    // older save written before the v2 migration shipped.
    localStorage.setItem('dnd_settlement_saves', JSON.stringify([{
      id: 99, name: 'Old Town', tier: 'town',
      settlement: { name: 'Old Town' },
      savedAt: 1700000000000,
    }]));

    const [loaded] = await saves.list();

    expect(loaded.campaignState).toBeDefined();
    expect(loaded.campaignState.phase).toBe('draft');
    expect(loaded.campaignState.eventLog).toEqual([]);
    expect(loaded.campaignState.systemState).toBeNull();
    expect(loaded.campaignState.locks).toEqual({});
    expect(loaded.campaignState.canonizedAt).toBeNull();
    expect(loaded.campaignState.lastExportAt).toBeNull();
  });

  test('migration is idempotent on already-v2 entries', async () => {
    const v2Entry = {
      id: 1, name: 'X', tier: 'village',
      settlement: { name: 'X' },
      campaignState: {
        phase: 'canon',
        eventLog: [{ id: 'ev1' }],
        systemState: { resilience: { value: 70 } },
        locks: { name: true },
        generatedAt: '2026-01-01',
        editedAt: '2026-01-02',
        canonizedAt: '2026-01-03',
        lastExportAt: null,
        narrativeDrift: null,
        exportState: null,
      },
    };
    localStorage.setItem('dnd_settlement_saves', JSON.stringify([v2Entry]));
    const [loaded] = await saves.list();
    expect(loaded.campaignState.phase).toBe('canon');
    expect(loaded.campaignState.eventLog).toEqual([{ id: 'ev1' }]);
    expect(loaded.campaignState.canonizedAt).toBe('2026-01-03');
  });

  test('update mutates an existing entry by id', async () => {
    const id = await saves.save({ name: 'Before', tier: 'village', settlement: {} });
    await saves.update(id, { name: 'After' });
    const [loaded] = await saves.list();
    expect(loaded.name).toBe('After');
  });

  test('delete removes the right entry by id', async () => {
    // Pass explicit IDs to avoid Date.now() collision on back-to-back saves
    // (the impl uses Date.now() as default ID; calls within the same
    // millisecond would assign duplicate IDs, irrelevant in real use).
    const id1 = await saves.save({ id: 1001, name: 'A', tier: 'thorp', settlement: {} });
    const id2 = await saves.save({ id: 1002, name: 'B', tier: 'hamlet', settlement: {} });
    expect(await saves.count()).toBe(2);
    await saves.delete(id1);
    const list = await saves.list();
    expect(list).toHaveLength(1);
    expect(list[0].name).toBe('B');
    expect(list[0].id).toBe(id2);
  });

  test('count only includes active local saves', async () => {
    localStorage.setItem('dnd_settlement_saves', JSON.stringify([
      { id: 1, name: 'Active', tier: 'village', settlement: {}, accessState: 'active' },
      { id: 2, name: 'Inactive', tier: 'town', settlement: {}, accessState: 'inactive_plan' },
    ]));
    expect(await saves.count()).toBe(1);
  });

  test('writeAll replaces the whole array', async () => {
    await saves.save({ name: 'A', tier: 'village', settlement: {} });
    await saves.writeAll([
      { id: 10, name: 'Replaced1', tier: 'town', settlement: {} },
      { id: 11, name: 'Replaced2', tier: 'city', settlement: {} },
    ]);
    const list = await saves.list();
    expect(list).toHaveLength(2);
    expect(list.map(s => s.name).sort()).toEqual(['Replaced1', 'Replaced2']);
  });
});

// ── Test 2: supabase backend (mocked fluent client) ────────────────────
describe('saves — supabase backend round-trip (mocked)', () => {
  let saves;
  const mockState = { rows: [], lastInsert: null, lastUpdate: null, lastRpc: null };

  beforeEach(async () => {
    mockState.rows = [];
    mockState.lastInsert = null;
    mockState.lastUpdate = null;
    mockState.lastRpc = null;

    vi.resetModules();
    vi.doMock('../../src/lib/supabase.js', () => {
      // Minimal chainable client mimicking @supabase/supabase-js for the
      // .from('settlements').select(...).order(...) shape used by saves.js.
      const builder = () => {
        let selectOptions = {};
        const chain = {
          select: (_cols, options = {}) => {
            selectOptions = options || {};
            return chain;
          },
          order: () => Promise.resolve({ data: mockState.rows, error: null }),
          eq: (col, value) => {
            const rows = mockState.rows.filter(row => row[col] === value);
            if (selectOptions?.head) return Promise.resolve({ count: rows.length, error: null });
            return Promise.resolve({ data: rows, error: null });
          },
          insert: (row) => {
            mockState.lastInsert = row;
            const id = `mock-${mockState.rows.length + 1}`;
            mockState.rows.push({ ...row, id, updated_at: new Date().toISOString() });
            return {
              select: () => ({ single: () => Promise.resolve({ data: { id }, error: null }) }),
            };
          },
          update: (partial) => {
            const filters = {};
            const execute = () => {
              const updated = mockState.rows.filter(row =>
                Object.entries(filters).every(([col, value]) => row[col] === value));
              for (const row of updated) Object.assign(row, partial);
              mockState.lastUpdate = { id: filters.id, partial };
              return Promise.resolve({
                data: updated.map(row => ({ id: row.id })),
                error: null,
              });
            };
            const mutation = {
              eq: (col, value) => {
                filters[col] = value;
                return mutation;
              },
              select: () => execute(),
              then: (resolve, reject) => execute().then(resolve, reject),
            };
            return mutation;
          },
          delete: () => {
            const filters = {};
            const deletion = {
              eq: (col, value) => {
                filters[col] = value;
                return deletion;
              },
              select: () => {
                const deleted = mockState.rows.filter(row =>
                  Object.entries(filters).every(([col, value]) => row[col] === value));
                mockState.rows = mockState.rows.filter(row => !deleted.includes(row));
                return Promise.resolve({
                  data: deleted.map(row => ({ id: row.id })),
                  error: null,
                });
              },
            };
            return deletion;
          },
        };
        return chain;
      };
      return {
        supabase: {
          from: () => builder(),
          rpc: (fn, args) => {
            mockState.lastRpc = { fn, args };
            if (fn === 'reactivate_free_settlement') {
              const row = mockState.rows.find(r => r.id === args.target_settlement_id);
              if (row) row.access_state = 'active';
              return Promise.resolve({ data: { ok: true }, error: null });
            }
            return Promise.resolve({ data: null, error: null });
          },
          auth: {
            getUser: () => Promise.resolve({ data: { user: { id: 'test-user-id' } } }),
          },
        },
        isConfigured: true,
        // saves.js now guards every network leg with withTimeout; in tests it is
        // a passthrough (the mocked client resolves synchronously).
        withTimeout: (p) => p,
      };
    });

    ({ saves } = await import('../../src/lib/saves.js'));
  });

  test('isConfigured is true → supabase backend selected', () => {
    expect(saves.isConfigured).toBe(true);
    expect(saves.writeAll).toBeNull();  // writeAll is local-only
  });

  // R7 (VEIL-FIX, the pre-deploy review of 2026-11-10, finding 5): A STALE STAMP NEVER RIDES A SAVE.
  // When the lazily loaded composer fails, the row is written WITHOUT `publicProse` (never the stamp
  // the record carried from its last save), and the failed import is not cached for the tab's life.
  test('R7: a failed composer writes the record without its old stamp, and the next save retries the import', async () => {
    let calls = 0;
    vi.doMock('../../src/components/new/publicProseCompose.js', () => {
      calls += 1;
      if (calls === 1) throw new Error('the chunk is gone');
      return { composePublicProse: () => ({ v: 'pp-1', blocks: { 'general:overview': { fresh: 'drawn now' } } }) };
    });
    const OLD = { v: 'pp-1', blocks: { 'general:overview': { stale: 'drawn before the change' } } };
    await saves.save({
      name: 'Stale Town', tier: 'town',
      settlement: { name: 'Stale Town', publicProse: OLD },
      config: { settType: 'town', culture: 'germanic' }, seed: 's1',
    });
    expect(mockState.lastInsert.data).toEqual({ name: 'Stale Town' });
    await saves.save({
      name: 'Stale Town', tier: 'town',
      settlement: { name: 'Stale Town', publicProse: OLD },
      config: { settType: 'town', culture: 'germanic' }, seed: 's1',
    });
    expect(calls).toBe(2);
    expect(mockState.lastInsert.data.publicProse).toEqual({ v: 'pp-1', blocks: { 'general:overview': { fresh: 'drawn now' } } });
    vi.doUnmock('../../src/components/new/publicProseCompose.js');
  });

  test('save shapes the row to the supabase schema', async () => {
    await saves.save({
      name: 'Mock Town',
      tier: 'town',
      settlement: { name: 'Mock Town', neighbourNetwork: [{ id: 'n1' }] },
      config: { settType: 'town', culture: 'germanic' },
      institutionToggles: { foo: { require: true } },
      seed: 's1',
      versionHistory: [{ id: 'snap-1', label: 'Before trouble', settlement: { name: 'Mock Town' } }],
    });

    const row = mockState.lastInsert;
    expect(row).toBeTruthy();
    expect(row.user_id).toBe('test-user-id');
    expect(row.name).toBe('Mock Town');
    expect(row.tier).toBe('town');
    // RE-KEYED BY CAUSE (SW-B7b, the writer): the row builder stamps the public prose
    // projection onto `data` at every cloud write (domain/display/publicProse.js), so the row
    // is the record plus `publicProse`, and nothing else moved.
    // RE-KEYED BY CAUSE (THE SURVEY'S JOIN, the twelfth chair's ruling of 2026-11-30 00:00 UTC; red on FINAL 6c277c089 alone):
    // SURVEY-FINAL's S-D-Y1-e (6a62f9f4f) stamps the DM's-own-words fact at every save, `ownWords`, an empty object when no listed
    // field is edited (Mock Town's ledger holds none).
    // RE-KEYED BY CAUSE (FIGURES, the fifteenth chair's ruling ARM P): the stamp carries its law, `law` (PUBLIC_PROSE_LAW).
    expect(row.data).toEqual({
      name: 'Mock Town', neighbourNetwork: [{ id: 'n1' }],
      publicProse: { v: 'pp-1', law: 1, blocks: expect.any(Object), ownWords: {} },
    });
    expect(row.neighbour_links).toEqual([{ id: 'n1' }]);  // extracted from settlement.neighbourNetwork
    expect(row.toggles).toBeDefined();
    expect(row.toggles.institutionToggles).toEqual({ foo: { require: true } });
    // v2 migration default-fills campaign_state on the way in
    expect(row.campaign_state).toBeDefined();
    expect(row.campaign_state.phase).toBe('draft');
    expect(Object.hasOwn(row, 'version_history')).toBe(false); // RE-AIMED (VERSIONS, 2026-12-24): nothing is written to the old column
  });

  test('list maps supabase rows back to entry shape with toggles spread', async () => {
    mockState.rows.push({
      id: 'sb-1',
      name: 'Round Trip',
      tier: 'city',
      data: { name: 'Round Trip', population: 12000 },
      config: { settType: 'city' },
      toggles: {
        institutionToggles: { 'city::Government::Citadel': { require: true } },
        categoryToggles: { Magic: { allow: true } },
        goodsToggles: {},
        servicesToggles: {},
      },
      seed: 'seed-rt',
      neighbour_links: null,
      ai_data: { summary: 'Pre-cached AI text' },
      access_state: 'active',
      version_history: [{ id: 'snap-rt', label: 'Round trip', settlement: { name: 'Round Trip' } }],
      campaign_state: {
        phase: 'canon', eventLog: [], systemState: null, locks: {},
        generatedAt: '2026-01-01', editedAt: '2026-01-02',
        canonizedAt: '2026-01-03', lastExportAt: null,
        narrativeDrift: null, exportState: null,
      },
      updated_at: '2026-01-02T00:00:00Z',
    });

    const [e] = await saves.list();
    expect(e.id).toBe('sb-1');
    expect(e.name).toBe('Round Trip');
    // See the local-backend round-trip test above for the rationale:
    // migrateSettlementShape adds canonical version stamps + container
    // defaults to every loaded settlement.
    expect(e.settlement).toMatchObject({ name: 'Round Trip', population: 12000 });
    expect(e.settlement.schemaVersion).toBeGreaterThan(0);
    // Toggles bundle is spread back to top-level keys.
    expect(e.institutionToggles).toEqual({ 'city::Government::Citadel': { require: true } });
    expect(e.categoryToggles).toEqual({ Magic: { allow: true } });
    expect(e.goodsToggles).toEqual({});
    expect(e.servicesToggles).toEqual({});
    expect(e.aiData).toEqual({ summary: 'Pre-cached AI text' });
    expect(Object.hasOwn(e, 'versionHistory')).toBe(false); // RE-AIMED (VERSIONS, 2026-12-24): the old column is read no more
    expect(e.campaignState.phase).toBe('canon');
    expect(e.campaignState.canonizedAt).toBe('2026-01-03');
  });

  test('the day a row was created is handed on, apart from the day of its update, and no write carries it back', async () => {
    const row = { user_id: 'test-user-id', name: 'Dated', tier: 'town', data: { name: 'Dated' }, config: {}, access_state: 'active', updated_at: '2026-12-21T12:00:00Z' };
    mockState.rows.push({ ...row, id: 'd-1', created_at: '2026-12-06T12:00:00Z' }, { ...row, id: 'd-2' });
    const [dated, unknown] = await saves.list();
    expect(dated.createdAt).toBe('2026-12-06T12:00:00Z');
    expect(dated.timestamp).toBe('2026-12-21T12:00:00Z');
    expect(unknown.createdAt, 'a read that did not bring the day says so, and never lends the day of the update').toBeNull();
    await saves.update('d-1', dated);
    await saves.save(dated);
    const written = [...Object.keys(mockState.lastUpdate.partial), ...Object.keys(mockState.lastInsert)];
    expect(written, 'positive control: the two writes were read').toEqual(expect.arrayContaining(['name', 'data', 'user_id']));
    expect(written.filter((k) => /created/i.test(k))).toEqual([]);
  });

  test('inactive supabase rows load as retained metadata without settlement payload', async () => {
    mockState.rows.push({
      id: 'inactive-1',
      name: 'Retained Town',
      tier: 'city',
      data: { name: 'Retained Town', population: 14000 },
      config: { settType: 'city' },
      toggles: { institutionToggles: { x: true } },
      seed: 'hidden-seed',
      ai_data: { summary: 'hidden' },
      access_state: 'inactive_plan',
      inactive_reason: 'premium_downgrade',
      inactive_since: '2026-06-05T00:00:00Z',
      retention_expires_at: '2026-09-05T00:00:00Z',
      campaign_state: null,
      version_history: [],
      updated_at: '2026-06-05T00:00:00Z',
    });

    const [e] = await saves.list();
    expect(e.accessState).toBe('inactive_plan');
    expect(e.settlement).toBeNull();
    expect(e.config).toBeNull();
    expect(e.seed).toBeNull();
    expect(e.retentionExpiresAt).toBe('2026-09-05T00:00:00Z');
  });

  test('count filters to active supabase rows and reactivation uses the RPC', async () => {
    mockState.rows.push(
      { id: 'active-1', access_state: 'active' },
      { id: 'inactive-1', access_state: 'inactive_plan' },
    );
    expect(await saves.count()).toBe(1);
    await saves.reactivateFreeSettlement('inactive-1');
    expect(mockState.lastRpc).toEqual({
      fn: 'reactivate_free_settlement',
      args: { target_settlement_id: 'inactive-1' },
    });
  });

  test('update sends only the partial fields that changed', async () => {
    mockState.rows.push({
      id: 'upd-1', user_id: 'test-user-id',
      name: 'Original', tier: 'town', data: { name: 'Original' },
      toggles: null, campaign_state: { phase: 'draft' },
      updated_at: '2026-01-01T00:00:00Z',
    });

    await saves.update('upd-1', {
      name: 'Updated',
      campaignState: {
        phase: 'canon', eventLog: [], systemState: null, locks: {},
        generatedAt: null, editedAt: null, canonizedAt: '2026-02-01',
        lastExportAt: null, narrativeDrift: null, exportState: null,
      },
      versionHistory: [{ id: 'snap-upd', label: 'Updated snapshot' }],
    });

    expect(mockState.lastUpdate.id).toBe('upd-1');
    expect(mockState.lastUpdate.partial.name).toBe('Updated');
    expect(mockState.lastUpdate.partial.campaign_state.phase).toBe('canon');
    expect(Object.hasOwn(mockState.lastUpdate.partial, 'version_history')).toBe(false); // RE-AIMED (VERSIONS, 2026-12-24): nor written
    // tier wasn't passed → shouldn't appear in the update
    expect(mockState.lastUpdate.partial.tier).toBeUndefined();
    // settlement wasn't passed → no data/neighbour_links update
    expect(mockState.lastUpdate.partial.data).toBeUndefined();
    expect(mockState.lastUpdate.partial.neighbour_links).toBeUndefined();
  });
});
