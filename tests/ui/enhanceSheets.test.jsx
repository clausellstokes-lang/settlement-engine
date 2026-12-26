/** @vitest-environment jsdom */
/**
 * enhanceSheets.test.jsx: THE TWO POP-UPS WHERE MONEY IS SPENT (the owner's orders of 2026-12-26): "Purchase credits" and "Your order". Their
 * frame is the sign-in pop-up's own, style by style; what is ordered stands in rows; too few credits bring the packs, with the smallest that
 * is enough chosen; and while purchases are closed neither gold button can be pressed.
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
import { enhanceChoiceOf } from '../../src/config/enhanceChoices.js';
import { waitingOrder } from '../../src/lib/enhanceReturn.js';

const open = () => vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
beforeEach(() => { vi.stubEnv('VITE_PURCHASES_OPEN', ''); startCheckout.mockClear(); window.localStorage.clear(); });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

const PRICES = { quick: 6, fine: 12, finest: 22 };
const packs = (/** @type {any} */ extra = {}) => ({ saveId: 's-1', settlementName: 'Saarbrook', choice: 'fine', had: 4, choices: PRICES, onClose: () => {}, said: '', ...extra });
const order = (/** @type {any} */ extra = {}) => (
  <OrderSheet place="Saarbrook, a town of 896" choice={/** @type {any} */ (enhanceChoiceOf('fine'))} words={'An orc warband.\nMake it darker.'} today="26 December 2026" replaces={null}
    cost={{ credits: 12, free: false }} balance={42} unlimited={false} risen={false} pressing={false} paid={null} onPress={() => {}} onClose={() => {}} packs={packs()} {...extra} />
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
    expect(frame(dialog)).toEqual(signIn);
    expect(dialog.parentElement?.className).toBe('oc-m-warmdim');
  });
  test('Escape, "Close" and a press beside the sheet close it; a press in it does not', () => {
    const close = vi.fn();
    render(<SheetDialog title="Your order" onClose={close}><p>Rows</p></SheetDialog>);
    fireEvent.click(screen.getByText('Rows'));
    expect(close).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.click(/** @type {Element} */ (screen.getByRole('dialog').parentElement));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(close).toHaveBeenCalledTimes(3);
  });
});

describe('"Your order"', () => {
  test('says what is ordered, what it costs and what is left, and its gold button names the price', () => {
    open();
    const press = vi.fn();
    render(order({ onPress: press }));
    expect(rowsOf()).toEqual({
      Settlement: 'Saarbrook, a town of 896', Enhancement: 'Fine, by Claude Opus 5.6', 'Your instructions': '2 lines, 31 letters',
      'You also get': 'Two PDFs dated 26 December 2026: as forged, and enhanced', Price: '12 credits', 'You have': '42 credits', 'Left afterwards': '30 credits',
    });
    expect(press).not.toHaveBeenCalled();
    fireEvent.click(gold(/^Enhance for 12 credits$/));
    expect(press).toHaveBeenCalledTimes(1);
  });
  test('the first one free: nothing is taken, and no price stands on the button', () => {
    open();
    render(order({ cost: { credits: 6, free: true }, balance: 4, words: ' ' }));
    expect(rowsOf()).toMatchObject({ 'Your instructions': 'None', Price: 'Free, your first', 'You have': '4 credits', 'Left afterwards': '4 credits' });
    expect(gold(/^Enhance for free$/).disabled).toBe(false);
  });
  test('an enhanced settlement: what it replaces, and its PDFs only where they are kept', () => {
    const { rerender } = render(order({ replaces: { day: '12 December 2026', kept: true } }));
    expect(document.body.textContent).toContain('This replaces the enhancement of 12 December 2026. Its two PDFs stay in your dossiers.');
    rerender(order({ replaces: { day: '12 December 2026', kept: false } }));
    expect(document.body.textContent).toContain('This replaces the enhancement of 12 December 2026.');
    // anchored: the line itself is read just above
    expect(document.body.textContent).not.toContain('stay in your dossiers');
  });
  test('a price that rose is said', () => {
    render(order({ risen: true, cost: { credits: 13, free: false } }));
    expect(screen.getByRole('alert').textContent).toContain('The price is now 13 credits.');
  });
  test('too few credits: how many more, and the packs with the smallest that is enough chosen; the order is kept for the way back', async () => {
    open();
    render(order({ balance: 4 }));
    expect(rowsOf()).toMatchObject({ 'You have': '4 credits', 'You need': '8 more' });
    expect(screen.queryByRole('button', { name: /^Enhance for/ })).toBeNull();
    const smallest = packsOnSale()[0];
    expect(/** @type {HTMLInputElement} */ (screen.getAllByRole('radio')[0]).checked).toBe(true);
    fireEvent.click(gold(new RegExp(`^Go to checkout: ${smallest.price.replace(/[$.]/g, '\\$&')}$`)));
    await waitFor(() => expect(startCheckout).toHaveBeenCalledTimes(1));
    expect(startCheckout).toHaveBeenCalledWith(smallest.key, { returnTo: expect.stringMatching(/^\/.*s-1$/) });
    expect(waitingOrder('s-1', 'success')).toMatchObject({ choice: 'fine', order: true, had: 4, paid: true });
  });
  test('back from the checkout with the credits not here yet: it waits, and offers neither a pack nor a press', () => {
    open();
    render(order({ balance: 4, paid: { had: 4 } }));
    expect(document.body.textContent).toContain('Confirming your purchase…');
    expect(screen.queryAllByRole('radio')).toHaveLength(0);
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Close', 'Not now']);
  });
});

