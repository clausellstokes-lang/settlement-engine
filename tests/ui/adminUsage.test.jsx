/** @vitest-environment jsdom */
/**
 * adminUsage.test.jsx - the developer page (src/components/admin/usage): each tab draws from
 * the fixture, the filter reaches the call, sorting, the tools nobody used, and the plain lines.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import FIXTURE from '../fixtures/usageReports.json';

const { invoke, store } = vi.hoisted(() => ({ invoke: vi.fn(), store: { auth: { role: 'user' }, isElevated: () => false } }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: false, supabase: { functions: { invoke } } }));
vi.mock('../../src/store/index.js', () => ({ useStore: Object.assign((pick) => pick(store), { getState: () => store }) }));
vi.mock('../../src/lib/usageCodes.js', () => ({
  USAGE_CODES: {
    tools: {
      bookmark: { name: 'The bookmark', acts: { open: 'Opened', undo: 'Undo', marks: 'Marks', refused: 'Was refused', other: 'Another line' } },
      dossier_search: { name: 'Search in a dossier', acts: { open: 'Began a search', found: 'Found' }, closedActs: ['found'] },
      editing_page: { name: 'Editing page', acts: { open: 'Opened', save: 'Saved' }, parts: { power: 'Power' } },
      realm: { name: 'The Realm', closed: true, acts: { open: 'Opened' } },
    },
    actions: { save: { name: 'Saving', reasons: { limit: 'The limit of saves was reached' } } },
    pages: { dossier_overview: 'A settlement', dossier_power: 'Power', pricing: 'Pricing' },
    speeds: { dossier_page: 'Opening a settlement' },
  },
}));

import { BALANCE_VALUES } from '../../src/lib/forgedValues.js';
import UsagePage from '../../src/components/admin/usage/UsagePage.jsx';
import AdminPanel from '../../src/components/AdminPanel.jsx';
import { neverUsed, standsOut, toCsv, weekRows, roadRows } from '../../src/components/admin/usage/usageMath.js';

const REPORTS = ['headline', 'days', 'errors', 'actions', 'speed', 'tools', 'pages', 'road', 'forged', 'returns', 'ai', 'jobs', 'versions', 'lost', 'balance', 'place'];
const bodies = () => invoke.mock.calls.map(([, { body }]) => body);
const asked = (report) => bodies().filter((b) => b.report === report);
const press = (name) => act(async () => { fireEvent.click(screen.getByRole('button', { name })); });
const openTab = (name) => act(async () => { fireEvent.click(within(screen.getByRole('group', { name: 'Parts of the page' })).getByRole('button', { name })); });
const region = (name) => screen.getByRole('region', { name });
const firstCells = (name) => within(region(name)).getAllByRole('row').slice(1).map((r) => r.firstChild.textContent);
async function open(tab) {
  await act(async () => { render(<UsagePage accounts={<p>the older panels</p>} />); });
  if (tab) await openTab(tab);
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-23T12:00:00Z') });
  invoke.mockReset();
  invoke.mockImplementation(async (_fn, { body }) => ({
    data: body.report
      ? { success: true, rows: FIXTURE[body.report].rows, before: body.compare ? FIXTURE[body.report].before ?? null : null, refreshedAt: FIXTURE.refreshedAt }
      : FIXTURE.admin[body.dashboard || body.action],
    error: null,
  }));
});
afterEach(() => { cleanup(); vi.useRealTimers(); delete window.__USAGE_FIXTURE__; });

describe('each tab draws from the fixture', () => {
  test('the figures of the fixture agree with each other', () => {
    const sum = (rows, key) => rows.reduce((n, r) => n + r[key], 0);
    const [head] = FIXTURE.headline.rows;
    for (const key of ['visits', 'forged', 'saved', 'shared', 'failures', 'errors']) expect(sum(FIXTURE.days.rows, key), key).toBe(head[key]);
    for (const [when, h] of [['rows', head], ['before', FIXTURE.headline.before[0]]]) {
      expect(sum(FIXTURE.actions[when], 'tries'), when).toBe(h.tries);
      expect(sum(FIXTURE.actions[when], 'failed'), when).toBe(h.failures);
      expect(sum(FIXTURE.errors[when], 'n'), when).toBe(h.errors);
      for (const [action, key] of [['forge', 'forged'], ['save', 'saved'], ['share', 'shared'], ['narration', 'narrated']]) {
        expect(FIXTURE.actions[when].find((r) => r.action === action).done, `${when} ${key}`).toBe(h[key]);
      }
    }
    for (const field of new Set(FIXTURE.forged.rows.map((r) => r.field))) expect(sum(FIXTURE.forged.rows.filter((r) => r.field === field), 'n'), field).toBe(head.forged);
    const stands = FIXTURE.balance.rows.filter((r) => r.field !== 'few');
    expect(new Set([...new Set(stands.map((r) => r.field))].map((field) => sum(stands.filter((r) => r.field === field), 'n'))).size).toBe(1);
    for (const r of stands) expect(BALANCE_VALUES[r.field], `${r.field} ${r.value}`).toContain(r.value);
    expect(sum(FIXTURE.pages.rows, 'ended_here')).toBe(head.visits);
    expect(sum(FIXTURE.versions.rows, 'visits')).toBe(head.visits);
    expect(FIXTURE.road.rows[0].visits).toBe(head.visits);
  });

  test('the fixture holds rows for all sixteen reports', () => {
    for (const r of REPORTS) expect(FIXTURE[r].rows.length, r).toBeGreaterThan(0);
  });

  test('Overview: the figures with their change, what stands out, a row for each day', async () => {
    await open();
    expect(screen.getByTestId('figure-People').textContent).toBe('People1,604+21% (1,322 before)');
    expect(within(region('Day by day')).getAllByRole('row')).toHaveLength(31);
    const said = within(region('What stands out')).getAllByRole('button').map((b) => b.textContent);
    expect(said.length).toBeLessThanOrEqual(6);
    expect(said[0]).toBe('Saving: 13% of tries failed or were refused, against 4.4% before.');
    expect(said).toContain('2 new errors, the most frequent: “Cannot read properties of undefined (reading \'seats\')” (38 times).');
    expect(said).toContain('Pricing: 62% of the visits that saw it ended there.');
    expect(region('Headline figures').textContent).toContain('Before the version that brought this page, most visits were not counted.');
    expect(region('Day by day').textContent).not.toContain('most visits were not counted'); // said once a tab, at its head
  });

  test('a sentence of what stands out opens its table', async () => {
    await open();
    await press(/^Pricing: 62%/);
    expect(document.activeElement).toBe(region('Pages'));
  });

  test('What’s wrong: errors, reasons with their share, speed, events lost', async () => {
    await open('What’s wrong');
    expect(screen.getByText(/2 kinds of error \(5 in all\) in the last hour. The alert goes off above 8 kinds/)).toBeTruthy();
    const reason = within(region('Reasons and kinds')).getByText('The limit of saves was reached').closest('tr');
    expect(reason.textContent).toBe('SavingThe limit of saves was reached628.5%');
    expect(within(region('Speed')).getByText('Opening a settlement').closest('tr').textContent).toContain('5.6 s');
    expect(firstCells('Events lost').slice(0, 2)).toEqual(['2026-12-23', '2026-12-22']);
  });

  // 2026-12-25: the line stands above the tabs, and one settlement that broke is enough to turn it red.
  test('the line that warns stands above every tab and turns red at one broken settlement; the table opens a row and copies its seed and settings', async () => {
    const writeText = vi.fn(async () => {});
    vi.stubGlobal('navigator', Object.assign(Object.create(window.navigator), { clipboard: { writeText } }));
    const held = FIXTURE.admin.get_client_error_dashboard;
    FIXTURE.admin.get_client_error_dashboard = { ...held, brokenLastHour: 1, broken: [{ id: 7, time: '2026-12-24T10:00:00Z', kind: 'dossier.forge.run', message: 'TypeError: Cannot read properties of undefined',
      seed: 'mbz1k2x4001a1b2c3d4e5f6g', version: 'a19da4ece1', page: '/forge', address: 'https://site.test/forge', browser: 'chrome', settings: { tier: 'town', crises: ['famine', 'indebted'] } }] };
    await open();
    const line = screen.getByText(/1 broken settlement and 2 kinds of error \(5 in all\) in the last hour. The alert goes off at one broken settlement, or above 8 kinds/);
    expect(line.getAttribute('role')).toBe('alert');
    expect(line.textContent).toMatch(/^Alert: /);
    await press('What\u2019s wrong');
    expect(document.querySelector('[data-testid="usage-tab-wrong"] section')?.id).toBe('usage-broken'); // it stands first there
    await press('Forging: in the run');
    expect(region('Broken settlements').textContent).toContain('Crises: famine, indebted');
    await press('Copy seed and settings');
    expect(writeText).toHaveBeenCalledWith('seed: mbz1k2x4001a1b2c3d4e5f6g\ntier: town\ncrises: famine indebted\nversion: a19da4ece1\nkind: dossier.forge.run');
    FIXTURE.admin.get_client_error_dashboard = held;
    vi.unstubAllGlobals();
  });

  test('a press on an error opens its stack, seeds, versions, pages and browsers, and Copy takes the stack', async () => {
    const writeText = vi.fn(async () => {});
    vi.stubGlobal('navigator', Object.assign(Object.create(window.navigator), { clipboard: { writeText } }));
    await open('What’s wrong');
    expect(screen.queryByText(/at seatRows/)).toBeNull();
    await press(/reading 'seats'/);
    const errors = region('Errors').textContent;
    for (const part of ['at seatRows', '48213377, 9120445', 'a19da4ece1', 'Settlement: Power', 'chrome, safari']) expect(errors).toContain(part);
    await press('Copy');
    expect(writeText).toHaveBeenCalledWith(FIXTURE.errors.rows[0].stack);
    expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy();
    vi.unstubAllGlobals();
  });

  test('What people do: the road’s shares, tools by name, pages, return by week', async () => {
    await open('What people do');
    expect(firstCells('From a visit to coming back')).toEqual(['Visited', 'Forged a settlement', 'Saved one', 'Shared one', 'Came back']);
    expect(within(region('From a visit to coming back')).getByText('Saved one').closest('tr').textContent).toBe('Saved one48133%18%');
    // A code without a name in the registry prints as the code.
    expect([...new Set(firstCells('Tools'))].slice(0, 3)).toEqual(['The bookmark', 'forge_form', 'Editing page']);
    expect(firstCells('Tools')).toContain('Search in a dossier');
    expect(within(region('Pages')).getByText('Settlement: A settlement').closest('tr').textContent).toContain('2 min 32 s');
    expect(firstCells('Who comes back, by week')).toEqual(['2026-12-21', '2026-12-14', '2026-12-07', '2026-11-30', '2026-11-23']);
    // anchored: the four tables above stand in this same tab
    expect(bodies().map((b) => b.action)).not.toContain('get_pulse_mutations');
  });

  test('Forged: a table for each field, the size first', async () => {
    await open('Forged');
    expect(screen.getAllByRole('table').map((t) => t.getAttribute('aria-label'))).toEqual(['Size', 'Culture', 'Crisis', 'Trade route', 'Magic', 'Regional threat', 'Population', 'Priorities', 'Prosperity', 'Terrain']);
    // A value prints under its plain name, never as its code.
    expect(firstCells('Population')).toEqual(['500 to 1,999', '100 to 499', '2,000 to 9,999', '10,000 or more', 'Under 100']);
    expect(firstCells('Trade route')).toContain('Mountain pass');
    expect(firstCells('Crisis')).toEqual(['None', 'Famine', 'Under siege', 'Disease outbreak', 'Succession void']);
  });

  test('Money and AI: the calls and the engine’s line; no purchases while they are closed', async () => {
    await open('Money and AI');
    expect(region('AI').textContent).toContain('$9.41');
    expect(screen.getByTestId('engine-generations-line').textContent).toMatch(/^Forging on the server: 63 calls today, 1,542 this month\. Failed or refused: \d+ today, \d+ this month\.$/);
    expect(region('Referrals').textContent).toContain('2026-12-14');
    expect(screen.queryByRole('region', { name: 'Purchases' })).toBeNull();
  });

  test('Server and the older panels', async () => {
    await open('Server');
    expect(firstCells('Nightly and other jobs')).toEqual(['AI prices read again', 'Messages delivered', 'Accounts due for deletion', 'Old usage records deleted (monthly)', 'Usage cohorts of the day', 'Usage totals of the day', 'Old crash reports deleted', 'Credit balances checked', 'Warnings before saved settlements are deleted']);
    await openTab('Accounts and support');
    expect(screen.getByText('the older panels')).toBeTruthy();
  });

  test('a development build reads window.__USAGE_FIXTURE__ and asks no server', async () => {
    window.__USAGE_FIXTURE__ = FIXTURE;
    await open('Money and AI');
    expect(region('AI').textContent).toContain('$9.41');
    expect(invoke).not.toHaveBeenCalled();
  });
});

describe('the filter bar', () => {
  test('a tab reads its own reports alone, and an answer in hand is not asked for again', async () => {
    await open('Forged');
    expect(asked('forged')).toHaveLength(1);
    expect(asked('jobs')).toHaveLength(0);
    await openTab('Server');
    await openTab('Forged');
    expect(asked('forged')).toHaveLength(1);
    await press('Reload');
    expect(asked('forged')).toHaveLength(2);
  });

  test('every choice reaches the call and stands while one changes tabs', async () => {
    await open('Server');
    expect(asked('jobs')[0]).toEqual({
      action: 'get_usage_report', report: 'jobs', from: '2026-11-24T00:00:00.000Z', to: '2026-12-24T00:00:00.000Z',
      filter: { account: null, device: null, version: null, staff: false }, compare: true,
    });
    for (const name of ['Wanderer', 'Founder', 'Phone', 'Include staff', 'Compare with the period before']) {
      await act(async () => { fireEvent.click(screen.getByRole('checkbox', { name })); });
    }
    await act(async () => { fireEvent.change(screen.getByLabelText(/^Version/), { target: { value: 'a19da4ece1' } }); });
    await press('7 days');
    await openTab('Forged');
    expect(asked('forged').at(-1)).toEqual({
      action: 'get_usage_report', report: 'forged', from: '2026-12-17T00:00:00.000Z', to: '2026-12-24T00:00:00.000Z',
      filter: { account: ['free', 'founder'], device: ['phone'], version: 'a19da4ece1', staff: true }, compare: false,
    });
    await act(async () => { fireEvent.change(screen.getByLabelText(/^From/), { target: { value: '2026-12-01' } }); });
    expect(asked('forged').at(-1).from).toBe('2026-12-01T00:00:00.000Z');
  });
});

describe('the tables', () => {
  test('a press on a head sorts, a second press turns it round', async () => {
    await open('What people do');
    const head = (name) => within(region('Pages')).getByRole('button', { name });
    expect(firstCells('Pages').slice(0, 2)).toEqual(['generate', 'Settlement: A settlement']);
    await act(async () => { fireEvent.click(head('Visits')); });
    expect(firstCells('Pages').slice(0, 3)).toEqual(['generate', 'home', 'Settlement: A settlement']);
    await act(async () => { fireEvent.click(head('Visits ↓')); });
    expect(firstCells('Pages')[0]).toBe('not_found');
    expect(within(region('Pages')).getByRole('columnheader', { name: /^Visits ↑/ }).getAttribute('aria-sort')).toBe('ascending');
  });

  test('"Never used" names what has no row and leaves out what is closed', async () => {
    await open('What people do');
    expect(region('Never used in this time').textContent).toContain('Everything was used.');
    invoke.mockImplementation(async (_fn, { body }) => ({ data: { success: true, before: null, rows: body.report === 'tools' ? FIXTURE.tools.rows.filter((r) => r.act !== 'marks') : [] }, error: null }));
    await press('Reload');
    expect(within(region('Never used in this time')).getAllByRole('row').slice(1).map((r) => r.textContent)).toEqual(['The bookmarkMarks']);
    expect(neverUsed([]).map((x) => `${x.tool}/${x.act}`)).toEqual(['bookmark/open', 'bookmark/undo', 'bookmark/marks', 'dossier_search/open', 'editing_page/open', 'editing_page/save']);
  });

  test('the CSV quotes what needs it and keeps a formula a text', () => {
    expect(toCsv(['a', 'b'], [['x,"y"', -2], ['=1+1', null]])).toBe('a,b\r\n"x,""y""",-2\r\n\'=1+1,');
  });

  test('return by week: a day that is not over yet stands in no share', () => {
    expect(weekRows([
      { cohort: '2026-12-14', people: 10, day1: 4, day7: 1, day30: null }, { cohort: '2026-12-20', people: 30, day1: 6, day7: null, day30: null }, { cohort: 'few', people: null, day1: null, day7: null, day30: null },
    ])).toEqual([
      { cohort: '2026-12-14', people: 40, day1: 10, day1_of: 40, day7: 1, day7_of: 10 },
      { cohort: 'Fewer than three people', people: null },
    ]);
  });

  test('coming back follows on no step, so it leaves the share of all visits alone', () => {
    const rows = roadRows([{ step: 'visit', visits: 10 }, { step: 'shared', visits: 2 }, { step: 'came_back', visits: 4 }]);
    expect(rows.map((r) => [r.step, r.goesOn, r.ofAll])).toEqual([['visit', null, null], ['shared', null, 0.2], ['came_back', null, 0.4]]);
  });

  test('a later day that is over for nobody has no column', async () => {
    await open('What people do');
    const heads = () => within(region('Who comes back, by week')).getAllByRole('columnheader').map((h) => h.textContent);
    expect(heads()).toEqual(['Week of the first visit ↓', 'People', 'After a day', 'After 7 days']);
    invoke.mockImplementation(async (_fn, { body }) => ({ data: { success: true, before: null, rows: body.report === 'returns' ? [{ cohort: '2026-10-05', people: 9, day1: 2, day7: 1, day30: 1 }] : [] }, error: null }));
    await press('Reload');
    expect(heads()).toContain('After 30 days');
  });

  test('a step of the road that was folded away leaves no share to the next one', () => {
    const rows = roadRows([{ step: 'visit', visits: 10 }, { step: 'forged', visits: 5 }, { step: 'shared', visits: 3 }, { step: 'few', visits: null }]);
    expect(rows.map((r) => [r.step, r.goesOn, r.ofAll])).toEqual([['visit', null, null], ['forged', 0.5, 0.5], ['shared', null, 0.3]]);
  });

  test('rows of fewer than three people are named so, and nothing is made of them', async () => {
    invoke.mockImplementation(async (_fn, { body }) => ({ data: { success: true, before: null, rows: {
      headline: [{ code: 'few', visits: null }], tools: [{ tool: 'few', act: null, part: null, n: null, visits: null }],
      returns: [{ cohort: 'few', people: null, day1: null, day7: null, day30: null }],
      forged: [{ field: 'few', value: 'few', n: null }, { field: 'size', value: 'town', n: 9 }],
    }[body.report] || [] }, error: null }));
    await open();
    expect(screen.getByText('Fewer than three people are behind these figures, so they are not shown.')).toBeTruthy();
    expect(screen.getByText('Nothing stands out in this time.')).toBeTruthy();
    await openTab('What people do');
    expect(firstCells('Tools')).toEqual(['Fewer than three people']);
    // the server sends such a row without a figure (262), and none is printed for it, not even nought
    const cells = (name) => within(region(name)).getAllByRole('row')[1].textContent;
    expect(cells('Tools')).toBe('Fewer than three people–––––');
    expect(cells('Who comes back, by week')).toBe('Fewer than three people–');
    expect(region('Never used in this time').textContent).toContain('What fewer than three people used under these filters stands here too.');
    await openTab('Forged');
    expect(region('Size').textContent).toContain('Answers with fewer than three people behind them are left out of these tables.');
  });

  test('nothing stands out of empty reports', () => {
    expect(standsOut({})).toEqual([]);
  });

  test('loading, empty and failed are one plain line each', async () => {
    let answer;
    invoke.mockImplementation(() => new Promise((done) => { answer = done; }));
    await open('Forged');
    expect(screen.getByText('Loading this report…')).toBeTruthy();
    await act(async () => { answer({ data: { success: true, rows: [] }, error: null }); });
    expect(screen.getByText('Nothing recorded in this time.')).toBeTruthy();
    cleanup();
    invoke.mockImplementation(async () => ({ data: { error: 'Insufficient privileges' }, error: null }));
    await open('Forged');
    // set to the new truth 2026-12-25: the line above the tabs says its own failure too
    expect(screen.getAllByRole('alert').map((n) => n.textContent)).toEqual(['The errors of the last hour did not load. Press “Reload”.', 'This report did not load. Press “Reload”.']);
  });
});

describe('the staff gate', () => {
  test('a reader without the role is refused, and no report is asked for', async () => {
    await act(async () => { render(<AdminPanel />); });
    expect(screen.getByText(/only the settlementforge team can open this page/i)).toBeTruthy();
    expect(asked('headline')).toHaveLength(0);
  });
});
