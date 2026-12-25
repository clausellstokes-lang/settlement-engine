/**
 * @vitest-environment jsdom
 *
 * tests/ui/adminUsersPanel.test.jsx — Phase A4 user-management UI contract.
 *
 * Proves (the A4 UI TEST GATE):
 *   • The panel renders the REDACTED summary from admin_user_summary (masked
 *     email + counts + status), never a raw email.
 *   • "Show full email" PROMPTS for a reason and calls the full RPC
 *     (get_user_full) with that reason; the unmasked email then renders.
 *   • Each action button invokes the RIGHT edge action with the right shape
 *     (issue_warning, set_account_banned, diagnostic_bundle full, etc.).
 *   • The panel is HIDDEN for a non-elevated user (AdminPanel gate).
 *
 * supabase.functions.invoke is mocked; we assert on the action names/payloads.
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor, within } from '@testing-library/react';

afterEach(cleanup);

const invoke = vi.fn();
vi.mock('../../src/lib/supabase.js', () => ({
  supabase: { functions: { invoke: (...a) => invoke(...a) } },
  // isConfigured:false routes authSecurity's reauthenticateWithPassword to its
  // no-op MOCK (the two-key modal reauth resolves without a real backend).
  isConfigured: false,
}));

const REDACTED_SUMMARY = {
  id: 'user-123',
  role: 'user', tier: 'free', is_founder: false,
  display_name: 'Alice', email_masked: 'a***@example.com',
  credits: 12, account_age_days: 30,
  settlements: 4, gallery_items: 1, campaigns: 2, tickets: 0, warnings: 1,
  disabled: false, banned: false, redacted: true,
};

/** Route an admin-actions call by its `action` to a canned response. */
function routeInvoke({ summary = REDACTED_SUMMARY } = {}) {
  return vi.fn(async (_fn, { body }) => {
    switch (body.action) {
      case 'list_users':
        return { data: { users: [{ id: 'user-123', display_name: 'Alice', email_masked: 'a***@example.com', role: 'user' }] }, error: null };
      case 'get_user_summary':
        return { data: { summary }, error: null };
      case 'get_user_full':
        return { data: { user: { email: 'alice@example.com' } }, error: null };
      default:
        return { data: { success: true }, error: null };
    }
  });
}

async function importPanel() {
  return (await import('../../src/components/admin/AdminUsersPanel.jsx')).default;
}

/** Search + open the single user so the redacted summary is on screen. */
async function openAlice() {
  fireEvent.click(screen.getByRole('button', { name: /search/i }));
  const row = await screen.findByText('a***@example.com');
  fireEvent.click(row);
  await screen.findByText(/account age/i);
}

/** Fill the in-app TextInputDialog (by its label) and submit it. The submit
 *  button is scoped to the dialog so it can't collide with the action button
 *  (e.g. "Issue" vs "Issue warning") that remains in the DOM behind the modal. */
async function fillDialog(labelRe, value, submitRe) {
  const dialog = await screen.findByRole('dialog');
  const input = within(dialog).getByLabelText(labelRe);
  fireEvent.change(input, { target: { value } });
  fireEvent.click(within(dialog).getByRole('button', { name: submitRe }));
}

/** Drive the TWO-KEY modal: (optional value), retype the account id, password,
 *  then Confirm. Returns after the confirm click. */
async function submitTwoKey(accountId, { value, reason, submit = /^(confirm|ban account|enable account)$/i } = {}) {
  const dialog = await screen.findByRole('dialog');
  if (value !== undefined) {
    fireEvent.change(within(dialog).getByLabelText(/credits to add/i), { target: { value } });
  }
  if (reason !== undefined) {
    fireEvent.change(within(dialog).getByLabelText('Reason, as this person will read it'), { target: { value: reason } });
  }
  fireEvent.change(within(dialog).getByLabelText(/type this id/i), { target: { value: accountId } });
  fireEvent.change(within(dialog).getByLabelText(/your account password/i), { target: { value: 'hunter2' } });
  fireEvent.click(within(dialog).getByRole('button', { name: submit }));
}

