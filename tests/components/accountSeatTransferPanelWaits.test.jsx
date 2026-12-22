/** @vitest-environment jsdom */
/**
 * accountSeatTransferPanelWaits.test.jsx (NEW WORDS 13, row 1224): each press of the Founder's chair names what is being done while
 * it is done, and of two presses side by side only the pressed one does.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const h = vi.hoisted(() => ({ cases: /** @type {any[]} */ ([]), transfer: true }));
const never = vi.hoisted(() => () => new Promise(() => {}));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ .../** @type {any} */ (await importOriginal()), purchasesOpen: () => true, launchControlsShown: () => true }));
vi.mock('../../src/lib/founderTransferClient.js', () => ({
  fetchTransferStatus: async () => ({ cases: h.cases, available: h.transfer }),
  fetchBuybackStatus: async () => ({ available: true }),
  buybackStart: vi.fn(async () => ({})), buybackConfirm: never, nomineeAcceptStart: never, nomineeConfirm: never, abortTransfer: never,
  payoutOnboarding: never, reelectPayout: never, confirmInitiate: never,
  initiateTransfer: vi.fn(async () => ({ case_id: 'c1' })),
}));

import * as client from '../../src/lib/founderTransferClient.js';
import AccountSeatTransferPanel from '../../src/components/account/AccountSeatTransferPanel.jsx';

afterEach(() => { cleanup(); h.cases = []; h.transfer = true; });

const show = (cases) => { h.cases = cases; render(<AccountSeatTransferPanel auth={{ user: { id: 'f1' }, isFounder: true }} />); };
const press = async (name) => fireEvent.click(await screen.findByRole('button', { name }));
const type = async (label, value) => fireEvent.change(await screen.findByLabelText(label), { target: { value } });
const incoming = (state) => [{ case_id: 'c1', seat_id: 1, viewer_role: 'incoming', state }];
const outgoing = (extra) => [{ case_id: 'c1', seat_id: 1, viewer_role: 'outgoing', ...extra }];
const HELD = outgoing({ state: 'finalized', payout_form: 'connect_cash', payout_status: 'held' });

describe('the waits of the chair (row 1224)', () => {
  test('selling it back: the code, then the sale', async () => {
    h.transfer = false;
    show([]);
    vi.mocked(client.buybackStart).mockImplementationOnce(/** @type {any} */ (never));
    await press('Sell chair back: email me a code');
    expect(await screen.findByRole('button', { name: 'Sending the code…' })).toBeTruthy();
    cleanup();
    show([]);
    await press('Sell chair back: email me a code');
    await type('Buyback confirmation code', '123456');
    await press('Confirm sale');
    expect(await screen.findByRole('button', { name: 'Selling the chair…' })).toBeTruthy();
  });

  test('taking it: the code, then its check', async () => {
    show(incoming('initiated'));
    await press('Accept: email me a code');
    expect(await screen.findByRole('button', { name: 'Sending the code…' })).toBeTruthy();
    cleanup();
    show(incoming('nominee_verified'));
    await type('Verification code', '123456');
    await press('Verify and pay $99');
    expect(await screen.findByRole('button', { name: 'Checking the code…' })).toBeTruthy();
  });

  test('stopping it', async () => {
    show(outgoing({ state: 'initiated' }));
    await press('Stop this transfer');
    expect(await screen.findByRole('button', { name: 'Stopping the transfer…' })).toBeTruthy();
  });

  test('the payout: only the press that was pressed names a wait', async () => {
    show(HELD);
    await press('Set up cash payout with Stripe');
    expect(await screen.findByRole('button', { name: 'Opening Stripe…' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Take $49.50 as account credits instead' })).toBeTruthy();
    cleanup();
    show(HELD);
    await press('Take $49.50 as account credits instead');
    expect(await screen.findByRole('button', { name: 'Adding the credits…' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Set up cash payout with Stripe' })).toBeTruthy();
  });

  test('passing it on: the code, then the confirmation', async () => {
    show([]);
    vi.mocked(client.initiateTransfer).mockImplementationOnce(/** @type {any} */ (never));
    await type('Nominee’s email', 'them@example.test');
    await press('Begin transfer: email me a code');
    expect(await screen.findByRole('button', { name: 'Sending the code…' })).toBeTruthy();
    cleanup();
    show([]);
    await type('Nominee’s email', 'them@example.test');
    await press('Begin transfer: email me a code');
    await type('Confirmation code', '123456');
    await press('Confirm');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Confirming…' })).toBeTruthy());
  });
});
