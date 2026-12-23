/**
 * dossierRightsReading.test.js (NEW WORDS 13, row 997): asked whether the account holds a right to a bought PDF, the reader answers yes,
 * no, or null where the reading failed. A failed reading is never "no": the person is about to delete what the right hangs on.
 */
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const h = vi.hoisted(() => ({ answer: vi.fn() }));
vi.mock('../../src/lib/supabase.js', () => {
  const query = { select: () => query, eq: () => query, limit: () => h.answer() };
  return { isConfigured: true, supabase: { from: () => query } };
});

import { holdsAnyDossierEntitlement } from '../../src/lib/dossierEntitlements.js';
import { everyRow } from '../helpers/everyRow.js';

const beforeRow = () => { vi.spyOn(console, 'error').mockImplementation(() => {}); };
beforeEach(beforeRow);
const afterRow = () => { vi.restoreAllMocks(); };
afterEach(afterRow);
const betweenRows = async () => { await afterRow(); await beforeRow(); };

test('every row: %s', () => everyRow([
  ['a right', async () => ({ data: [{ save_id: 's1' }], error: null }), true],
  ['no right', async () => ({ data: [], error: null }), false],
  ['a refused reading', async () => ({ data: null, error: { message: 'down' } }), null],
  ['a reading that was thrown', async () => { throw new Error('offline'); }, null],
], async (_what, answer, said) => {
  h.answer.mockImplementation(answer);
  expect(await holdsAnyDossierEntitlement()).toBe(said);
}, betweenRows));