describe('AdminUsersPanel — A4 user-management UI', () => {
  beforeEach(() => {
    invoke.mockReset();
    invoke.mockImplementation(routeInvoke());
  });

  test('renders the REDACTED summary (masked email + counts), never a raw email', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();

    // Masked email is shown; the raw email is NOT in the DOM.
    expect(screen.getAllByText('a***@example.com').length).toBeGreaterThan(0);
    expect(screen.queryByText('alice@example.com')).toBeNull();
    // A redacted counter renders.
    expect(screen.getByText(/settlements/i)).toBeTruthy();
  });

  test('reveal-full PROMPTS for a reason and calls get_user_full with it', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();

    fireEvent.click(screen.getByRole('button', { name: /show full email/i }));
    await fillDialog(/reason/i, 'GDPR request #9', /confirm/i);

    await waitFor(() => {
      expect(invoke).toHaveBeenCalledWith('admin-actions', {
        body: { action: 'get_user_full', userId: 'user-123', reason: 'GDPR request #9' },
      });
    });
    // The unmasked email now renders (the text node is interleaved with the
    // role/tier separators, so assert on the body's textContent).
    await waitFor(() => expect(document.body.textContent).toContain('alice@example.com'));
  });

  test('reveal-full does NOTHING when the reason prompt is cancelled', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    invoke.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /show full email/i }));
    // Cancel the in-app dialog instead of submitting a reason.
    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }));
    // No get_user_full call without a reason.
    expect(invoke).not.toHaveBeenCalledWith('admin-actions', expect.objectContaining({
      body: expect.objectContaining({ action: 'get_user_full' }),
    }));
  });

  test('Ban opens the TWO-KEY modal and invokes set_account_banned with the typed id confirm', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    invoke.mockClear();

    // Clicking Ban opens the two-key confirm — it does NOT fire the action yet.
    fireEvent.click(screen.getByRole('button', { name: /^ban account$/i }));
    expect(invoke.mock.calls.find(([, o]) => o?.body?.action === 'set_account_banned')).toBeUndefined();

    await submitTwoKey('user-123', { reason: 'Spam in the Gallery.' });
    await waitFor(() => {
      const call = invoke.mock.calls.find(([, opts]) => opts?.body?.action === 'set_account_banned');
      expect(call).toBeTruthy();
      expect(call[1].body.reason).toBe('Spam in the Gallery.'); // the words the banned person reads
      expect(call[1].body.enabled).toBe(false);          // currently unbanned ⇒ ban
      expect(call[1].body.metadata).toBeUndefined();
      expect(call[1].body.confirm).toEqual({ typedTargetId: 'user-123' });
    });
  });

  test('the two-key modal Confirm stays DISABLED until the id matches and password is present', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    invoke.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /^ban account$/i }));
    const dialog = await screen.findByRole('dialog');
    const confirm = within(dialog).getByRole('button', { name: /^ban account$/i });
    expect(confirm.disabled).toBe(true);                 // no id typed yet
    fireEvent.change(within(dialog).getByLabelText(/type this id/i), { target: { value: 'the-wrong-id' } });
    expect(confirm.disabled).toBe(true);                 // wrong id
    fireEvent.change(within(dialog).getByLabelText(/type this id/i), { target: { value: 'user-123' } });
    expect(confirm.disabled).toBe(true);                 // id alone is only one key
    fireEvent.change(within(dialog).getByLabelText(/your account password/i), { target: { value: 'hunter2' } });
    expect(confirm.disabled).toBe(false);                // both deliberate-confirmation fields present
  });

  test('Change credits opens the two-key modal and sends the delta + typed id confirm', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    invoke.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /^change credits$/i }));
    await submitTwoKey('user-123', { value: '-10' });
    await waitFor(() => {
      const call = invoke.mock.calls.find(([, o]) => o?.body?.action === 'grant_credits');
      expect(call).toBeTruthy();
      expect(call[1].body.credits).toBe(-10);
      expect(call[1].body.confirm).toEqual({ typedTargetId: 'user-123' });
    });
  });

  test('Send a warning invokes the atomic message action without a client suppression control', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    invoke.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /send a warning/i }));
    await fillDialog(/^reason$/i, 'be civil', /send warning/i);
    await waitFor(() => {
      const call = invoke.mock.calls.find(([, o]) => o?.body?.action === 'issue_warning');
      expect(call).toBeTruthy();
      expect(call[1].body.reason).toBe('be civil');
      expect(call[1].body.metadata).toBeUndefined();
    });
  });

  test('Send message uses the template-first Operator Message composer and renders hostile markup as text', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    invoke.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /^send message$/i }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(/kind of message/i), {
      target: { value: 'display_name_reset' },
    });
    fireEvent.change(within(dialog).getByLabelText(/^message$/i), {
      target: { value: '<img alt="tracking pixel" src=x> Plain notice' },
    });
    expect(within(dialog).queryByAltText('tracking pixel')).toBeNull();
    expect(within(dialog).getByLabelText(/account preview/i).textContent)
      .toContain('<img alt="tracking pixel" src=x> Plain notice');

    fireEvent.click(within(dialog).getByRole('button', { name: /^send message$/i }));
    await waitFor(() => {
      const call = invoke.mock.calls.find(([, opts]) => opts?.body?.action === 'send_operator_message');
      expect(call).toBeTruthy();
      expect(call[1].body).toEqual({
        action: 'send_operator_message',
        userId: 'user-123',
        messageClass: 'service',
        subject: 'Your display name was changed',
        messageBody: '<img alt="tracking pixel" src=x> Plain notice',
        messageTemplate: 'display_name_reset',
      });
    });
    expect(invoke.mock.calls.some(([, opts]) => opts?.body?.action === 'send_user_email')).toBe(false);
  });

  test('Send message binds custom announcement class to its template with no independent class control', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    invoke.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /^send message$/i }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).queryByRole('combobox', { name: /delivery class/i })).toBeNull();
    const templates = within(dialog).getByLabelText(/kind of message/i);
    expect(within(templates).getByRole('option', { name: /^service notice$/i })).toBeTruthy();
    expect(within(templates).getByRole('option', { name: /^product update$/i })).toBeTruthy();
    expect(within(templates).queryByRole('option', { name: /^custom notice$/i })).toBeNull();
    fireEvent.change(templates, { target: { value: 'custom_announcement' } });
    fireEvent.change(within(dialog).getByLabelText(/^message$/i), {
      target: { value: 'Optional product news.' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: /^send message$/i }));

    await waitFor(() => {
      const call = invoke.mock.calls.find(([, opts]) =>
        opts?.body?.action === 'send_operator_message'
      );
      expect(call?.[1].body).toMatchObject({
        messageClass: 'announcement',
        messageTemplate: 'custom_announcement',
        subject: 'News from SettlementForge',
        messageBody: 'Optional product news.',
      });
    });
  });

  test('Download with full email requires a reason and sends full:true + reason', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    invoke.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /download with full email/i }));
    await fillDialog(/^reason$/i, 'incident #7', /^download$/i);
    await waitFor(() => {
      const call = invoke.mock.calls.find(([, o]) => o?.body?.action === 'diagnostic_bundle' && o?.body?.full);
      expect(call).toBeTruthy();
      expect(call[1].body.reason).toBe('incident #7');
    });
  });

  test('Download a summary (default) invokes diagnostic_bundle WITHOUT full', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    invoke.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /download a summary/i }));
    await waitFor(() => {
      const call = invoke.mock.calls.find(([, o]) => o?.body?.action === 'diagnostic_bundle');
      expect(call).toBeTruthy();
      expect(call[1].body.full).toBeUndefined();
    });
  });

  test('Ban settlement asks for the id then invokes set_content_banned (kind=settlement, ban=true)', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    invoke.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /^ban settlement$/i }));
    await fillDialog(/settlement id/i, 'settle-9', /^ban settlement$/i);
    await waitFor(() => {
      const call = invoke.mock.calls.find(([, o]) => o?.body?.action === 'set_content_banned');
      expect(call).toBeTruthy();
      expect(call[1].body.contentKind).toBe('settlement');
      expect(call[1].body.settlementId).toBe('settle-9');
      expect(call[1].body.banned).toBe(true);
    });
  });

  test('Take down map asks for a map id then invokes soft_delete_map', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    invoke.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /take down map/i }));
    await fillDialog(/map id/i, 'map-7', /^take down$/i);
    await waitFor(() => {
      const call = invoke.mock.calls.find(([, o]) => o?.body?.action === 'soft_delete_map');
      expect(call).toBeTruthy();
      expect(call[1].body.mapId).toBe('map-7');
    });
  });

  test('Disable shows BANNED/DISABLED status + flips action when already disabled', async () => {
    invoke.mockImplementation(routeInvoke({ summary: { ...REDACTED_SUMMARY, disabled: true } }));
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    // Status badge renders.
    expect(screen.getByText(/^,\s*disabled$/)).toBeTruthy();
    invoke.mockClear();
    // The button now reads "Enable account" and (through the two-key modal) passes
    // enabled:true to re-enable.
    fireEvent.click(screen.getByRole('button', { name: /^enable account$/i }));
    await submitTwoKey('user-123');
    await waitFor(() => {
      const call = invoke.mock.calls.find(([, o]) => o?.body?.action === 'set_account_disabled');
      expect(call[1].body.enabled).toBe(true);
      expect(call[1].body.confirm).toEqual({ typedTargetId: 'user-123' });
    });
  });
});

