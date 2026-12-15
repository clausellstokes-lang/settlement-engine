/**
 * @vitest-environment jsdom
 *
 * tests/components/noNextStepsCard.test.jsx: THE CARD OF NEXT STEPS IS GONE (NEXT STEPS 2; the owner's word of 2026-12-15:
 * "if it si just the one card, remove that pop up entirely").
 *
 * Guaranteed: on a made draft (Create, the forge's reveal finished), for a reader signed out, signed in with the draft not
 * saved, and signed in with the draft saved, nothing that bears the card's spoken name ("What is next for this dossier") is
 * in the page, at a wide window (1,440) and at a narrow one (390); and no file under src imports the card's module.
 *
 * The page is the real app shell (src/App.jsx) over a stubbed store and route, as tests/components/appShellResilience.test.jsx
 * renders it; the made draft's page itself is a stub, so what is measured is the shell's own mounts. ANCHORED: the stubbed page
 * is found first in each state, and the shell's lazy mounts are given time to settle before the absence is read.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';

const CARD_NAME = 'What is next for this dossier';

const H = vi.hoisted(() => ({
  route: { view: 'generate', params: {}, legacy: false, notFound: false },
  storeState: null,
  mobile: false,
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
// The window's width as the app reads it: below the asked breakpoint (or the phone's, 768) the narrow form.
vi.mock('../../src/hooks/useIsMobile', () => ({ default: () => H.mobile }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => H.mobile }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(H.storeState);
  useStore.getState = () => H.storeState;
  return { useStore };
});
vi.mock('../../src/store/campaignRuntimeView.js', async () => {
  const { lazy } = await import('react');
  return {
    createRetryableCampaignLazy: (_store, importer) => lazy(importer),
    createRetryableLazy: (importer) => lazy(importer),
  };
});
vi.mock('../../src/lib/stripe.js', () => ({
  checkCheckoutResult: () => null,
  fetchCreditBalance: () => Promise.resolve(0),
}));
vi.mock('../../src/lib/creditLedger.js', () => ({
  fetchCreditBalanceFromLedger: () => Promise.resolve(0),
}));
// The made draft's page: a stub that stands for it, so the shell's own mounts are what is read.
vi.mock('../../src/components/GenerateWizard.jsx', () => ({
  default: () => <div data-testid="made-draft">the made draft</div>,
}));

import App from '../../src/App.jsx';

const TOWN = { name: 'Ashwick', tier: 'town', config: {} };

function makeState({ tier, saved }) {
  const signedIn = tier !== 'anon';
  return {
    authModalOpen: false,
    setAuthModalOpen: vi.fn(),
    auth: {
      tier, displayName: signedIn ? 'Maker' : null, role: null, user: signedIn ? { id: 'u1' } : null, loading: false,
    },
    isElevated: () => false,
    canExport: () => false,
    wizardMode: null,
    settlement: TOWN,
    pipelineRevealActive: false,
    activePricingMoment: null,
    displayPrefs: {},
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
    canSave: () => signedIn,
    maxSaves: () => 3,
    activeSaveId: saved ? 's1' : null,
    savedSettlements: saved ? [{ id: 's1', name: TOWN.name, tier: TOWN.tier, status: 'active' }] : [],
    campaignSyncError: null,
    clearCampaignSyncError: vi.fn(),
  };
}

const STATES = [
  ['signed out', { tier: 'anon', saved: false }],
  ['signed in, the draft not saved', { tier: 'free', saved: false }],
  ['signed in, the draft saved', { tier: 'free', saved: true }],
];
const WIDTHS = [['wide (1,440)', 1440, false], ['narrow (390)', 390, true]];

beforeEach(() => {
  H.route = { view: 'generate', params: {}, legacy: false, notFound: false };
  window.history.replaceState(null, '', '/create');
  try { localStorage.clear(); } catch { /* private mode */ }
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('a made draft carries no card of next steps', () => {
  for (const [who, state] of STATES) {
    for (const [width, px, mobile] of WIDTHS) {
      test(`${who}, at a ${width} window: nothing bears the card's spoken name`, async () => {
        H.storeState = makeState(state);
        H.mobile = mobile;
        window.innerWidth = px;
        render(<App />);
        // ANCHOR: the made draft's page is drawn, so the read below is of a page that stands.
        expect(await screen.findByTestId('made-draft')).toBeTruthy();
        // The shell's lazy mounts settle (each a resolved import and a render).
        for (let i = 0; i < 10; i += 1) {
          await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
        }
        expect(screen.queryAllByRole('region', { name: CARD_NAME })).toEqual([]);
        expect(screen.queryAllByLabelText(CARD_NAME)).toEqual([]);
        expect(screen.queryAllByText(CARD_NAME, { exact: false })).toEqual([]);
      });
    }
  }
});

describe('no file under src imports the card\'s module', () => {
  const ROOT = process.cwd();
  const files = [];
  (function walk(dir) {
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (/\.(js|jsx|mjs|ts|tsx)$/.test(ent.name)) files.push(p);
    }
  })(join(ROOT, 'src'));

  test('the walk is live (anchored: it reads the shell)', () => {
    expect(files.map((f) => relative(ROOT, f))).toContain('src/App.jsx');
    expect(files.length).toBeGreaterThan(400);
  });

  test('no import, static or lazy, names PostGenCoach', () => {
    const SPEC = /(?:from\s*|import\s*\(\s*|import\s+)['"][^'"]*\/PostGenCoach(?:\.jsx)?['"]/;
    const importers = files.filter((f) => SPEC.test(readFileSync(f, 'utf8'))).map((f) => relative(ROOT, f));
    expect(importers).toEqual([]);
  });
});
