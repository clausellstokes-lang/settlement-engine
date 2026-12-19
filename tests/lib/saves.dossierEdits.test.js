/**
 * @vitest-environment jsdom
 *
 * saves.dossierEdits.test.js: THE MAKER'S OWN READ CARRIES THE EDITS (EDIT KIT 1; the chair's ruling (1) of 16:47 UTC on
 * 2026-12-18). The library's full read (`supabaseList`) names 225's `dossier_edits` column and carries its list onto the save
 * entry, where the edit kit reads it; a row without the column reads as no edits.
 */
import { describe, test, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('the maker\'s read names dossier_edits', () => {
  test('supabaseList\'s SELECT includes the column', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/lib/saves.js'), 'utf-8');
    const start = source.indexOf('async function supabaseList(');
    const body = source.slice(start, source.indexOf('\nasync function ', start + 1));
    expect(body.match(/\.select\((['"`])([\s\S]*?)\1\)/)[2].split(/,\s*/)).toContain('dossier_edits');
  });
});

describe('the maker\'s read carries the list (supabase mocked)', () => {
  let saves;
  const mockState = { rows: [] };
  beforeEach(async () => {
    mockState.rows = [];
    vi.resetModules();
    vi.doMock('../../src/lib/supabase.js', () => {
      const chain = { select: () => chain, order: () => Promise.resolve({ data: mockState.rows, error: null }), eq: () => Promise.resolve({ data: [], error: null }) };
      return { supabase: { from: () => chain, rpc: () => Promise.resolve({ data: null, error: null }),
        auth: { getUser: () => Promise.resolve({ data: { user: { id: 'u1' } } }) } }, isConfigured: true };
    });
    ({ saves } = await import('../../src/lib/saves.js'));
  });
  const row = (extra) => ({ id: 'sb-1', name: 'Quillmere', tier: 'village', data: { name: 'Quillmere', tier: 'village', npcs: [] },
    config: { settType: 'village' }, access_state: 'active', updated_at: new Date().toISOString(), ...extra });

  test('the edits ride onto the entry', async () => {
    const edits = [{ path: ['history', 'founding', 'reason'], html: 'A ford.', font: 'lora', size: 'body', ink: 'ink' }];
    mockState.rows.push(row({ dossier_edits: edits }));
    const [entry] = await saves.list();
    expect(entry.dossier_edits).toEqual(edits);
  });
  test('a row without the column reads as no edits', async () => {
    mockState.rows.push(row({}));
    const [entry] = await saves.list();
    expect(entry.dossier_edits).toEqual([]);
  });
});

/**
 * THE MAKER'S READ SURVIVES A TABLE WITHOUT THE COLUMN (EDIT KIT 2, K4b; Z-7 point 10 (e)): where the database answers that the
 * edits' column does not exist, the library is read again without it and carries no edits; any other failure fails as before.
 */
describe('the maker\'s read on a table 225 has not reached', () => {
  let saves;
  const state = { answer: () => ({ data: [], error: null }), selects: [] };
  beforeEach(async () => {
    state.selects = [];
    vi.resetModules();
    vi.doMock('../../src/lib/supabase.js', () => {
      const from = () => {
        let cols = '';
        const chain = { select: (c) => { cols = c; state.selects.push(c); return chain; },
          order: () => Promise.resolve(state.answer(cols)), eq: () => Promise.resolve({ data: [], error: null }) };
        return chain;
      };
      return { supabase: { from, rpc: () => Promise.resolve({ data: null, error: null }),
        auth: { getUser: () => Promise.resolve({ data: { user: { id: 'u1' } } }) } }, isConfigured: true };
    });
    ({ saves } = await import('../../src/lib/saves.js'));
  });
  const row = { id: 'sb-1', name: 'Quillmere', tier: 'village', data: { name: 'Quillmere', tier: 'village', npcs: [] },
    config: { settType: 'village' }, access_state: 'active', updated_at: new Date().toISOString() };
  const missing = { code: '42703', message: 'column settlements.dossier_edits does not exist' };

  test('the database\'s own answer naming the column: read again without it, the library whole, no edits', async () => {
    state.answer = (cols) => (cols.includes('dossier_edits') ? { data: null, error: missing } : { data: [row], error: null });
    const entries = await saves.list();
    expect(state.selects).toHaveLength(2);
    expect(state.selects[1].split(/,\s*/)).toEqual(state.selects[0].split(/,\s*/).filter((c) => c !== 'dossier_edits'));
    expect(entries).toHaveLength(1);
    expect(entries[0].dossier_edits).toEqual([]);
  });
  test('any other failure fails as it does today, with no second read', async () => {
    for (const error of [{ code: '42703', message: 'column settlements.other does not exist' }, { code: '42501', message: 'permission denied dossier_edits' }, { message: 'network' }]) {
      state.selects = [];
      state.answer = () => ({ data: null, error });
      await expect(saves.list()).rejects.toBeTruthy();
      expect(state.selects).toHaveLength(1);
    }
  });
});
