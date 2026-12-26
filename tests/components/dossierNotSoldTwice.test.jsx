/** @vitest-environment jsdom */
/**
 * dossierNotSoldTwice.test.jsx: ONE SETTLEMENT'S PDF IS SOLD ONCE (MEND 1, unit (L); the twenty-fifth chair's order of 00:04 UTC on
 * 2026-12-22). The server refuses the second purchase (supabase/functions/create-checkout/index.test.ts); here the page, told so, reads
 * the right again and offers the PDF and not the purchase. While a paid return stands a "no" is not kept; an ordinary visit asks once.
 */
import React from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
// The line itself is closed for good (config/bookmarkLines.js; the owner, 2026-12-26). What stands behind it is still held here, with the line open.
vi.mock('../../src/config/bookmarkLines.js', async (orig) => ({ .../** @type {any} */ (await orig()), EXPORT_LINE_SHOWN: true }));
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const N = vi.hoisted(() => ({ held: false, asks: 0, refusal: 'already_entitled', hold: null, fails: false }));
vi.mock('../../src/lib/supabase.js', async (importOriginal) => ({
  ...(await importOriginal()), isConfigured: true,
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'u1' } } } }), getUser: async () => ({ data: { user: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    rpc: async (fn) => { if (fn !== 'has_dossier_entitlement') return { data: null, error: null }; N.asks += 1; const held = N.held; await N.hold; return N.fails ? { data: null, error: { message: 'offline' } } : { data: held, error: null }; },
    functions: { invoke: async () => ({ data: null, error: { context: new Response(JSON.stringify({ error: N.refusal }), { status: 409 }) } }) },
  },
}));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));
vi.mock('../../src/config/buyThisDossier.js', () => ({ BUY_THIS_DOSSIER_ON: true }));

import BuyThisDossier from '../../src/components/BuyThisDossier.jsx';
import ExportUnlockDialog from '../../src/components/dossier/ExportUnlockDialog.jsx';
import { endPaidReturn, notePaidFor, onCheckAgain, startPaidReturn, tellPaidReturn } from '../../src/lib/paidReturn.js';
import SettlementDossierHero from '../../src/components/settlementDetail/SettlementDossierHero.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';

const TOWN = generateSettlementPipeline({ settType: 'village', culture: 'germanic', tradeRouteAccess: 'road', monsterThreat: 'frontier', magicExists: true }, null, { seed: 'dossier-not-sold-twice', customContent: {} });
const rights = () => useStore.getState().dossierEntitlements;
beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
beforeEach(() => {
  Object.assign(N, { held: false, asks: 0, refusal: 'already_entitled', hold: null, fails: false });
  endPaidReturn(); notePaidFor(null);
  useStore.setState((s) => ({ dossierEntitlements: {}, auth: { ...s.auth, tier: 'free', role: 'user', user: { id: 'u1' } } }));
});
afterEach(cleanup);
const WAITS = 'Confirming your purchase…';
const LATE = 'Your purchase is not confirmed yet. Reload the page later. If nothing has changed, send your Stripe receipt through Support.';
const NOT_YET = 'Your purchase is not confirmed yet'; // RE-AIMED: sheet 7, row 763
const visit = () => render(<BuyThisDossier settlement={{ name: 'Zq Ford' }} saveId="s1" />);

