/** @vitest-environment jsdom */
/**
 * enhanceSheets.test.jsx: THE TWO POP-UPS WHERE MONEY IS SPENT (the owner's orders of 2026-12-26): "Purchase credits" and "Your order". Their
 * frame is the sign-in pop-up's own, style by style, but for the thin close; what is ordered stands in rows; too few credits bring the packs, with the
 * smallest that is enough chosen; the gold button stands alone, and only the close or a press beside the sheet leaves.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const { startCheckout } = vi.hoisted(() => ({ startCheckout: vi.fn(() => Promise.resolve()) }));
vi.mock('../../src/lib/stripe.js', () => ({ startCheckout }));

import AuthModal from '../../src/components/AuthModal.jsx';
import SheetDialog from '../../src/components/enhance/SheetDialog.jsx';
import CreditsSheet from '../../src/components/enhance/CreditsSheet.jsx';
import OrderSheet from '../../src/components/enhance/OrderSheet.jsx';
import { firstPack, packsOnSale } from '../../src/components/enhance/CreditPacks.jsx';
import { dollarsAtMost } from '../../src/config/pricingDisplay.js';
import { enhanceChoiceOf } from '../../src/config/enhanceChoices.js';
import { waitingOrder } from '../../src/lib/enhanceReturn.js';

// credits are open with no switch set, whatever stands of the plan (the owner, 2026-12-26)
beforeEach(() => { vi.stubEnv('VITE_PURCHASES_OPEN', ''); startCheckout.mockClear(); window.localStorage.clear(); });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

const packs = (/** @type {any} */ extra = {}) => ({ saveId: 's-1', name: 'Saarbrook', choice: 'fine', credits: 12, had: 4, ...extra });
const order = (/** @type {any} */ extra = {}) => (
  <OrderSheet place="Saarbrook, a town of 896" choice={/** @type {any} */ (enhanceChoiceOf('fine'))} words={'An orc warband.\nMake it darker.'} continues={null}
    credits={12} balance={42} unlimited={false} risen={false} fromGone={false} refusal={null} pressing={false} paid={null} onPress={() => {}} onClose={() => {}} packs={packs()} {...extra} />
);
const rowsOf = () => Object.fromEntries([...document.querySelectorAll('.enh-order__row')].map((r) => [r.querySelector('dt')?.textContent, r.querySelector('dd')?.textContent]));
const gold = (/** @type {RegExp} */ name) => /** @type {HTMLButtonElement} */ (screen.getByRole('button', { name }));

describe('the frame', () => {
  /** Every box of a pop-up's frame, from the dim ground to the scrolling body, by its own style. @param {Element} dialog */
  const frame = (dialog) => {
    const [band, body] = dialog.children;
    return [dialog.parentElement, dialog, band, band.querySelector('h2'), band.querySelector('button'), body].map((el) => el?.getAttribute('style'));
  };
  test('is the sign-in pop-up\'s own, style by style', () => {
    render(<AuthModal onClose={() => {}} />);
    const signIn = frame(screen.getByRole('dialog'));
    cleanup();
    render(<SheetDialog title="Your order" onClose={() => {}}><p>Rows</p></SheetDialog>);
    const dialog = screen.getByRole('dialog', { name: 'Your order' });
    expect(signIn.every(Boolean)).toBe(true);
    // the close alone is its own: a thin x of 44 points, spoken "Close" (the owner, 2026-12-26); it is the fifth of the six
    const rest = (/** @type {any[]} */ all) => all.filter((_, i) => i !== 4);
    expect(rest(frame(dialog))).toEqual(rest(signIn));
    const close = screen.getByRole('button', { name: 'Close' });
    expect(close.textContent).toBe('×');
    expect([close.style.width, close.style.height]).toEqual(['44px', '44px']);
    expect(dialog.parentElement?.className).toBe('oc-m-warmdim');
  });
  test('Escape, "Close" and a press beside the sheet close it; a press in it does not, nor one that began in it and ended beside it', () => {
    const close = vi.fn();
    render(<SheetDialog title="Your order" onClose={close}><p>Rows</p></SheetDialog>);
    fireEvent.click(screen.getByText('Rows'));
    expect(close).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    const ground = /** @type {Element} */ (screen.getByRole('dialog').parentElement);
    fireEvent.pointerDown(screen.getByText('Rows')); fireEvent.click(ground);
    expect(close).toHaveBeenCalledTimes(1);
    fireEvent.pointerDown(ground); fireEvent.click(ground);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(close).toHaveBeenCalledTimes(3);
  });
});

