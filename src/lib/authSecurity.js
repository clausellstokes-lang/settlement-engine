/**
 * authSecurity.js — the Account "Security" section's auth-service methods,
 * split out of auth.js so they load LAZILY (with the account surface) instead
 * of in the first-paint entry closure.
 *
 * These are the standard Supabase auth API wrappers (updateUser /
 * getUserIdentities / linkIdentity / unlinkIdentity / signOut({scope:'global'}))
 * plus a self-read of the caller's account_number. They are ONLY ever called
 * from the lazy Account page (AccountSecuritySection / ReferralCard), so keeping
 * their bodies out of the eager auth.js keeps them off the first-paint byte
 * budget (the closure ratchet in tests/build/vendorPdfLazy.test.js). auth.js
 * exposes each on the `auth` service via a thin `import('./authSecurity.js')`
 * wrapper, so callers still route through the auth service exactly as before.
 *
 * This module imports ./supabase.js and the one pure leaf ./passwordRule.js — deliberately NOT from ./auth.js.
 * A static back-edge to auth.js (which dynamically imports THIS file) would form
 * a cycle that forces Rollup to co-locate this code back into the eager entry
 * chunk, defeating the split. The two tiny helpers it needs from auth.js
 * (the mock-store read/write) are therefore inlined
 * below (mock-mode only; no behavioral divergence).
 *
 * Errors are mapped to the site's own lines (`userMessage`); the service's words go to the log alone.
 */

import { supabase, isConfigured } from './supabase.js';
import { isSamePasswordError } from './passwordRule.js';

// Mirror of auth.js' mock-store constants/helpers (inlined to keep this module
// off the eager chunk — see the header note). MUST match auth.js' key so mock
// sign-out-everywhere clears the same session the rest of mock auth wrote.
const MOCK_STORAGE_KEY = 'settlement_mock_auth';
function mockLoadAuth() {
  try { return JSON.parse(localStorage.getItem(MOCK_STORAGE_KEY)); }
  catch { return null; }
}
function mockSaveAuth(data) {
  if (data) localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(data));
  else localStorage.removeItem(MOCK_STORAGE_KEY);
}

/**
 * A failure in the site's own words. The service's message goes to the log and is never printed: a page prints
 * `userMessage` alone, and its own line where there is none. The service's `code` goes with it, so that a form with the
 * check of a person knows a refused token (components/perimeter/useHumanCheck.js).
 * @param {string} line
 * @param {unknown} [cause]
 * @returns {Error & { userMessage: string, code?: string }}
 */
function told(line, cause) {
  if (cause) console.error('Account security:', cause);
  return Object.assign(new Error(line), { userMessage: line, code: /** @type {any} */ (cause)?.code });
}
const PASSWORD_NOT_CHANGED = 'Your password was not changed. Try again.';

// ── Supabase implementations ─────────────────────────────────────────────────

/**
 * Re-authenticate the signed-in user with their CURRENT password before a
 * sensitive change (password rotation). Verified by attempting a password
 * sign-in against the user's own email; signInWithPassword refreshes the
 * session for the SAME user, so it is safe mid-session and logs no one else in.
 * The signed-in person is told when it is the current password that is wrong (row 973); any other failure, no network
 * among them, is told in `line`: that the password was not checked, or, where a change of password asks, that it was not changed.
 *
 * @param {string} currentPassword
 * @param {string} [captchaToken] the form's token when the check of a person is on; included only when present
 * @param {string} [line] what is said of any other failure
 */
async function supabaseReauthenticateWithPassword(currentPassword, captchaToken, line = 'The password was not checked. Try again.') {
  const { data: { user } } = await supabase.auth.getUser();
  const email = user?.email;
  if (!email || !currentPassword) throw told(line);
  const { error } = await supabase.auth.signInWithPassword({
    email, password: currentPassword,
    ...(captchaToken ? { options: { captchaToken } } : {}),
  });
  if (error) {
    const wrong = error.code === 'invalid_credentials' || (!error.code && /invalid login credentials/i.test(error.message || ''));
    throw told(wrong ? 'That is not your current password. Check it and try again.' : line, error);
  }
  // The password made a NEW session. It is claimed for the account before this answers (161), so
  // what the caller sends next goes out on the account's current session. Never throws.
  await supabaseClaimCurrentSession();
}

/**
 * Change password with a current-password re-auth gate. Verifies the current
 * password first (so a hijacked, still-open session can't silently rotate the
 * password), then updates. Errors map to the site's own lines.
 *
 * @param {{ currentPassword: string, newPassword: string, captchaToken?: string }} args
 */
async function supabaseChangePassword({ currentPassword, newPassword, captchaToken }) {
  await supabaseReauthenticateWithPassword(currentPassword, captchaToken, PASSWORD_NOT_CHANGED);
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw told(isSamePasswordError(error) ? 'That is already your password. Choose another.' : PASSWORD_NOT_CHANGED, error);
}

/**
 * List the OAuth/email identities linked to this account. Drives the Linked
 * Accounts UI. A failed reading THROWS: answered with an empty list, it offered a person signed in with Google the
 * press "Link Google", and said that nothing held their account (row 924).
 *
 * @returns {Promise<Array<{ id: string, provider: string, identity_id?: string, email?: string }>>}
 */