describe('one settlement\'s PDF is sold once', () => {
  it('bought already, pressed again: the right is read again and the purchase is gone', async () => {
    useStore.setState({ dossierEntitlements: { s1: false } }); // the stale "no" the visit held
    N.held = true;
    const { container } = visit();
    fireEvent.click(screen.getByRole('button', { name: /unlock/i }));
    fireEvent.click(await screen.findByRole('button', { name: /continue to checkout/i }));
    await waitFor(() => expect(rights()).toEqual({ s1: true }));
    expect(container.textContent).toBe('');
    expect(screen.queryByText('already_entitled')).toBeNull(); // anchored: the right is held above
  });

  it('the question closes itself once the right is held, and never prints the code', async () => {
    useStore.setState({ dossierEntitlements: { s1: false } }); // read, and a "no" (row 1036: nothing is offered unread)
    const onClose = vi.fn();
    render(<ExportUnlockDialog open saveId="s1" onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: /continue to checkout/i }));
    await waitFor(() => expect(N.asks).toBe(1));
    await waitFor(() => expect(screen.getByRole('button', { name: /continue to checkout/i }).disabled).toBe(false));
    expect(onClose).not.toHaveBeenCalled();
    expect(document.body.textContent).not.toContain('already_entitled'); // anchored: the open question's checkout button is found in this body on the line above
    N.held = true;
    fireEvent.click(screen.getByRole('button', { name: /continue to checkout/i }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  // RE-AIMED (sheet 7, row 757): any other refusal prints the page's own line; the program's message never reaches the reader.
  it.each(['Zq other refusal', 'No checkout URL returned', 'You must be signed in to purchase'])('any other refusal, "%s": the page\'s line, never the program\'s', async (refusal) => {
    N.refusal = refusal;
    useStore.setState({ dossierEntitlements: { s1: false } });
    render(<ExportUnlockDialog open saveId="s1" onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /continue to checkout/i }));
    expect(await screen.findByText('Checkout could not start. Try again.')).toBeTruthy();
    expect(document.body.textContent).not.toContain(refusal); // anchored: the page's line above
    expect(N.asks).toBe(0);
  });
});

describe('no second purchase while the first is still arriving (unit (O))', () => {
  const button = (name) => screen.queryByRole('button', { name });
  it('the question: the waiting words and no purchase; the check again once the wait has run out; closed when the right is there', async () => {
    const onClose = vi.fn(); const again = vi.fn(); onCheckAgain(again);
    startPaidReturn('cs_1', WAITS);
    render(<ExportUnlockDialog open saveId="s1" onClose={onClose} />);
    expect(screen.getByText(WAITS)).toBeTruthy();
    expect(document.body.textContent).not.toContain('$'); // anchored: the waiting words are found in this body on the line above
    expect(button(/continue to checkout/i)).toBeNull(); // anchored: the waiting words above
    expect(button('Check again').disabled).toBe(true);
    act(() => tellPaidReturn({ over: true, says: LATE }));
    expect([screen.getByText(NOT_YET), screen.getByText(LATE)].length).toBe(2);
    expect(button(/continue to checkout/i)).toBeNull(); // anchored: the words above
    fireEvent.click(button('Check again'));
    expect(again).toHaveBeenCalledTimes(1);
    act(() => tellPaidReturn({ over: true, runs: 2, says: 'Zq the words after the second wait' }));
    expect(screen.getByText('Zq the words after the second wait')).toBeTruthy();
    expect(button(/continue to checkout/i)).toBeNull(); // anchored: the words above
    expect(button('Check again').disabled).toBe(false);
    fireEvent.click(button('Check again'));
    expect(again).toHaveBeenCalledTimes(2);
    act(() => { useStore.setState({ dossierEntitlements: { s1: true } }); endPaidReturn(); });
    expect(onClose).toHaveBeenCalled();
  });

  it('the settlement\'s page: the words stand where "Export" stood, and only over the settlement paid for', async () => {
    notePaidFor('s1');
    startPaidReturn('cs_1', WAITS);
    const page = (saveId) => { cleanup(); render(<SettlementDossierHero detail={{ settlement: TOWN, saveData: { id: saveId, settlement: TOWN } }} settlement={TOWN} saveId={saveId} authTier="free" phase="draft" />); };
    page('s1');
    expect((await screen.findAllByRole('button', { name: WAITS }, { timeout: 20000 })).length).toBeGreaterThan(0);
    expect(screen.queryAllByRole('button', { name: /^Export/ })).toEqual([]); // anchored: the words above
    act(() => tellPaidReturn({ over: true, says: LATE }));
    fireEvent.click(screen.getAllByRole('button', { name: NOT_YET })[0]);
    expect(await screen.findByText(LATE)).toBeTruthy();
    page('s2');
    expect((await screen.findAllByRole('button', { name: /^Export/ }, { timeout: 20000 })).length).toBeGreaterThan(0);
    expect(screen.queryAllByRole('button', { name: NOT_YET })).toEqual([]); // anchored: the line above
  }, 60000);

  it('signed out, the mark ends: it is its buyer\'s alone', async () => {
    startPaidReturn('cs_1', WAITS);
    useStore.getState().clearAuth();
    render(<ExportUnlockDialog open saveId="s1" onClose={() => {}} />);
    expect(await screen.findByRole('button', { name: /continue to checkout/i })).toBeTruthy();
  });
});

