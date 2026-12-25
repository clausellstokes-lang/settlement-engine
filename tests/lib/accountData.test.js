/**
 * tests/lib/accountData.test.js: the account-deletion request.
 *
 * requestAccountDeletion is a SOFT-DELETE *request*: it routes to the server (edge function preferred, table fallback)
 * and NEVER hard-deletes client-side. In local/mock mode it resolves queued.
 * (The account's file, whose cases stood here, went on 2026-12-25.)
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
});

async function load({ isConfigured = false, supabase = null } = {}) {
  vi.resetModules();
  vi.doMock('../../src/lib/supabase.js', () => ({ isConfigured, supabase }));
  return import('../../src/lib/accountData.js');
}

describe('requestAccountDeletion — soft-delete request, never hard delete', () => {
  it('resolves queued in local/mock mode without any client deletion', async () => {
    const { requestAccountDeletion } = await load({ isConfigured: false, supabase: null });
    const res = await requestAccountDeletion({ id: 'u1', email: 'me@x.test' });
    expect(res.status).toBe('queued');
    expect(typeof res.requestedAt).toBe('string');
  });

  it('prefers the account-actions edge function with request_deletion', async () => {
    const invoke = vi.fn().mockResolvedValue({ data: { ok: true }, error: null });
    const insert = vi.fn();
    const supabase = { functions: { invoke }, from: () => ({ insert }) };
    const { requestAccountDeletion } = await load({ isConfigured: true, supabase });

    const res = await requestAccountDeletion({ id: 'u1', email: 'me@x.test' });

    expect(invoke).toHaveBeenCalledWith('account-actions', { body: { action: 'request_deletion' } });
    expect(insert).not.toHaveBeenCalled(); // edge function succeeded; no table fallback
    expect(res.status).toBe('queued');
  });

  it('falls back to a deletion_requests row when the edge function is unavailable', async () => {
    const invoke = vi.fn().mockResolvedValue({ data: null, error: { message: 'not found' } });
    const insert = vi.fn().mockResolvedValue({ error: null });
    const from = vi.fn().mockReturnValue({ insert });
    const supabase = { functions: { invoke }, from };
    const { requestAccountDeletion } = await load({ isConfigured: true, supabase });

    const res = await requestAccountDeletion({ id: 'u1', email: 'me@x.test' });

    expect(from).toHaveBeenCalledWith('deletion_requests');
    expect(insert).toHaveBeenCalledTimes(1);
    const row = insert.mock.calls[0][0];
    expect(row.user_id).toBe('u1');
    expect(row.email).toBe('me@x.test');
    expect(res.status).toBe('queued');
  });

  it('throws a safe message if the request cannot be filed', async () => {
    const invoke = vi.fn().mockResolvedValue({ data: null, error: { message: 'no fn' } });
    const insert = vi.fn().mockResolvedValue({ error: { message: 'rls denied' } });
    const supabase = { functions: { invoke }, from: () => ({ insert }) };
    const { requestAccountDeletion } = await load({ isConfigured: true, supabase });

    await expect(requestAccountDeletion({ id: 'u1' })).rejects.toThrow('The deletion request was not sent.');
  });
});

// NEW WORDS 13, row 990: the page names the days; the server's own file is read beside the figure.
it('the days the page names are the server\'s own default', async () => {
  const { readFileSync } = await import('node:fs');
  const { DELETION_GRACE_DAYS } = await import('../../src/lib/accountData.js');
  const server = readFileSync('supabase/functions/account-actions/index.ts', 'utf8');
  const fallback = /Deno\.env\.get\("DELETION_GRACE_DAYS"\)[\s\S]{0,160}\? raw : (\d+);/.exec(server);
  expect(Number(fallback?.[1])).toBe(DELETION_GRACE_DAYS);
});