// ── T7 survey (2026-10-30): refusals are shown, the two-key ceremony fails
//    closed, and the search box claims only what list_users searches. ──
describe('AdminUsersPanel — refusals and claims (T7 survey)', () => {
  beforeEach(() => {
    invoke.mockReset();
    invoke.mockImplementation(routeInvoke());
  });

  test('the search box claims what list_users really matches (email or display name; the id still matches and goes unsaid)', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    const box = screen.getByRole('textbox', { name: /search by email/i });
    // T7 cut "id" from the claim because list_users never matched the id column.
    // T9 (S2) made list_users match an exact user id, and the box claims the two that people type.
    expect(box.getAttribute('aria-label')).toBe('Search by email or display name');
    expect(box.getAttribute('placeholder')).toMatch(/^Search by email or display name/);
  });

  test('an id typed into the search box rides list_users unchanged', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    const id = '0f8fad5b-d9cb-469f-a165-70867728950e';
    fireEvent.change(screen.getByRole('textbox', { name: /search by email/i }), { target: { value: id } });
    fireEvent.click(screen.getByRole('button', { name: /search/i }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith('admin-actions', {
      body: { action: 'list_users', metadata: { search: id } },
    }));
  });

  test('a refused search is shown and leaves no stale rows', async () => {
    invoke.mockImplementation(async () => ({ data: { error: 'Insufficient privileges' }, error: null }));
    const Panel = await importPanel();
    render(<Panel />);
    fireEvent.click(screen.getByRole('button', { name: /search/i }));
    expect((await screen.findByRole('alert')).textContent).toContain('The search did not finish. Try again.');
    expect(screen.queryByRole('table', { name: /search results/i })).toBeNull();
  });

  test('a refused action is shown and the success line is not', async () => {
    const base = routeInvoke();
    invoke.mockImplementation(async (fn, arg) => (arg.body.action === 'add_internal_note'
      ? { data: { error: 'Admin action failed' }, error: null }
      : base(fn, arg)));
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    fireEvent.click(screen.getByRole('button', { name: /add note/i }));
    await fillDialog(/note/i, 'saw a thing', /^add note$/i);
    expect((await screen.findByRole('alert')).textContent).toContain('That did not finish. Open the account again before you try again.');
    expect(screen.queryByText('Note added.')).toBeNull();
  });

  test('a wrong password keeps the two-key modal open with its error and never calls the edge action', async () => {
    vi.doMock('../../src/lib/authSecurity.js', () => ({
      reauthenticateWithPassword: async () => { throw new Error('Incorrect password.'); },
    }));
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    fireEvent.click(screen.getByRole('button', { name: /^ban account$/i }));
    await submitTwoKey('user-123', { reason: 'Spam.' });
    const dialog = await screen.findByRole('dialog');
    expect((await within(dialog).findByRole('alert')).textContent).toMatch(/incorrect password/i);
    expect(invoke).not.toHaveBeenCalledWith('admin-actions', expect.objectContaining({
      body: expect.objectContaining({ action: 'set_account_banned' }),
    }));
    vi.doUnmock('../../src/lib/authSecurity.js');
  });

  test('Review billing renders the redacted billing summary', async () => {
    const base = routeInvoke();
    invoke.mockImplementation(async (fn, arg) => (arg.body.action === 'review_billing'
      ? { data: { success: true, billing: { tier: 'premium', credits: 9, is_founder: true, customer_masked: 'cus_***42' } }, error: null }
      : base(fn, arg)));
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    fireEvent.click(screen.getByRole('button', { name: /review billing/i }));
    expect(await screen.findByText('cus_***42')).toBeTruthy();
    // the plan by the one name every page gives it, never its stored code
    expect(screen.getByText('Plan').parentElement.textContent).toContain('Cartographer');
    expect(screen.queryByText('premium')).toBeNull(); // anchored: the plan's name is found a line above
    expect(invoke).toHaveBeenCalledWith('admin-actions', { body: { action: 'review_billing', userId: 'user-123' } });
  });

  test('every by-id moderation tool sends its action and id', async () => {
    const Panel = await importPanel();
    render(<Panel />);
    await openAlice();
    const cases = [
      [/take down settlement/i, /settlement id/i, 's-1', /^take down$/i, { action: 'soft_delete_settlement', settlementId: 's-1', reason: 'moderation' }],
      [/take out of the gallery/i, /settlement id/i, 's-2', /^take out$/i, { action: 'remove_gallery_item', settlementId: 's-2', reason: 'moderation' }],
      [/end its links/i, /settlement id/i, 's-3', /^end links$/i, { action: 'revoke_share_link', settlementId: 's-3', reason: 'moderation' }],
      [/unban settlement/i, /settlement id/i, 's-4', /^unban settlement$/i, { action: 'set_content_banned', contentKind: 'settlement', settlementId: 's-4', banned: false, reason: 'moderation' }],
      [/restore map/i, /map id/i, 'm-1', /^restore map$/i, { action: 'soft_delete_map', mapId: 'm-1', enabled: true, reason: 'moderation' }],
      [/make map private/i, /map id/i, 'm-2', /^make private$/i, { action: 'remove_gallery_map', mapId: 'm-2', reason: 'moderation' }],
      [/^ban map$/i, /map id/i, 'm-3', /^ban map$/i, { action: 'set_content_banned', contentKind: 'map', mapId: 'm-3', banned: true, reason: 'moderation' }],
      [/unban map/i, /map id/i, 'm-4', /^unban map$/i, { action: 'set_content_banned', contentKind: 'map', mapId: 'm-4', banned: false, reason: 'moderation' }],
      [/remove comment/i, /comment id/i, 'c-1', /^remove comment$/i, { action: 'moderate_comment', commentId: 'c-1', reason: 'moderation' }],
      [/restore comment/i, /comment id/i, 'c-2', /^restore comment$/i, { action: 'moderate_comment', commentId: 'c-2', enabled: true, reason: 'moderation' }],
    ];
    for (const [button, label, value, submit, body] of cases) {
      fireEvent.click(screen.getByRole('button', { name: button }));
      await fillDialog(label, value, submit);
      await waitFor(() => expect(invoke).toHaveBeenCalledWith('admin-actions', { body }));
      await screen.findByText(/account age/i);
      await waitFor(() => expect(screen.getByRole('button', { name: /review billing/i }).hasAttribute('disabled')).toBe(false));
    }
  });
});

