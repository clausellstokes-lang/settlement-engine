/** @vitest-environment jsdom */
/**
 * sellingDoorsPricingPage.test.jsx — ROW 36: THE PRICE PAGE'S OWN LINES THAT SAY THE REALM
 * RUNS (src/components/PricingPage.jsx; the doors are src/lib/underDevelopment.js, the
 * owner's order of 2026-12-06; the site is a row of tests/helpers/doorSites/selling.js).
 *
 * Guaranteed: while the Realm's door is closed the page's subtitle ("…Then run the region
 * for years.") and its service line ("…your realm keeps living…") each end with the two
 * words; with the Realm's door opened by the registry's module double
 * (tests/helpers/openDoors.js) neither carries them and both read as they did.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null }));

// THE ONE WAY A TEST OPENS A DOOR (tests/helpers/openDoors.js): a module double.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/lib/stripe.js', () => ({ startCheckout: vi.fn(), startCustomerPortal: vi.fn() }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: false, supabase: null, withTimeout: (p) => p }));
vi.mock('../../src/lib/founderSeats.js', () => ({ FOUNDER_SEAT_CAP: 30, fetchFounderSeatsRemaining: vi.fn(async () => 17) }));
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

import PricingPage from '../../src/components/PricingPage.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';
import { t } from '../../src/copy/index.js';
import { tp } from '../../src/copy/pricingPage.js';

const WORDS = 'Under development';
/** The element whose own text begins with the given line. */
// RE-POINTED (SITE-PAGE PRICING 3, layout L): the service line now stands in the plan table, as the note row under
// the Simulation group (`tr.pr-note td`), not in a paragraph; the subtitle is still a paragraph (the deck).
const lineOf = (text) => [...document.querySelectorAll('p, tr.pr-note td')].find((p) => (p.textContent || '').startsWith(text));

beforeEach(() => { H.open = null; });
afterEach(() => { cleanup(); });

describe("row 36 — the price page's subtitle and service line (PricingPage.jsx)", () => {
  test("the Realm's door closed: each line ends with the two words", () => {
    render(<PricingPage onNavigate={() => {}} />);
    const subtitle = lineOf(t('pricing.pageSubtitle'));
    const service = lineOf(tp('band2.serviceLine'));
    expect(subtitle.textContent).toBe(`${t('pricing.pageSubtitle')}${WORDS}`);
    expect(subtitle.lastElementChild?.hasAttribute('data-under-development-mark')).toBe(true);
    expect(service.textContent).toBe(`${tp('band2.serviceLine')}${WORDS}`);
    expect(service.lastElementChild?.hasAttribute('data-under-development-mark')).toBe(true);
  });

  test("the Realm's door opened by the double: no mark, both lines as they read", () => {
    H.open = [DOOR.REALM];
    render(<PricingPage onNavigate={() => {}} />);
    expect(lineOf(t('pricing.pageSubtitle')).textContent).toBe(t('pricing.pageSubtitle'));
    expect(lineOf(tp('band2.serviceLine')).textContent).toBe(tp('band2.serviceLine'));
    expect(lineOf(t('pricing.pageSubtitle')).querySelector('[data-under-development-mark]')).toBeNull();
    expect(lineOf(tp('band2.serviceLine')).querySelector('[data-under-development-mark]')).toBeNull();
  });
});
