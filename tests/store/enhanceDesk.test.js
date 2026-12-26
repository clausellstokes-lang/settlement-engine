/** @vitest-environment jsdom */
/**
 * enhanceDesk.test.js: THE DESK OF THE ENHANCEMENT (store/enhanceDesk.js). A price is asked for once for each settlement as it stands and never
 * worked out here; one press sends the choice and the number that was shown; a price that rose is shown and asks for a second press.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';

const server = vi.hoisted(() => ({ quoteEnhancement: vi.fn(), listEnhancements: vi.fn(), askRun: vi.fn(), readEnhancementCopy: vi.fn(), markLaid: vi.fn() }));
const run = vi.hoisted(() => ({ layEnhancement: vi.fn(async () => ({})) }));
vi.mock('../../src/store/enhanceRun.js', () => run);
vi.mock('../../src/store/campaignSliceShared.js', () => ({ persistSaveUpdate: vi.fn(async () => true) }));
const way = vi.hoisted(() => ({ changeOnItsWay: vi.fn(() => false) }));
vi.mock('../../src/store/wholeStateWrite.js', () => way);
vi.mock('../../src/lib/enhanceServer.js', () => server);
const held = vi.hoisted(() => ({ state: /** @type {any} */ ({}), hear: /** @type {any} */ (null) }));
vi.mock('../../src/store/heldStore.js', () => {
  const store = { getState: () => held.state, subscribe: (/** @type {any} */ fn) => { held.hear = fn; return () => {}; } };
  return { heldStore: () => store, whenStoreHeld: (/** @type {any} */ fn) => fn(store) };
});

import { askPrice, askWhileClosed, chooseCare, chooseFrom, continuesFrom, costOf, openOrder, pressEnhance, readKept, rememberFrom, takeUpRun, useEnhanceDesk } from '../../src/store/enhanceDesk.js';

const desk = () => useEnhanceDesk.getState();
const start = desk();
const TOWN = { name: 'Saarbrook', tier: 'town', population: 896 };
const QUOTE = { choices: { quick: 6, fine: 12, finest: 22 }, open: true };
const settled = () => vi.waitFor(() => expect(desk().prices['1'].status).not.toBe('working'));

beforeEach(() => {
  window.localStorage.clear();
  useEnhanceDesk.setState({ ...start, choice: 'fine' }, true);
  server.quoteEnhancement.mockReset().mockResolvedValue(QUOTE);
  server.listEnhancements.mockReset().mockResolvedValue([]);
  server.askRun.mockReset().mockResolvedValue({ state: 'unknown', enhancement: null });
  server.markLaid.mockReset().mockResolvedValue(undefined);
  run.layEnhancement.mockClear(); way.changeOnItsWay.mockReset().mockReturnValue(false);
  held.state = { settlement: TOWN, savedSettlements: [{ id: 1, dossier_edits: ['an edit'] }], requestNarrative: vi.fn(), setAiError: vi.fn(), activeSaveId: '1' };
});

describe('the price', () => {
  test('is asked for once for a settlement as it stands, and again when the settlement has changed', async () => {
    askPrice('1', TOWN); askPrice('1', { ...TOWN });
    await settled();
    askPrice('1', TOWN);
    expect(server.quoteEnhancement).toHaveBeenCalledTimes(1);
    expect(costOf(desk().prices['1'], 'fine')).toBe(12);
    askPrice('1', { ...TOWN, name: 'Saarford' });
    expect(costOf(desk().prices['1'], 'fine')).toBeNull(); // the old price is not shown for the changed settlement
    await settled();
    expect(server.quoteEnhancement).toHaveBeenCalledTimes(2);
  });
  test('that did not load is said to have failed, and is asked for again only on a press', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    server.quoteEnhancement.mockRejectedValueOnce(new Error('no'));
    askPrice('1', TOWN);
    await settled();
    expect(desk().prices['1'].status).toBe('failed');
    askPrice('1', TOWN);
    expect(server.quoteEnhancement).toHaveBeenCalledTimes(1);
    askPrice('1', TOWN, { anew: true });
    await settled();
    expect(desk().prices['1'].status).toBe('ready');
  });
});

