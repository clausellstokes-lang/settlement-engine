/** @vitest-environment jsdom */
/**
 * accountSeatTransferPanelSilent.test.jsx — RULED-4 row T-1 (G9).
 *
 * A founder's Account page printed, under "Chair transfer", two lines about transfers
 * ("Founder seats can change hands through the official transfer process. Transfers are coming
 * under the published terms.") while the transfer switch was off. The owner's order of
 * 2026-08-02 retires the flow; the ruling cuts the two lines: the panel prints nothing while its
 * switch is off. The buyback keeps its own switch and renders nothing while that is off too.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const mocks = vi.hoisted(() => ({ transfer: false, buyback: false, calls: 0 }));
vi.mock('../../src/lib/founderTransferClient.js', () => ({
  fetchTransferStatus: async () => { mocks.calls += 1; return { cases: [], available: mocks.transfer }; },
  fetchBuybackStatus: async () => ({ available: mocks.buyback }),
}));

import AccountSeatTransferPanel from '../../src/components/account/AccountSeatTransferPanel.jsx';

afterEach(() => { cleanup(); mocks.transfer = false; mocks.buyback = false; mocks.calls = 0; });

const FOUNDER = { user: { id: 'f1' }, isFounder: true };

describe('T-1: the transfer panel prints nothing while its switch is off', () => {
  test('both switches off: nothing at all, and neither of the cut lines', async () => {
    // The anchor: the same panel, its switch on, prints its heading, so the silence below is the switch's.
    mocks.transfer = true;
    const live = render(<AccountSeatTransferPanel auth={FOUNDER} />);
    expect(await live.findByText('Chair transfer')).toBeTruthy();
    const liveText = live.container.textContent;
    live.unmount();
    mocks.transfer = false;
    mocks.calls = 0;

    const { container } = render(<AccountSeatTransferPanel auth={FOUNDER} />);
    await waitFor(() => expect(mocks.calls).toBeGreaterThan(0), { timeout: 5000 }); // a loaded machine takes longer than the one second it is given by itself
    await new Promise((r) => setTimeout(r, 0));
    expect(container.textContent).toBe('');
    expectPresentThenAbsent(liveText, container.textContent, 'Chair transfer', 'T-1: the switch off silences the panel');
    // anchored: the heading read present with the switch on and absent with it off, just above
    expect(container.textContent).not.toMatch(/change hands|Transfers are coming/);
  });

  test('transfer switch on: the panel and its heading print (anchor: the arm above reads a live panel)', async () => {
    mocks.transfer = true;
    const { findByText } = render(<AccountSeatTransferPanel auth={FOUNDER} />);
    expect(await findByText('Chair transfer')).toBeTruthy();
  });
});