describe('nothing is offered until the right is read (the second pass, row 1036)', () => {
  const SAID = 'Your purchases did not load. Reload the page.';
  it('a failed reading: the sentence in the place of the offer, on the question and on the control, and no export', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    N.fails = true;
    render(<ExportUnlockDialog open saveId="s1" onClose={() => {}} />);
    expect(await screen.findByRole('heading', { name: SAID })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /continue to checkout/i })).toBeNull(); // anchored: the sentence above
    expect(document.body.textContent).not.toContain('$'); // anchored: the sentence above
    expect(rights()).toEqual({ s1: null });
    cleanup();
    visit();
    expect(screen.getByRole('alert').textContent).toBe(SAID);
    expect(screen.queryByRole('button')).toBeNull(); // anchored: the sentence above
    N.fails = false;
    await act(() => useStore.getState().refreshDossierEntitlement('s1'));
    expect(screen.getByRole('button', { name: /unlock/i })).toBeTruthy();
    vi.restoreAllMocks();
  });

  it('while the question is out nothing is offered; a right that was read stays through a failed reading', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    let answer; N.hold = new Promise((go) => { answer = go; });
    render(<ExportUnlockDialog open saveId="s1" onClose={() => {}} />);
    await waitFor(() => expect(N.asks).toBe(1));
    expect(document.body.textContent).toBe('');
    answer();
    expect(await screen.findByRole('button', { name: /continue to checkout/i })).toBeTruthy();
    useStore.setState({ dossierEntitlements: { s1: true } });
    N.fails = true;
    await act(() => useStore.getState().refreshDossierEntitlement('s1'));
    expect(rights()).toEqual({ s1: true });
    vi.restoreAllMocks();
  });
});

describe('a "no" and the paid return', () => {
  it('an ordinary visit asks once, and the "no" is kept', async () => {
    visit();
    await waitFor(() => expect(rights()).toEqual({ s1: false }));
    cleanup(); visit();
    expect(N.asks).toBe(1);
  });

  it('while the mark stands a "no" is not kept: the next look asks again and is told yes', async () => {
    startPaidReturn('cs_1', WAITS);
    visit();
    await waitFor(() => expect(N.asks).toBe(1));
    await new Promise((r) => { setTimeout(r, 0); });
    expect(rights()).toEqual({});
    cleanup(); N.held = true; visit();
    await waitFor(() => expect(rights()).toEqual({ s1: true }));
    expect(N.asks).toBe(2);
  });

  it('a "no" asked for before the right landed does not take back the yes', async () => {
    startPaidReturn('cs_1', WAITS);
    let answer; N.hold = new Promise((go) => { answer = go; });
    const late = useStore.getState().refreshDossierEntitlement('s1');
    await waitFor(() => expect(N.asks).toBe(1));
    useStore.setState({ dossierEntitlements: { s1: true } });
    endPaidReturn();
    answer();
    await late;
    expect(rights()).toEqual({ s1: true });
  });
});
