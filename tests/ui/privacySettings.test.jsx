/**
 * @vitest-environment jsdom
 *
 * tests/ui/privacySettings.test.jsx — the disclosure lives HERE, silently.
 *
 * The research default has no pop-up and no first-run notice anywhere, in either
 * direction. The one and only disclosure surface is the Privacy & data section, in
 * the owner's copy. This pins:
 *   - the owner's research-block heading ("Forge research")
 *     and body render;
 *   - all three switches are ON for an account that has not chosen (consent model v4,
 *     the owner's word of 2026-12-25). RE-POINTED: v3 had research and market OFF, and the
 *     toggle-driven arms below turn with it, because the first press is an opt-out again.
 *   - no floating "Research contribution notice" is rendered by this section.
 *
 * It also pins the SERVER MIRROR half (consentSync.js): a toggle writes locally AND pushes
 * the whole record to the account, and a failed push tells the user without reverting the
 * toggle they just set. The reconcile direction is pinned in tests/lib/consentSync.test.js.
 */
import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, render, cleanup, screen, fireEvent, waitFor } from '@testing-library/react';
import PrivacySettings from '../../src/components/PrivacySettings.jsx';
import { consentShown, holdOff, setConsentAccount } from '../../src/lib/consent.js';
import { pushTelemetryConsent } from '../../src/lib/consentSync.js';