describe('"Your order"', () => {
  test('says what is ordered, what it costs and what is left, and its gold button names the price', () => {
    const press = vi.fn();
    render(order({ onPress: press }));
    expect(rowsOf()).toEqual({
      Settlement: 'Saarbrook, a town of 896', 'Scribed by': 'ScribeClaude Opus 5.6', 'Your instructions': '2 lines',
      PDFs: 'A full one, and one for your players', Price: `12 credits, ${dollarsAtMost(12)} at most`, 'You have': '42 credits', 'Left afterwards': '30 credits',
    });
    expect(press).not.toHaveBeenCalled();
    fireEvent.click(gold(/^Enhance for 12 credits$/));
    expect(press).toHaveBeenCalledTimes(1);
  });
  test('nothing is free, no letters are counted, and what is sent and what is never sent is said', () => {
    render(order({ words: ' ' }));
    expect(rowsOf()).toMatchObject({ 'Your instructions': 'None' });
    expect(document.body.textContent).toContain('Credits are taken when you press, and given back if it fails. The work starts at once, so a finished enhancement cannot be returned. Today’s text stays under Simulated, and GM notes are never sent.');
    expect(document.body.textContent).not.toMatch(/\bfree\b/i); // anchored: the order's own words stand above
  });
  test('what it goes on from is a row only where one is chosen, and one that has gone is said', () => {
    const { rerender } = render(order({ continues: '12 Dec 2026, 09:03, Scribe' }));
    expect(rowsOf()).toMatchObject({ 'Continues from': '12 Dec 2026, 09:03, Scribe' });
    rerender(order({ fromGone: true }));
    expect(Object.keys(rowsOf())).not.toContain('Continues from');
    expect(document.body.textContent).toContain('The earlier enhancement is gone. This one starts afresh.');
  });
  test('a price that rose is said', () => {
    render(order({ risen: true, credits: 13 }));
    expect(screen.getByRole('alert').textContent).toContain('The price is now 13 credits.');
  });
  test('too few credits: how many more, and the packs with the smallest that is enough chosen; the order is kept for the way back', async () => {
    render(order({ balance: 4 }));
    expect(rowsOf()).toMatchObject({ 'You have': '4 credits' });
    expect(document.body.textContent).toContain('You need 8 more.');
    expect(screen.queryByRole('button', { name: /^Enhance for/ })).toBeNull();
    const smallest = packsOnSale()[0];
    expect(/** @type {HTMLInputElement} */ (screen.getAllByRole('radio')[0]).checked).toBe(true);
    fireEvent.click(gold(new RegExp(`^Go to checkout: ${smallest.price.replace(/[$.]/g, '\\$&')}$`)));
    await waitFor(() => expect(startCheckout).toHaveBeenCalledTimes(1));
    expect(startCheckout).toHaveBeenCalledWith(smallest.key, { boughtFrom: 'order', returnTo: expect.stringMatching(/^\/.*s-1$/), openToMe: false, stillWanted: expect.any(Function) });
    expect(waitingOrder('s-1', 'success')).toMatchObject({ choice: 'fine', order: true, had: 4, paid: true });
  });
  test('back from the checkout with the credits not here yet: it waits, and offers neither a pack nor a press', () => {
    render(order({ balance: 4, paid: { had: 4 } }));
    expect(document.body.textContent).toContain('Confirming your purchase…');
    expect(screen.queryAllByRole('radio')).toHaveLength(0);
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['×']);
  });
});

