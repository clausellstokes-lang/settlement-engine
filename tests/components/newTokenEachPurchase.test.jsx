/** @vitest-environment jsdom *
 * newTokenEachPurchase.test.jsx: every purchase of a PDF, from the page or for a saved settlement, carries a checkout
 * token of its own, made at the press. create-checkout sells nothing for a token that was already paid with, so a buyer
 * who presses again, or buys again, never brings one.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const store = vi.hoisted(() => ({
  phase: 'draft', eventLog: [], aiSettlement: null, aiDailyLife: null, isElevated: () => false, canExport: () => false, canSave: () => true,
  dossierEntitlements: { s1: false }, refreshDossierEntitlement: () => {}, setActiveSaveId: () => {}, setAuthModalOpen: () => {},
}));
vi.mock('../../src/config/buyThisDossier.js', () => ({ BUY_THIS_DOSSIER_ON: true }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(store);
  useStore.getState = () => store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true }));
vi.mock('../../src/lib/launchGate.js', async (original) => ({ ...(await original()), purchasesOpen: () => true, launchControlsShown: () => true }));
vi.mock('../../src/lib/stripe.js', () => ({ startCheckout: vi.fn(() => Promise.reject(new Error('turned back'))) }));
// The ladder's own drawing is not what is held here: its one-time rung is the press.
vi.mock('../../src/components/dossier/DossierLadderModal.jsx', () => ({ default: ({ onOneTime }) => <button onClick={onOneTime}>one time</button> }));

import { startCheckout } from '../../src/lib/stripe.js';
import BuyThisDossier from '../../src/components/BuyThisDossier.jsx';
import ExportUnlockDialog from '../../src/components/dossier/ExportUnlockDialog.jsx';

afterEach(() => { cleanup(); vi.clearAllMocks(); window.localStorage.clear(); });

/** Presses three times, each once the last was turned back, and answers the tokens that were sent. */
async function tokens(press) {
  for (let i = 1; i <= 3; i += 1) {
    await waitFor(() => { press(); expect(startCheckout).toHaveBeenCalledTimes(i); });
  }
  return startCheckout.mock.calls.map(([product, options]) => { expect(product).toBe('single_dossier'); return options.checkoutToken; });
}
const allTheirOwn = (sent) => {
  expect(sent.every((t) => typeof t === 'string' && t.length >= 24)).toBe(true);
  expect(new Set(sent).size).toBe(sent.length);
};

describe('a checkout token for each purchase', () => {
  it('a buyer without an account, from the page', async () => {
    store.auth = { tier: 'anon' };
    render(<BuyThisDossier settlement={{ name: 'Testburg', tier: 'thorp' }} saveId={null} />);
    allTheirOwn(await tokens(() => {
      const rung = screen.queryByText('one time');
      if (rung) fireEvent.click(rung); else fireEvent.click(screen.getAllByRole('button')[0]);
    }));
  });

  it('an account, for a saved settlement', async () => {
    store.auth = { tier: 'free' };
    render(<ExportUnlockDialog open saveId="s1" onClose={() => {}} onNavigate={() => {}} />);
    allTheirOwn(await tokens(() => fireEvent.click(screen.getByRole('button', { name: /checkout/i }))));
  });
});