describe('the press', () => {
  test('sends the choice and the number shown; the finished one stands first in the list', async () => {
    askPrice('1', TOWN); await settled();
    server.listEnhancements.mockResolvedValueOnce([{ id: 'old', madeAt: '2026-12-12T10:00:00Z', choice: 'quick', credits: 6 }]);
    readKept('1');
    await vi.waitFor(() => expect(desk().kept['1']?.rows).toHaveLength(1));
    held.state.requestNarrative.mockImplementation(async (/** @type {any} */ _id, /** @type {any} */ asked) => {
      expect(desk().pressing).toBe(true);
      asked.onBegun();
      return { result: { thesis: 'x' }, enhancement: { id: 'new', made_at: '2026-12-26T10:00:00Z', choice: 'fine', credits: 12 }, creditsBack: 3 };
    });
    openOrder();
    await pressEnhance('1');
    expect(held.state.requestNarrative).toHaveBeenCalledWith(1, expect.objectContaining({ choice: 'fine', quotedCredits: 12 }));
    expect(desk().open).toBeNull();
    expect(desk().kept['1'].rows.map((/** @type {any} */ r) => r.id)).toEqual(['new', 'old']);
    expect(desk().finished['1']).toEqual({ choice: 'fine', madeAt: '2026-12-26T10:00:00Z', creditsBack: 3 });
  });
  test('with a price that rose: the order stays, says the new price and waits for a second press', async () => {
    askPrice('1', TOWN); await settled();
    held.state.requestNarrative.mockResolvedValue({ priceNow: 13 });
    openOrder();
    await pressEnhance('1');
    expect(desk()).toMatchObject({ open: 'order', pressing: false, risen: true });
    expect(costOf(desk().prices['1'], 'fine')).toBe(13);
    expect(held.state.requestNarrative).toHaveBeenCalledTimes(1);
    await pressEnhance('1');
    expect(held.state.requestNarrative).toHaveBeenLastCalledWith(1, expect.objectContaining({ quotedCredits: 13 }));
  });
  test('waits while a change of the settlement is on its way to the server, and says so', async () => {
    askPrice('1', TOWN); await settled();
    way.changeOnItsWay.mockReturnValue(true);
    openOrder();
    await pressEnhance('1');
    expect(held.state.requestNarrative).not.toHaveBeenCalled();
    expect(desk()).toMatchObject({ open: 'order', pressing: false, refusal: 'Your last change is still being saved. Try again in a moment.' });
  });
  test('goes on from the enhancement that was chosen, which is remembered here until the server has begun; one that has gone is let go', async () => {
    chooseFrom('1', 'e-7');
    useEnhanceDesk.setState({ from: {} });
    rememberFrom('1');
    expect(continuesFrom('1')).toBe('e-7');
    askPrice('1', TOWN); await settled();
    expect(server.quoteEnhancement).toHaveBeenLastCalledWith('1', TOWN, 'e-7');
    held.state.requestNarrative.mockResolvedValueOnce({ fromGone: true });
    openOrder();
    await pressEnhance('1');
    expect(held.state.requestNarrative).toHaveBeenLastCalledWith(1, expect.objectContaining({ continuesFrom: 'e-7' }));
    expect(desk()).toMatchObject({ open: 'order', fromGone: true, from: { 1: null } });
    await settled();
    expect(server.quoteEnhancement).toHaveBeenLastCalledWith('1', TOWN, null);
    chooseFrom('1', 'e-8'); askPrice('1', TOWN); await settled();
    held.state.requestNarrative.mockImplementationOnce(async (/** @type {any} */ _id, /** @type {any} */ asked) => { asked.onBegun(); return { result: { thesis: 'x' } }; });
    await pressEnhance('1');
    expect(continuesFrom('1')).toBeNull();
  });
  test('without a price sends nothing', async () => {
    await pressEnhance('1');
    expect(held.state.requestNarrative).not.toHaveBeenCalled();
  });
  test('whose copy was not kept leaves the page\'s own copy for the two PDFs', async () => {
    askPrice('1', TOWN); await settled();
    held.state.requestNarrative.mockResolvedValue({ result: { thesis: 'x' }, kept: false });
    await pressEnhance('1');
    expect(desk().loose['1'].copy).toMatchObject({ name: 'Saarbrook', tier: 'town', dossier_edits: ['an edit'], narration: { aiSettlement: { thesis: 'x' } } });
    expect(desk().kept['1']).toBeUndefined();
  });
});

