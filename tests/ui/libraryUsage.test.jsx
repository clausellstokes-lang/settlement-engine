/** @vitest-environment jsdom */
/**
 * libraryUsage.test.jsx: WHAT IS PRESSED IN THE LIBRARY IS COUNTED (the owner, 2026-12-24: "with all of these new buttons and pages
 * and interfaces ... please make sure to update the telemetry as well"). The Library is a tool of the usage totals
 * (lib/usageCodes.js), over the real page and the real store, with only what is sent held here.
 *
 * Held: each press sends its one act, once; a visit still tells of the settlement opened again, once; a deletion still ends in the
 * event of a deletion, one for each settlement, for one and for several; and nothing sent holds a name, a number, an ID or a word
 * that was typed.
 */
import React, { act } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const M = vi.hoisted(() => ({ rows: [], sent: [], phone: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => M.phone, getIsMobile: () => M.phone }));
vi.mock('../../src/lib/saves.js', async (importOriginal) => ({ ...(await importOriginal()), saves: new Proxy({}, {
  get: (_t, name) => () => Promise.resolve(name === 'list' ? M.rows : null),
}) }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: (event, props) => { M.sent.push([event, props]); }, Funnel: { track: () => {} },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
vi.mock('../../src/components/SettlementDetail', () => ({ default: ({ detail }) => <h1>{`dossier of ${detail.name}`}</h1> }));

import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import SettlementsPanel from '../../src/components/SettlementsPanel.jsx';

beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
beforeEach(() => { M.sent = []; M.phone = false; window.history.replaceState(null, '', '/settlements'); });
afterEach(cleanup);

const NAMES = ['Hearthfell', 'Ashford', 'Brindle', 'Cray', 'Dunmere', 'Elmstead'];
const town = (name, i) => ({ id: `s-${i}`, name, tier: 'town', timestamp: Date.now() - i * 1000, savedAt: Date.now() - i * 1000, accessState: 'active',
  campaignState: { phase: name === 'Cray' ? 'canon' : 'draft' },
  settlement: { name, tier: 'town', config: {}, npcs: [], factions: [], neighbourNetwork: [], economicState: { prosperity: 'Comfortable' } } });
const settle = () => act(async () => { await new Promise((r) => { setTimeout(r, 20); }); });

/** The Library of a Cartographer: six settlements, one of them canon, and a campaign with none. */
async function library() {
  M.rows = NAMES.map(town);
  const addToCampaign = vi.fn();
  useStore.setState((s) => ({ auth: { ...s.auth, user: { id: 'me' }, tier: 'premium', loading: false },
    campaigns: [{ id: 'c1', name: 'The Reach', accessState: 'active', settlementIds: [], collapsed: false, createdAt: '2026-12-01T00:00:00Z' }], addToCampaign,
    savedSettlements: [], savedSettlementsLoaded: false, savedSettlementsOwnerId: 'me' }));
  render(<SettlementsPanel onNavigate={() => {}} />);
  await settle();
  expect(screen.getAllByTestId('settlement-card'), 'anchor: the shelf stands').toHaveLength(6);
  return { addToCampaign };
}
/** What was sent of the Library's own acts, in order, and of the other two events. */
const acts = () => M.sent.filter(([e, p]) => e === 'TOOL_USED' && p.tool === 'library').map(([, p]) => p.act);
const events = (name) => M.sent.filter(([e]) => e === name);
// the name and the button beside it are both spoken "Visit" and the name (docs/BRAND_AND_STYLE.md, 16): the name stands first
const line = (name) => screen.getAllByRole('button', { name: `Visit ${name}` })[0].closest('tr');

describe('what opens a settlement', () => {
  for (const [how, code, press] of [
    ['"Visit"', 'visit', () => fireEvent.click(screen.getAllByRole('button', { name: 'Visit Hearthfell' })[1])],
    ['its name', 'picture', () => fireEvent.click(screen.getAllByRole('button', { name: 'Visit Hearthfell' })[0])],
    ['its picture', 'picture', () => fireEvent.click(line('Hearthfell').querySelector('img'))],
  ]) {
    test(`${how}: one act, and the settlement told as opened again once`, async () => {
      await library();
      press();
      await settle();
      expect(screen.getByRole('heading', { name: 'dossier of Hearthfell' })).toBeTruthy();
      expect(acts()).toEqual([code]);
      expect(events('SETTLEMENT_REOPENED').map(([, p]) => p.via)).toEqual(['library']);
    });
  }
});

describe('"Delete" and its question', () => {
  /** The answer that deletes, and the end of the deletion: its lock let go. */
  const yes = async () => {
    fireEvent.click(within(document.querySelector('.lib-under, .lib-bulk > [id]')).getByRole('button', { name: 'Delete' }));
    await settle();
    await waitFor(() => expect(useStore.getState().campaignMutationLocks || []).toEqual([]), { timeout: 10000 });
  };

  test('asked and answered no, by "Keep" and by a second press: an ask and a keep each time, and no deletion', async () => {
    await library();
    const press = () => screen.getByRole('button', { name: 'Delete Hearthfell' });
    fireEvent.click(press());
    fireEvent.click(screen.getByRole('button', { name: 'Keep' }));
    fireEvent.click(press());
    fireEvent.click(press());
    expect(acts()).toEqual(['delete', 'delete_kept', 'delete', 'delete_kept']);
    expect(events('SETTLEMENT_DELETED')).toEqual([]);
    expect(screen.getAllByTestId('settlement-card')).toHaveLength(6);
  });

  test('answered yes on a line: one ask, one deletion told, and the settlement leaves', async () => {
    await library();
    fireEvent.click(screen.getByRole('button', { name: 'Delete Hearthfell' }));
    await yes();
    expect(acts()).toEqual(['delete']);
    expect(events('SETTLEMENT_DELETED')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Visit Hearthfell' })).toBeNull();
  });

  test('for several: chosen, asked, kept, asked and answered yes: one deletion told for each', async () => {
    await library();
    fireEvent.click(screen.getByRole('button', { name: 'Select' }));
    for (const name of ['Hearthfell', 'Ashford']) fireEvent.click(screen.getByRole('checkbox', { name: `Select ${name}` }));
    const ask = () => fireEvent.click(screen.getByTestId('bulk-action-bar').querySelector('.lib-bulk__end button'));
    ask();
    fireEvent.click(screen.getByRole('button', { name: 'Keep' }));
    ask();
    await yes();
    expect(acts()).toEqual(['several', 'delete', 'delete_kept', 'delete']);
    expect(events('SETTLEMENT_DELETED')).toHaveLength(2);
    expect(screen.getAllByTestId('settlement-card')).toHaveLength(4);
  });
});

describe('what finds and gathers', () => {
  test('a search is told once, as the field is left with something in it, and never what was typed', async () => {
    await library();
    const field = screen.getByRole('searchbox', { name: 'Search' });
    fireEvent.focus(field);
    fireEvent.blur(field);
    expect(acts(), 'left empty').toEqual([]);
    for (const typed of ['a', 'as', 'ash']) fireEvent.change(field, { target: { value: typed } });
    expect(acts(), 'while it is typed').toEqual([]);
    fireEvent.blur(field);
    expect(acts()).toEqual(['search']);
    expect(JSON.stringify(events('TOOL_USED')).includes('ash')).toBe(false);
  });

  test('the sort and the choice of status: one act a press, none for the choice that stands', async () => {
    await library();
    fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: 'name' } });
    const status = within(screen.getByRole('group', { name: 'Filter by status' }));
    fireEvent.click(status.getByRole('button', { name: 'All' }));
    fireEvent.click(status.getByRole('button', { name: 'Canon' }));
    expect(screen.getAllByTestId('settlement-card')).toHaveLength(1);
    expect(acts()).toEqual(['sort', 'filter']);
  });

  test('"Select" is told as it opens and not as it folds; "Add to campaign" once, however many it moves', async () => {
    const { addToCampaign } = await library();
    const select = () => fireEvent.click(screen.getByRole('button', { name: 'Select' }));
    select(); select();
    expect(acts()).toEqual(['several']);
    select();
    for (const name of ['Hearthfell', 'Ashford', 'Brindle']) fireEvent.click(screen.getByRole('checkbox', { name: `Select ${name}` }));
    fireEvent.click(screen.getByRole('button', { name: /^Add to campaign/ }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Campaigns' })).getByRole('button', { name: 'The Reach' }));
    expect(addToCampaign).toHaveBeenCalledTimes(3);
    expect(acts()).toEqual(['several', 'several', 'move']);
  });
});

test('what is sent of the Library holds the tool and the act and nothing else: no name, no number, no ID', async () => {
  await library();
  fireEvent.click(screen.getByRole('button', { name: 'Select' }));
  fireEvent.click(screen.getByRole('checkbox', { name: 'Select Ashford' }));
  fireEvent.click(screen.getByRole('button', { name: 'Select' }));
  fireEvent.click(screen.getByRole('button', { name: 'Delete Ashford' }));
  fireEvent.click(screen.getByRole('button', { name: 'Keep' }));
  fireEvent.click(screen.getAllByRole('button', { name: 'Visit Hearthfell' })[1]);
  await settle();
  const sent = events('TOOL_USED').filter(([, p]) => p.tool === 'library').map(([, p]) => p);
  expect(sent).toEqual([{ tool: 'library', act: 'several' }, { tool: 'library', act: 'delete' }, { tool: 'library', act: 'delete_kept' }, { tool: 'library', act: 'visit' }]);
});
