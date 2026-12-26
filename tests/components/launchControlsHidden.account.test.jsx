/** @vitest-environment jsdom */
/**
 * launchControlsHidden.account.test.jsx - THE LAUNCH-LOCKED CONTROLS ARE NOT DRAWN WHILE THE SWITCH IS OFF (the owner, 2026-12-18: "For now we can hide
 * the purple buttons because that's for launch"; the chair's ruling of 00:08 UTC on 2026-12-19). The build under test
 * carries neither VITE_PURCHASES_OPEN nor VITE_LAUNCH_CONTROLS_SHOWN, so it is the site as it ships. Each case is anchored on
 * a thing of the same surface that IS drawn, so an absence is about a rendered surface. The prologue is the one of launchLock.account.test.jsx.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  fetchSettings: vi.fn(),
  fetchStatus: vi.fn(),
  saveSettings: vi.fn(),
  fetchTransferStatus: vi.fn(),
  nomineeAcceptStart: vi.fn(),
  nomineeConfirm: vi.fn(),
}));

vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  withTimeout: (p) => p,
  supabase: { rpc: (...a) => mocks.rpc(...a) },
}));
vi.mock('../../src/lib/auth.js', () => ({
  auth: { getAccountNumber: vi.fn().mockResolvedValue(null) },
}));
vi.mock('../../src/components/pricing/FounderTile.jsx', () => ({ default: () => null }));
vi.mock('../../src/hooks/useFounderTileEligible.js', () => ({ useFounderTileEligible: () => false }));
vi.mock('../../src/lib/autoReloadClient.js', () => ({
  AUTO_RELOAD_DEFAULTS: { enabled: false, thresholdCredits: 5, targetCredits: 25, monthlyCapCents: 4000 },
  AUTO_RELOAD_LIMITS: { threshold: { min: 1, max: 500 }, target: { min: 2, max: 1000 }, capCents: { min: 500, max: 20000 } },
  fetchAutoReloadSettings: (...a) => mocks.fetchSettings(...a),
  fetchAutoReloadStatus: (...a) => mocks.fetchStatus(...a),
  saveAutoReloadSettings: (...a) => mocks.saveSettings(...a),
}));
vi.mock('../../src/lib/founderTransferClient.js', () => ({
  fetchTransferStatus: (...a) => mocks.fetchTransferStatus(...a),
  nomineeAcceptStart: (...a) => mocks.nomineeAcceptStart(...a),
  nomineeConfirm: (...a) => mocks.nomineeConfirm(...a),
  fetchBuybackStatus: async () => ({ available: false }),
}));

import { launchControlsShown, purchasesOpen } from '../../src/lib/launchGate.js';
import { AVAILABLE_AT_LAUNCH } from '../../src/components/primitives/AvailableAtLaunchPill.jsx';
import { getActivePacks } from '../../src/config/pricing.js';
import { t } from '../../src/copy/index.js';
import AccountSubscriptionSection from '../../src/components/account/AccountSubscriptionSection.jsx';
import AccountAutoReloadPanel from '../../src/components/account/AccountAutoReloadPanel.jsx';
import AccountSeatTransferPanel from '../../src/components/account/AccountSeatTransferPanel.jsx';
import { RedeemBlock } from '../../src/components/account/ReferralRedeemBlocks.jsx';
import { flip, isOn } from '../helpers/onOff.js';

/** The control is a disabled button and the pill sits INSIDE it. */
function expectLockedWithPill(button) {
  expect(button.tagName).toBe('BUTTON');
  expect(button.disabled).toBe(true);
  expect(within(button).getByText(AVAILABLE_AT_LAUNCH)).toBeTruthy();
  expect(button.querySelector('[data-launch-pill]')?.textContent).toBe(AVAILABLE_AT_LAUNCH);
}

/** Let any async click handler (lazy import, awaited request) settle. */
const settle = () => new Promise((resolve) => { setTimeout(resolve, 0); });

const SUBSCRIPTION_PROPS = {
  creditBalance: 0,
  activeSaves: 1,
  inactiveSaves: 0,
  maxSaves: 3,
  portalBusy: false,
  billingError: null,
};

beforeEach(() => {
  sessionStorage.clear();
  for (const fn of Object.values(mocks)) fn.mockReset();
  mocks.fetchSettings.mockResolvedValue({ enabled: false, thresholdCredits: 5, targetCredits: 25, monthlyCapCents: 4000, exists: false });
  mocks.fetchStatus.mockResolvedValue({ thisMonthSpentCents: 0, openAttempt: null });
  mocks.saveSettings.mockResolvedValue(true);
});
afterEach(cleanup);

