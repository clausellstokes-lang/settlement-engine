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
import { LADDER_ROWS_NOT_PRINTED } from '../../src/components/pricing/PricingBands.jsx';
import { pricingPage } from '../../src/copy/pricingPage.js';
import { ENTITLEMENT_LADDER } from '../../src/config/entitlementLadder.js';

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

  // Ruling (B) (the chair, 2026-12-08): the export bundle's cell is a tick spoken "Included" in the column where the
  // ladder grants it (`true`), and carries no tick and no "Included" where it does not.
  // RE-AIMED 2026-12-26 (the owner: the single PDF is off sale): its row is printed no more (PricingBands.jsx :: LADDER_ROWS_NOT_PRINTED). The same rule
  // is held on the ladder's row for imports from the Gallery, which the plan has and the free account has not.
  it('a row speaks "Included" where the ladder grants it, and nowhere else', () => {
    expect(LADDER_ROWS_NOT_PRINTED).toContain('export-bundle');
    const row = ENTITLEMENT_LADDER.flatMap((g) => g.rows).find((r) => r.cartographer === true && r.free === false && !LADDER_ROWS_NOT_PRINTED.includes(r.id));
    expect(row, 'no row that the plan alone has').toBeTruthy();
    const { container } = render(<PricingPage onNavigate={() => {}} />);
    const tr = [...container.querySelectorAll('table.pr-plans tbody tr')]
      .find((el) => el.querySelector('th[scope="row"]')?.textContent.includes(/** @type {any} */ (pricingPage.band4.rows)[row.id]));
    expect(tr, `no row printed for ${row.id}`).toBeTruthy();
    const cells = [...tr.querySelectorAll('td')];
    expect(cells.length).toBe(2);
    ['free', 'cartographer'].forEach((key, i) => {
      const td = cells[i];
      if (row[key] === true) {
        expect(td.querySelector('.sg-tick'), `${key}: no tick`).not.toBeNull();
        expect(td.textContent.trim(), `${key}: spoken name`).toBe('Included');
      } else {
        expect(td.querySelector('.sg-tick'), `${key}: a tick where the ladder grants none`).toBeNull();
        // anchored: the row and both its cells are proved printed above, and the ladder grants the row in some column (below)
        expect(td.textContent,`${key}: "Included" where the ladder grants none`).not.toMatch(/Included/);
      }
    });
    expect(Object.values(row).filter((v) => v === true).length, 'the ladder grants the row in no column').toBeGreaterThan(0);
  });
});
