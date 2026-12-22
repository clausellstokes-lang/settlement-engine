/** @vitest-environment jsdom */
/**
 * sellingDoorsPricingPage.test.jsx — ROW 36: THE PRICE PAGE'S OWN LINES THAT SAY THE REALM
 * RUNS (src/components/PricingPage.jsx; the doors are src/lib/underDevelopment.js, the
 * owner's order of 2026-12-06; the site is a row of tests/helpers/doorSites/selling.js).
 *
 * Guaranteed: while the Realm's door is closed the page's service line ("…your realm keeps
 * living…") ends with the two words; with the Realm's door opened by the registry's module
 * double (tests/helpers/openDoors.js) it does not and reads as it did. MOVED (STRICT L 1,
 * part two, the owner's ruling of 2026-12-16): the page's subtitle is gone with its element,
 * so the page's head holds its title alone, the door closed or open.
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

describe("row 36 — the price page's head and service line (PricingPage.jsx)", () => {
  // RE-AIMED (sheet 7, row 749): the two words stand once, beside the part's heading; the sentence under it reads plain.
  test("the Realm's door closed: the heading ends with the two words, the sentence under it does not", () => {
    render(<PricingPage onNavigate={() => {}} />);
    const head = document.querySelector('header.sg-head');
    const service = lineOf(tp('band2.serviceLine'));
    expect([...head.children].map((el) => el.tagName)).toEqual(['H1']);
    expect(head.textContent).toBe(t('pricing.pageTitle'));
    expect(service.textContent).toBe(tp('band2.serviceLine'));
    const part = service.closest('tbody').querySelector('tr.sg-group th');
    expect(part.textContent).toBe(`${tp('band4.areas.simulation')}${WORDS}`);
    expect(part.lastElementChild?.hasAttribute('data-under-development-mark')).toBe(true);
    expect(service.closest('tbody').querySelectorAll('[data-under-development-mark]')).toHaveLength(1);
  });

  test("the Realm's door opened by the double: no mark, both lines as they read", () => {
    H.open = [DOOR.REALM];
    render(<PricingPage onNavigate={() => {}} />);
    const head = document.querySelector('header.sg-head');
    expect([...head.children].map((el) => el.tagName)).toEqual(['H1']);
    expect(lineOf(tp('band2.serviceLine')).textContent).toBe(tp('band2.serviceLine'));
    expect(lineOf(tp('band2.serviceLine')).querySelector('[data-under-development-mark]')).toBeNull();
  });
});
