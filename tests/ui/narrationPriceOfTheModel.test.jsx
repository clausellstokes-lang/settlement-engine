/** @vitest-environment jsdom */
/**
 * narrationPriceOfTheModel.test.jsx: THE PRICE SHOWN IS THE PRICE SENT (MEND 2 (E), HELD: money), on the page "Enhancement" itself. The bookmark
 * and the page once quoted the account's model; since the owner's order of 2026-12-26 each choice has the server's own price for this settlement.
 * For every choice: its row, the sum, the bookmark's line, the order's row and its gold button say one number, and that number is what is sent.
 */
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

// the server's two answers, at its own door (the desk asks for both at once)
const server = vi.hoisted(() => ({ quote: vi.fn(), list: vi.fn() }));
vi.mock('../../src/lib/supabase.js', async () => {
  const stub = (await import('./lookPatternGuard.js')).supabaseStub();
  return { ...stub, supabase: { ...stub.supabase, functions: { invoke: (/** @type {any[]} */ ...a) => server.quote(...a) },
    from: (/** @type {string} */ table) => (table === 'settlement_enhancements' ? { select: () => ({ eq: () => ({ order: () => server.list() }) }) } : stub.supabase.from()) } };
});

import { useStore } from '../../src/store/index.js';
import { useEnhanceDesk } from '../../src/store/enhanceDesk.js';
import { ENHANCE_CHOICES } from '../../src/config/enhanceChoices.js';
import NotesTab from '../../src/components/new/tabs/NotesTab.jsx';

const PRICES = /** @type {Record<string, number>} */ ({ quick: 6, fine: 12, finest: 22 });
const QUOTE = { data: { ok: true, choices: Object.entries(PRICES).map(([key, credits]) => ({ key, credits })), free: null }, error: null };
const TOWN = { name: 'Saarbrook', tier: 'town', population: 896 };
const empty = useEnhanceDesk.getState();
const requestNarrative = vi.fn(async () => null);