// Consent changes are SERVICE compliance records, never product analytics. Keep
// a mock here as a guard: no toggle may call the analytics lane.
const track = vi.hoisted(() => vi.fn());
const storeState = vi.hoisted(() => ({
  auth: {
    user: { id: 'user-1' },
    session: { session_id: 'login-1', access_token: 'token-1' },
    loading: false,
  },
}));
vi.mock('../../src/lib/analytics.js', () => ({
  track,
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

// The mirror is a network call; stub the module so the toggle path is observable without
// a Supabase client. Its own contract is pinned in tests/lib/consentSync.test.js.
vi.mock('../../src/lib/consentSync.js', () => ({
  pushTelemetryConsent: vi.fn(async () => ({ ok: true })),
}));
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.getState = () => storeState;
  return { useStore };
});

function setDNT(on) {
  try { Object.defineProperty(navigator, 'doNotTrack', { value: on ? '1' : null, configurable: true }); } catch { /* ignore */ }
}

beforeEach(() => {
  storeState.auth = {
    user: { id: 'user-1' },
    session: { session_id: 'login-1', access_token: 'token-1' },
    loading: false,
  };
  localStorage.clear();
  setDNT(false);
  setConsentAccount(() => storeState.auth?.user?.id);
  pushTelemetryConsent.mockReset().mockResolvedValue({ ok: true });
  track.mockReset();
});
afterEach(cleanup);

describe('PrivacySettings — the silent research disclosure', () => {
  test('renders the owner research-block heading and body', () => {
    render(<PrivacySettings />);
    expect(screen.getByText(/Forge research/i)).toBeTruthy();
    // P11 (ruled by message): the row's line as ruled.
    expect(screen.getByText(/studies the structure of settlements \(sizes, counts, conditions\) and their seeds, under a pseudonym, to make the forge better/i)).toBeTruthy();
    expect(screen.getByText(/It does not copy the names or text you write\./i)).toBeTruthy();
    // P9 (2026-12-06): the row said "It's on by default; you can turn it off here at
    // any time." beside a switch that v3 draws off; this line pinned those words. It
    // now reads the default as stored (tests/ui/privacyDefaultWordsContract.test.jsx).
    expect(screen.getByText(/make the forge better\..*It is on until you turn it off\.$/i)).toBeTruthy();
  });

  // NEW WORDS 13, row 985: the one switch that starts on says so, but not where "Do Not Track" has it off.
  // Since the owner's word of 2026-12-25 all three do.
  test('each switch says that it is on, except where the browser says "Do Not Track"', () => {
    const lines = [
      'Which features and settings are used, which kinds of settlement are made, and where people get stuck, under a pseudonym and without cookies.',
      'SettlementForge studies the structure of settlements (sizes, counts, conditions) and their seeds, under a pseudonym, to make the forge better. It does not copy the names or text you write.',
      'Include your usage in market research: which kinds of settlement you make, and which settings you choose. It may be shared with the worldbuilding market or licensed to it, only as totals across many people.',
    ];
    render(<PrivacySettings />);
    for (const line of lines) expect(screen.getByText(`${line} It is on until you turn it off.`)).toBeTruthy();
    cleanup();
    setDNT(true);
    render(<PrivacySettings />);
    for (const line of lines) expect(screen.getByText(line)).toBeTruthy();
    expect(screen.getAllByRole('switch').map((s) => s.getAttribute('aria-checked'))).toEqual(['false', 'false', 'false']);
  });

  test('an account of before 267 is shown off, also when its row arrives after the page has opened', () => {
    render(<PrivacySettings />);
    act(() => holdOff('user-1', ['research', 'market']));
    expect(screen.getAllByRole('switch').map((s) => s.getAttribute('aria-checked'))).toEqual(['true', 'false', 'false']);
    // Nor does a switch that is off say that it is on.
    expect(screen.getAllByText(/It is on until you turn it off\.$/)).toHaveLength(1);
  });

  test('a switch counts as moved until a push has taken it, so that what another device turned off since is not turned on again', async () => {
    const asked = [];
    pushTelemetryConsent.mockImplementation(async (_next, _owner, keys) => { asked.push([...keys.keys()]); return { ok: asked.length !== 1 }; });
    render(<PrivacySettings />);
    const press = async (name, times) => {
      await act(async () => { fireEvent.click(screen.getByRole('switch', { name })); });
      await waitFor(() => expect(asked).toHaveLength(times));
    };
    await press('Market research', 1); // not taken: it is sent again with the next
    await press('Market research', 2);
    await press('Product analytics', 3);
    expect(asked).toEqual([['market'], ['market'], ['essential']]);
  });

  // RE-POINTED for consent model v4 (the owner's word of 2026-12-25): v3 asserted 'false' for research here.
  test('all three switches default ON absent DNT and any stored choice', () => {
    render(<PrivacySettings />);
    expect(screen.getAllByRole('switch').map((s) => s.getAttribute('aria-checked'))).toEqual(['true', 'true', 'true']);
  });

  test('does not render a floating first-run research notice', () => {
    render(<PrivacySettings />);
    expect(screen.queryByLabelText(/Research contribution notice/i)).toBeNull();
  });

  test('standalone renders the self-contained card with an <h3> title', () => {
    render(<PrivacySettings />);
    // The card title is a real heading, so screen readers announce a section.
    expect(screen.getByRole('heading', { name: /Privacy & data/i })).toBeTruthy();
  });

  test('a toggle writes locally AND mirrors the whole record to the account', async () => {
    let moved = [];
    pushTelemetryConsent.mockImplementation(async (_next, _owner, keys) => { moved = [...keys.keys()]; return { ok: true }; });
    render(<PrivacySettings />);
    fireEvent.click(screen.getByRole('switch', { name: /Forge research/i }));

    // Local first: the choice is in force whatever the network does.
    // RE-POINTED (v4): the toggle starts ON, so the first click is an opt-out.
    expect(consentShown().research).toBe(false);
    // Then mirrored, as the WHOLE record (not a one-key patch) so the row is complete.
    await waitFor(() => expect(pushTelemetryConsent).toHaveBeenCalledTimes(1));
    const sent = pushTelemetryConsent.mock.calls[0][0];
    expect(sent.research).toBe(false);
    expect(sent.essential).toBe(true);
    expect(sent.market).toBe(true);
    // And it says which switch was moved, so the push holds the others to what the account has off.
    expect(moved).toEqual(['research']);
    expect(track).not.toHaveBeenCalled();
  });

  test('a failed mirror tells the user and never reverts the toggle', async () => {
    pushTelemetryConsent.mockResolvedValue({ ok: false, reason: 'rls denied' });
    render(<PrivacySettings />);
    fireEvent.click(screen.getByRole('switch', { name: /Forge research/i }));

    const notice = await screen.findByRole('status');
    expect(notice.textContent).toMatch(/your account was not reached/i);
    // The toggle stays where the user put it, and so does the stored record.
    // RE-POINTED (v4): the first click is an opt-out, so "where the user put it" is OFF.
    expect(screen.getByRole('switch', { name: /Forge research/i })
      .getAttribute('aria-checked')).toBe('false');
    expect(consentShown().research).toBe(false);
  });

  test('no failure notice is rendered while the mirror is succeeding', async () => {
    render(<PrivacySettings />);
    fireEvent.click(screen.getByRole('switch', { name: /^Market research$/i }));
    await waitFor(() => expect(pushTelemetryConsent).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole('status')).toBeNull();
  });

  test('serializes rapid changes so an older grant cannot arrive after a newer opt-out', async () => {
    let releaseFirst;
    render(<PrivacySettings />);
    const research = screen.getByRole('switch', { name: /Forge research/i });

    // RE-POINTED (v4): the toggle starts ON, so it is turned off once first (and that push let through) to keep
    // the property under test: the older GRANT must not land after the newer OPT-OUT.
    pushTelemetryConsent.mockReset().mockResolvedValueOnce({ ok: true })
      .mockImplementationOnce(() => new Promise(resolve => { releaseFirst = resolve; }))
      .mockResolvedValueOnce({ ok: true });
    fireEvent.click(research); // on -> off
    await waitFor(() => expect(pushTelemetryConsent).toHaveBeenCalledTimes(1));
    pushTelemetryConsent.mockClear();
    fireEvent.click(research); // off -> on  (the older grant)
    fireEvent.click(research); // on  -> off (the newer opt-out)
    await waitFor(() => expect(pushTelemetryConsent).toHaveBeenCalledTimes(1));
    expect(pushTelemetryConsent.mock.calls[0][0].research).toBe(true);

    releaseFirst({ ok: true });
    await waitFor(() => expect(pushTelemetryConsent).toHaveBeenCalledTimes(2));
    expect(pushTelemetryConsent.mock.calls[1][0].research).toBe(false);
  });

  test('a same-owner re-login warns when an authorized mirror was dropped', async () => {
    let release;
    pushTelemetryConsent.mockImplementationOnce(() => new Promise(resolve => { release = resolve; }));
    const view = render(<PrivacySettings />);
    fireEvent.click(screen.getByRole('switch', { name: /Forge research/i }));
    await waitFor(() => expect(pushTelemetryConsent).toHaveBeenCalledTimes(1));

    storeState.auth = {
      ...storeState.auth,
      session: { session_id: 'login-2', access_token: 'token-new-login' },
    };
    view.rerender(<PrivacySettings />);
    expect((await screen.findByRole('status')).textContent).toMatch(/your account was not reached/i);
    release({ ok: true });
  });

  test('bare flattens to a borderless sub-group: inline title, no heading', () => {
    render(<PrivacySettings bare />);
    // No concentric card chrome ⇒ the title demotes from <h3> to an inline
    // keyword-row that sits level with the sibling sub-group headers.
    expect(screen.queryByRole('heading', { name: /Privacy/i })).toBeNull();
    expect(screen.getByText(/Privacy and analytics/i)).toBeTruthy();
    // The toggle rows still render regardless of chrome.
    expect(screen.getByRole('switch', { name: /Forge research/i })).toBeTruthy();
  });
});
