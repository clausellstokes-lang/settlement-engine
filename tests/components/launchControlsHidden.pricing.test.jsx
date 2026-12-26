/** @vitest-environment jsdom */
/**
 * launchControlsHidden.pricing.test.jsx - THE LAUNCH-LOCKED CONTROLS ARE NOT DRAWN WHILE THE SWITCH IS OFF (the owner, 2026-12-18: "For now we can hide
 * the purple buttons because that's for launch"; the chair's ruling of 00:08 UTC on 2026-12-19). The build under test
 * carries neither VITE_PURCHASES_OPEN nor VITE_LAUNCH_CONTROLS_SHOWN, so it is the site as it ships. Each case is anchored on
 * a thing of the same surface that IS drawn, so an absence is about a rendered surface. The prologue is the one of launchLock.pricing.test.jsx.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  startCheckout: vi.fn(),
  storeState: /** @type {Record<string, any>} */ ({}),
}));

vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  withTimeout: (p) => p,
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: null } }),
      getUser: async () => ({ data: { user: null } }),
    },
    functions: { invoke: async () => ({ data: null, error: null }) },
    rpc: async () => ({ data: null, error: null }),
    // hasPriorReferral reads referrals directly (RLS-scoped select).
    from: () => ({ select: () => ({ eq: () => ({ limit: async () => ({ data: [], error: null }) }) }) }),
  },
}));
// PRODUCTS stays the real active catalog (the modal derives its pack buttons from
// it); startCheckout is observable.
vi.mock('../../src/lib/stripe.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, startCheckout: (...a) => mocks.startCheckout(...a), startCustomerPortal: vi.fn() };
});
vi.mock('../../src/lib/founderSeats.js', () => ({ FOUNDER_SEAT_CAP: 30, fetchFounderSeatsRemaining: vi.fn(async () => 17) }));
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(mocks.storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => mocks.storeState;
  return { useStore };
});

import PricingPage from '../../src/components/PricingPage.jsx';
// RE-AIMED (POP-UPS 11, the chair's ruling of 17:12 UTC on 2026-12-21; the owner's word on the "Buy credits" part,
// "Remove this entirely"): the part's import is dropped, so every case runs again, untouched. No case here drew the part.
import PricingMomentCard from '../../src/components/pricing/PricingMomentCard.jsx';
import { launchControlsShown, purchasesOpen } from '../../src/lib/launchGate.js';
import { AVAILABLE_AT_LAUNCH } from '../../src/components/primitives/AvailableAtLaunchPill.jsx';
import { PRODUCTS } from '../../src/lib/stripe.js';
import { getActivePacks } from '../../src/config/pricing.js';
import { SINGLE_DOSSIER_PRICE } from '../../src/config/tierFacts.js';
import { t } from '../../src/copy/index.js';

/** A hydrated, signed-in free reader on a configured build, plus the moment openers. */
function setStore(overrides = {}) {
  mocks.storeState = {
    creditBalance: 12,
    auth: { user: { id: 'u1' }, tier: 'free', isFounder: false, displayName: '', loading: false },
    savedSettlements: [],
    lifetimeNarrateCount: 0,
    isElevated: () => false,
    activePricingMoment: null,
    clearActivePricingMoment: vi.fn(),
    setPurchaseModalOpen: vi.fn(),
    setAuthModalOpen: vi.fn(),
    ...overrides,
  };
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.history.replaceState({}, '', '/');
  mocks.startCheckout.mockReset();
  setStore();
});
afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('Pricing, with the switch off', () => {
  test('row 11: the purchase button of the plan is not drawn; the plans table stands', () => {
    render(<PricingPage onNavigate={() => {}} />);
    expect(launchControlsShown()).toBe(false);
    expect(screen.queryByRole('button', { name: /^Subscribe/ })).toBeNull();
    expect(document.querySelector('[data-skin="launch"]')).toBeNull();
  });

  // Sheet 7, row 748: a code is used at a checkout alone, and there is none yet; the question on a referral stays.
  test('the field for a code is not drawn before purchases open', () => {
    render(<PricingPage onNavigate={() => {}} />);
    expect(document.querySelector('.pr-riders'), 'the riders are drawn').toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Add a code' })).toBeNull();
    expect(screen.queryByLabelText('Redeem code')).toBeNull();
  });

  // RE-AIMED 2026-12-26 (the owner: "open the credits though"): the packs are sold while the plan is not, so each row has its press, and no launch skin.
  test('row 12: the packs table keeps each pack, its price and its per-credit price, and a press that buys it', () => {
    const { container } = render(<PricingPage onNavigate={() => {}} />);
    const table = container.querySelector('table.pr-packs');
    expect(table).toBeTruthy();
    const packs = Object.values(getActivePacks());
    expect(table.querySelectorAll('tbody tr').length).toBe(packs.length);
    expect(table.querySelectorAll('td.pr-buy').length).toBe(packs.length);
    expect(table.querySelectorAll('thead th').length).toBe(4);
    for (const row of table.querySelectorAll('tbody tr')) expect(row.children.length).toBe(4); // RE-AIMED (sheet 7, row 730): the price's own column
    for (const press of screen.getAllByRole('button', { name: /^Buy /i })) {
      expect(/** @type {HTMLButtonElement} */ (press).disabled).toBe(false);
      expect(press.getAttribute('data-skin')).toBeNull();
    }
  });

  test('row 12: with credits closed no word of the packs stands', () => {
    vi.stubEnv('VITE_CREDITS_OPEN', 'false');
    const { container } = render(<PricingPage onNavigate={() => {}} />);
    expect(container.querySelector('table.pr-plans'), 'anchor: the plans stand').toBeTruthy();
    expect(container.querySelector('table.pr-packs')).toBeNull();
    vi.unstubAllEnvs();
  });

  test('row 14: the upgrade moment, whose only act is launch-locked, is not drawn', () => {
    setStore({ activePricingMoment: { headline: 'Headline', body: 'Body', reason: 'third_save' } });
    const { container } = render(<PricingMomentCard />);
    expect(container.innerHTML).toBe('');
  });

  test('row 14, its anchor: the gold sign-in moment is drawn as before', () => {
    setStore({
      auth: { user: null, tier: 'anon', isFounder: false, displayName: '', loading: false },
      activePricingMoment: { headline: 'Headline', body: 'Body', reason: 'signup_unlock' },
    });
    render(<PricingMomentCard />);
    expect(screen.getByRole('button', { name: /^Sign in to unlock$/ })).toBeTruthy();
  });
});
