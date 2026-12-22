/**
 * The second pass, sheet 8, rows 767 and 780: a reading of "was this PDF bought" that failed is not a "no". The real
 * function, run against a failed answer and against a throw; the purchase's guard beside it still reads both as "no".
 */
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';

const rpc = vi.hoisted(() => vi.fn());
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: { rpc } }));

import { fetchDossierBought, fetchHasDossierEntitlement } from '../../src/lib/dossierEntitlements.js';

beforeEach(() => { rpc.mockReset(); vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { vi.restoreAllMocks(); });

describe('the third answer: not known', () => {
  test('a failed answer', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'no answer' } });
    expect(await fetchDossierBought('s1')).toBeNull();
    expect(await fetchHasDossierEntitlement('s1')).toBe(false);
  });

  test('a throw', async () => {
    rpc.mockRejectedValue(new Error('the line dropped'));
    expect(await fetchDossierBought('s1')).toBeNull();
    expect(await fetchHasDossierEntitlement('s1')).toBe(false);
  });

  test('an answer that arrives is yes or no', async () => {
    rpc.mockResolvedValueOnce({ data: true, error: null }).mockResolvedValueOnce({ data: false, error: null });
    expect(await fetchDossierBought('s1')).toBe(true);
    expect(await fetchDossierBought('s1')).toBe(false);
  });
});
