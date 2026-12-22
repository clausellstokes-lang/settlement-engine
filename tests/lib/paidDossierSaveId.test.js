/**
 * paidDossierSaveId.test.js: THE RIGHT THIS VERY PAYMENT WROTE (MEND 1, unit (L2); the twenty-fifth chair's order of 00:32 UTC on
 * 2026-12-22). The page's question after a paid return, its two filters run: another payment's right is not this one's, and a right
 * that was taken back is not a yes. A failed read is not a "no".
 */
import { beforeEach, expect, it, vi } from 'vitest';

const DB = vi.hoisted(() => ({ rows: [], error: null, table: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: (table) => {
    DB.table = table;
    let rows = DB.rows;
    const q = { select: () => q, eq: (col, val) => { rows = rows.filter((r) => r[col] === val); return q; },
      maybeSingle: async () => (DB.error || rows.length > 1 ? { data: null, error: DB.error ?? { message: 'more than one row' } } : { data: rows[0] ?? null, error: null }) };
    return q;
  } },
}));
import { fetchPaidDossierSaveId } from '../../src/lib/dossierEntitlements.js';

const row = (stripe_session_id, save_id, status = 'active') => ({ stripe_session_id, save_id, status });
beforeEach(() => { Object.assign(DB, { rows: [], error: null, table: null }); });

it('its own payment\'s row alone', async () => {
  DB.rows = [row('cs_other', 's2')];
  expect(await fetchPaidDossierSaveId('cs_mine')).toBeNull();
  expect(DB.table).toBe('dossier_entitlements');
  DB.rows.push(row('cs_mine', 's1'));
  expect(await fetchPaidDossierSaveId('cs_mine')).toBe('s1');
});

it('a right that was taken back is not a yes', async () => {
  DB.rows = [row('cs_mine', 's1', 'clawed_back')];
  expect(await fetchPaidDossierSaveId('cs_mine')).toBeNull();
  DB.rows = [row('cs_mine', 's1')];
  expect(await fetchPaidDossierSaveId('cs_mine')).toBe('s1');
});

it('a failed read is thrown, never told as a "no"', async () => {
  DB.error = { message: 'down' };
  await expect(fetchPaidDossierSaveId('cs_mine')).rejects.toMatchObject({ message: 'down' });
});