describe('"Purchase credits"', () => {
  test('the balance, and for each pack its price, the price of one credit and what it buys here, in whole ones', () => {
    render(<CreditsSheet balance={4} onClose={() => {}} packs={packs()} />);
    expect(document.body.textContent).toContain('You have 4 credits.');
    const rows = [...document.querySelectorAll('.enh-pack')].map((r) => r.textContent || '');
    packsOnSale().forEach((p, i) => {
      expect(rows[i]).toContain(`${p.credits} credits`);
      expect(rows[i]).toContain(p.price);
      expect(rows[i]).toContain(`${p.perCredit} a credit`);
    });
    expect(rows[0]).toContain('4 Quick, 2 Fine or 1 Finest of Saarbrook');
  });
  test('the middle pack is chosen at first; the smallest that is enough where credits are short, and the largest where none is', () => {
    const all = packsOnSale();
    expect(firstPack(all, null)).toBe(all[1]);
    expect(firstPack(all, all[0].credits)).toBe(all[0]);
    expect(firstPack(all, all[0].credits + 1)).toBe(all[1]);
    expect(firstPack(all, 100000)).toBe(all[all.length - 1]);
  });
  test('a checkout that does not open is said, and no order is left waiting', async () => {
    open();
    startCheckout.mockRejectedValueOnce(new Error('no'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<CreditsSheet balance={4} onClose={() => {}} packs={packs()} />);
    fireEvent.click(gold(/^Go to checkout/));
    expect((await screen.findByRole('alert')).textContent).toContain('The checkout did not open. Try again.');
    expect(waitingOrder('s-1', 'success')).toBeNull();
  });
});

describe('while purchases are closed', () => {
  test('both pop-ups are drawn whole, and only the gold button of each cannot be pressed, under the site\'s own mark', () => {
    const press = vi.fn();
    render(order({ onPress: press }));
    expect(gold(/^Enhance for 12 credits$/).disabled).toBe(true);
    fireEvent.click(gold(/^Enhance for 12 credits$/));
    expect(press).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain('Available at launch');
    cleanup();
    render(<CreditsSheet balance={4} onClose={() => {}} packs={packs()} />);
    expect(gold(/^Go to checkout/).disabled).toBe(true);
    expect(document.body.textContent).toContain('Available at launch');
    expect(gold(/^Not now$/).disabled).toBe(false);
  });
});