describe('"Purchase credits"', () => {
  test('the balance, and for each pack its price, what it buys here in whole ones by the scribe chosen, and the price of one credit', () => {
    render(<CreditsSheet balance={4} onClose={() => {}} packs={packs()} />);
    expect(document.body.textContent).toContain('You have 4 credits.');
    const rows = [...document.querySelectorAll('.enh-pack')].map((r) => r.textContent || '');
    packsOnSale().forEach((p, i) => {
      expect(rows[i]).toContain(`${p.credits} credits`);
      expect(rows[i]).toContain(p.price);
      expect(rows[i]).toContain(`${p.perCredit} a credit`);
      expect(rows[i]).toContain(`Enough for ${Math.floor(p.credits / 12)} like Saarbrook, by a Scribe`);
      expect(rows[i].endsWith(', the lowest')).toBe(i === rows.length - 1);
    });
    expect(document.body.textContent).toContain('Credits never expire. You pay once, on Stripe’s page, and come back here. An unspent pack can be returned within 14 days.');
    cleanup();
    render(<CreditsSheet balance={4} onClose={() => {}} packs={packs({ choice: 'quick', credits: 26 })} />);
    // a pack that is not enough for one says nothing of it, and the Apprentice has their own article
    const few = [...document.querySelectorAll('.enh-pack')].map((r) => r.textContent || '');
    expect([few[0].includes('Enough'), few[1].includes('Enough for 2 like Saarbrook, by an Apprentice')]).toEqual([false, true]);
  });
  test('no pack is chosen for the buyer where no order waits; the smallest that is enough where credits are short, and the largest where none is', () => {
    const all = packsOnSale();
    expect(firstPack(all, null)).toBeNull();
    render(<CreditsSheet balance={4} onClose={() => {}} packs={packs()} />);
    expect(screen.getAllByRole('radio').some((r) => /** @type {HTMLInputElement} */ (r).checked)).toBe(false);
    expect(gold(/^Go to checkout$/).disabled).toBe(true);
    expect(firstPack(all, all[0].credits)).toBe(all[0]);
    expect(firstPack(all, all[0].credits + 1)).toBe(all[1]);
    expect(firstPack(all, 100000)).toBe(all[all.length - 1]);
  });
  test('a checkout that does not open is said, and no order is left waiting', async () => {
    startCheckout.mockRejectedValueOnce(new Error('no'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<CreditsSheet balance={4} onClose={() => {}} packs={packs()} />);
    fireEvent.click(screen.getAllByRole('radio')[1]);
    fireEvent.click(gold(/^Go to checkout: /));
    expect((await screen.findByRole('alert')).textContent).toContain('The checkout did not open. Try again.');
    expect(waitingOrder('s-1', 'success')).toBeNull();
  });
});

test('nothing in either pop-up says that it is not on sale yet, and the gold button stands alone', () => {
  const press = vi.fn();
  render(order({ onPress: press }));
  expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['×', 'Enhance for 12 credits']);
  fireEvent.click(gold(/^Enhance for 12 credits$/));
  expect(press).toHaveBeenCalledTimes(1);
  cleanup();
  render(<CreditsSheet balance={4} onClose={() => {}} packs={packs()} />);
  expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['×', 'Go to checkout']);
  expect(document.body.textContent).not.toMatch(/at launch|not now/i); // anchored: the two buttons are read just above
});
test('a checkout that is closed while it is being prepared takes nobody there', async () => {
  /** @type {any} */ let asked = null;
  startCheckout.mockImplementationOnce(async (/** @type {any} */ _key, /** @type {any} */ how) => { asked = how; });
  const { unmount } = render(<CreditsSheet balance={4} onClose={() => {}} packs={packs()} />);
  fireEvent.click(screen.getAllByRole('radio')[0]);
  fireEvent.click(gold(/^Go to checkout: /));
  await waitFor(() => expect(asked?.stillWanted()).toBe(true));
  unmount();
  expect(asked.stillWanted()).toBe(false);
});
