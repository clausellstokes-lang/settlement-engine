/**
 * @vitest-environment jsdom
 *
 * tests/ui/accountSubscriptionSectionCta.test.jsx — the restored free-tier
 * conversion CTA (census §1 #6).
 *
 * The Subscription section is the account page's one conversion region. For a
 * free user it carries a single high-emphasis "See Cartographer" upgrade CTA
 * whose only job is to NAVIGATE to Pricing — it is navigation-only and must
 * never touch a purchase/checkout path. This pins:
 *   - the CTA renders for a free user and, on click, calls onNavigatePricing
 *     (and nothing else — no handleManageBilling);
 *   - premium and elevated users, who have nothing to upgrade to here, do not
 *     see it.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true'; // the launch-locked controls drawn (lib/launchGate.js :: launchControlsShown; the owner's word of 2026-12-18)
import { render, cleanup, screen } from '@testing-library/react';
import { fireEvent } from '@testing-library/react';

// These pins describe the CTA with purchases OPEN (post-launch behaviour); the
// closed pre-launch state is pinned in tests/components/launchLock.account.test.jsx.
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));

// The Founder tile is audience-gated and lazy; stub it to null so this pin only
// exercises the generic CTA. The eligibility hook (which would demote the CTA to
// secondary when the tile shows) is stubbed false — a plain free user.
vi.mock('../../src/components/pricing/FounderTile.jsx', () => ({ default: () => null }));
vi.mock('../../src/hooks/useFounderTileEligible.js', () => ({ useFounderTileEligible: () => false }));

import AccountSubscriptionSection from '../../src/components/account/AccountSubscriptionSection.jsx';

afterEach(cleanup);

const BASE_PROPS = {
  creditBalance: 0,
  activeSaves: 1,
  inactiveSaves: 0,
  maxSaves: 3,
  portalBusy: false,
  handleManageBilling: vi.fn(),
  billingError: null,
};

describe('AccountSubscriptionSection — the free-tier conversion CTA (#6)', () => {
  test('free user sees "See Cartographer" and clicking it navigates to Pricing (nothing else)', () => {
    const onNavigatePricing = vi.fn();
    const handleManageBilling = vi.fn();
    render(
      <AccountSubscriptionSection
        {...BASE_PROPS}
        auth={{ tier: 'free' }}
        isElevated={false}
        handleManageBilling={handleManageBilling}
        onNavigatePricing={onNavigatePricing}
      />,
    );
    const cta = screen.getByRole('button', { name: /See Cartographer/i });
    fireEvent.click(cta);
    expect(onNavigatePricing).toHaveBeenCalledTimes(1);
    // Navigation-only: the upgrade CTA must not fire any purchase/billing path.
    expect(handleManageBilling).not.toHaveBeenCalled();
  });

  test('premium user does not see the upgrade CTA', () => {
    render(
      <AccountSubscriptionSection
        {...BASE_PROPS}
        auth={{ tier: 'premium' }}
        isElevated={false}
        onNavigatePricing={vi.fn()}
      />,
    );
    expect(screen.queryByRole('button', { name: /See Cartographer/i })).toBeNull();
  });

  test('elevated operator does not see the upgrade CTA', () => {
    render(
      <AccountSubscriptionSection
        {...BASE_PROPS}
        auth={{ tier: 'free' }}
        isElevated
        onNavigatePricing={vi.fn()}
      />,
    );
    expect(screen.queryByRole('button', { name: /See Cartographer/i })).toBeNull();
  });
});

/**
 * LD-6 item 2, second half — THE ANTI-DOUBLE-SUBSCRIBE HYDRATION GATE.
 *
 * `auth.tier` reads 'anon'/'free' until the session resolves, so mid-hydration a
 * paying Cartographer is shown this region's FREE-user surface. The conversion
 * CTA is this region's entry to the purchase path, so it is blocked under its
 * own label until the tier is known. Two things stay deliberately ungated and
 * are pinned as such: the billing/manage path (a subscriber must always be able
 * to reach billing) and the way to the credit packs (a pack is not a
 * subscription; buying one at any tier is correct).
 */
