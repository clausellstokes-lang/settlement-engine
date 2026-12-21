/**
 * @vitest-environment jsdom
 *
 * THE READ OF ONE SAVED ROW (TOWN SECOND 8, unit 7 (c)): `saves.read(id)` reads the one row of that id from the table the library's
 * list reads, by the list's own columns, through the list's own admission, to the list's own entry; no row answers null; a failure
 * throws; a table without the edits' column is read again without it, as the list is. On the device's own library: the row of that id.
 */
import { describe, test, expect, beforeEach, vi } from 'vitest';

const row = (extra) => ({ id: 'sb-1', name: 'Quillmere', tier: 'village', data: { name: 'Quillmere', tier: 'village', npcs: [] },
  config: { settType: 'village' }, access_state: 'active', updated_at: '2026-12-21T00:00:00.000Z', ...extra });

describe('the one row\'s read, on the server', () => {
  let saves;
  const state = { answer: (_cols, _asks) => ({ data: [], error: null }), asks: [] };
  beforeEach(async () => {
    state.asks = [];
    state.answer = () => ({ data: [], error: null });
    vi.resetModules();
    vi.doMock('../../src/lib/supabase.js', () => {
      const from = (table) => {
        const ask = { table, cols: '', eq: [], limit: null };
        state.asks.push(ask);
        const chain = { select: (c) => { ask.cols = c; return chain; }, eq: (k, v) => { ask.eq.push([k, v]); return chain; },
          limit: (n) => { ask.limit = n; return Promise.resolve(state.answer(ask.cols, ask)); },
          order: () => Promise.resolve(state.answer(ask.cols, ask)) };
        return chain;
      };
      return { supabase: { from, rpc: () => Promise.resolve({ data: null, error: null }),
        auth: { getUser: () => Promise.resolve({ data: { user: { id: 'u1' } } }) } }, isConfigured: true };
    });
    ({ saves } = await import('../../src/lib/saves.js'));
  });

  test('it asks the list\'s table for the list\'s own columns, the one row of that id', async () => {
    await saves.list();
    await saves.read('sb-1');
    const [list, one] = state.asks;
    expect(one.table).toBe(list.table);
    expect(one.cols.split(/,\s*/).sort()).toEqual(list.cols.split(/,\s*/).sort());
    expect(one.eq).toEqual([['id', 'sb-1']]);
    expect(one.limit).toBe(1);
  });
  test('the row comes back as the list\'s own entry, its hides with it', async () => {
    const hides = { 'npc.a': { revealDm: false } };
    state.answer = () => ({ data: [row({ gallery_member_overrides: hides })], error: null });
    const [listed] = await saves.list();
    const one = await saves.read('sb-1');
    expect(one).toEqual(listed);
    expect(one.gallery_member_overrides).toEqual(hides);
  });
  test('no row answers null; a row of another id answers null', async () => {
    expect(await saves.read('sb-1')).toBeNull();
    state.answer = () => ({ data: [row({ id: 'sb-2' })], error: null });
    expect(await saves.read('sb-1')).toBeNull();
  });
  test('a failure throws', async () => {
    for (const error of [{ code: '42501', message: 'permission denied' }, { message: 'network' }, { code: '42703', message: 'column settlements.other does not exist' }]) {
      state.asks = [];
      state.answer = () => ({ data: null, error });
      await expect(saves.read('sb-1')).rejects.toBeTruthy();
      expect(state.asks).toHaveLength(1);
    }
  });
  test('a table without the edits\' column is read again without it, the same one row', async () => {
    state.answer = (cols) => (cols.includes('dossier_edits') ? { data: null, error: { code: '42703', message: 'column settlements.dossier_edits does not exist' } } : { data: [row({})], error: null });
    const one = await saves.read('sb-1');
    expect(state.asks).toHaveLength(2);
    expect(state.asks[1].cols.split(/,\s*/).sort()).toEqual(state.asks[0].cols.split(/,\s*/).filter((c) => c !== 'dossier_edits').sort());
    expect(state.asks[1].eq).toEqual([['id', 'sb-1']]);
    expect(one.id).toBe('sb-1');
    expect(one.dossier_edits).toEqual([]);
  });
});

describe('the one row\'s read, on the device\'s own library', () => {
  let saves;
  beforeEach(async () => {
    localStorage.clear();
    vi.resetModules();
    vi.doMock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
    ({ saves } = await import('../../src/lib/saves.js'));
  });
  test('the row of that id as the list gives it, or null', async () => {
    const id = await saves.save({ name: 'Quillmere', tier: 'village', settlement: { name: 'Quillmere', tier: 'village', npcs: [] }, config: { settType: 'village' } });
    const listed = (await saves.list()).find((e) => String(e.id) === String(id));
    expect(listed).toBeTruthy();
    expect(await saves.read(id)).toEqual(listed);
    expect(await saves.read(String(id))).toEqual(listed);
    expect(await saves.read('not-there')).toBeNull();
  });
});
