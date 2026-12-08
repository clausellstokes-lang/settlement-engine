// @vitest-environment jsdom
/**
 * tests/design/pricingGround.test.jsx - SITE-PAGE PRICING's red-first arm (seventeenth chair).
 *
 * What the visitor is promised on /pricing: the page stands in the site grammar (root `.sg`, one working
 * sheet); no element of it carries an inline size, a stripe, a corner, a shadow or a fill of its own,
 * EXCEPT the product's Button (`.sf-btn`: its launch skin and its gold are drawn by the primitive, as
 * they are everywhere) and the doors' marks and the launch pill inside it; and every id a visitor or a
 * link can land on today is still on the page. Red at the base (`ea155aa2ad`), green at the lane's tip.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

afterEach(() => { cleanup(); });

vi.mock('../../src/lib/stripe.js', () => ({ startCheckout: vi.fn(), startCustomerPortal: vi.fn() }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: false, supabase: null, withTimeout: (p) => p }));
vi.mock('../../src/lib/founderSeats.js', () => ({ FOUNDER_SEAT_CAP: 30, fetchFounderSeatsRemaining: vi.fn(async () => 17) }));

const storeState = {
  auth: { tier: 'anon', isFounder: false, displayName: '', loading: false },
  savedSettlements: [],
  lifetimeNarrateCount: 0,
  isElevated: () => false,
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

import PricingPage from '../../src/components/PricingPage.jsx';

/** The ids of STATE table (c) that stay (the "MOST POPULAR" badge's id goes with the badge, by ruling). */
export const PRICING_IDS = Object.freeze([
  'pricing-tiers-heading', 'tier-wanderer-name', 'tier-cartographer-name', 'tier-surveyor-name',
  'founder-charter-name', 'one-time-heading', 'task-menu', 'comparison-heading', 'pricing-faq-heading',
]);

/** Inline declarations a grammar page may not carry outside the product's Button. */
const OWN_LOOK = /(^|;)\s*(font-size|border(-left|-top|-bottom|-right)?|border-radius|box-shadow|background(-color|-image)?)\s*:/i;

function ownLook(root) {
  return [...root.querySelectorAll('[style]')]
    .filter((el) => !el.closest('.sf-btn, [data-under-development-mark], [data-launch-pill]'))
    .filter((el) => OWN_LOOK.test(el.getAttribute('style') || ''))
    .map((el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}: ${el.getAttribute('style').slice(0, 80)}`);
}

describe('pricing stands on the site grammar (SITE-PAGE PRICING)', () => {
  it('the page root is the grammar root, with one working sheet', () => {
    const { container } = render(<PricingPage onNavigate={() => {}} />);
    const root = container.querySelector('.sg');
    expect(root, 'no .sg root').not.toBeNull();
    const sheets = root.querySelectorAll('.sg-sheet');
    expect(sheets.length).toBe(1);
    expect(sheets[0].classList.contains('sg-sheet--reading')).toBe(false);
  });

  it('no element outside the product Button carries a size, stripe, corner, shadow or fill of its own', () => {
    const { container } = render(<PricingPage onNavigate={() => {}} />);
    expect(ownLook(container)).toEqual([]);
  });

  it('every id of table (c) still resolves', () => {
    const { container } = render(<PricingPage onNavigate={() => {}} />);
    const missing = PRICING_IDS.filter((id) => !container.querySelector(`#${id}`));
    expect(missing).toEqual([]);
  });

  it('the plans stand in one ruled table, the packs and the tasks in theirs', () => {
    const { container } = render(<PricingPage onNavigate={() => {}} />);
    expect(container.querySelector('table.sg-table.pr-plans')).not.toBeNull();
    expect(container.querySelector('table.sg-table.pr-packs')).not.toBeNull();
    expect(container.querySelector('table.sg-table.pr-tasks')).not.toBeNull();
  });
});
