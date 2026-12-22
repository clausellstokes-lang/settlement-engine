/** @vitest-environment jsdom */
/**
 * dossierNotSoldTwice.test.jsx: ONE SETTLEMENT'S PDF IS SOLD ONCE (MEND 1, unit (L); the twenty-fifth chair's order of 00:04 UTC on
 * 2026-12-22). The server refuses the second purchase (supabase/functions/create-checkout/index.test.ts); here the page, told so, reads
 * the right again and offers the PDF and not the purchase. While a paid return stands a "no" is not kept; an ordinary visit asks once.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const N = vi.hoisted(() => ({ held: false, asks: 0, refusal: 'already_entitled', hold: null }));
vi.mock('../../src/lib/supabase.js', async (importOriginal) => ({
  ...(await importOriginal()), isConfigured: true,
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'u1' } } } }), getUser: async () => ({ data: { user: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    rpc: async (fn) => { if (fn !== 'has_dossier_entitlement') return { data: null, error: null }; N.asks += 1; const held = N.held; await N.hold; return { data: held, error: null }; },
    functions: { invoke: async () => ({ data: null, error: { context: new Response(JSON.stringify({ error: N.refusal }), { status: 409 }) } }) },
  },
}));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));
vi.mock('../../src/config/buyThisDossier.js', () => ({ BUY_THIS_DOSSIER_ON: true }));

import BuyThisDossier from '../../src/components/BuyThisDossier.jsx';
import ExportUnlockDialog from '../../src/components/dossier/ExportUnlockDialog.jsx';
import { markPaidReturn } from '../../src/lib/dossierEntitlements.js';
import { useStore } from '../../src/store/index.js';

const rights = () => useStore.getState().dossierEntitlements;
beforeEach(() => {
  Object.assign(N, { held: false, asks: 0, refusal: 'already_entitled', hold: null });
  markPaidReturn(false);
  useStore.setState((s) => ({ dossierEntitlements: {}, auth: { ...s.auth, tier: 'free', role: 'user', user: { id: 'u1' } } }));
});
afterEach(cleanup);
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
    const onClose = vi.fn();
    render(<ExportUnlockDialog open saveId="s1" onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: /continue to checkout/i }));
    await waitFor(() => expect(N.asks).toBe(1));
    await waitFor(() => expect(screen.getByRole('button', { name: /continue to checkout/i }).disabled).toBe(false));
    expect(onClose).not.toHaveBeenCalled();
    expect(document.body.textContent).not.toContain('already_entitled');
    N.held = true;
    fireEvent.click(screen.getByRole('button', { name: /continue to checkout/i }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('any other refusal is printed as before', async () => {
    N.refusal = 'Zq other refusal';
    render(<ExportUnlockDialog open saveId="s1" onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /continue to checkout/i }));
    expect(await screen.findByText('Zq other refusal')).toBeTruthy();
    expect(N.asks).toBe(0);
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
    markPaidReturn(true);
    visit();
    await waitFor(() => expect(N.asks).toBe(1));
    await new Promise((r) => { setTimeout(r, 0); });
    expect(rights()).toEqual({});
    cleanup(); N.held = true; visit();
    await waitFor(() => expect(rights()).toEqual({ s1: true }));
    expect(N.asks).toBe(2);
  });

  it('a "no" asked for before the right landed does not take back the yes', async () => {
    markPaidReturn(true);
    let answer; N.hold = new Promise((go) => { answer = go; });
    const late = useStore.getState().refreshDossierEntitlement('s1');
    await waitFor(() => expect(N.asks).toBe(1));
    useStore.setState({ dossierEntitlements: { s1: true } });
    markPaidReturn(false);
    answer();
    await late;
    expect(rights()).toEqual({ s1: true });
  });
});