describe('a run whose reader was not there', () => {
  const ROW = { id: 'e9', madeAt: '2026-12-26T10:00:00Z', choice: 'fine', credits: 12, laid: false };
  const NARRATION = { aiSettlement: { thesis: 'x' }, enhancement: { id: 'e9' } };
  test('is laid at the next look, once; one that was laid already never again', async () => {
    server.readEnhancementCopy.mockResolvedValue({ narration: NARRATION });
    server.listEnhancements.mockResolvedValue([ROW]);
    readKept('1');
    await vi.waitFor(() => expect(run.layEnhancement).toHaveBeenCalledTimes(1));
    expect(run.layEnhancement.mock.calls[0].slice(2)).toEqual(['1', { result: NARRATION.aiSettlement, enhancement: NARRATION.enhancement, madeAt: ROW.madeAt }]);
    await vi.waitFor(() => expect(desk().finished['1']).toMatchObject({ choice: 'fine', madeAt: ROW.madeAt }));
    server.listEnhancements.mockResolvedValue([{ ...ROW, laid: true }]);
    readKept('1', { anew: true });
    await vi.waitFor(() => expect(desk().kept['1'].rows[0].laid).toBe(true));
    // this very text stands on the row: only its mark was lost
    held.state.savedSettlements[0].aiData = { enhancement: { id: 'e9', made_at: ROW.madeAt } };
    server.listEnhancements.mockResolvedValue([ROW]);
    readKept('1', { anew: true });
    await vi.waitFor(() => expect(server.markLaid).toHaveBeenCalledWith('e9'));
    expect(run.layEnhancement).toHaveBeenCalledTimes(1);
  });
  test('whose connection broke goes on, is asked after, and its credits that came back are said once', async () => {
    askPrice('1', TOWN); await settled();
    held.state.requestNarrative.mockImplementation(async (/** @type {any} */ _id, /** @type {any} */ asked) => { asked.onBegun(); return { away: true }; });
    server.askRun.mockResolvedValue({ state: 'given_back', enhancement: null });
    await pressEnhance('1');
    await vi.waitFor(() => expect(held.state.setAiError).toHaveBeenCalledWith('The enhancement was not finished. Your credits are back.'));
    expect(desk().away['1']).toBe(false);
    await takeUpRun('1');
    expect(held.state.setAiError).toHaveBeenCalledTimes(1);
  });
});

test('while credits are closed the maker\'s own tab asks once whether they are open to this account; open, it asks nothing', async () => {
  askWhileClosed('1', TOWN);
  expect(server.quoteEnhancement).not.toHaveBeenCalled();
  vi.stubEnv('VITE_CREDITS_OPEN', 'false');
  askWhileClosed('1', TOWN); askWhileClosed('1', TOWN);
  await settled();
  expect(server.quoteEnhancement).toHaveBeenCalledTimes(1);
  expect(desk().openToMe).toBe(true);
  vi.unstubAllEnvs();
});

test('the choice is remembered in this browser, and one that does not exist is not taken', () => {
  chooseCare('finest');
  expect(window.localStorage.getItem('sf:enhance:choice')).toBe('finest');
  chooseCare('cheapest');
  expect(desk().choice).toBe('finest');
});

test('another account finds an empty desk', async () => {
  askPrice('1', TOWN); await settled();
  held.hear({ auth: { user: { id: 'b' } } }, { auth: { user: { id: 'a' } } });
  expect(desk().prices).toEqual({});
});
