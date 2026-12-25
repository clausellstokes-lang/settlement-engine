/**
 * @vitest-environment jsdom
 *
 * tests/lib/consentSync.test.js — the consent MIRROR, both directions.
 *
 * UP (a toggle): the whole record reaches the authenticated consent service RPC,
 *   stamped with the provenance marker. That RPC owns both the profile mirror and
 *   durable prior/new compliance records. A failure is reported, never thrown, and
 *   never touches the local record — localStorage is the offline source of truth.
 *   It sends word for word only the switches the person moved; what the account has off
 *   of the others stays off, there and here.
 * DOWN (a sign-in, a return): what the account's row has off narrows this browser and a
 *   server grant never widens it. RE-POINTED (v4): a row without the `v` stamp narrows too,
 *   for those accounts were told "off until you turn it on" and the server clamps to that
 *   row; it is held for that account alone and never written down as a choice.
 */
import { describe, test, expect, beforeEach, vi } from 'vitest';

const authGetUser = vi.fn();
const rpc = vi.fn();
const selectMaybeSingle = vi.fn();

vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    auth: { getUser: (...a) => authGetUser(...a) },
    rpc: (...a) => rpc(...a),
    from: (table) => {
      expect(table).toBe('profiles');
      return {
        select: (cols) => ({ eq: (col, val) => ({ maybeSingle: () => selectMaybeSingle(cols, col, val) }) }),
      };
    },
  },
}));

const { consentRow, applyServerOptOut, pushTelemetryConsent, reconcileTelemetryConsent } =
  await import('../../src/lib/consentSync.js');
const { CONSENT_KEY, getConsent, setConsent, setConsentAccount, accountHeard, CONSENT_MODEL_VERSION } = await import('../../src/lib/consent.js');

const SIGNED_IN = { data: { user: { id: 'user-1' } }, error: null };
const SIGNED_OUT = { data: { user: null }, error: null };

/** Every row of before migration 267 that nobody has touched. */
const BEFORE_267 = { essential: true, research: false, ai_prose: false };
/** The row a new account starts with since. */
const SINCE_267 = { essential: true, research: true, ai_prose: false, market: true };
const theRow = (telemetry_consent) => selectMaybeSingle.mockResolvedValue({ data: { telemetry_consent }, error: null });
let account = 'user-1';

beforeEach(() => {
  localStorage.clear();
  account = 'user-1';
  setConsentAccount(() => account);
  accountHeard('user-1'); accountHeard('user-2'); // read before; the cases of an unread row use names of their own
  authGetUser.mockReset().mockResolvedValue(SIGNED_IN);
  rpc.mockReset().mockResolvedValue({ data: null, error: null });
  selectMaybeSingle.mockReset().mockResolvedValue({ data: null, error: null });
});

describe('consentRow — the mirrored shape', () => {
  test('carries every tier as a real boolean plus the provenance stamp', () => {
    const row = consentRow({ essential: true, research: false, ai_prose: false, market: true });
    expect(row).toEqual({
      v: CONSENT_MODEL_VERSION, essential: true, research: false, ai_prose: false, market: true,
    });
  });
});

