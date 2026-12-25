/** @vitest-environment jsdom */
/**
 * libraryLinesLeave.test.jsx: WHAT THE LIBRARY DOES AROUND A DELETION. Held over the real panel and store: the Select bar's question
 * speaks of the choice it was asked about and goes with it; it is answered once; a deletion of several that fails says so in the
 * bar, and one settlement's under its own line; the bar counts what stands; Escape keeps; the second press of a double one opens
 * no other dossier; the keyboard's focus stays among the lines when one leaves, and the ear is told; and the way back from a dossier
 * leads to the place in the list it was opened from.
 */
import React, { act } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const M = vi.hoisted(() => ({ rows: [], batch: null }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/components/SettlementDetail', () => ({ default: ({ detail }) => <h1>{`The dossier of ${detail.name}`}</h1> }));
vi.mock('../../src/lib/saves.js', async (importOriginal) => ({ ...(await importOriginal()), saves: new Proxy({}, {
  get: (_t, name) => (...said) => (name === 'mutateBatch' ? M.batch(...said) : Promise.resolve(name === 'list' ? M.rows : null)),
}) }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import SettlementsPanel from '../../src/components/SettlementsPanel.jsx';

const NAMES = ['Ashford', 'Brindle', 'Cray', 'Dunmere', 'Eastwick', 'Farrow'];
const town = (name, i, links = []) => ({ id: `s-${name}`, name, tier: 'town', timestamp: 1800000000000 - i * 1000, accessState: 'active',
  campaignState: { phase: 'draft' }, settlement: { name, tier: 'town', config: {}, npcs: [], factions: [],
    neighbourNetwork: links.map((id) => ({ id: `s-${id}`, name: id, linkId: `l-${name}-${id}` })), economicState: { prosperity: 'Comfortable' } } });
const REACH = { id: 'c1', name: 'The Reach', accessState: 'active', settlementIds: ['s-Ashford', 's-Brindle'], collapsed: false, createdAt: '2026-12-01T00:00:00Z' };
const NOT_SAVED = 'That change was not saved. The Library is back as it was.';

beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
beforeEach(() => {
  M.batch = vi.fn(() => Promise.resolve());
  Element.prototype.scrollIntoView = vi.fn();
  window.scrollTo = vi.fn();
  window.history.replaceState(null, '', '/settlements');
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const settle = () => act(async () => { await new Promise((r) => { setTimeout(r, 20); }); });
/** Until the deletion that was answered has landed or failed, whole. */
const landed = async () => { await waitFor(() => expect(M.batch).toHaveBeenCalled()); await waitFor(() => expect(useStore.getState().campaignMutationLocks || []).toEqual([]), { timeout: 20000 }); await settle(); };
async function library(rows = NAMES.map((n, i) => town(n, i)), campaigns = []) {
  M.rows = rows;
  useStore.setState((s) => ({ auth: { ...s.auth, user: { id: 'me' }, tier: 'premium', loading: false }, campaigns,
    savedSettlements: [], savedSettlementsLoaded: false, savedSettlementsOwnerId: 'me' }));
  let page;
  await act(async () => { page = render(<SettlementsPanel onNavigate={() => {}} />); });
  await settle();
  expect(lines().length, 'anchor: the lines stand').toBe(rows.length);
  return page;
}
const lines = () => screen.queryAllByTestId('settlement-card').map((l) => within(l).getByRole('heading').textContent);
// a settlement's name and its button are both spoken "Visit" and the name: the button stands last
const press = (name, box = screen) => fireEvent.click(box.getAllByRole('button', { name }).at(-1));
const select = (...names) => { press('Select'); names.forEach(mark); };
const mark = (name) => fireEvent.click(screen.getByRole('checkbox', { name: `Select ${name}` }));
const bar = () => within(screen.getByTestId('bulk-action-bar'));
const barPress = () => bar().getAllByRole('button', { name: 'Delete' })[0];
const question = () => screen.queryByText(/^Delete (\d|“)/)?.textContent ?? null;
const answer = () => screen.getAllByRole('button', { name: 'Delete' }).at(-1);
const focusOn = () => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent;

describe('the Select bar\'s question', () => {
  test('goes when the choice changes, and is asked anew of the new one', async () => {
    await library();
    select('Ashford');
    fireEvent.click(barPress());
    expect(question()).toBe('Delete 1 settlement?');
    mark('Brindle');
    expect(question(), 'one more marked').toBeNull();
    fireEvent.click(barPress());
    expect(question()).toBe('Delete 2 settlements?');
    mark('Ashford');
    mark('Brindle');
    expect(question(), 'none left').toBeNull();
    expect(bar().getAllByRole('button', { name: 'Delete' })).toHaveLength(1);
    expect(barPress().getAttribute('aria-expanded')).toBe('false');
  });

  test('goes when "Select" is pressed off, and does not wait there for the next choice', async () => {
    await library();
    select('Ashford');
    fireEvent.click(barPress());
    press('Select');
    press('Select');
    expect(question()).toBeNull();
    mark('Brindle');
    expect(question()).toBeNull();
    expect(M.batch).toHaveBeenCalledTimes(0);
  });

  test('is answered once: it folds at the press, and a second press finds nothing to press', async () => {
    let land;
    M.batch = vi.fn(() => new Promise((done) => { land = done; }));
    await library();
    select('Ashford', 'Brindle');
    fireEvent.click(barPress());
    const yes = answer();
    fireEvent.click(yes);
    fireEvent.click(yes);
    await waitFor(() => expect(M.batch).toHaveBeenCalled());
    await settle();
    expect(question()).toBeNull();
    expect(barPress().disabled, 'nothing is chosen while the two are on their way out').toBe(true);
    await act(async () => { land(); });
    await landed();
    expect(M.batch).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(lines()).toEqual(NAMES.slice(2));
    expect(screen.getByText('2 settlements deleted.').getAttribute('aria-live')).toBe('polite');
  });

  test('a deletion that fails says so in the bar and under no line; the choice is kept; "Done" takes the words with it', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    M.batch = vi.fn(() => Promise.reject(new Error('offline')));
    await library();
    select('Eastwick', 'Farrow');
    fireEvent.click(barPress());
    fireEvent.click(answer());
    await landed();
    expect(screen.getAllByRole('alert').map((a) => a.textContent)).toEqual([NOT_SAVED]);
    expect(bar().getByRole('alert').textContent).toBe(NOT_SAVED);
    expect(bar().getByText('2 selected')).toBeTruthy();
    expect(lines()).toEqual(NAMES);
    expect(screen.queryByText(/deleted\./), 'nothing was deleted, so nothing says so').toBeNull();
    press('Done');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  test('the bar counts what stands: one of two chosen, deleted by its own line, is chosen no more', async () => {
    await library();
    select('Ashford', 'Brindle');
    press('Delete Ashford');
    fireEvent.click(answer());
    await landed();
    expect(bar().getByText('1 selected')).toBeTruthy();
    fireEvent.click(barPress());
    expect(question()).toBe('Delete 1 settlement?');
    fireEvent.click(answer());
    await landed();
    expect(M.batch.mock.calls.at(-1)[0].deletes).toEqual(['s-Brindle']);
  });
});

test('one settlement\'s deletion that fails is told under its own line, not under a neighbour\'s that was linked to it', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  M.batch = vi.fn(() => Promise.reject(new Error('offline')));
  await library([town('Ashford', 0, ['Cray']), town('Brindle', 1), town('Cray', 2, ['Ashford'])]);
  press('Delete Cray');
  fireEvent.click(answer());
  await landed();
  expect(M.batch.mock.calls[0][0].updates.map((u) => u.name), 'anchor: the neighbour was to change with it').toEqual(['Ashford']);
  const alert = screen.getByRole('alert');
  expect(alert.textContent).toBe(NOT_SAVED);
  expect(within(alert.closest('tr').previousElementSibling).getByRole('heading').textContent).toBe('Cray');
});

describe('Escape keeps', () => {
  const asks = [
    ['on a line', [], () => screen.getByRole('button', { name: 'Delete Cray' })],
    ['in the Select bar', [], () => { select('Cray'); return barPress(); }],
    ['at a campaign\'s head', [REACH], () => screen.getByRole('button', { name: 'Delete The Reach' })],
  ];
  for (const [where, campaigns, opener] of asks) {
    test(`${where}: on the press that asked and inside the question, the focus on that press; elsewhere it is not its own`, async () => {
      await library(undefined, campaigns);
      const from = opener();
      for (const at of [() => from, answer, () => screen.getByRole('button', { name: 'Keep' })]) {
        fireEvent.click(from);
        expect(question()).toBeTruthy();
        fireEvent.keyDown(screen.getAllByRole('button', { name: 'Visit Ashford' })[0], { key: 'Escape' });
        expect(question()).toBeTruthy();
        at().focus();
        fireEvent.keyDown(at(), { key: 'Escape' });
        expect(question()).toBeNull();
        expect(document.activeElement).toBe(from);
      }
      expect(M.batch).toHaveBeenCalledTimes(0);
    });
  }
});

describe('when a line leaves', () => {
  const drop = async (name) => { press(`Delete ${name}`); const yes = answer(); yes.focus(); fireEvent.click(yes); await landed(); };
  test('the focus goes to the name in the next line, then the one before, then the page\'s title; and it is said', async () => {
    await library(NAMES.slice(0, 3).map((n, i) => town(n, i)));
    const status = document.querySelector('p[aria-live="polite"]');
    expect(status.textContent).toBe('');
    await drop('Brindle');
    expect(focusOn()).toBe('Visit Cray');
    expect(status.textContent, 'in the line that was on the page before').toBe('Brindle deleted.');
    await drop('Cray');
    expect(focusOn()).toBe('Visit Ashford');
    await drop('Ashford');
    expect(focusOn()).toBe('Library');
    expect(document.activeElement.tagName).toBe('H1');
    expect(status.textContent).toBe('Ashford deleted.');
  });

  test('a settlement taken out of its campaign: the next line of the folder', async () => {
    await library(undefined, [REACH]);
    const out = screen.getByRole('button', { name: 'Remove from campaign: Ashford' });
    out.focus();
    fireEvent.click(out);
    await settle();
    expect(within(screen.getByRole('table', { name: 'Settlements in The Reach' })).queryByText('Ashford')).toBeNull();
    expect(focusOn()).toBe('Visit Brindle');
  });

  test('several at once: the line after the first of them', async () => {
    await library();
    select('Brindle', 'Cray');
    fireEvent.click(barPress());
    answer().focus();
    fireEvent.click(answer());
    await landed();
    expect(focusOn()).toBe('Visit Dunmere');
  });

  test('the second press of a double one, which lands on the line that moved up, opens nothing', async () => {
    await library();
    const line = () => screen.getAllByTestId('settlement-card')[1];
    for (const at of [line, () => screen.getAllByRole('button', { name: 'Visit Brindle' })[0], () => screen.getAllByRole('button', { name: 'Visit Brindle' })[1]]) {
      fireEvent.click(at(), { detail: 2 });
      expect(screen.queryByText('The dossier of Brindle')).toBeNull();
    }
    fireEvent.click(line(), { detail: 1 });
    expect(screen.getByText('The dossier of Brindle')).toBeTruthy();
  });
});

describe('the reader\'s place in the list', () => {
  const at = (y) => { Object.defineProperty(window, 'scrollY', { value: y, configurable: true }); };
  afterEach(() => at(0));

  test('Back from a dossier leads to where it was opened from, once the lines stand again; the place is spent by that', async () => {
    const page = await library();
    at(3000);
    press('Visit Cray');
    expect(window.location.pathname).toBe('/settlements/s-Cray');
    at(0);
    page.rerender(<SettlementsPanel onNavigate={() => {}} routeId="s-Cray" />);
    const drawn = [];
    window.scrollTo = vi.fn((to) => drawn.push([to?.top, lines().length]));
    window.history.back();
    await settle();
    expect(window.history.state.libraryPlace, 'anchor: the Library\'s own entry holds it').toBe(3000);
    page.rerender(<SettlementsPanel onNavigate={() => {}} />);
    await settle();
    // twice: the browser's own answer, cut to the dossier's height, may come between (here the window never moves)
    expect(drawn).toEqual([[3000, NAMES.length], [3000, NAMES.length]]);
    expect(window.history.state).toEqual({});
  });

  test('the Library entered anew stands at its top, whatever a dossier was opened from', async () => {
    const page = await library();
    at(3000);
    press('Visit Cray');
    page.rerender(<SettlementsPanel onNavigate={() => {}} routeId="s-Cray" />);
    window.scrollTo = vi.fn();
    window.history.pushState(null, '', '/settlements');
    page.rerender(<SettlementsPanel onNavigate={() => {}} />);
    await settle();
    expect(lines()).toHaveLength(NAMES.length);
    expect(window.scrollTo).toHaveBeenCalledTimes(0);
  });
});
