/** @vitest-environment jsdom */
/**
 * authReturnOpensSignIn.test.jsx (NEW WORDS 13, row 892): a sign-in that was refused on its way back lands on the bare address with the
 * refusal in it. The app reads it before the address is rewritten, opens the sign-in again, and hands it the refusal; a person who is
 * signed in already is told nothing. The real app shell over a stubbed store, as noNextStepsCard.test.jsx renders it.
 */
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';

const H = vi.hoisted(() => ({ state: /** @type {any} */ (null), modal: vi.fn(), replacePath: vi.fn() }));
vi.mock('../../src/hooks/useRoute.js', () => ({ useRoute: () => ({ view: 'home', params: {}, legacy: false, notFound: false }), navigate: vi.fn(), replacePath: H.replacePath }));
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
vi.mock('../../src/components/AuthModal.jsx', () => ({ default: (/** @type {any} */ props) => { H.modal(props); return null; } }));

import App from '../../src/App.jsx';

const arrive = async (/** @type {string} */ hash, tier = 'anon') => {
  const setAuthModalOpen = vi.fn();
  const no = vi.fn();
  H.state = {
    authModalOpen: true, setAuthModalOpen,
    auth: { tier, displayName: null, role: null, user: tier === 'anon' ? null : { id: 'u1' }, loading: false },
    isElevated: () => false, canExport: () => false, wizardMode: null, settlement: null, pipelineRevealActive: false, activePricingMoment: null,
    displayPrefs: {}, initAuth: no, authSignOut: no, onboardingNudge: null, clearOnboardingNudge: no, purchaseModalOpen: false,
    setPurchaseModalOpen: no, setCreditBalance: no, creditBalance: 0, loadCampaigns: no, loadCustomContentFromCloud: async () => {},
    migrateLocalCustomContentToCloud: async () => {}, clearCloudCustomContent: no, setActivePricingMoment: no, canSave: () => false,
    maxSaves: () => 3, activeSaveId: null, savedSettlements: [], campaignSyncError: null, clearCampaignSyncError: no,
  };
  window.history.replaceState(null, '', `/${hash}`);
  render(<App />);
  for (let i = 0; i < 5; i += 1) await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
  return setAuthModalOpen;
};

beforeEach(() => { H.modal.mockClear(); H.replacePath.mockClear(); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const REFUSED = '#error=access_denied&error_description=x';

test('a refusal in the address opens the sign-in again, and the sign-in is told', async () => {
  const opened = await arrive(REFUSED);
  expect(opened).toHaveBeenCalledWith(true);
  expect(H.modal.mock.lastCall?.[0].returned).toBe('refused');
  expect(H.replacePath).toHaveBeenCalledWith('/home');
});

test('an address with no refusal opens nothing', async () => {
  const opened = await arrive('');
  expect(H.replacePath).toHaveBeenCalledWith('/home');
  expect(opened).not.toHaveBeenCalled(); // anchored: the same effect rewrote the address
});

test('a person who is signed in already is told nothing', async () => {
  const opened = await arrive(REFUSED, 'free');
  expect(H.replacePath).toHaveBeenCalledWith('/home');
  expect(opened).not.toHaveBeenCalled(); // anchored: the refusal was read by the effect above
});
