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
