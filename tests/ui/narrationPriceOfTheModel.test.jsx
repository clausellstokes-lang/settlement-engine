/** @vitest-environment jsdom */
/**
 * narrationPriceOfTheModel.test.jsx: THE PRICE SHOWN IS THE PRICE SENT (MEND 2 (E), HELD: money), on the page "Enhancement" itself. The bookmark
 * and the page once quoted the account's model; since the owner's order of 2026-12-26 each choice has the server's own price for this settlement.
 * For every scribe: the row, the sum, the bookmark's line, the order's row and its gold button say one number, and that number is what is sent.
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
import { dollarsAtMost } from '../../src/config/pricingDisplay.js';
import { ENHANCE_CHOICES } from '../../src/config/enhanceChoices.js';
import NotesTab from '../../src/components/new/tabs/NotesTab.jsx';

const PRICES = /** @type {Record<string, number>} */ ({ quick: 6, fine: 12, finest: 22 });
const QUOTE = { data: { ok: true, choices: Object.entries(PRICES).map(([key, credits]) => ({ key, credits })), open: true }, error: null };
const TOWN = { name: 'Saarbrook', tier: 'town', population: 896 };
const empty = useEnhanceDesk.getState();
const requestNarrative = vi.fn(async () => null);

beforeEach(() => {
  vi.stubEnv('VITE_PURCHASES_OPEN', ''); // credits are open whatever stands of the plan
  window.localStorage.clear();
  useEnhanceDesk.setState({ ...empty, choice: 'fine' }, true);
  server.quote.mockReset().mockResolvedValue(QUOTE);
  server.list.mockReset().mockResolvedValue({ data: [], error: null });
  requestNarrative.mockClear();
  useStore.setState(/** @type {any} */ ({ settlement: TOWN, activeSaveId: 's1', savedSettlements: [{ id: 's1', name: 'Saarbrook' }], auth: { ...useStore.getState().auth, user: { id: 'u1' } },
    creditBalance: 42, creditReadFailed: false, isElevated: () => false, aiSettlement: null, aiDailyLife: null, aiLoading: false, aiError: null, aiDataVersion: null, requestNarrative, updateDossierNotes: vi.fn(async () => {}) }));
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

const page = async (/** @type {any} */ notes = {}) => { await act(async () => { render(<NotesTab saveId="s1" notes={notes} section="ai" />); }); };
const text = () => document.body.textContent || '';
const verb = (/** @type {RegExp | string} */ name) => /** @type {HTMLButtonElement} */ (screen.getByRole('button', { name }));

const words = (/** @type {number} */ n) => `${n} credits`;
const atMost = (/** @type {number} */ n) => `${dollarsAtMost(n)} at most`;
/** The bookmark's press, which the page tells it. */
const bookmark = async () => { await act(async () => { useEnhanceDesk.getState().line?.press(); }); };

describe('one price, wherever it stands', () => {
  test('for every scribe', async () => {
    await page();
    await waitFor(() => expect(text()).toContain('12 credits'));
    for (const { key, name } of ENHANCE_CHOICES) {
      const n = PRICES[key];
      fireEvent.click(screen.getByRole('radio', { name }));
      expect(document.getElementById(`enh-cost-${key}`)?.textContent).toBe(`${words(n)}, ${atMost(n)}`);
      expect(document.querySelector('.enh-sum__line')?.textContent).toBe(`This enhancement${words(n)}, ${atMost(n)}`);
      expect(useEnhanceDesk.getState().line).toMatchObject({ saveId: 's1', price: words(n), ready: true });
      await bookmark();
      await waitFor(() => expect(screen.getByRole('dialog')).toBeTruthy());
      expect(requestNarrative).not.toHaveBeenCalled(); // the bookmark's press opens the order and spends nothing
      expect([...document.querySelectorAll('.enh-order__row')].find((r) => r.textContent?.startsWith('Price'))?.textContent).toBe(`Price${words(n)}, ${atMost(n)}`);
      await act(async () => { fireEvent.click(verb(`Enhance for ${words(n)}`)); });
      await waitFor(() => expect(requestNarrative).toHaveBeenCalledWith('s1', expect.objectContaining({ choice: key, quotedCredits: n })));
      requestNarrative.mockClear();
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    }
  });
});

describe('the page\'s states', () => {
  test('the credits, the three scribes with the Scribe chosen, the sum, and last the question with its field; no verb of the page\'s own', async () => {
    await page();
    await waitFor(() => expect(text()).toContain('12 credits'));
    const order = ['Enhancement', 'Your credits', '42', 'Purchase more credits', 'Who would you like to scribe this?', 'Apprentice', 'Claude Sonnet 5.6', 'Scribe', 'Claude Opus 5.6', 'Master Scribe', 'Claude Opus 5.6, thinking longer', 'This enhancement', 'Two PDFs included.', 'What should it know or change?'];
    let at = -1;
    for (const w of order) { const next = text().indexOf(w, at + 1); expect(next, w).toBeGreaterThan(at); at = next; }
    expect(screen.getByRole('radio', { name: 'Scribe' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('textbox', { name: 'What should it know or change?' }).getAttribute('maxlength')).toBe('4000');
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Purchase more credits']);
    expect(screen.queryByRole('combobox')).toBeNull(); // nothing to continue from yet
  });
  test('the price that did not load says so, and one verb asks again; the bookmark\'s line waits meanwhile', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    server.quote.mockImplementation(async (/** @type {any} */ _fn, /** @type {any} */ asked) => { if (asked.body.type === 'quote') { server.quote.mockResolvedValue(QUOTE); throw new Error('no'); } return { data: { state: 'unknown' }, error: null }; });
    await page();
    expect((await screen.findByRole('alert')).textContent).toBe('The price did not load. Try again');
    expect(useEnhanceDesk.getState().line).toMatchObject({ price: null, ready: false });
    fireEvent.click(verb('Try again'));
    await waitFor(() => expect(text()).toContain('12 credits'));
  });
  test('the earlier enhancements, newest first, each by its day, its time and its scribe, to continue from', async () => {
    server.list.mockResolvedValue({ data: [26, 24, 12].map((d) => ({ id: `e${d}`, made_at: new Date(2026, 11, d, 9, 3).toISOString(), choice: 'fine', credits: 12, laid: true })), error: null });
    await page();
    const list = /** @type {HTMLSelectElement} */ (await screen.findByRole('combobox', { name: 'Continue from' }));
    expect([...list.options].map((o) => o.textContent)).toEqual(['Nothing', '26 Dec 2026, 09:03, Scribe', '24 Dec 2026, 09:03, Scribe', '12 Dec 2026, 09:03, Scribe']);
    expect(text()).toContain('Last enhanced: 26 Dec 2026, 09:03, Scribe');
    expect(text()).not.toContain('The new text carries on from there.'); // anchored: said once one is chosen, beneath
    await act(async () => { fireEvent.change(list, { target: { value: 'e24' } }); });
    expect(text()).toContain('The new text carries on from there.');
    await waitFor(() => expect(server.quote).toHaveBeenLastCalledWith('generate-narrative', { body: expect.objectContaining({ type: 'quote', settlementId: 's1', continuesFrom: 'e24' }) }));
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
  test('while one runs: its step and that the page may be left stand under the sum, and the scribes rest', async () => {
    useStore.setState(/** @type {any} */ ({ aiLoading: true, aiProgress: 'Writing…' }));
    await page();
    expect(screen.getByRole('status').textContent).toBe('Writing…');
    expect(text()).toContain('You can leave this page. The text is kept when it is done.');
    expect(screen.getAllByRole('radio').every((r) => /** @type {HTMLButtonElement} */ (r).disabled)).toBe(true);
    expect(useEnhanceDesk.getState().line).toMatchObject({ ready: false });
    expect(server.quote).not.toHaveBeenCalled();
  });
  test('texts whose facts have changed are counted, and those that stand are not', async () => {
    const npcs = [{ id: 'n1', name: 'Ana', goal: { short: 'Buy the ferry.' } }];
    const words = [{ part: 'card:npc:n1', field: ['goal', 'short'], was: 'Leave the ferry.', text: 'x' }];
    useStore.setState(/** @type {any} */ ({ settlement: { ...TOWN, npcs }, savedSettlements: [{ id: 's1', name: 'Saarbrook', aiData: { enhancement: { id: 'e', words, over: [] } } }] }));
    await page();
    expect(text()).toContain('1 text is plain again, because what it told of has changed.');
    cleanup();
    useStore.setState(/** @type {any} */ ({ settlement: { ...TOWN, npcs: [{ ...npcs[0], goal: { short: 'Leave the ferry.' } }] } }));
    await page();
    expect(text()).toContain('This enhancement');
    expect(text()).not.toContain('plain again'); // anchored: the page stands, as the line above reads
  });
  test('a finished one says where its PDFs are, and what came back for a part that could not be finished', async () => {
    for (const [creditsBack, words] of /** @type {const} */ ([[0, 'Enhanced. The PDFs are under Exports.'], [3, 'Enhanced. The PDFs are under Exports. A part could not be finished. 3 credits are back.'], [1, 'Enhanced. The PDFs are under Exports. A part could not be finished. 1 credit is back.']])) {
      useEnhanceDesk.setState({ finished: { s1: { choice: 'fine', madeAt: '2026-12-26T10:00:00Z', creditsBack } } });
      await page();
      expect(screen.getByRole('status').textContent).toBe(words);
      cleanup();
    }
  });
  test('the words save themselves as the field is left', async () => {
    await page({ dmNotes: 'mine', aiGuidance: '' });
    const field = screen.getByRole('textbox', { name: 'What should it know or change?' });
    fireEvent.change(field, { target: { value: 'Darker.' } });
    await act(async () => { fireEvent.blur(field); });
    expect(useStore.getState().updateDossierNotes).toHaveBeenCalledWith('s1', expect.objectContaining({ aiGuidance: 'Darker.' }));
  });
});
