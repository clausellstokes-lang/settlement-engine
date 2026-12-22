/**
 * @vitest-environment jsdom
 *
 * tests/ui/pricingPageVariant.test.jsx — UX Phase 9 pricing A/B seam.
 *
 * The canonical "What the Realm unlocks" surface (PricingPage) must render BOTH
 * copy variants, selected by the `pricingSimulationCopy` flag (ON by default —
 * the simulation-led copy is the shipped conversion surface):
 *   - flag ON (default) → the simulation-led variant Cartographer feature list,
 *     naming NO size as premium.
 *   - flag OFF → the default tier feature framing (unlimited saves wording).
 * Both states now lead with one simulation-led subtitle (the About<->Pricing
 * one-story reconciliation); the flag toggles only the tier feature framing.
 * Each case pins the flag explicitly rather than leaning on the default.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { setFlagOverride } from '../../src/lib/flags.js';

beforeEach(() => { window.localStorage.clear(); window.history.replaceState({}, '', '/'); });
afterEach(() => { cleanup(); window.localStorage.clear(); });

// Stripe / supabase / founder-seats are network — stub them. The supabase stub
// carries supabase/withTimeout too (referralRedeem.js, reached via the page's
// redeem/referral riders, imports all three), and the founder-seats stub the
// FOUNDER_SEAT_CAP the page renders in the seat counter.
vi.mock('../../src/lib/stripe.js', () => ({ startCheckout: vi.fn(), startCustomerPortal: vi.fn() }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: false, supabase: null, withTimeout: (p) => p }));
vi.mock('../../src/lib/founderSeats.js', () => ({ FOUNDER_SEAT_CAP: 30, fetchFounderSeatsRemaining: vi.fn(async () => 123) }));

// Store mock — PricingPage reads tier/elevated/founder + useCopy reads audience
// signals off the same store. Defaults: a signed-in free user.
const storeState = {
  auth: { tier: 'free', isFounder: false, displayName: '' },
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

describe('PricingPage — A/B copy variant', () => {
  it('flag OFF renders the default tier framing under the page\'s title alone', async () => {
    setFlagOverride('pricingSimulationCopy', false); // explicit — the default is now ON
    const PricingPage = (await import('../../src/components/PricingPage.jsx')).default;
    const { container } = render(<PricingPage onNavigate={() => {}} />);
    const text = container.textContent.toLowerCase();
    // MOVED (STRICT L 1, part two; the owner's ruling of 2026-12-16): the page's subtitle is gone in both flag
    // states, so the page's head holds its title alone.
    expect(container.querySelector('header.sg-head').textContent).toBe('Pricing');
    // Flag OFF keeps the default tier feature framing. RE-CAST (SITE-PAGE PRICING 4, 2026-12-08):
    // the default card's "Unlimited saves" is now the ladder's "Library saves" cell, which prints
    // under both flags and so tells them apart no more; the default framing is read from a default
    // feature line the Cartographer's column still prints, and the variant's line is absent.
    // RE-AIMED (sheet 7, rows 746, 747): the loose list is gone in both states; the plan's own line and the table's
    // rows stand in its place.
    expect(text).toContain('for a dm running a campaign.');
    expect(text).toContain('importing from the gallery');
    // anchored: the same text contains the plan's line and its rows on the lines above
    expect(text).not.toContain('a chronicle that writes itself');
    // SITE-PAGE PRICING 5: the default card's monthly-credits line left with the page's own row (ruling (a)); the
    // row reads "Credits every month" since the strict pass (unit B, row 70; STRICT-B ruled (e)).
    expect(text).toContain('credits every month');
    // anchored: the row's label is in the same text on the line above; only the card line's tail is gone
    expect(text).not.toContain('narrative credits every month');
  });

  it('flag ON renders the simulation-led line + features', async () => {
    // useFlag reads flag() live (localStorage) at render time, so flipping the
    // override before render is enough — no module reset needed.
    setFlagOverride('pricingSimulationCopy', true);
    const PricingPage = (await import('../../src/components/PricingPage.jsx')).default;
    const { container } = render(<PricingPage onNavigate={() => {}} />);
    const text = container.textContent;
    // The simulation-led line, Cartographer's (the subtitle is gone: STRICT L 1, part two).
    expect(text.toLowerCase()).toContain('for a dm running a campaign.');
    // The Cartographer feature list names the simulation.
    expect(text.toLowerCase()).toMatch(/living realm \(advance time/);
    // anchored: the plan's line stands in the same text two lines above
    expect(text.toLowerCase()).not.toContain('a chronicle that writes itself');
  });
});
