/** @vitest-environment jsdom */
/**
 * enhanceDesk.test.js: THE DESK OF THE ENHANCEMENT (store/enhanceDesk.js). A price is asked for once for each settlement as it stands and never
 * worked out here; one press sends the choice and the number that was shown; a price that rose is shown and asks for a second press.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';

const server = vi.hoisted(() => ({ quoteEnhancement: vi.fn(), listEnhancements: vi.fn() }));
vi.mock('../../src/lib/enhanceServer.js', () => server);
const held = vi.hoisted(() => ({ state: /** @type {any} */ ({}), hear: /** @type {any} */ (null) }));
vi.mock('../../src/store/heldStore.js', () => {
  const store = { getState: () => held.state, subscribe: (/** @type {any} */ fn) => { held.hear = fn; return () => {}; } };
  return { heldStore: () => store, whenStoreHeld: (/** @type {any} */ fn) => fn(store) };
});

import { askPrice, chooseCare, costOf, openOrder, pressEnhance, readKept, useEnhanceDesk } from '../../src/store/enhanceDesk.js';

const desk = () => useEnhanceDesk.getState();
const start = desk();
const TOWN = { name: 'Saarbrook', tier: 'town', population: 896 };
const QUOTE = { choices: { quick: 6, fine: 12, finest: 22 }, free: null };
const settled = () => vi.waitFor(() => expect(desk().prices['1'].status).not.toBe('working'));

beforeEach(() => {
  window.localStorage.clear();
  useEnhanceDesk.setState({ ...start, choice: 'fine' }, true);
  server.quoteEnhancement.mockReset().mockResolvedValue(QUOTE);
  server.listEnhancements.mockReset().mockResolvedValue([]);
  held.state = { settlement: TOWN, savedSettlements: [{ id: 1, dossier_edits: ['an edit'] }], requestNarrative: vi.fn() };
});

describe('the price', () => {
  test('is asked for once for a settlement as it stands, and again when the settlement has changed', async () => {
    askPrice('1', TOWN); askPrice('1', { ...TOWN });
    await settled();
    askPrice('1', TOWN);
    expect(server.quoteEnhancement).toHaveBeenCalledTimes(1);
    expect(costOf(desk().prices['1'], 'fine')).toEqual({ credits: 12, free: false });
    askPrice('1', { ...TOWN, name: 'Saarford' });
    expect(costOf(desk().prices['1'], 'fine').credits).toBeNull(); // the old price is not shown for the changed settlement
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
      return { result: { thesis: 'x' }, enhancement: { id: 'new', made_at: '2026-12-26T10:00:00Z', choice: 'fine', credits: 12 } };
    });
    openOrder();
    await pressEnhance('1');
    expect(held.state.requestNarrative).toHaveBeenCalledWith(1, expect.objectContaining({ choice: 'fine', quotedCredits: 12, free: false }));
    expect(desk().open).toBeNull();
    expect(desk().kept['1'].rows.map((/** @type {any} */ r) => r.id)).toEqual(['new', 'old']);
    expect(desk().finished['1']).toEqual({ choice: 'fine', madeAt: '2026-12-26T10:00:00Z' });
  });
  test('with a price that rose: the order stays, says the new price and waits for a second press', async () => {
    askPrice('1', TOWN); await settled();
    held.state.requestNarrative.mockResolvedValue({ priceNow: 13 });
    openOrder();
    await pressEnhance('1');
    expect(desk()).toMatchObject({ open: 'order', pressing: false, risen: true });
    expect(costOf(desk().prices['1'], 'fine')).toEqual({ credits: 13, free: false });
    expect(held.state.requestNarrative).toHaveBeenCalledTimes(1);
    await pressEnhance('1');
    expect(held.state.requestNarrative).toHaveBeenLastCalledWith(1, expect.objectContaining({ quotedCredits: 13 }));
  });
  test('of the free one is sent as 0 credits, and the price is let go afterwards', async () => {
    server.quoteEnhancement.mockResolvedValue({ ...QUOTE, free: 'quick' });
    askPrice('1', TOWN); await settled();
    chooseCare('quick');
    held.state.requestNarrative.mockResolvedValue({ result: { thesis: 'x' } });
    await pressEnhance('1');
    expect(held.state.requestNarrative).toHaveBeenCalledWith(1, expect.objectContaining({ choice: 'quick', quotedCredits: 0, free: true }));
    expect(desk().prices['1']).toBeUndefined();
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
