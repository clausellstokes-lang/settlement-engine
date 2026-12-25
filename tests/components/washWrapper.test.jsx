/** @vitest-environment jsdom */
/**
 * tests/components/washWrapper.test.jsx: App.jsx's TWO PLACES for the wash (SITE-GROUND 1, part 2; T-25).
 *
 *   1. The painted wrapper carries the class `page-wash` and the attributes `data-wash` (the outline's name) and
 *      `data-sheet` (working | dossier) from the config, when its view stands on the wash; and NOTHING more when
 *      it does not: the wrapper of every other view is today's, class for class and attribute for attribute.
 *   2. `main` gives up its own padding where the wash is on (src/styles/siteWash.css owns it there), and keeps
 *      today's inline padding everywhere else.
 * The config's resolution is held in tests/config/viewGrounds.test.js; here it is wrapped so that one view (Terms)
 * can be put on the wash whatever the config lists, and so both arms run before any page is listed.
 * The harness (mocks, store) is pinnedFooter.test.jsx's.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const H = vi.hoisted(() => ({
  route: { view: 'terms', params: {}, legacy: false, notFound: false },
  isMobile: false,
  narrow: null,
  storeState: null,
}));

vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: {},
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

vi.mock('../../src/hooks/useRoute.js', () => ({
  useRoute: () => H.route,
  navigate: vi.fn(),
  replacePath: vi.fn(),
}));

vi.mock('../../src/lib/supabase.js', () => ({
  hasStoredAuthToken: () => false,
  isConfigured: false,
  supabase: { auth: { getUser: () => Promise.resolve({ data: { user: null } }) } },
}));

vi.mock('../../src/hooks/useIsMobile', () => ({
  default: (bp) => (bp === 1024 ? (H.narrow ?? H.isMobile) : H.isMobile),
}));

vi.mock('../../src/lib/stripe.js', () => ({
  checkCheckoutResult: () => null,
  fetchCreditBalance: () => Promise.resolve(0),
}));

// The leaf mock that keeps App's own dynamic import of the real stripe.js from
// landing after jsdom teardown (see landingFooterMigration.test.jsx for the race).
vi.mock('../../src/lib/creditLedger.js', () => ({
  fetchCreditBalanceFromLedger: () => Promise.resolve(0),
}));

vi.mock('../../src/components/pricing/PricingMomentCard.jsx', () => ({
  default: () => null,
}));

// Plain routes are stubbed: the footer belongs to the shell, not the view. The
// LANDING is deliberately real, because the hero's inline letterbox height and the
// band's lost footer row are part of the contract.
vi.mock('../../src/components/CompendiumPanel.jsx', () => ({
  default: () => <div data-testid="compendium-view">compendium</div>,
}));
vi.mock('../../src/components/legal/TermsPage.jsx', () => ({
  default: () => <div data-testid="terms-view">terms</div>,
}));

function makeState(overrides = {}) {
  return {
    authModalOpen: false,
    setAuthModalOpen: vi.fn(),
    auth: { tier: 'anon', displayName: null, role: null, user: null, loading: false },
    isElevated: () => false,
    wizardMode: null,
    settlement: null,
    initAuth: vi.fn(),
    authSignOut: vi.fn(),
    onboardingNudge: null,
    clearOnboardingNudge: vi.fn(),
    purchaseModalOpen: false,
    setPurchaseModalOpen: vi.fn(),
    setCreditBalance: vi.fn(),
    creditBalance: 0,
    loadCampaigns: vi.fn(),
    loadCustomContentFromCloud: vi.fn(() => Promise.resolve()),
    migrateLocalCustomContentToCloud: vi.fn(() => Promise.resolve()),
    clearCloudCustomContent: vi.fn(),
    setActivePricingMoment: vi.fn(),
    canSave: () => false,
    activeSaveId: null,
    savedSettlements: [],
    campaignSyncError: null,
    clearCampaignSyncError: vi.fn(),
    ...overrides,
  };
}


vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(H.storeState);
  useStore.getState = () => H.storeState;
  return { useStore };
});

import App from '../../src/App.jsx';

beforeEach(() => {
  H.route = { view: 'terms', params: {}, legacy: false, notFound: false };
  H.isMobile = false;
  H.narrow = null;
  H.storeState = makeState();
  window.history.replaceState(null, '', '/terms');
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const wrapperOf = (container) => container.querySelector('.parchment-bg');
const mainOf = (container) => container.querySelector('main#main-content');
const PADS = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'];

describe('a view on today\'s ground: the wrapper and main are today\'s', () => {
  for (const [view, path, classes, params, state] of [
    // The calm painted example is `account` (no lane lists it): Pricing stands on the wash (SITE-PAGE PRICING, the
    // recipe's step 7: a page lane moves its view out of this table to a view no lane lists).
    // and moved again (CURES REDS 2, at the third merge): ACCOUNT SHEET 1 put the account on its own wash (VIEW_GROUNDS
    // `account`); the calm painted example is now `admin`, which shares the account's painting and no lane lists.
    // For the staff who open it, that is: refused, it wears the page not found's sheet and ground (the second pass, row 1022; below).
    ['admin', '/admin', ['parchment-bg', 'page-painted', 'scrim-calm'], undefined, { isElevated: () => true }],
    // The Compendium is listed by its pages (SITE-PAGE COMPENDIUM 3): its custom content page is the one it does
    // not name, so it is this row's example of today's ground.
    ['compendium', '/compendium/custom', ['parchment-bg', 'page-painted', 'scrim-dark'], { section: 'custom' }],
    // was signin (SITE-PAGE SIGNIN 2 lists it, 2026-12-08); moved, as the recipe's step 7 says, to a view no lane lists:
    // the generation flow; and moved again (CURES REDS 2, unit 4), the merges having put every page of Create on the wash
    // (VIEW_GROUNDS `generate`, its four pages): the DM Screen, which no lane lists.
    // And re-aimed (CURES LOOK B 3, unit (58)): the screen with no settlement open stands on the wash (VIEW_GROUNDS
    // `screen.empty`); the screen with a settlement open is the page that keeps today's ground.
    ['screen', '/screen', ['parchment-bg', 'page-bg'], undefined, { settlement: { name: 'Ash' } }],
  ]) {
    for (const isMobile of [false, true]) {
      test(`${view} (${isMobile ? 'phone' : 'desk'}): no wash class, no wash attribute, main keeps its padding`, () => {
        H.route = { view, params: params || {}, legacy: false, notFound: false };
        H.isMobile = isMobile;
        if (state) H.storeState = makeState(state);
        window.history.replaceState(null, '', path);
        const { container } = render(<App />);
        const w = wrapperOf(container);
        expect([...w.classList]).toEqual(classes);
        expect(w.hasAttribute('data-wash')).toBe(false);
        expect(w.hasAttribute('data-sheet')).toBe(false);
        for (const p of PADS) expect(mainOf(container).style[p], p).not.toBe('');
      });
    }
  }
});

describe('a view on the wash', () => {
  test('the admin panel, refused, stands on the page not found\'s ground', () => {
    const ground = (view, path) => {
      cleanup();
      H.route = { view, params: {}, legacy: false, notFound: false };
      window.history.replaceState(null, '', path);
      const w = wrapperOf(render(<App />).container);
      return [[...w.classList], w.getAttribute('data-wash'), w.getAttribute('data-sheet')];
    };
    const refused = ground('admin', '/admin');
    expect(refused).toEqual(ground('not-found', '/zq-none'));
    expect(refused[1]).toBe('about');
  });

  for (const [view, path, wash] of [['terms', '/terms', 'terms'], ['refunds', '/refunds', 'terms'], ['privacy', '/privacy', 'privacy']]) {
    for (const isMobile of [false, true]) {
      test(`${view} (${isMobile ? 'phone' : 'desk'}): the wash class and both attributes from the config; main yields its padding`, () => {
        H.route = { view, params: {}, legacy: false, notFound: false };
        H.isMobile = isMobile;
        window.history.replaceState(null, '', path);
        const { container } = render(<App />);
        const w = wrapperOf(container);
        expect([...w.classList]).toEqual(['parchment-bg', 'page-painted', 'scrim-calm', 'page-wash']);
        expect(w.getAttribute('data-wash')).toBe(wash);
        expect(w.getAttribute('data-sheet')).toBe('working'); // every page on the one wide paper (the owner, 2026-12-25)
        // The painting itself is today's (the wash veils it; it never changes which).
        expect(w.style.getPropertyValue('--page-bg')).toMatch(/create|none/);
        for (const p of PADS) expect(mainOf(container).style[p], p).toBe('');
        // Everything else main carries is today's.
        expect(mainOf(container).classList.contains('app-route-main')).toBe(true);
        expect(mainOf(container).getAttribute('tabindex')).toBe('-1');
      });
    }
  }
});
