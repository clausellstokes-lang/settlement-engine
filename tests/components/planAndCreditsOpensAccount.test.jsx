/** @vitest-environment jsdom */
/**
 * planAndCreditsOpensAccount.test.jsx: the plate's menu in the app itself, not in a stub of it: "Plan and credits" opens the account's own
 * section Subscription, and "Upgrade" stays with Pricing. The real app shell over a stubbed store, as authReturnOpensSignIn.test.jsx renders it.
 */
import { afterEach, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true';
const H = vi.hoisted(() => ({ state: /** @type {any} */ (null), navigate: vi.fn() }));
vi.mock('../../src/hooks/useRoute.js', () => ({ useRoute: () => ({ view: 'home', params: {}, legacy: false, notFound: false }), navigate: H.navigate, replacePath: vi.fn() }));
vi.mock('../../src/lib/supabase.js', () => ({ hasStoredAuthToken: () => false, isConfigured: false, supabase: { auth: { getUser: async () => ({ data: { user: null } }) } } }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (/** @type {any} */ selector) => selector(H.state);
  useStore.getState = () => H.state;
  return { useStore };
});
vi.mock('../../src/store/campaignRuntimeView.js', async () => {
  const { lazy } = await import('react');
  return { createRetryableCampaignLazy: (/** @type {any} */ _s, /** @type {any} */ importer) => lazy(importer), createRetryableLazy: (/** @type {any} */ importer) => lazy(importer) };
});
vi.mock('../../src/lib/stripe.js', () => ({ checkCheckoutResult: () => null, fetchCreditBalance: async () => 0 }));
vi.mock('../../src/lib/creditLedger.js', () => ({ fetchCreditBalanceFromLedger: async () => 0 }));
vi.mock('../../src/components/AuthModal.jsx', () => ({ default: () => null }));

import App from '../../src/App.jsx';

const signedIn = async () => {
  const no = vi.fn();
  H.state = {
    authModalOpen: false, setAuthModalOpen: no,
    auth: { tier: 'free', displayName: 'Alice', role: null, user: { id: 'u1' }, loading: false },
    isElevated: () => false, canExport: () => false, wizardMode: null, settlement: null, pipelineRevealActive: false, activePricingMoment: null,
    displayPrefs: {}, initAuth: no, authSignOut: no, onboardingNudge: null, clearOnboardingNudge: no, purchaseModalOpen: false,
    setPurchaseModalOpen: no, setCreditBalance: no, creditBalance: 0, loadCampaigns: no, loadCustomContentFromCloud: async () => {},
    migrateLocalCustomContentToCloud: async () => {}, clearCloudCustomContent: no, setActivePricingMoment: no, canSave: () => false,
    maxSaves: () => 3, activeSaveId: null, savedSettlements: [], campaignSyncError: null, clearCampaignSyncError: no,
  };
  render(<App />);
  for (let i = 0; i < 5; i += 1) await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
};

afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

const choose = async (/** @type {RegExp} */ row) => {
  fireEvent.click(await screen.findByRole('button', { name: /Account menu/ }));
  fireEvent.click(screen.getByRole('menuitem', { name: row }));
};

test('"Plan and credits" opens Subscription in the account, and "Upgrade" opens Pricing', async () => {
  vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
  await signedIn();
  await choose(/^Plan and credits/);
  expect(H.navigate.mock.lastCall).toEqual(['account', { search: '?section=subscription' }]);
  await choose(/^Upgrade/);
  expect(H.navigate.mock.lastCall?.[0]).toBe('pricing');
});
