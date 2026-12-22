/** @vitest-environment jsdom */
/**
 * lookSitePurchaseSheet.test.jsx (LOOK SITE 2, unit 2c): THE PURCHASE'S SHEET KEEPS THE LOOK'S LAWS.
 *
 * Three icons leave the sheet (`PurchaseModal.jsx`), each beside words that say what it said or saying nothing: the one
 * before the packs' head, the one on each pack, the one before the failure's line. Form alone: every word, price,
 * pack, condition and call stays. The sheet's close prints its word, "Close" (unit 2d, the chair's ruling of T-42
 * point 4 (c)): no drawn icon is left anywhere on the sheet.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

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
  withTimeout: (p) => p,
  supabase: {
    auth: { getSession: () => Promise.resolve({ data: { session: null } }) },
    functions: { invoke: () => Promise.resolve({ data: null, error: null }) },
  },
}));
// RE-AIMED (POP-UPS 11): the open gate shows the launch controls too, as lib/launchGate.js's own launchControlsShown
// reads while purchases are open (the module's inner call does not see a mocked purchasesOpen).
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true, launchControlsShown: () => true }));
vi.mock('../../src/lib/stripe.js', async (importOriginal) => ({
  ...(await importOriginal()),
  startCheckout: () => Promise.reject(new Error('refused for the test')),
}));

// RE-AIMED (POP-UPS 11, the chair's ruling of 17:12 UTC on 2026-12-21; the owner's word on the "Buy credits" part,
// "Remove this entirely"): the part's import is dropped. The packs and the checkout's failure line live on, on the
// pricing page: those cases are re-aimed there, the same law (words, no icon). The sheet's Close left with the part:
// those cases are re-aimed to its absence, and the Close's style reader (expectSheetVerb) goes with them.
import PricingPage from '../../src/components/PricingPage.jsx';
import { getActivePacks } from '../../src/config/pricing.js';
import { t } from '../../src/copy/index.js';
import { tp } from '../../src/copy/pricingPage.js';
import { purchasePartFileExists, purchasePartUsers } from '../helpers/purchasePartGone.js';

afterEach(cleanup);

/** Every drawn icon on the sheet, its close included. */
const drawnIcons = (root) => [...root.querySelectorAll('svg')];

describe('the purchase\'s sheet draws no icon beside its words', () => {
  // RE-AIMED: OLD the part's packs' head and each pack drew words and no icon; NEW the pricing page's packs, their one
  // home: the packs' section draws its head and every pack in words, no icon.
  test('the packs\' head and each pack: words, no icon', () => {
    const { container } = render(<PricingPage onNavigate={() => {}} />);
    const section = container.querySelector('section[aria-labelledby="one-time-heading"]');
    expect(section, 'the packs\' section did not render').toBeTruthy();
    expect(drawnIcons(section).map((s) => s.getAttribute('class'))).toEqual([]);
    expect(within(section).getByText(tp('band3.packs.heading'))).toBeTruthy();
    for (const pack of Object.values(getActivePacks())) {
      expect(within(section).getAllByText(t('pricing.creditPacks.pack', { credits: pack.credits })).length).toBeGreaterThan(0);
    }
  });

  // RE-AIMED: OLD the sheet's Close printed its word and closed it; NEW the sheet is absent: its file gone, no importer.
  test('the close prints its word and closes', () => {
    expect(purchasePartFileExists(), 'the part\'s file stands again').toBe(false);
    expect(purchasePartUsers(), 'a module imports or mounts the part').toEqual([]);
  });

  // RE-AIMED: OLD the sheet's Close was the export sheet's verb in the band's gold; NEW the sheet is absent, as above.
  test('the close is the export sheet\'s verb, in the band\'s gold', () => {
    expect(purchasePartFileExists(), 'the part\'s file stands again').toBe(false);
    expect(purchasePartUsers(), 'a module imports or mounts the part').toEqual([]);
  });

  // RE-AIMED: OLD a refused checkout drew the part's failure line, no icon; NEW a refused checkout from a pack of the
  // pricing page draws the failure's line, no icon. RE-AIMED (sheet 7, row 723): beside the button that was pressed.
  test('the failure\'s line: its words, no icon', async () => {
    render(<PricingPage onNavigate={() => {}} />);
    const firstPack = Object.values(getActivePacks())[0];
    fireEvent.click(screen.getAllByRole('button').find((b) => (b.getAttribute('aria-label') || '').startsWith(`Buy ${firstPack.credits} credits`)));
    const line = await screen.findByText('Checkout could not start. Try again.');
    expect(line.closest('tr').querySelector('th').textContent).toBe(`${firstPack.credits} credits`);
    expect(screen.getAllByRole('alert')).toEqual([line]);
    expect(line.parentElement.querySelector('svg'), 'no icon before the failure').toBeNull();
    expect(drawnIcons(line.closest('[role="alert"]'))).toEqual([]);
  });
});
