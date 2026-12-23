/**
 * @vitest-environment jsdom
 *
 * tests/ui/setNewPasswordPage.test.jsx — the Auth Phase 2 set-new-password page
 * (the recovery-link landing).
 *
 * Pins the completion form's behaviour with supabase UNCONFIGURED (the lazy
 * phase initializer starts 'ready', so the form renders without a real recovery
 * token):
 *   • a too-short password is rejected with the validation copy;
 *   • a mismatch between the two fields is rejected;
 *   • a valid match calls authUpdatePassword and shows the success close.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';

const authUpdatePassword = vi.fn().mockResolvedValue(undefined);
const navigate = vi.fn();

const storeState = { authUpdatePassword };

vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

// Unconfigured: phase starts 'ready' so the form renders synchronously and the
// password update is a harmless no-op (mockUpdatePassword).
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: false,
  supabase: null,
  hasActiveRecoveryFlow: () => false,
  consumeRecoveryFlow: () => {},
}));
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate }));

afterEach(() => { cleanup(); vi.clearAllMocks(); });

async function renderPage() {
  const Page = (await import('../../src/components/auth/SetNewPasswordPage.jsx')).default;
  render(<Page />);
}

function fields() {
  return [screen.getByLabelText('New password', { selector: 'input' }), screen.getByLabelText('Confirm new password', { selector: 'input' })];
}

describe('SetNewPasswordPage', () => {
  it('rejects a too-short password', async () => {
    await renderPage();
    const [pw, confirm] = fields();
    fireEvent.change(pw, { target: { value: 'abc' } });
    fireEvent.change(confirm, { target: { value: 'abc' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /^set password$/i })); });
    expect(screen.getByText('Your password must be at least eight characters.')).toBeTruthy();
    expect(authUpdatePassword).not.toHaveBeenCalled();
  });

  it('rejects a mismatch between the two fields', async () => {
    await renderPage();
    const [pw, confirm] = fields();
    fireEvent.change(pw, { target: { value: 'hunter22' } });
    fireEvent.change(confirm, { target: { value: 'hunter33' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /^set password$/i })); });
    expect(screen.getByText(/do not match/i)).toBeTruthy();
    expect(authUpdatePassword).not.toHaveBeenCalled();
  });

  it('updates the password and shows the success close on a valid match', async () => {
    await renderPage();
    const [pw, confirm] = fields();
    fireEvent.change(pw, { target: { value: 'hunter22' } });
    fireEvent.change(confirm, { target: { value: 'hunter22' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /^set password$/i })); });
    expect(authUpdatePassword).toHaveBeenCalledWith('hunter22');
    expect(await screen.findByText(/^password set\.$/i)).toBeTruthy();
  });

  // NEW WORDS 13, rows 891, 893, 896, 898.
  it('each field keeps its name above it, and the length is said before anything is typed', async () => {
    await renderPage();
    for (const field of fields()) expect(field.getAttribute('placeholder')).toBeNull(); // anchored: each found by its name
    expect(fields()[0].getAttribute('aria-describedby')).toBe(screen.getByText('At least eight characters.').id);
  });

  it.each([
    ['the password the account already has', { code: 'same_password', message: 'New password should be different from the old password.' },
      'That is already your password. Choose another.'],
    ['any other refusal', { message: 'session expired' },
      'Your password was not set. Try again, or choose another password. If the reset link has expired, press “Sign in”, then “Reset password”.'],
  ])('%s has its own line, and the service is never quoted', async (_what, extra, line) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    authUpdatePassword.mockRejectedValueOnce(Object.assign(new Error(extra.message), extra));
    await renderPage();
    for (const field of fields()) fireEvent.change(field, { target: { value: 'hunter22' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /^set password$/i })); });
    expect(screen.getByRole('alert').textContent).toBe(line);
    log.mockRestore();
  });
});

// ── Configured mode: authorization gating ──────────────────────────────────
// With Supabase configured, the page must authorize the reset form ONLY on a
// genuine PASSWORD_RECOVERY signal — the live event OR the same event already
// latched at client creation (hasActiveRecoveryFlow). A forged 'type=recovery'
// URL marker is NOT a signal: any ordinary or stolen session could append it,
// and accepting it would let that session rotate the password with no
// current-password re-auth. And once authorized, the late fallback timer must
// never downgrade a genuine recovery back to no-session (latch).
describe('SetNewPasswordPage — configured authorization gating', () => {
  /**
   * Mount the page with a freshly mocked supabase + a controlled URL.
   * @param {{ url?: string, emitRecovery?: boolean, recoveryFlow?: boolean }} [opts]
   *   recoveryFlow models the module flag latched at client creation
   *   (hasActiveRecoveryFlow() === true before the page mounts).
   */
  async function renderConfigured({ url = '#', emitRecovery = false, recoveryFlow = false } = {}) {
    vi.resetModules();
    const hashIndex = url.indexOf('#');
    const searchIndex = url.indexOf('?');
    const hash = hashIndex >= 0 ? url.slice(hashIndex) : '';
    const search = searchIndex >= 0
      ? url.slice(searchIndex, hashIndex >= 0 ? hashIndex : undefined)
      : '';
    window.history.replaceState({}, '', `/set-new-password${search}${hash}`);

    let recoveryCb = null;
    const supabaseMock = {
      auth: {
        onAuthStateChange: (cb) => {
          recoveryCb = cb;
          return { data: { subscription: { unsubscribe: () => {} } } };
        },
        // A bare session exists, but the page must NOT treat it as authorization.
        getSession: vi.fn().mockResolvedValue({ data: { session: { user: { id: 'u1' } } } }),
      },
    };
    const consumeRecoveryFlow = vi.fn();
    vi.doMock('../../src/store/index.js', () => {
      function useStore(selector) { return selector(storeState); }
      useStore.subscribe = () => () => {};
      useStore.getState = () => storeState;
      return { useStore };
    });
    vi.doMock('../../src/lib/supabase.js', () => ({
      isConfigured: true,
      supabase: supabaseMock,
      hasActiveRecoveryFlow: () => recoveryFlow,
      consumeRecoveryFlow,
    }));
    vi.doMock('../../src/hooks/useRoute.js', () => ({ navigate }));

    const Page = (await import('../../src/components/auth/SetNewPasswordPage.jsx')).default;
    await act(async () => { render(<Page />); });
    if (emitRecovery && recoveryCb) {
      await act(async () => { recoveryCb('PASSWORD_RECOVERY', null); });
    }
    return { supabaseMock, emit: (evt) => recoveryCb && recoveryCb(evt, null), consumeRecoveryFlow };
  }

  afterEach(() => { window.history.replaceState({}, '', '/'); vi.resetModules(); });

  it('does NOT authorize an ordinary session with no recovery signal', async () => {
    await renderConfigured({ url: '#' });
    // No recovery signal: settle to no-session, never the form.
    await act(async () => { await new Promise(r => setTimeout(r, 1300)); });
    expect(screen.queryByRole('button', { name: /^set password$/i })).toBeNull();
    expect(screen.getByRole('button', { name: 'Reset password' })).toBeTruthy();
  });

  it('does NOT authorize on a FORGED type=recovery URL marker with no event', async () => {
    // An ordinary session appends '?type=recovery' (or '#...type=recovery').
    // The forgeable marker must NOT authorize — only the event/flag may.
    await renderConfigured({ url: '#access_token=abc&type=recovery' });
    await act(async () => { await new Promise(r => setTimeout(r, 1300)); });
    expect(screen.queryByRole('button', { name: /^set password$/i })).toBeNull();
    expect(screen.getByRole('button', { name: 'Reset password' })).toBeTruthy();
  });

  it('authorizes on the live PASSWORD_RECOVERY event', async () => {
    await renderConfigured({ url: '#', emitRecovery: true });
    expect(await screen.findByRole('button', { name: /^set password$/i })).toBeTruthy();
  });

  it('authorizes on a pre-latched recovery flow (event fired before mount)', async () => {
    await renderConfigured({ url: '#', recoveryFlow: true });
    expect(await screen.findByRole('button', { name: /^set password$/i })).toBeTruthy();
  });

  it('latches: a late no-session timer never downgrades a genuine recovery', async () => {
    // Authorize via the event, then let the 1.2s fallback timer fire with no
    // session present. The form must remain authorized (no downgrade).
    await renderConfigured({ url: '#', emitRecovery: true });
    expect(await screen.findByRole('button', { name: /^set password$/i })).toBeTruthy();
    await act(async () => { await new Promise(r => setTimeout(r, 1300)); });
    expect(screen.getByRole('button', { name: /^set password$/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Reset password' })).toBeNull();
  });
});