async function supabaseGetIdentities() {
  const { data, error } = await supabase.auth.getUserIdentities();
  if (error || !data) throw told('Your sign-in methods did not load. Reload the page.', error);
  return data.identities || [];
}

/**
 * Link an additional OAuth provider to the current account. Supabase begins a
 * redirect dance just like sign-in; on return the new identity is attached.
 * Constrained to our own origin, and to the place the act began: Account, Security, whose row then says "Linked" (row 929).
 * The sign-in service must be told to allow that address.
 *
 * @param {'google' | 'discord'} provider
 */
async function supabaseLinkIdentity(provider) {
  const { data, error } = await supabase.auth.linkIdentity({
    provider,
    options: { redirectTo: `${window.location.origin}/account?section=security` },
  });
  if (error) throw told('This sign-in method was not linked. Try again.', error);
  return data;
}

/**
 * Unlink an OAuth identity. Supabase refuses to remove the LAST identity (that
 * would orphan the account), so the UI keeps one provider connected; we let the
 * server enforce it and surface a safe message if it rejects.
 *
 * @param {{ provider: string, identity_id?: string }} identity an entry from getIdentities()
 */
async function supabaseUnlinkIdentity(identity) {
  const { error } = await supabase.auth.unlinkIdentity(/** @type {any} */ (identity));
  if (error) throw told('This sign-in method was not unlinked. Try again.', error);
}

/**
 * Sign out of ALL sessions everywhere (every device/tab), not just this one.
 * Uses Supabase's global scope so a lost/forgotten device is revoked.
 */
async function supabaseSignOutEverywhere() {
  const { error } = await supabase.auth.signOut({ scope: 'global' });
  if (error) throw error;
}

/**
 * Read the caller's own immutable account number (SF-XXXXXXX, migration 075).
 * RLS lets a user SELECT their own profile row. Returns null on any failure so
 * the referral card degrades to its "assigned shortly" copy rather than
 * throwing. auth state doesn't carry this handle, so the surface fetches it.
 *
 * @returns {Promise<string|null>}
 */
async function supabaseGetAccountNumber() {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('account_number')
      .eq('id', user.id)
      .single();
    if (error || !data) return null;
    return data.account_number || null;
  } catch {
    return null;
  }
}

// ── Single concurrent session (§7.3, M-9d) ───────────────────────────────────

/**
 * Compose a COARSE device label (browser + OS family) from the UA — never PII.
 * Feeds claim_current_session and the account Active-session panel.
 * @returns {string}
 */
export function sessionDeviceLabel() {
  try {
    const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
    const browser = /Edg\//.test(ua) ? 'Edge'
      : /OPR\/|Opera/.test(ua) ? 'Opera'
      : /Firefox\//.test(ua) ? 'Firefox'
      : /Chrome\//.test(ua) ? 'Chrome'
      : /Safari\//.test(ua) ? 'Safari' : 'Browser';
    const os = /Windows/.test(ua) ? 'Windows'
      : /Mac OS X|Macintosh/.test(ua) ? 'macOS'
      : /Android/.test(ua) ? 'Android'
      : /iPhone|iPad|iPod/.test(ua) ? 'iOS'
      : /Linux/.test(ua) ? 'Linux' : 'device';
    return `${browser} on ${os}`;
  } catch { return 'Browser'; }
}

/**
 * Decode the `session_id` claim from a Supabase access token WITHOUT re-verifying it
 * (getSession already handed us our OWN live token). Returns null on any unrecognised
 * shape. Mirrors the server gate's decodeSessionId (sessionGate.ts) so the client's
 * supersession read uses the same claim the request-layer gate enforces on.
 * @param {string} [token]
 * @returns {string|null}
 */
function decodeJwtSessionId(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length < 2) return null;
    let payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    payload += '='.repeat((4 - (payload.length % 4)) % 4);
    const claims = JSON.parse(atob(payload));
    const sid = claims?.session_id;
    return typeof sid === 'string' && sid.length > 0 ? sid : null;
  } catch { return null; }
}

/**
 * Claim this account to THE CURRENT session (last-login-wins, §7.1). Fire-and-
 * forget from SIGNED_IN — NEVER throws; a claim failure is a silent no-op (the
 * paid-surface request gate is the real enforcement, not this claim).
 *
 * Returns a coarse result the caller (sessionClient) uses to drive the M-9e
 * new-device notification + the supersession analytics enrich (§7.4): `superseded`
 * is true iff THIS new session replaced a DIFFERENT prior session. Detected by a
 * best-effort PRE-CLAIM read of the owner's own current_account_session row (RLS
 * owner-SELECT, 161) compared against this token's session_id — so the LANDED 161
 * claim RPC and its pglite probe stay frozen (no migration/return-shape change). A
 * read failure just reports superseded:false; it never affects the claim itself.
 * @param {string} [deviceLabel]
 * @returns {Promise<{superseded: boolean, deviceLabel: string, at: string}>}
 */