describe('UP — a toggle mirrors to the account', () => {
  test('writes the stamped row through the compliance-record RPC', async () => {
    setConsent({ research: false });
    const res = await pushTelemetryConsent(getConsent());
    expect(res.ok).toBe(true);
    expect(rpc).toHaveBeenCalledWith('set_my_telemetry_consent', {
      p_expected_user: 'user-1',
      p_consent: expect.objectContaining({
        research: false,
        v: CONSENT_MODEL_VERSION,
      }),
      p_source: 'account',
    });
  });

  test('refuses a delayed mirror after the captured owner changes', async () => {
    const res = await pushTelemetryConsent(getConsent(), 'user-2');
    expect(res).toEqual({ ok: false, skipped: true, reason: 'auth_session_changed' });
    expect(rpc).not.toHaveBeenCalled();
  });

  test('a signed-out user is a skip, not a failure, and writes nothing', async () => {
    authGetUser.mockResolvedValue(SIGNED_OUT);
    const res = await pushTelemetryConsent(getConsent());
    expect(res).toEqual({ ok: true, skipped: true });
    expect(rpc).not.toHaveBeenCalled();
  });

  test('a signed-in mirror surfaces auth lookup failures instead of silently skipping', async () => {
    authGetUser.mockRejectedValueOnce(new Error('offline'));
    await expect(pushTelemetryConsent(getConsent(), 'user-1')).resolves.toEqual({
      ok: false, skipped: true, reason: 'auth_lookup_failed',
    });
    authGetUser.mockResolvedValueOnce({ data: { user: null }, error: new Error('token check failed') });
    await expect(pushTelemetryConsent(getConsent(), 'user-1')).resolves.toEqual({
      ok: false, skipped: true, reason: 'auth_lookup_failed',
    });
    expect(rpc).not.toHaveBeenCalled();
  });

  test('a rejected write reports ok:false and leaves the local record alone', async () => {
    rpc.mockResolvedValue({ error: { message: 'rls denied' } });
    setConsent({ research: false });
    const res = await pushTelemetryConsent(getConsent());
    expect(res.ok).toBe(false);
    expect(res.reason).toBe('rls denied');
    expect(getConsent().research).toBe(false); // the user's choice still stands locally
  });

  test('turning one switch does not write this browser\'s default over what the account has off', async () => {
    // A browser that has not heard of the account's "off": it shows on, and the person turns product analytics off.
    theRow({ v: 3, essential: true, research: false, ai_prose: false, market: false });
    const next = setConsent({ essential: false });
    expect(next).toMatchObject({ research: true, market: true });
    await expect(pushTelemetryConsent(next, 'user-1', new Set(['essential']))).resolves.toEqual({ ok: true });
    expect(rpc.mock.calls[0][1].p_consent).toEqual({ v: CONSENT_MODEL_VERSION, essential: false, research: false, ai_prose: false, market: false });
    expect(getConsent()).toMatchObject({ essential: false, research: false, market: false });
  });

  test('the switch the person moved is sent word for word, against the account\'s "off" too', async () => {
    theRow(BEFORE_267);
    applyServerOptOut(BEFORE_267, 'user-1');
    const next = setConsent({ market: true });
    await pushTelemetryConsent(next, 'user-1', new Set(['market']));
    expect(rpc.mock.calls[0][1].p_consent).toEqual({ v: CONSENT_MODEL_VERSION, essential: true, research: false, ai_prose: false, market: true });
    expect(getConsent()).toMatchObject({ research: false, market: true });
  });

  test('a switch moved while the row was being read is the person\'s, and is not turned back here', async () => {
    const moved = new Set(['essential']);
    const next = setConsent({ essential: false });
    selectMaybeSingle.mockImplementation(async () => {
      moved.add('research');
      setConsent({ research: true });
      return { data: { telemetry_consent: BEFORE_267 }, error: null };
    });
    await pushTelemetryConsent(next, 'user-1', moved);
    expect(getConsent()).toMatchObject({ essential: false, research: true, market: false });
  });

  test('a row that cannot be read sends nothing: an unread "off" is never written over', async () => {
    selectMaybeSingle.mockResolvedValue({ data: null, error: { message: 'down' } });
    const next = setConsent({ essential: false });
    await expect(pushTelemetryConsent(next, 'user-1', new Set(['essential']))).resolves.toEqual({ ok: false, reason: 'down' });
    expect(rpc).not.toHaveBeenCalled();
    expect(getConsent().essential).toBe(false); // the choice stands here
  });

  test('a thrown transport error resolves ok:false rather than rejecting', async () => {
    rpc.mockRejectedValue(new Error('offline'));
    await expect(pushTelemetryConsent(getConsent())).resolves.toEqual({ ok: false, reason: 'offline' });
  });
});

