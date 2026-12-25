/** @vitest-environment jsdom */
/**
 * tests/ui/autoReloadAttemptInk.test.jsx: CARDS 4, the chair's word of 11:42 UTC on 2026-12-20, point 2. The open reload's line
 * on the account's auto-reload panel (`AccountAutoReloadPanel.jsx`) lost its side bar, which was red when the attempt needs the
 * card confirmed and grey otherwise: that bar was the only sign that a person must act. ITS MEANING MOVES TO THE INK: in the
 * "requires_action" state the line takes the danger ink; in the other state it keeps the ink it has (the paragraph's own). Not
 * one word, condition or handler. The state is a server's, FORCED here (the client mocked), not walked.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true'; // the launch-locked controls drawn (lib/launchGate.js :: launchControlsShown; the owner's word of 2026-12-18)
import { cleanup, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  fetchSettings: vi.fn(),
  fetchStatus: vi.fn(),
  saveSettings: vi.fn(),
}));

// These tests drive the panel with purchases OPEN (post-launch behaviour); the
// closed pre-launch state is pinned in tests/components/launchLock.account.test.jsx.
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));

vi.mock('../../src/lib/autoReloadClient.js', () => ({
  AUTO_RELOAD_DEFAULTS: { enabled: false, thresholdCredits: 5, targetCredits: 25, monthlyCapCents: 4000 },
  AUTO_RELOAD_LIMITS: { threshold: { min: 1, max: 500 }, target: { min: 2, max: 1000 }, capCents: { min: 500, max: 20000 } },
  fetchAutoReloadSettings: (...a) => mocks.fetchSettings(...a),
  fetchAutoReloadStatus: (...a) => mocks.fetchStatus(...a),
  saveAutoReloadSettings: (...a) => mocks.saveSettings(...a),
}));

import AccountAutoReloadPanel from '../../src/components/account/AccountAutoReloadPanel.jsx';

beforeEach(() => {
  mocks.fetchSettings.mockReset();
  mocks.fetchStatus.mockReset();
  mocks.saveSettings.mockReset();
  mocks.fetchSettings.mockResolvedValue({ enabled: false, thresholdCredits: 5, targetCredits: 25, monthlyCapCents: 4000, exists: false });
  mocks.fetchStatus.mockResolvedValue({ thisMonthSpentCents: 0, openAttempt: null });
  mocks.saveSettings.mockResolvedValue(true);
});
afterEach(cleanup);

const DANGER = 'rgb(139, 46, 46)'; // the site's one red, #8B2E2E (docs/BRAND_AND_STYLE.md)
const lineOf = async (re) => (await screen.findByText(re));

describe("the open reload's line carries its state in its ink", () => {
  test('requires_action: the line is in the danger ink', async () => {
    mocks.fetchStatus.mockResolvedValue({ thisMonthSpentCents: 459, openAttempt: { state: 'requires_action', creditsDelta: 23, amountCents: 459 } });
    render(<AccountAutoReloadPanel auth={{ user: { id: 'u1' } }} />);
    const line = await lineOf(/did not go through, and nothing was charged/);
    expect(getComputedStyle(line).color, 'the danger ink').toBe(DANGER);
    expect(line.style.borderLeft || '', 'no side bar').toBe('');
  });

  test('in progress: the line keeps the paragraph\'s ink, not the danger ink', async () => {
    mocks.fetchStatus.mockResolvedValue({ thisMonthSpentCents: 459, openAttempt: { state: 'pending', creditsDelta: 23, amountCents: 459 } });
    render(<AccountAutoReloadPanel auth={{ user: { id: 'u1' } }} />);
    const line = await lineOf(/is in progress/i);
    expect(getComputedStyle(line).color, 'not the danger ink').not.toBe(DANGER);
    expect(line.style.color || '', 'no ink of its own: the paragraph\'s').toBe('');
  });
});