beforeEach(() => {
  vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
  window.localStorage.clear();
  useEnhanceDesk.setState({ ...empty, choice: 'fine' }, true);
  server.quote.mockReset().mockResolvedValue(QUOTE);
  server.list.mockReset().mockResolvedValue({ data: [], error: null });
  requestNarrative.mockClear();
  useStore.setState(/** @type {any} */ ({ settlement: TOWN, activeSaveId: 's1', savedSettlements: [{ id: 's1', name: 'Saarbrook' }], auth: { ...useStore.getState().auth, user: { id: 'u1' } },
    creditBalance: 42, creditReadFailed: false, isElevated: () => false, aiSettlement: null, aiDailyLife: null, aiLoading: false, aiError: null, aiDataVersion: null, requestNarrative }));
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

const page = async (/** @type {any} */ notes = {}) => { await act(async () => { render(<NotesTab saveId="s1" notes={notes} section="ai" />); }); };
const text = () => document.body.textContent || '';
const verb = (/** @type {RegExp | string} */ name) => /** @type {HTMLButtonElement} */ (screen.getByRole('button', { name }));

describe('one price, wherever it stands', () => {
  test('for every choice', async () => {
    await page();
    await waitFor(() => expect(text()).toContain('12 credits'));
    for (const { key, name } of ENHANCE_CHOICES) {
      const words = `${PRICES[key]} credits`;
      fireEvent.click(screen.getByRole('radio', { name }));
      expect(document.getElementById(`enh-cost-${key}`)?.textContent).toBe(words);
      expect(document.querySelector('.enh-sum__line')?.textContent).toBe(`This enhancement${words}`);
      expect(useEnhanceDesk.getState().line).toMatchObject({ saveId: 's1', price: words, ready: true });
      fireEvent.click(verb('Enhance'));
      expect(requestNarrative).not.toHaveBeenCalled(); // the page's verb opens the order and spends nothing
      expect([...document.querySelectorAll('.enh-order__row')].find((r) => r.textContent?.startsWith('Price'))?.textContent).toBe(`Price${words}`);
      await act(async () => { fireEvent.click(verb(`Enhance for ${words}`)); });
      expect(requestNarrative).toHaveBeenCalledWith('s1', expect.objectContaining({ choice: key, quotedCredits: PRICES[key] }));
      requestNarrative.mockClear();
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    }
  });
});

describe('the page\'s states', () => {
  test('the head, the credits, the question with its field, the three choices with "Fine" chosen, the sum and the verb, in this order', async () => {
    await page();
    await waitFor(() => expect(text()).toContain('12 credits'));
    const order = ['Enhancement', 'Your credits', '42', 'Purchase more credits', 'What should it know or change?', 'How much care should it take?', 'Quick', 'Claude Sonnet 5.6', 'Fine', 'Claude Opus 5.6', 'Finest', 'Claude Opus 5.6, thinking longer', 'This enhancement', 'Worked out from this settlement’s length. Both PDFs included.', 'Enhance', 'Save'];
    let at = -1;
    for (const w of order) { const next = text().indexOf(w, at + 1); expect(next, w).toBeGreaterThan(at); at = next; }
    expect(screen.getByRole('radio', { name: 'Fine' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('textbox', { name: 'What should it know or change?' }).getAttribute('maxlength')).toBe('4000');
    expect(screen.queryByText('Your dossiers')).toBeNull();
  });
  test('the price that did not load says so, and one verb asks again; the page\'s verb waits meanwhile', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    server.quote.mockRejectedValueOnce(new Error('no'));
    await page();
    expect((await screen.findByRole('alert')).textContent).toBe('The price did not load. Try again');
    expect(verb('Enhance').getAttribute('aria-disabled') === 'true' || verb('Enhance').disabled).toBe(true);
    fireEvent.click(verb('Try again'));
    await waitFor(() => expect(text()).toContain('12 credits'));
  });
  test('the dossiers: the newest three with their two links each, and all of them on a press', async () => {
    server.list.mockResolvedValue({ data: [26, 24, 20, 12].map((d) => ({ id: `e${d}`, made_at: `2026-12-${d}T12:00:00Z`, choice: 'fine', credits: 12 })), error: null });
    await page();
    expect(await screen.findByText('26 December 2026, Fine')).toBeTruthy();
    expect(screen.queryByText('12 December 2026, Fine')).toBeNull();
    fireEvent.click(verb('Show all 4'));
    expect(screen.getByText('12 December 2026, Fine')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /^As forged/ })).toHaveLength(4);
    expect(screen.getAllByRole('button', { name: /^Enhanced/ })).toHaveLength(4);
  });
  test('staff read "Unlimited"; signed out, one line and one verb, and no credits', async () => {
    useStore.setState(/** @type {any} */ ({ isElevated: () => true, creditBalance: null }));
    await page();
    expect(text()).toContain('Unlimited');
    cleanup();
    useStore.setState(/** @type {any} */ ({ auth: { ...useStore.getState().auth, user: null } }));
    await page();
    expect(text()).toContain('Sign in to enhance this settlement.');
    expect(text()).not.toContain('Your credits'); // anchored: the page's own line stands above
    expect(screen.queryAllByRole('radio')).toHaveLength(0);
  });
  test('while one runs: its progress and what leaving costs stand in the verb\'s place, and the choices rest', async () => {
    useStore.setState(/** @type {any} */ ({ aiLoading: true, aiProgress: 'Writing the institutions… (3/15)' }));
    await page();
    expect(screen.getByRole('status').textContent).toContain('Writing the institutions… (3/15)');
    expect(screen.queryByRole('button', { name: 'Enhance' })).toBeNull();
    expect(server.quote).not.toHaveBeenCalled();
  });
  test('closed: the order opens and is seen, and its gold button spends nothing', async () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', '');
    await page();
    await waitFor(() => expect(text()).toContain('12 credits'));
    fireEvent.click(verb('Enhance'));
    const gold = verb('Enhance for 12 credits');
    expect(gold.disabled).toBe(true);
    fireEvent.click(gold);
    expect(requestNarrative).not.toHaveBeenCalled();
  });
});