describe('the switch is off in this build, purchases closed', () => {
  test('neither value is carried', () => {
    expect(purchasesOpen()).toBe(false);
    expect(launchControlsShown()).toBe(false);
  });
});

describe('the Account, with the switch off', () => {
  test('row 5 and row 6: "See Cartographer" is not drawn; the way to the credit packs stands, for credits are open while the plan is not, and is gone where they are closed', () => {
    render(
      <AccountSubscriptionSection
        {...SUBSCRIPTION_PROPS}
        auth={{ tier: 'free', loading: false }}
        isElevated={false}
        handleManageBilling={vi.fn()}
        onNavigatePricing={vi.fn()}
      />,
    );
    expect(screen.queryByRole('button', { name: /See Cartographer/i })).toBeNull();
    expect(screen.getByRole('button', { name: t('account.seeCreditPacks') }).disabled).toBe(false);
    for (const p of Object.values(getActivePacks())) expect(screen.queryByText(p.price), p.key).toBeNull();
    expect(document.querySelector('[data-skin="launch"]')).toBeNull();
    expect(document.querySelector('[data-launch-pill]')).toBeNull();
    cleanup();
    vi.stubEnv('VITE_CREDITS_OPEN', 'false');
    render(<AccountSubscriptionSection {...SUBSCRIPTION_PROPS} auth={{ tier: 'free', loading: false }} isElevated={false} handleManageBilling={vi.fn()} onNavigatePricing={vi.fn()} />);
    expect(screen.queryByText(t('account.seeCreditPacks'))).toBeNull();
    vi.unstubAllEnvs();
  });

  test('row 7: the auto-reload panel is not drawn whole, its fields with it', async () => {
    const { container } = render(<AccountAutoReloadPanel auth={{ user: { id: 'u1' } }} />);
    await settle();
    expect(mocks.fetchSettings).toHaveBeenCalled();
    expect(container.innerHTML).toBe('');
  });

  test('row 7, its anchor: a stored setting that is on keeps the panel, so it can still be turned off', async () => {
    mocks.fetchSettings.mockResolvedValue({ enabled: true, thresholdCredits: 5, targetCredits: 25, monthlyCapCents: 4000, exists: true });
    render(<AccountAutoReloadPanel auth={{ user: { id: 'u1' } }} />);
    await screen.findByRole('group', { name: 'Reload credits automatically' });
    expect(isOn('Reload credits automatically')).toBe(true);
    // Its save is launch-locked while it would keep enabling; once turned off (turning off, never a purchase) it is drawn.
    expect(screen.queryByRole('button', { name: /Save auto-reload/ })).toBeNull();
    flip('Reload credits automatically');
    expect(await screen.findByRole('button', { name: /Save auto-reload/ })).toBeTruthy();
  });

  test('settings that did not load are said to have not, the switch off or on (NEW WORDS 13, row 936)', async () => {
    mocks.fetchSettings.mockRejectedValue(new Error('down'));
    render(<AccountAutoReloadPanel auth={{ user: { id: 'u1' } }} />);
    expect(await screen.findByText('Your auto-reload settings did not load. Reload the page.')).toBeTruthy();
  });

  test('row 8: the nominee "Accept: email me a code" is not drawn; the statement that a transfer waits stays', async () => {
    mocks.fetchTransferStatus.mockResolvedValue({
      available: true,
      cases: [{ viewer_role: 'incoming', state: 'initiated', seat_id: 7, case_id: 'case-1' }],
    });
    render(<AccountSeatTransferPanel auth={{ user: { id: 'u1' }, isFounder: false }} />);
    expect(await screen.findByText(/You have been offered Founder chair #7/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Accept: email me a code/ })).toBeNull();
  });

  test('row 8: neither the code field nor "Verify and pay $99" is drawn; the statement stays', async () => {
    mocks.fetchTransferStatus.mockResolvedValue({
      available: true,
      cases: [{ viewer_role: 'incoming', state: 'nominee_verified', seat_id: 7, case_id: 'case-1' }],
    });
    render(<AccountSeatTransferPanel auth={{ user: { id: 'u1' }, isFounder: false }} />);
    expect(await screen.findByText(/You have been offered Founder chair #7/)).toBeTruthy();
    expect(screen.queryByLabelText('Verification code')).toBeNull();
    expect(screen.queryByRole('button', { name: /Verify and pay/ })).toBeNull();
  });
});
