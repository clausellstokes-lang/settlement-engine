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

import PurchaseModal from '../../src/components/PurchaseModal.jsx';
import { getActivePacks } from '../../src/config/pricing.js';

const mocks = vi.hoisted(() => ({
  storeState: { creditBalance: 12, auth: { tier: 'free' }, isElevated: () => false },
}));

vi.mock('../../src/store/index.js', () => ({
  useStore: (selector) => selector(mocks.storeState),
}));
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
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));

describe('PurchaseModal', () => {
  afterEach(cleanup);

  test('renders every active credit pack without crashing (keys resolve in PRODUCTS)', () => {
    expect(() => render(<PurchaseModal onClose={() => {}} />)).not.toThrow();
    // Each active pack tile must render its credit count — if a key failed to
    // resolve, the tile is skipped (or the render throws) and this fails.
    for (const pack of Object.values(getActivePacks())) {
      expect(screen.getAllByText(String(pack.credits)).length).toBeGreaterThan(0);
    }
  });

  // Auto-reload consent (§4.2 / M-3b): signed-in only, OFF by default.
  test('shows the auto-reload consent checkbox (OFF by default) for a signed-in buyer', () => {
    mocks.storeState.auth.user = { id: 'u1' };
    try {
      render(<PurchaseModal onClose={() => {}} />);
      const cb = screen.getByRole('checkbox', { name: /save my card for automatic reloads/i });
      expect(cb).toBeTruthy();
      expect(cb.checked).toBe(false);
    } finally {
      delete mocks.storeState.auth.user;
    }
  });

  test('hides the consent checkbox for a signed-out visitor', () => {
    render(<PurchaseModal onClose={() => {}} />);
    expect(screen.queryByRole('checkbox', { name: /save my card/i })).toBeNull();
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
    test('HYDRATING: the dialog offers no subscription at all', () => {
      mocks.storeState.auth.loading = true;
      render(<PurchaseModal onClose={() => {}} />);
      expect(screen.queryByRole('button', { name: /subscribe to/i }), 'a tier-unknown buyer can still start a second subscription').toBeNull();
      expect(screen.queryByText(/Buying credits often/i)).toBeNull();
      expect(screen.queryByText(/Redirecting/i)).toBeNull();
    });

    test('HYDRATING: the credit-pack tiles stay live — a pack is not a subscription', () => {
      mocks.storeState.auth.loading = true;
      render(<PurchaseModal onClose={() => {}} />);
      const packs = Object.values(getActivePacks());
      expect(packs.length, 'no active packs — the scan broke').toBeGreaterThan(0);
      for (const pack of packs) {
        const tile = screen.getByRole('button', { name: new RegExp(`Buy ${pack.credits} credits`, 'i') });
        expect(tile.disabled).toBe(false);
      }
    });

    test('NON-VACUITY: hydrating or not, the packs are drawn and no subscription is offered', () => {
      mocks.storeState.auth.loading = true;
      const { unmount } = render(<PurchaseModal onClose={() => {}} />);
      expect(screen.queryByRole('button', { name: /subscribe to/i })).toBeNull();
      expect(screen.getAllByRole('button', { name: /Buy \d+ credits/i }).length).toBeGreaterThan(0);
      unmount();
      mocks.storeState.auth.loading = false;
      render(<PurchaseModal onClose={() => {}} />);
      expect(screen.queryByRole('button', { name: /subscribe to/i })).toBeNull();
      expect(screen.getAllByRole('button', { name: /Buy \d+ credits/i }).length).toBeGreaterThan(0);
    });
  });
});
