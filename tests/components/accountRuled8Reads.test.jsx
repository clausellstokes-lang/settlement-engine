/**
 * @vitest-environment jsdom
 *
 * tests/components/accountRuled8Reads.test.jsx — RULED-8 SB4 and AR6, the two lines that depend on a read.
 *   SB4: "Your first narration is free." prints only while the profile's free narration is unclaimed; a claimed one,
 *        a failed read, or no read leaves it out. PLAIN REST 1 (the owner's point 15): the footer's selling of
 *        Narrate left, so the clause is the footer's one line and the footer prints only with it.
 *   AR6: a failed load of the auto-reload settings says so, and the form with its defaults is not shown.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true'; // the launch-locked controls drawn (lib/launchGate.js :: launchControlsShown; the owner's word of 2026-12-18)
import { render, cleanup, screen, waitFor } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const profileRead = vi.fn();
const autoReload = { settings: vi.fn(), status: vi.fn() };

vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: () => profileRead() }) }) }),
  },
}));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));
vi.mock('../../src/components/pricing/FounderTile.jsx', () => ({ default: () => null }));
vi.mock('../../src/hooks/useFounderTileEligible.js', () => ({ useFounderTileEligible: () => false }));
vi.mock('../../src/lib/autoReloadClient.js', () => ({
  AUTO_RELOAD_DEFAULTS: { enabled: false, thresholdCredits: 5, targetCredits: 25, monthlyCapCents: 4000 },
  AUTO_RELOAD_LIMITS: { threshold: { min: 1, max: 500 }, target: { min: 2, max: 1000 }, capCents: { min: 500, max: 20000 } },
  fetchAutoReloadSettings: (...a) => autoReload.settings(...a),
  fetchAutoReloadStatus: (...a) => autoReload.status(...a),
  saveAutoReloadSettings: vi.fn(),
}));

import AccountSubscriptionSection from '../../src/components/account/AccountSubscriptionSection.jsx';
import AccountAutoReloadPanel from '../../src/components/account/AccountAutoReloadPanel.jsx';
import { everyRow } from '../helpers/everyRow.js';

afterEach(cleanup);

const PROPS = {
  isElevated: false, creditBalance: 0, activeSaves: 0, inactiveSaves: 0, maxSaves: 3, portalBusy: false,
  handleManageBilling: vi.fn(), billingError: null, onNavigatePricing: vi.fn(),
};
const CLAUSE = 'Your first narration is free.';

function renderCard() {
  return render(<AccountSubscriptionSection {...PROPS} auth={{ tier: 'free', user: { id: 'u1' } }} />);
}

// RE-AIMED (NEW WORDS 13, row 962): the free first narration is promised in the Terms alone; whatever the account's claim
// holds, the section promises nothing and sells nothing in its place.
describe('SB4: the credits row', () => {
  test('no clause and no selling under the credits', async () => {
    const { container } = renderCard();
    await new Promise((r) => setTimeout(r, 0));
    // The credits row's own label is the anchor: the row rendered, and nothing was sold under it.
    expectAbsentWithAnchor(container.textContent, "Turn a settlement's data", 'Credits');
    expectAbsentWithAnchor(container.textContent, 'Try Narrate.', 'Credits');
    expectAbsentWithAnchor(container.textContent, CLAUSE, 'Credits');
  });
});

// NEW WORDS 13, row 915: a Founder read another plan's name, and was offered a subscription they do not have.
describe('a Founder in Subscription', () => {
  const founder = () => render(<AccountSubscriptionSection {...PROPS} maxSaves={Infinity} auth={{ tier: 'premium', isFounder: true, user: { id: 'u1' } }} />);
  const MANAGE = { name: 'Manage subscription' };

  test('the plan is "Founder", and nothing is offered to manage', async () => {
    profileRead.mockResolvedValue({ data: { stripe_subscription_id: null }, error: null });
    const { container } = founder();
    await waitFor(() => expect(profileRead).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 0));
    expect(container.querySelector('.acct-list__value')?.textContent).toBe('Founder');
    expect(screen.queryByRole('button', MANAGE)).toBeNull(); // anchored: the plan's row above
  });

  test('%s keeps the press', () => everyRow([
    ['one that still runs', { data: { stripe_subscription_id: 'sub_x' }, error: null }],
    ['a reading that failed: the road to cancelling is never closed', { data: null, error: { message: 'down' } }],
  ], async (_what, answer) => {
    profileRead.mockResolvedValue(answer);
    founder();
    expect(await screen.findByRole('button', MANAGE)).toBeTruthy();
  }, cleanup));
});

// PAGES 1 (A1): whatever the account's plan is.
test('a free account whose profile names a subscription has "Manage subscription"', async () => {
  profileRead.mockResolvedValue({ data: { stripe_subscription_id: 'sub_x' }, error: null });
  renderCard();
  expect(await screen.findByRole('button', { name: 'Manage subscription' })).toBeTruthy();
});

describe('AR6: the auto-reload settings that did not load', () => {
  test('a failed load says so and shows no form', async () => {
    autoReload.settings.mockRejectedValue(new Error('offline'));
    autoReload.status.mockResolvedValue({ thisMonthSpentCents: 0, openAttempt: null });
    render(<AccountAutoReloadPanel auth={{ user: { id: 'u1' } }} />);
    expect(await screen.findByText('Your auto-reload settings did not load. Reload the page.')).toBeTruthy();
    expect(screen.queryByLabelText('Reload credits automatically')).toBeNull();
    expect(screen.queryByText('Loading auto-reload…')).toBeNull();
  });

  test('a load that answers shows the form, not the line', async () => {
    autoReload.settings.mockResolvedValue({ enabled: false, thresholdCredits: 5, targetCredits: 25, monthlyCapCents: 4000, exists: true });
    autoReload.status.mockResolvedValue({ thisMonthSpentCents: 0, openAttempt: null });
    render(<AccountAutoReloadPanel auth={{ user: { id: 'u1' } }} />);
    expect(await screen.findByLabelText('Reload credits automatically')).toBeTruthy();
    expect(screen.queryByText(/did not load/)).toBeNull();
  });
});