describe('AccountSubscriptionSection — the hydration gate', () => {
  test('HYDRATING: the conversion CTA renders but is blocked, and clicking it navigates nowhere', () => {
    const onNavigatePricing = vi.fn();
    render(
      <AccountSubscriptionSection
        {...BASE_PROPS}
        auth={{ tier: 'free', loading: true }}
        isElevated={false}
        onNavigatePricing={onNavigatePricing}
      />,
    );
    const cta = screen.getByRole('button', { name: /See Cartographer/i });
    expect(cta.disabled, 'a tier-unknown reader still has a live path into the purchase funnel').toBe(true);
    fireEvent.click(cta);
    expect(onNavigatePricing).not.toHaveBeenCalled();
  });

  test('HYDRATING: "Manage subscription" is not shown to a reader not yet known to be paid', () => {
    render(
      <AccountSubscriptionSection
        {...BASE_PROPS}
        auth={{ tier: 'free', loading: true }}
        isElevated={false}
        onNavigatePricing={vi.fn()}
      />,
    );
    expect(screen.queryByRole('button', { name: /Manage subscription/i })).toBeNull();
  });

  // RE-AIMED (NEW WORDS 13, row 968): the packs left Account; one press leads to the Pricing page, where they are sold.
  test('the gate does NOT reach "See credit packs": a pack is not a subscription', () => {
    for (const loading of [true, false]) {
      const onNavigatePricing = vi.fn();
      const view = render(
        <AccountSubscriptionSection {...BASE_PROPS} auth={{ tier: 'free', loading }} isElevated={false} onNavigatePricing={onNavigatePricing} />,
      );
      const press = screen.getByRole('button', { name: 'See credit packs' });
      expect(press.disabled, `loading: ${loading}`).toBe(false);
      fireEvent.click(press);
      expect(onNavigatePricing).toHaveBeenCalledTimes(1);
      view.unmount();
    }
  });

  test('NON-VACUITY: auth.loading is the ONLY difference between blocked and live', () => {
    const { unmount } = render(
      <AccountSubscriptionSection
        {...BASE_PROPS}
        auth={{ tier: 'free', loading: true }}
        isElevated={false}
        onNavigatePricing={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: /See Cartographer/i }).disabled).toBe(true);
    unmount();
    render(
      <AccountSubscriptionSection
        {...BASE_PROPS}
        auth={{ tier: 'free', loading: false }}
        isElevated={false}
        onNavigatePricing={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: /See Cartographer/i }).disabled).toBe(false);
  });
});

describe('AccountSubscriptionSection — the save-cap nudge sells only what Cartographer adds (SW-9; TIER-PARITY-FIX V6)', () => {
  test('a free user one save from the cap reads "unlimited saves", never "cloud sync"', () => {
    const { container } = render(
      <AccountSubscriptionSection {...BASE_PROPS} activeSaves={2} auth={{ tier: 'free' }} isElevated={false} onNavigatePricing={vi.fn()} />,
    );
    const text = container.textContent || '';
    expect(text).toContain('Room for one more. Cartographer has unlimited saved settlements.');
    expect(text).not.toMatch(/cloud sync/i); // anchored: the nudge is asserted present on the line above
  });
});

// NEW WORDS 13, rows 918 and 951: the one road to cancelling.
describe('AccountSubscriptionSection: beside "Manage subscription"', () => {
  test('the line says what the billing page is for, and a page that did not open says so there', () => {
    const line = 'The billing page did not open. Try again, or write to Support.';
    const view = render(<AccountSubscriptionSection {...BASE_PROPS} auth={{ tier: 'premium' }} isElevated={false} onNavigatePricing={vi.fn()} />);
    expect(screen.getByText('On the billing page you can see your next charge, change your card or cancel.')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull(); // anchored: the line above is drawn
    view.rerender(<AccountSubscriptionSection {...BASE_PROPS} billingError={line} auth={{ tier: 'premium' }} isElevated={false} onNavigatePricing={vi.fn()} />);
    expect(screen.getByRole('alert').textContent).toBe(line);
    expect(screen.getByRole('alert').parentElement.contains(screen.getByRole('button', { name: 'Manage subscription' }))).toBe(true);
  });
});

// Row 1015 of the second pass: a failed reading of the credits is said, never printed as nought.
describe('AccountSubscriptionSection: the credits that were not read', () => {
  const draw = (props) => render(<AccountSubscriptionSection {...BASE_PROPS} auth={{ tier: 'free' }} isElevated={false} onNavigatePricing={vi.fn()} {...props} />);
  const SAID = 'Your credits did not load. Reload the page.';
  test('no count was ever read and the reading failed: the sentence, and no figure', () => {
    draw({ creditBalance: null, creditReadFailed: true });
    const said = screen.getByRole('alert');
    expect(said.textContent).toBe(SAID);
    expect(said.parentElement.querySelector('.acct-list__value').textContent).toBe('');
  });
  test('the last count stays through a failed reading, and nothing is said', () => {
    draw({ creditBalance: 12, creditReadFailed: true });
    expect(screen.getByText('12')).toBeTruthy();
    expect(screen.queryByText(SAID)).toBeNull(); // anchored: the count above
  });
});