async function supabaseClaimCurrentSession(deviceLabel) {
  const label = deviceLabel || sessionDeviceLabel();
  const at = new Date().toISOString();
  let superseded = false;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    const mySid = decodeJwtSessionId(session?.access_token);
    if (mySid) {
      const { data: prior } = await supabase
        .from('current_account_session')
        .select('session_id')
        .maybeSingle();
      if (prior && prior.session_id && String(prior.session_id) !== mySid) superseded = true;
    }
  } catch { /* best-effort supersession detection — never affects the claim below */ }
  try { await supabase.rpc('claim_current_session', { p_device_label: label }); }
  catch { /* never block auth on a claim failure */ }
  return { superseded, deviceLabel: label, at };
}

/**
 * Is THIS session still the account's current one? Returns TRUE on any error or
 * absent row — LENIENT, matching the server gate's missing-row-ALLOWS rollout
 * safety: the authoritative eviction is the paid-surface request gate, so the
 * client validator never evicts on a transient read failure.
 * @returns {Promise<boolean>}
 */
async function supabaseIsCurrentSession() {
  try {
    const { data, error } = await supabase.rpc('is_current_session');
    if (error) return true;
    return data !== false;
  } catch { return true; }
}

/**
 * Sign out ONLY this device's session (LOCAL scope) — the eviction path. The
 * OTHER device's session is the legitimate winner and must NOT be revoked
 * (never global here). The SIGNED_OUT event still fires and transitions auth to
 * anon exactly as a normal sign-out does.
 */
async function supabaseSignOutLocalSession() {
  try { await supabase.auth.signOut({ scope: 'local' }); }
  catch { /* the SIGNED_OUT event path still runs */ }
}

/**
 * Read the caller's current active-session row (coarse device + signed-in time)
 * for the account Security panel. Owner-SELECT RLS; never throws → null.
 * @returns {Promise<{deviceLabel: string|null, signedInAt: string|null}|null>}
 */
async function supabaseFetchActiveSession() {
  try {
    const { data, error } = await supabase
      .from('current_account_session')
      .select('device_label, signed_in_at')
      .maybeSingle();
    if (error || !data) return null;
    return { deviceLabel: data.device_label || null, signedInAt: data.signed_in_at || null };
  } catch { return null; }
}

// ── Mock implementations (local dev without Supabase) ────────────────────────

async function mockClaimCurrentSession() {
  // No real session store in mock mode — a claim never supersedes a prior device.
  return { superseded: false, deviceLabel: sessionDeviceLabel(), at: new Date().toISOString() };
}
async function mockIsCurrentSession() { return true; }
async function mockSignOutLocalSession() { mockSaveAuth(null); }
async function mockFetchActiveSession() {
  const saved = mockLoadAuth();
  return saved?.user ? { deviceLabel: sessionDeviceLabel(), signedInAt: new Date().toISOString() } : null;
}

async function mockReauthenticateWithPassword() {
  // Local dev has no real password store; treat re-auth as a no-op success.
}

async function mockChangePassword() {
  // No-op in mock mode (no real credential to rotate).
}

async function mockGetIdentities() {
  // Mirror a typical password-only account: a single email identity.
  const saved = mockLoadAuth();
  if (!saved?.user) return [];
  return [{ id: 'mock-email', identity_id: 'mock-email', provider: 'email', email: saved.user.email }];
}

async function mockLinkIdentity(provider) {
  return { provider, mock: true };
}

async function mockUnlinkIdentity() {
  // No-op in mock mode.
}

async function mockSignOutEverywhere() {
  mockSaveAuth(null);
}

async function mockGetAccountNumber() {
  // Synthetic stable handle so the referral card's copy flow is exercisable
  // end-to-end without a backend.
  const saved = mockLoadAuth();
  return saved?.user ? 'SF-MOCK01' : null;
}

// ── Exported API (auto-selects Supabase or mock; matches auth.js' idiom) ──────

export const reauthenticateWithPassword = isConfigured ? supabaseReauthenticateWithPassword : mockReauthenticateWithPassword;
export const changePassword = isConfigured ? supabaseChangePassword : mockChangePassword;
export const getIdentities = isConfigured ? supabaseGetIdentities : mockGetIdentities;
export const linkIdentity = isConfigured ? supabaseLinkIdentity : mockLinkIdentity;
export const unlinkIdentity = isConfigured ? supabaseUnlinkIdentity : mockUnlinkIdentity;
export const signOutEverywhere = isConfigured ? supabaseSignOutEverywhere : mockSignOutEverywhere;
export const getAccountNumber = isConfigured ? supabaseGetAccountNumber : mockGetAccountNumber;
// Single concurrent session (§7.3, M-9d).
export const claimCurrentSession = isConfigured ? supabaseClaimCurrentSession : mockClaimCurrentSession;
export const isCurrentSession = isConfigured ? supabaseIsCurrentSession : mockIsCurrentSession;
export const signOutLocalSession = isConfigured ? supabaseSignOutLocalSession : mockSignOutLocalSession;
export const fetchActiveSession = isConfigured ? supabaseFetchActiveSession : mockFetchActiveSession;
