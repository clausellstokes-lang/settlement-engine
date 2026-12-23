/**
 * @vitest-environment jsdom
 *
 * accountAiKeysSection.test.jsx — the BYOK MANAGEMENT SURFACE presentation contract (#29).
 * The transport (../../src/lib/surveyorByok.js) is mocked so no network is touched; this
 * pins the flow: save→verify surfaces key-health + the model picker (never healthy until a
 * real verify), caps + pause persist, and the honest
 * boundary is stated in-UI. Wave L-3b adds the COMPETENCY PROBE half: the measured tier
 * reads as a chip plus one plain sentence, "never probed" stays distinct from the lowest
 * tier, an unverified key cannot be probed, and a refusal records nothing.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';

// The BYOK surface is Surveyor-gated via the lazy useAccountSurveyorGate hook;
// default it to entitled so the presentation tests render, reset after each.
const entitledRef = vi.hoisted(() => ({ current: true }));
vi.mock('../../src/components/account/useAccountSurveyorGate.js', () => ({
  useAccountSurveyorGate: () => entitledRef.current,
}));

const afterRow = () => { cleanup(); vi.clearAllMocks(); entitledRef.current = true; };
afterEach(afterRow);

const api = vi.hoisted(() => ({
  status: [],
  settings: { model_prefs: {}, daily_token_cap: null, weekly_token_cap: null, daily_usd_cap: null, weekly_usd_cap: null, warn_pct: 80, paused: false },
  verifyResult: null,
  setByokKey: null, verifyByokKey: null, setSurveyorSettings: null, clearByokKey: null,
  probeByokKey: null,
}));

// The tier vocabulary + its two pure readings are NOT mocked away: the sentence a user
// reads is part of this surface's contract, and a stubbed sentence would pin nothing.
// Only the transports are faked.
vi.mock('../../src/lib/surveyorByok.js', async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    keyPrefixHint: (p, k) => (k && !String(k).startsWith('sk-ant-') ? 'looks off' : null),
    getByokStatus: vi.fn(async () => api.status),
    setByokKey: (...a) => api.setByokKey(...a),
    clearByokKey: (...a) => api.clearByokKey(...a),
    verifyByokKey: (...a) => api.verifyByokKey(...a),
    probeByokKey: (...a) => api.probeByokKey(...a),
    getSurveyorSettings: vi.fn(async () => api.settings),
    setSurveyorSettings: (...a) => api.setSurveyorSettings(...a),
  };
});

import AccountAiKeysSection from '../../src/components/account/AccountAiKeysSection.jsx';
import { everyRow } from '../helpers/everyRow.js';

describe('AccountAiKeysSection — BYOK management surface (#29)', () => {
  it('renders NOTHING for a non-entitled account (Surveyor gate, discriminator)', () => {
    entitledRef.current = false; // e.g. Cartographer premium — no surveyor entitlement
    const { container } = render(<AccountAiKeysSection />);
    expect(container.innerHTML).toBe('');
  });

  it('save→verify surfaces key-health + a per-model picker, each model by its name', async () => {
    api.status = []; // no key yet
    // saving creates the vault row (has_key), mirroring surveyor_byok_set
    api.setByokKey = vi.fn(async () => {
      api.status = [{ provider: 'anthropic', has_key: true, health: 'unverified', last_verified_at: null, last_checked_at: null, last_error_class: null }];
      return true;
    });
    api.verifyByokKey = vi.fn(async () => ({
      ok: true, health: 'healthy', verifiedAt: new Date().toISOString(),
      models: [{ id: 'claude-opus-4-8', retentionClass: 'bounded' }],
    }));

    render(<AccountAiKeysSection />);

    // paste a key and Save and verify
    const input = await screen.findByPlaceholderText('sk-ant-…');
    fireEvent.change(input, { target: { value: 'sk-ant-test' } });
    fireEvent.click(screen.getByRole('button', { name: /save and verify/i }));

    await waitFor(() => expect(api.setByokKey).toHaveBeenCalledWith('anthropic', 'sk-ant-test'));
    expect(api.verifyByokKey).toHaveBeenCalled();

    // the verified chip + the model picker
    await waitFor(() => screen.getByText('Verified'));
    expect(screen.getByText(/Model per task/)).toBeTruthy();
    // the one task, and the model by the name a reader knows (NEW WORDS 13, rows 934, 992)
    const pick = screen.getByRole('combobox', { name: 'Model for Ask the Surveyor' });
    expect([...pick.options].map((o) => o.textContent)).toEqual(['Default', 'Claude Opus 4.8']);
    expect(screen.getByText('Your provider’s own terms say how long it keeps what it is sent.')).toBeTruthy();
  });

  it('a paste that does not look like an Anthropic key shows a prefix HINT (not a block)', async () => {
    api.status = [];
    render(<AccountAiKeysSection />);
    const input = await screen.findByPlaceholderText('sk-ant-…');
    fireEvent.change(input, { target: { value: 'oops' } });
    expect(screen.getByText(/looks off/)).toBeTruthy();
    // still enabled — the hint never blocks saving
    expect(screen.getByRole('button', { name: /save and verify/i }).disabled).toBe(false);
  });

  it('a persisted invalid key shows the invalid status + last-verified stamp', async () => {
    api.status = [{ provider: 'anthropic', has_key: true, health: 'invalid', last_verified_at: null, last_checked_at: new Date().toISOString(), last_error_class: 'invalid' }];
    render(<AccountAiKeysSection />);
    await waitFor(() => screen.getByText(/Invalid or expired/));
    expect(screen.getByText(/Last verified:/)).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Verify$/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Remove$/i })).toBeTruthy();
  });

  it('saving caps + toggling pause persist through setSurveyorSettings', async () => {
    api.status = [];
    api.setSurveyorSettings = vi.fn(async (patch) => ({ ...api.settings, ...patch }));
    render(<AccountAiKeysSection />);

    // set a daily token cap and save (first of the four "uncapped" fields = daily tokens)
    const dailyTok = (await screen.findAllByPlaceholderText('No cap'))[0];
    await waitFor(() => expect(screen.getByRole('button', { name: /save caps/i }).disabled).toBe(false));
    fireEvent.change(dailyTok, { target: { value: '5000' } });
    fireEvent.click(screen.getByRole('button', { name: /save caps/i }));
    await waitFor(() => expect(api.setSurveyorSettings).toHaveBeenCalled());
    expect(api.setSurveyorSettings.mock.calls[0][0]).toMatchObject({ daily_token_cap: 5000 });
    expect(await screen.findByText('Saved.')).toBeTruthy();
    expect(screen.queryByLabelText(/Warn at/)).toBeNull(); // anchored: the caps were saved (row 931)

    // toggle pause
    fireEvent.click(screen.getByRole('checkbox'));
    await waitFor(() => expect(api.setSurveyorSettings).toHaveBeenCalledTimes(2));
    expect(api.setSurveyorSettings.mock.calls[1][0]).toMatchObject({ paused: true });
  });

  it('states the caps enforcement + no-charge boundary in-UI', async () => {
    api.status = [];
    render(<AccountAiKeysSection />);
    // RULED-8 AK14: the line names what the caps and the pause apply to.
    await waitFor(() => screen.getByText(/Over a cap or paused, what you ask the Surveyor is refused/i));
    expect(screen.getByText(/nothing is charged/i)).toBeTruthy();
  });

  // NEW WORDS 13, rows 935, 942, 943, 983.
  it('settings that did not load are said to have not, and no cap can be wiped', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const byok = await import('../../src/lib/surveyorByok.js');
    byok.getSurveyorSettings.mockRejectedValueOnce(new Error('down'));
    render(<AccountAiKeysSection />);
    expect((await screen.findByRole('alert')).textContent).toBe('Your key and caps did not load. Reload the page.');
    expect(screen.queryByRole('button', { name: /save caps/i })).toBeNull(); // anchored: the failure's line
    expect(screen.queryByPlaceholderText('No cap')).toBeNull(); // anchored: as above
    log.mockRestore();
  });

  it('%s: a failure names what failed, whatever the program said', () => everyRow([
    ['remove', 'Remove', 'clearByokKey', 'Your key was not removed. Try again.'],
    ['verify', 'Verify', 'verifyByokKey', 'Your key was not verified. Try again.'],
    ['caps', 'Save caps', 'setSurveyorSettings', 'Your caps were not saved. Try again.'],
  ], async (_what, name, call, line) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    api.status = [{ provider: 'anthropic', has_key: true, health: 'unverified', last_verified_at: null, last_checked_at: null, last_error_class: null }];
    api[call] = vi.fn(async () => { throw new Error('JWT expired'); });
    render(<AccountAiKeysSection />);
    expect(await screen.findByText('Press “Verify” to see the models you can choose.')).toBeTruthy();
    expect(screen.getByLabelText('New provider key')).toBeTruthy();
    await waitFor(() => expect(screen.getByRole('button', { name }).disabled).toBe(false));
    fireEvent.click(screen.getByRole('button', { name }));
    expect((await screen.findByRole('alert')).textContent).toBe(line);
    log.mockRestore();
  }, afterRow));

  // ── THE COMPETENCY PROBE (wave L-3b) ──────────────────────────────────────
  // What this surface owes the reader: the measured tier as a PLAIN SENTENCE, the
  // honest difference between "never probed" and the lowest tier, and no arithmetic.

  const healthyRow = (extra = {}) => ([{
    provider: 'anthropic', has_key: true, health: 'healthy',
    last_verified_at: new Date().toISOString(), last_checked_at: new Date().toISOString(),
    last_error_class: null, probe_tier: null, probe_checked_at: null, probe_model: null,
    ...extra,
  }]);

  it('an unprobed healthy key invites the check and says so without scoring anything', async () => {
    api.status = healthyRow();
    render(<AccountAiKeysSection />);
    await waitFor(() => screen.getByText(/Model capability/));
    const button = screen.getByRole('button', { name: /run the check/i });
    expect(button.disabled).toBe(false);
    expect(screen.getByText(/This key has not been checked/i)).toBeTruthy();
    // the honest boundary: no credits, but the provider does charge
    expect(screen.getByText(/costs no credits/i)).toBeTruthy();
  });

  it('a probe run persists a tier, which reads as a chip plus one plain sentence', async () => {
    api.status = healthyRow();
    api.probeByokKey = vi.fn(async () => {
      api.status = healthyRow({
        probe_tier: 'journeyman', probe_checked_at: new Date().toISOString(), probe_model: 'claude-haiku-4-5',
      });
      return { ok: true, tier: 'journeyman', passes: 2, model: 'claude-haiku-4-5', tasks: [] };
    });
    render(<AccountAiKeysSection />);
    fireEvent.click(await screen.findByRole('button', { name: /run the check/i }));

    await waitFor(() => expect(api.probeByokKey).toHaveBeenCalledWith('anthropic'));
    await waitFor(() => screen.getByText('Journeyman'));
    expect(screen.getByText(/answered two of the three sample requests correctly/i)).toBeTruthy();
    expect(screen.getByText(/^Last checked \d{1,2} \w+ \d{4}, \d\d:\d\d, with Claude Haiku 4\.5\.$/)).toBeTruthy();
    // and the button becomes a re-run rather than an invitation
    expect(screen.getByRole('button', { name: /check again/i })).toBeTruthy();
  });

  it('an unverified key cannot be probed, and the surface says which step comes first', async () => {
    api.status = [{ provider: 'anthropic', has_key: true, health: 'unverified', last_verified_at: null, last_checked_at: null, last_error_class: null }];
    render(<AccountAiKeysSection />);
    await waitFor(() => screen.getByText(/Model capability/));
    expect(screen.getByRole('button', { name: /run the check/i }).disabled).toBe(true);
    expect(screen.getByText(/Verify this key first/i)).toBeTruthy();
  });

  it('a refused probe states the boundary and records no tier', async () => {
    api.status = healthyRow();
    api.probeByokKey = vi.fn(async () => ({
      ok: false, tier: null, refusalClass: 'out_of_credit',
      message: 'Your provider key is out of credit, so the request was not sent and nothing was charged.',
    }));
    render(<AccountAiKeysSection />);
    fireEvent.click(await screen.findByRole('button', { name: /run the check/i }));
    await waitFor(() => screen.getByText('Your provider key has no balance left. Add to it with your provider, or remove the key in Account to go on without it.'));
    expect(screen.queryByText('Journeyman')).toBeNull();
    expect(screen.queryByText('Scout')).toBeNull();
  });

  it('a refused verify prints the sentence of its class, not the service\'s (row 1825)', async () => {
    api.status = healthyRow({ health: 'invalid' });
    api.verifyByokKey = vi.fn(async () => ({
      ok: false, health: 'invalid', refusalClass: 'invalid',
      message: 'Your provider key was rejected as invalid or expired, so nothing was charged.',
    }));
    render(<AccountAiKeysSection />);
    fireEvent.click(await screen.findByRole('button', { name: /^Verify$/i }));
    await waitFor(() => screen.getByText('Your provider refused your key. Paste a current one in Account, or remove it to go on without it.'));
    expect(screen.queryByText(/rejected as invalid/)).toBeNull();
  });
});
