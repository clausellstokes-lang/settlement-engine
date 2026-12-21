/**
 * @vitest-environment jsdom
 *
 * tests/components/signinPromisesAccount.test.jsx (SITE-PAGE SIGNIN 16; the chair's ruling E-32 point 3, its second
 * commit): A BUTTON WHOSE WORDS PROMISE A NEW ACCOUNT OPENS CREATE ACCOUNT, for the two openers no visitor can reach
 * while purchases are shut. Armed at the component only: no seat opens a shut feature to test it (a browser arm is owed
 * when purchases open).
 *
 *   1. The purchase page's "Create a free account" (`src/AppViews.jsx`, the `onSignUp` handed to the page after a
 *      one-time purchase): it goes to Create and asks the pop-up for create account (the flag's second argument).
 *   2. The dossier ladder's "Create a free account" (`src/components/BuyThisDossier.jsx`, the ladder's
 *      `onCreateAccount`): where its caller hands it an opener (the wizard), the pop-up is asked for create account
 *      after that opener; where no opener is handed (the dossier's action band, the Library's detail), it travels to
 *      the create-account address in place of the sign-in address.
 *
 * Plants (source, restored by sha256): `success` (the purchase page's call without the form) reds 1; `ladder` (the
 * ladder's added call removed) reds 2's first case; `address` (the sign-in address restored) reds 2's second case.
 */
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Suspense } from 'react';

const storeRef = vi.hoisted(() => ({ current: {} }));
// THE SWITCH ON (CURES LOOK B 3, unit (64); config/buyThisDossier.js is OFF for release): this file holds the control's own
// behaviour, so it runs with the control shown; nothing here is loosened.
vi.mock('../../src/config/buyThisDossier.js', () => ({ BUY_THIS_DOSSIER_ON: true }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(storeRef.current);
  useStore.getState = () => storeRef.current;
  useStore.setState = () => {};
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/hooks/useMissedPath.js', () => ({ default: () => ({ missedPath: null, dismiss: () => {} }) }));
vi.mock('../../src/components/SingleDossierSuccessPage.jsx', () => ({
  default: ({ onSignUp }) => <button type="button" onClick={onSignUp}>success-create-account</button>,
}));
vi.mock('../../src/components/dossier/DossierLadderModal.jsx', () => ({
  default: ({ onCreateAccount }) => <button type="button" onClick={onCreateAccount}>ladder-create-account</button>,
}));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true }));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));

afterEach(cleanup);

const { AppViews } = await import('../../src/AppViews.jsx');
const { default: BuyThisDossier } = await import('../../src/components/BuyThisDossier.jsx');

describe('1. the purchase page\'s "Create a free account"', () => {
  test('goes to Create and asks the pop-up for create account', async () => {
    storeRef.current = { auth: { tier: 'anon' } };
    const setAuthModalOpen = vi.fn();
    const setView = vi.fn();
    render(
      <Suspense fallback={null}>
        <AppViews view="dossier-success" isMobile={false} setView={setView} setAuthModalOpen={setAuthModalOpen}
          authTier="anon" isElevated={false} authLoading={false} params={{}} />
      </Suspense>,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'success-create-account' }));
    expect(setView).toHaveBeenCalledWith('generate');
    expect(setAuthModalOpen.mock.calls).toEqual([[true, 'signup']]);
  });
});

describe('2. the dossier ladder\'s "Create a free account"', () => {
  const assign = vi.fn();
  let realLocation;
  beforeEach(() => {
    realLocation = window.location;
    Object.defineProperty(window, 'location', { configurable: true, value: { ...realLocation, assign } });
    assign.mockClear();
  });
  afterEach(() => { Object.defineProperty(window, 'location', { configurable: true, value: realLocation }); });

  const anonStore = (setAuthModalOpen) => ({
    auth: { tier: 'anon' }, isElevated: () => false, canExport: () => false, canSave: () => false,
    dossierEntitlements: {}, refreshDossierEntitlement: () => {}, setActiveSaveId: () => {}, setAuthModalOpen,
  });
  const pressLadder = async (props) => {
    render(<BuyThisDossier settlement={{ name: 'Testburg', tier: 'town' }} saveId={null} {...props} />);
    fireEvent.click(screen.getByRole('button', { name: /^buy this dossier$/i }));
    fireEvent.click(await screen.findByRole('button', { name: 'ladder-create-account' }));
  };

  test('with an opener handed (the wizard): the opener, then the pop-up asked for create account; no travel', async () => {
    const order = [];
    const setAuthModalOpen = vi.fn((...a) => order.push(['store', ...a]));
    storeRef.current = anonStore(setAuthModalOpen);
    const onSignIn = vi.fn(() => order.push(['opener']));
    await pressLadder({ onSignIn });
    expect(onSignIn).toHaveBeenCalledTimes(1);
    expect(order).toEqual([['opener'], ['store', true, 'signup']]);
    expect(assign).not.toHaveBeenCalled();
  });

  test('with no opener handed (the action band, the Library\'s detail): it travels to the create-account address', async () => {
    const setAuthModalOpen = vi.fn();
    storeRef.current = anonStore(setAuthModalOpen);
    await pressLadder({});
    expect(assign.mock.calls).toEqual([['/register']]);
    expect(setAuthModalOpen).not.toHaveBeenCalled();
  });
});
