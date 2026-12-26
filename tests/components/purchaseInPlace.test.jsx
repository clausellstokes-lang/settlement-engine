/** @vitest-environment jsdom */
/**
 * purchaseInPlace.test.jsx: POP-UPS 9, MONEY $1 (the owner's order of 13:01:52 UTC on 2026-12-20: the sign-in is the one
 * pop-up the site keeps). The purchase part (PurchaseModal.jsx) unfolds WITH THE SITE'S NOTICES AT THE PAGE'S HEAD, IN ITS FLOW,
 * word for word: no dimmed and blurred ground, no dialog, no box. Its "Close" stays; Close and Escape inside fold it; the
 * mark goes to the part as it unfolds. The purchase gate holds: while closed, every pack is still refused.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const mocks = vi.hoisted(() => ({ storeState: { creditBalance: 12, auth: { tier: 'free' }, isElevated: () => false, savedSettlements: [], lifetimeNarrateCount: 0 } }));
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
  supabase: { auth: { getSession: () => Promise.resolve({ data: { session: null } }) }, functions: { invoke: () => Promise.resolve({ data: null, error: null }) } },
}));

// RE-AIMED (POP-UPS 11, the chair's ruling of 17:12 UTC on 2026-12-21; the owner's word on the "Buy credits" part,
// "Remove this entirely"): the part's import is dropped. The part's form, its Close and its mount left with it: those
// cases are re-aimed to its absence. The purchase gate lives on, on the pricing page: that case is re-aimed there.
import PricingPage from '../../src/components/PricingPage.jsx';
import { getActivePacks } from '../../src/config/pricing.js';
import { purchasePartFileExists, purchasePartUsers } from '../helpers/purchasePartGone.js';

afterEach(cleanup);

describe('MONEY $1: the purchase part unfolds in the page\'s flow', () => {
  // RE-AIMED: OLD the part stood in the page's flow, no ground, no dialog, its words and Close kept; NEW the part is
  // absent: its file gone and no module imports it.
  test('no ground, no dialog: a part named by its title, word for word, its Close kept, the mark on it', () => {
    expect(purchasePartFileExists(), 'the part\'s file stands again').toBe(false);
    expect(purchasePartUsers(), 'a module imports or mounts the part').toEqual([]);
  });

  // RE-AIMED: OLD Close and Escape inside folded the part; NEW there is no part to fold: absent, as above.
  test('Close and Escape inside fold it', () => {
    expect(purchasePartFileExists(), 'the part\'s file stands again').toBe(false);
    expect(purchasePartUsers(), 'a module imports or mounts the part').toEqual([]);
  });

  // RE-AIMED: OLD while purchases were closed every pack of the part was refused; NEW the packs' one home, the pricing
  // page, draws every pack and, while purchases are closed (this build), no pack can be bought: no buy control is drawn.
  // RE-AIMED 2026-12-26 (the owner: "open the credits though"): credits have a switch of their own. Open, as shipped, each pack is sold; closed, none is drawn.
  test('the gate holds: while credits are closed no pack is offered', () => {
    const { container } = render(<PricingPage onNavigate={() => {}} />);
    const rows = container.querySelectorAll('table.pr-packs tbody tr');
    expect(rows.length).toBe(Object.values(getActivePacks()).length);
    expect(rows.length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: /^Buy /i }).filter((b) => !b.disabled)).toHaveLength(rows.length);
    cleanup();
    vi.stubEnv('VITE_CREDITS_OPEN', 'false');
    const closed = render(<PricingPage onNavigate={() => {}} />);
    expect(closed.container.querySelector('table.pr-plans'), 'anchor: the plans stand').toBeTruthy();
    expect(closed.container.querySelectorAll('table.pr-packs tbody tr')).toHaveLength(0);
    expect(screen.queryAllByRole('button', { name: /^Buy /i })).toEqual([]);
    vi.unstubAllEnvs();
  });

  // RE-AIMED: OLD App drew the part once, among the site's notices inside <main>; NEW App draws it nowhere and imports
  // it not, while <main> and the site's notices stand.
  test('App draws it with the site\'s notices, at the head of the page inside <main>', () => {
    const app = readFileSync(join(process.cwd(), 'src/App.jsx'), 'utf8');
    const main = app.indexOf('<main id="main-content"');
    expect(main).toBeGreaterThan(0);
    expect(app.indexOf('<SiteNotices>', main), 'the site\'s notices stand').toBeGreaterThan(main);
    expect(app.match(/<PurchaseModal\b/g)).toBeNull();
    expect(app).not.toMatch(/PurchaseModal/); // anchored: the same source is found to hold <main> and <SiteNotices> above
  });
});
