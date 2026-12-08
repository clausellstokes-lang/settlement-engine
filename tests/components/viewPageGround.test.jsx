/** @vitest-environment jsdom */
/**
 * tests/components/viewPageGround.test.jsx: App.jsx's FIRST RENDER gives the ground of the PAGE a view shows
 * (SITE-GROUND 4, unit 1a). With a `pages` entry that lists the Gallery's list only, the list's address takes the
 * wash and a public frame's address opened directly keeps today's ground, both in the first render, decided from the
 * address and the store alone (no effect, no second render). The resolver is wrapped so that the entry stands
 * whatever the config lists (the page seats add their own); the harness is washWrapper.test.jsx's.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const H = vi.hoisted(() => ({
  route: { view: 'gallery', params: {}, legacy: false, notFound: false },
  isMobile: false,
  storeState: null,
  calls: [],
}));

vi.mock('../../src/config/pageBackgrounds.js', async (importOriginal) => {
  const actual = await importOriginal();
  const W = Object.freeze({ wash: 'terms', width: 'working' });
  const GROUNDS = Object.freeze({ ...actual.VIEW_GROUNDS, gallery: Object.freeze({ pages: Object.freeze({ list: W }) }) });
  return {
    ...actual,
    resolveViewBackground: (args) => {
      const r = actual.resolveViewBackground(args, GROUNDS);
      H.calls.push(r);
      return r;
    },
  };
});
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
  default: (bp) => (bp === 1024 ? (H.isMobile) : H.isMobile),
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
vi.mock('../../src/components/GalleryPage.jsx', () => ({
  default: () => <div data-testid="gallery-view">gallery</div>,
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
  H.isMobile = false;
  H.calls = [];
  H.storeState = makeState();
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const wrapperOf = (container) => container.querySelector('.parchment-bg');

describe('the first render gives the page its own ground', () => {
  for (const [address, params, wash] of [
    ['/gallery', {}, true],
    ['/gallery/some-slug', { slug: 'some-slug' }, false],
    ['/gallery?slug=some-slug', {}, false],
  ]) {
    for (const isMobile of [false, true]) {
      test(`${address} (${isMobile ? 'phone' : 'desk'}): ${wash ? 'the list takes the wash' : "the frame keeps today's ground"}`, () => {
        H.route = { view: 'gallery', params, legacy: false, notFound: false };
        H.isMobile = isMobile;
        window.history.replaceState(null, '', address);
        const { container } = render(<App />);
        // The first call is the render's (an effect runs after the commit): the first render decided it.
        expect(H.calls[0].ground).toBe(wash ? 'wash' : 'today');
        const w = wrapperOf(container);
        expect([...w.classList]).toEqual(['parchment-bg', 'page-painted', 'scrim-busy', ...(wash ? ['page-wash'] : [])]);
        expect(w.getAttribute('data-wash')).toBe(wash ? 'terms' : null);
        expect(w.getAttribute('data-sheet')).toBe(wash ? 'working' : null);
        // Every call of the visit agrees with the first (no second answer after an effect).
        for (const r of H.calls) expect(r.ground).toBe(H.calls[0].ground);
      });
    }
  }
});