describe('DOWN — a recorded opt-out wins, and only narrows', () => {
  test('server false over local true switches the local flag off', () => {
    setConsent({ research: true, market: true });
    const patch = applyServerOptOut({ v: CONSENT_MODEL_VERSION, essential: true, research: false, ai_prose: false, market: true });
    expect(patch).toEqual({ research: false });
    expect(getConsent().research).toBe(false);
    expect(getConsent().market).toBe(true); // untouched: the server agreed
  });

  test('server true over local false NEVER re-grants', () => {
    setConsent({ research: false, market: false });
    const patch = applyServerOptOut({ v: CONSENT_MODEL_VERSION, essential: true, research: true, ai_prose: true, market: true });
    expect(patch).toBe(null);
    expect(getConsent().research).toBe(false);
    expect(getConsent().market).toBe(false);
  });

  // RE-POINTED (v4): this row was ignored while the browser's own default was off. The default is on now, and the
  // server's clamp reads the row as off, so the page would show "on" for an account that is off.
  test('an UNSTAMPED row of before 267 turns research and market off here, an absent market among it', () => {
    expect(getConsent()).toMatchObject({ research: true, market: true });
    expect(applyServerOptOut(BEFORE_267, 'user-1')).toEqual({ research: false, market: false });
    expect(getConsent()).toMatchObject({ essential: true, research: false, market: false });
  });

  test('that is nobody\'s choice: none is recorded, and the next account in this browser starts from the defaults', () => {
    applyServerOptOut(BEFORE_267, 'user-1');
    expect(localStorage.getItem(CONSENT_KEY)).toBeNull();
    account = 'user-2';
    expect(applyServerOptOut(SINCE_267, 'user-2')).toBe(null);
    expect(getConsent()).toMatchObject({ essential: true, research: true, market: true });
  });

  test('it is let go of when the account turned the switch on elsewhere', () => {
    applyServerOptOut(BEFORE_267, 'user-1');
    applyServerOptOut({ v: CONSENT_MODEL_VERSION, essential: true, research: true, ai_prose: false, market: false }, 'user-1');
    expect(getConsent()).toMatchObject({ research: true, market: false });
  });

  test('an "off" recorded here stands against a new account\'s row that says on', () => {
    setConsent({ research: false, market: false });
    expect(applyServerOptOut(SINCE_267, 'user-1')).toBe(null);
    expect(getConsent()).toMatchObject({ research: false, market: false });
  });

  test('a garbage row narrows nothing', () => {
    setConsent({ research: true });
    for (const row of [null, undefined, 'nope', 42, []]) { // { v: 0, research: false } left: it is a row without a stamp, above
      expect(applyServerOptOut(row)).toBe(null);
    }
    expect(getConsent().research).toBe(true);
  });

  test('reconcile reads the profile row and applies the narrowing', async () => {
    setConsent({ research: true });
    selectMaybeSingle.mockResolvedValue({
      data: { telemetry_consent: { v: CONSENT_MODEL_VERSION, essential: true, research: false, ai_prose: false, market: false } },
      error: null,
    });
    const res = await reconcileTelemetryConsent();
    expect(res.applied).toEqual({ research: false, market: false }); // market too: it starts on since v4
    expect(getConsent().research).toBe(false);
    expect(selectMaybeSingle).toHaveBeenCalledWith('telemetry_consent', 'id', 'user-1');
  });

  test('reconcile shows an account of before 267 what is true of it', async () => {
    theRow(BEFORE_267);
    await expect(reconcileTelemetryConsent()).resolves.toEqual({ applied: { research: false, market: false } });
    expect(getConsent()).toMatchObject({ essential: true, research: false, market: false });
  });

  test('a switch moved while the row was on its way is not turned back by the older row', async () => {
    selectMaybeSingle.mockImplementation(async () => {
      setConsent({ research: true });
      return { data: { telemetry_consent: BEFORE_267 }, error: null };
    });
    await expect(reconcileTelemetryConsent()).resolves.toEqual({ applied: null });
    expect(getConsent().research).toBe(true);
  });

  test('an unreadable profile leaves the local record exactly as it was', async () => {
    setConsent({ research: true });
    selectMaybeSingle.mockResolvedValue({ data: null, error: { message: 'down' } });
    await expect(reconcileTelemetryConsent()).resolves.toEqual({ applied: null });
    expect(getConsent().research).toBe(true);
  });

  test('research and market begin with the first reading of the row, and not before', async () => {
    account = 'user-new';
    authGetUser.mockResolvedValue({ data: { user: { id: 'user-new' } }, error: null });
    selectMaybeSingle.mockResolvedValue({ data: null, error: { message: 'down' } });
    await reconcileTelemetryConsent();
    expect(getConsent()).toMatchObject({ essential: true, research: false, market: false });
    theRow(SINCE_267);
    await reconcileTelemetryConsent();
    expect(getConsent()).toMatchObject({ essential: true, research: true, market: true });
  });

  test('a row that lands when another account is signed in changes nothing: not what is held for that one, not the record', async () => {
    for (const late of [SINCE_267, { v: CONSENT_MODEL_VERSION, ...BEFORE_267, market: false }]) {
      localStorage.clear();
      account = 'user-1';
      selectMaybeSingle.mockImplementation(async () => {
        account = 'user-2';
        applyServerOptOut(BEFORE_267, 'user-2');
        return { data: { telemetry_consent: late }, error: null };
      });
      await expect(reconcileTelemetryConsent()).resolves.toEqual({ applied: null });
      expect(getConsent()).toMatchObject({ essential: true, research: false, market: false });
      expect(localStorage.getItem(CONSENT_KEY)).toBeNull();
    }
  });

  test('a signed-out reconcile is a no-op', async () => {
    authGetUser.mockResolvedValue(SIGNED_OUT);
    await expect(reconcileTelemetryConsent()).resolves.toEqual({ applied: null });
    expect(selectMaybeSingle).not.toHaveBeenCalled();
  });
});
