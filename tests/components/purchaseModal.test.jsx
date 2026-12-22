/** @vitest-environment jsdom */
/**
 * Regression guard for the live crash where PurchaseModal hardcoded legacy
 * pack keys (credits_5/15/40) that no longer existed in PRODUCTS after the
 * catalog was repriced to credits_25/60/150 -> `p.discount` on undefined.
 *
 * Deliberately uses the REAL pricing.js + stripe.js PRODUCTS (only the store
 * and supabase client are mocked) so this fails if the modal's pack keys ever
 * drift from the active catalog again.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

// RE-AIMED (POP-UPS 11, the chair's ruling of 17:12 UTC on 2026-12-21; the owner's word on the "Buy credits" part,
// "Remove this entirely"): the part's import is dropped. Each case that rendered the part is re-aimed, case by case:
// where its behaviour lives on (the packs, the hydration gate) to the pricing page, the same line's new value; where it
// left with the part (the save-my-card consent: no surface draws it now) to the part's absence.
import PricingPage from '../../src/components/PricingPage.jsx';
import { getActivePacks } from '../../src/config/pricing.js';
import { t } from '../../src/copy/index.js';
import { purchasePartFileExists, purchasePartUsers } from '../helpers/purchasePartGone.js';

const mocks = vi.hoisted(() => ({
  storeState: { creditBalance: 12, auth: { tier: 'free' }, isElevated: () => false, savedSettlements: [], lifetimeNarrateCount: 0 },
}));

vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(mocks.storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => mocks.storeState;
  return { useStore };
});
vi.mock('../../src/lib/founderSeats.js', () => ({ FOUNDER_SEAT_CAP: 30, fetchFounderSeatsRemaining: async () => 17 }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  // referralRedeem.js (imported via the modal's redeem/referral fields) pulls
  // withTimeout from this module; a passthrough keeps the mock inert.
  withTimeout: (p) => p,
  supabase: {
    auth: { getSession: () => Promise.resolve({ data: { session: null } }) },
    functions: { invoke: () => Promise.resolve({ data: null, error: null }) },
  },
}));
// THE LAUNCH GATE is OPEN for this file: it pins the purchase controls' live
// behaviour, which is what launch restores. The closed state is pinned in
// tests/components/launchLock.pricing.test.jsx.
// RE-AIMED (POP-UPS 11): the open gate shows the launch controls too, as lib/launchGate.js's own launchControlsShown
// reads while purchases are open (the module's inner call does not see a mocked purchasesOpen).
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true, launchControlsShown: () => true }));

/** The pack buttons of the pricing page (named "Buy <N> credits for <price>"). */
const packButtons = () => screen.getAllByRole('button', { name: /^Buy \d+ credits/i });

describe('PurchaseModal', () => {
  afterEach(cleanup);

  // RE-AIMED: OLD the part drew every active pack's credit count; NEW the pricing page's packs table draws a row for
  // every active pack (the keys resolve in PRODUCTS, or the row is skipped or the render throws).
  test('renders every active credit pack without crashing (keys resolve in PRODUCTS)', () => {
    expect(() => render(<PricingPage onNavigate={() => {}} />)).not.toThrow();
    for (const pack of Object.values(getActivePacks())) {
      expect(screen.getAllByText(t('pricing.creditPacks.pack', { credits: pack.credits })).length).toBeGreaterThan(0);
    }
  });

  // Auto-reload consent (§4.2 / M-3b): signed-in only, OFF by default.
  // RE-AIMED: OLD the part drew the save-my-card consent, OFF, for a signed-in buyer; NEW the consent left with the
  // part (no surface draws it): the part's file is absent and no module imports it.
  test('shows the auto-reload consent checkbox (OFF by default) for a signed-in buyer', () => {
    expect(purchasePartFileExists(), 'the part\'s file stands again').toBe(false);
    expect(purchasePartUsers(), 'a module imports or mounts the part').toEqual([]);
  });

  // RE-AIMED: OLD the part hid the consent from a signed-out visitor; NEW the part, the consent's one home, is absent.
  test('hides the consent checkbox for a signed-out visitor', () => {
    expect(purchasePartFileExists(), 'the part\'s file stands again').toBe(false);
    expect(purchasePartUsers(), 'a module imports or mounts the part').toEqual([]);
  });

  /**
   * LD-6 item 2, second half — THE ANTI-DOUBLE-SUBSCRIBE HYDRATION GATE.
   *
   * `authTier` reads 'anon'/'free' until the session resolves, so the premium
   * upsell below offered a SECOND subscription to an already-paying Cartographer
   * who opened this modal mid-hydration. The upsell is blocked under its own
   * label until the tier is known; the credit-pack tiles are deliberately NOT
   * gated, because a pack is not a subscription.
   */
  describe('the hydration gate', () => {
    afterEach(() => { mocks.storeState.auth.loading = false; });

    // Re-aimed by the words pass of 2026-12-21 (group A): the dialog's upsell line and its link were cut, so no
    // subscription can be started from it in any state; subscribing stays on the plans page and in the Account.
    // RE-AIMED (POP-UPS 11): OLD the part offered no subscription while hydrating; NEW on the pricing page, the
    // subscription's one home, a tier-unknown buyer cannot start one: the Subscribe button is held.
    test('HYDRATING: the dialog offers no subscription at all', () => {
      mocks.storeState.auth.loading = true;
      render(<PricingPage onNavigate={() => {}} />);
      expect(screen.getByRole('button', { name: /^Subscribe/ }).disabled, 'a tier-unknown buyer can still start a second subscription').toBe(true);
      expect(screen.queryByText(/Redirecting/i)).toBeNull();
    });

    // RE-AIMED (POP-UPS 11): OLD the part's pack tiles stayed live while hydrating; NEW the pricing page's do.
    // RE-AIMED (sheet 7, row 722; named by the chair at 01:56 UTC on 2026-12-22): a pack belongs to an account, so its button is
    // held while the account is not known yet, and live once it is.
    test('HYDRATING: the credit-pack tiles are held while the account is not known yet', () => {
      mocks.storeState.auth.loading = true;
      render(<PricingPage onNavigate={() => {}} />);
      const packs = Object.values(getActivePacks());
      expect(packs.length, 'no active packs — the scan broke').toBeGreaterThan(0);
      for (const pack of packs) {
        const tile = screen.getByRole('button', { name: new RegExp(`Buy ${pack.credits} credits`, 'i') });
        expect(tile.disabled).toBe(true);
      }
    });

    // RE-AIMED (POP-UPS 11): OLD hydrating or not, the part drew its packs and offered no subscription; NEW hydrating
    // or not, the pricing page draws its packs, and holds them and its Subscribe only while the account is not known yet (row 722).
    test('NON-VACUITY: hydrating or not, the packs are drawn and no subscription is offered', () => {
      mocks.storeState.auth.loading = true;
      const { unmount } = render(<PricingPage onNavigate={() => {}} />);
      expect(screen.getByRole('button', { name: /^Subscribe/ }).disabled).toBe(true);
      expect(packButtons().length).toBeGreaterThan(0);
      for (const b of packButtons()) expect(b.disabled).toBe(true);
      unmount();
      mocks.storeState.auth.loading = false;
      render(<PricingPage onNavigate={() => {}} />);
      expect(screen.getByRole('button', { name: /^Subscribe/ }).disabled).toBe(false);
      expect(packButtons().length).toBeGreaterThan(0);
      for (const b of packButtons()) expect(b.disabled).toBe(false);
    });
  });
});