// ── T9 (2026-10-30): the console a support account gets, mirroring the server:
//    admin-actions grants support list_users, get_user_summary, issue_warning,
//    add_internal_note, review_billing and the redacted diagnostic_bundle;
//    everything else in this panel is highest-role, so it does not render. ──
describe('AdminUsersPanel — the support-desk console (T9)', () => {
  beforeEach(() => {
    invoke.mockReset();
    invoke.mockImplementation(routeInvoke());
  });

  test('search, open, warning, note, Review billing and Export bundle work; no highest-role control renders', async () => {
    const Panel = await importPanel();
    render(<Panel supportDesk />);
    await openAlice();
    expect(screen.getByRole('button', { name: /review billing/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /download a summary/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /send a warning/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /add note/i })).toBeTruthy();
    for (const name of [
      /show full email/i, /^send message$/i, /^change credits$/i,
      /^disable account$/i, /^ban account$/i, /download with full email/i, /take down settlement/i, /take out of the gallery/i,
      /end its links/i, /ban settlement/i, /take down map/i, /make map private/i, /^ban map$/i,
      /remove comment/i, /restore comment/i,
    ]) {
      expect(screen.queryByRole('button', { name }), String(name)).toBeNull();
    }
    fireEvent.click(screen.getByRole('button', { name: /download a summary/i }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith('admin-actions', { body: { action: 'diagnostic_bundle', userId: 'user-123' } }));
    await waitFor(() => expect(screen.getByRole('button', { name: /send a warning/i }).hasAttribute('disabled')).toBe(false));
    fireEvent.click(screen.getByRole('button', { name: /send a warning/i }));
    await fillDialog(/^reason$/i, 'be civil', /send warning/i);
    await waitFor(() => expect(invoke).toHaveBeenCalledWith('admin-actions', { body: { action: 'issue_warning', userId: 'user-123', severity: 'minor', reason: 'be civil' } }));
    await waitFor(() => expect(screen.getByRole('button', { name: /add note/i }).hasAttribute('disabled')).toBe(false));
    fireEvent.click(screen.getByRole('button', { name: /add note/i }));
    await fillDialog(/note/i, 'called in', /^add note$/i);
    await waitFor(() => expect(invoke).toHaveBeenCalledWith('admin-actions', { body: { action: 'add_internal_note', userId: 'user-123', note: 'called in' } }));
    const sent = [...new Set(invoke.mock.calls.map(([, { body }]) => body.action))];
    expect(sent.sort()).toEqual(['add_internal_note', 'diagnostic_bundle', 'get_user_summary', 'issue_warning', 'list_users']);
  });
});

// ── The panel is hidden for a non-elevated user (AdminPanel gate) ───────────
describe('AdminPanel — hides user management for non-elevated users', () => {
  beforeEach(() => {
    invoke.mockReset();
    invoke.mockImplementation(routeInvoke());
  });

  test('a non-elevated user reads who can open the page, not the user panel', async () => {
    vi.resetModules();
    vi.doMock('../../src/store/index.js', () => {
      const state = { auth: { user: { id: 'u1' } }, isElevated: () => false };
      function useStore(sel) { return sel(state); }
      useStore.getState = () => state;
      useStore.subscribe = () => () => {};
      return { useStore };
    });
    const AdminPanel = (await import('../../src/components/AdminPanel.jsx')).default;
    render(<AdminPanel onBack={() => {}} />);
    expect(screen.getByText(/only the settlementforge team can open this page/i)).toBeTruthy();
    expect(screen.queryByText(/user search & actions/i)).toBeNull();
    vi.doUnmock('../../src/store/index.js');
  });
});
