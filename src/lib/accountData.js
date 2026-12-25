/**
 * accountData.js: the account-deletion request of the Account page's "Data and privacy".
 *
 * requestAccountDeletion(user) files a SOFT-DELETE request, never a client hard-delete. It routes to the `account-actions` edge function if
 * present; otherwise it records a row in `deletion_requests`. The browser deliberately CANNOT erase the account itself (RLS forbids it): a
 * server job processes the request after a grace window. Returns { status, requestedAt }.
 *
 * The file of a person's data that this module also made, and its way back in, are gone (the owner's word of 2026-12-25).
 */

import { supabase, isConfigured } from './supabase.js';

/**
 * The days between a deletion request and the closing of the account, as the page says them. The server's own window is
 * `DELETION_GRACE_DAYS` in supabase/functions/account-actions/index.ts; tests/lib/accountData.test.js reads that file beside this
 * figure (NEW WORDS 13, row 990).
 */
export const DELETION_GRACE_DAYS = 7;

/**
 * File a SOFT-DELETE account-deletion request. Never hard-deletes client-side.
 *
 * Path 1 (preferred): an `account-actions` edge function with { action:
 * 'request_deletion' } — a server endpoint that flags the account and schedules
 * erasure after a grace window.
 * Path 2 (fallback): insert into a `deletion_requests` table (RLS lets a user
 * file their own request only).
 *
 * In local/mock mode (no Supabase) we resolve a synthetic queued result so the
 * UI flow is exercisable without a backend.
 *
 * @param {{ id?: string, email?: string }} user
 * @returns {Promise<{ status: 'queued', requestedAt: string }>}
 */
export async function requestAccountDeletion(user) {
  const requestedAt = new Date().toISOString();

  if (!isConfigured || !supabase) {
    // Local dev: no backend to route to; report queued so the UI can confirm.
    return { status: 'queued', requestedAt };
  }

  // Preferred: dedicated server endpoint.
  try {
    const { error } = await supabase.functions.invoke('account-actions', {
      body: { action: 'request_deletion' },
    });
    if (!error) return { status: 'queued', requestedAt };
  } catch {
    // Fall through to the table path.
  }

  // Fallback: record a deletion request row (server job picks it up).
  const { error: tableErr } = await supabase
    .from('deletion_requests')
    .insert({ user_id: user?.id || null, email: user?.email || null, requested_at: requestedAt });
  if (tableErr) {
    throw new Error('The deletion request was not sent.', { cause: tableErr });
  }
  return { status: 'queued', requestedAt };
}
