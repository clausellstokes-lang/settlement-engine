/**
 * @vitest-environment jsdom
 *
 * tests/ui/admintrends.smoke.test.jsx - the developer page's reads and refusals.
 *
 * RE-AIMED (telemetry, 2026-12-23): the older Trends panel, its charts and its helpers are gone. What the
 * Sim Tuning panel drew with stands in AdminSimTuningParts.jsx, and what the panel read is read by the
 * developer page (admin/usage). The cases hold what they held: each read goes out with its keys and its
 * dates, and a read that was refused is shown and never drawn as an empty table.
 *
 * The page reads through supabase.functions.invoke from effects, so that call is stubbed.
 */

import { describe, test, expect, vi } from 'vitest';

// The page's data layer calls supabase.functions.invoke('admin-actions', …)
// from effects; stub it so importing the module pulls no real network wiring.
vi.mock('../../src/lib/supabase.js', () => ({
  supabase: {
    functions: { invoke: vi.fn(() => Promise.resolve({ data: { rows: [] }, error: null })) },
  },
}));

vi.mock('../../src/lib/usageCodes.js', () => ({ USAGE_CODES: { tools: {}, actions: {}, pages: {}, speeds: {} } }));

describe('the parts the Trends library lent', () => {
  test('the Sim Tuning panel has its own, each a function', async () => {
    const mod = await import('../../src/components/admin/AdminSimTuningParts.jsx');
    for (const name of ['Card', 'BarList', 'MiniTable', 'Empty', 'Select']) expect(typeof mod[name], name).toBe('function');
  });
});

import { render, screen, fireEvent, cleanup, waitFor, act, within } from '@testing-library/react';
import { supabase as mockedSupabase } from '../../src/lib/supabase.js';
import { afterEach, beforeEach } from 'vitest';

afterEach(cleanup);

const trendInvoke = () => mockedSupabase.functions.invoke;
function routeTrends(fail = {}) {
  trendInvoke().mockImplementation(async (_fn, { body }) => {
    if (fail[body.action]) return { data: { error: fail[body.action] }, error: null };
    if (fail[body.report]) return { data: { error: fail[body.report] }, error: null };
    if (body.report === 'versions') return { data: { rows: [{ version: 'aaaaaaaaaa', first_seen: '2026-12-20T06:00:00Z', visits: 12 }] }, error: null };
    // the errors' answer carries the last hour's count, which the line above the tabs reads; without it that line says it did not load
    return { data: { rows: [], alert: { over_threshold: false, distinct_signatures: 0, total_events: 0, threshold: 5 }, brokenLastHour: 0 }, error: null };
  });
}
const trendCalls = () => trendInvoke().mock.calls.map(([, { body }]) => body);

const TABS = ['What’s wrong', 'What people do', 'Forged', 'Balance', 'Suggestions', 'Money and AI', 'Server'];
async function openPage(tab) {
  const Page = (await import('../../src/components/admin/usage/UsagePage.jsx')).default;
  await act(async () => { render(<Page />); });
  if (tab) await act(async () => { fireEvent.click(screen.getByRole('button', { name: tab })); });
}

describe('the developer page: reads and refusals (what the Trends panel held)', () => {
  beforeEach(() => { trendInvoke().mockReset(); });

  test('the tabs together fire every report read with its keys and the date range', async () => {
    routeTrends();
    await openPage();
    for (const name of TABS) await act(async () => { fireEvent.click(screen.getByRole('button', { name })); });
    const usage = trendCalls().filter((b) => b.action === 'get_usage_report');
    expect(new Set(usage.map((b) => b.report))).toEqual(new Set(['headline', 'days', 'errors', 'actions', 'speed', 'tools', 'pages',
      'road', 'forged', 'returns', 'ai', 'jobs', 'versions', 'lost', 'chosen', 'combos', 'suggestions', 'picks', 'balance', 'place']));
    for (const b of usage) {
      expect(b.from, b.report).toMatch(/^\d{4}-\d{2}-\d{2}T00:00:00\.000Z$/);
      expect(b.to, b.report).toMatch(/^\d{4}-\d{2}-\d{2}T00:00:00\.000Z$/);
      expect(Object.keys(b.filter), b.report).toEqual(['account', 'device', 'version', 'staff', ...(b.report === 'combos' ? ['fields', 'way'] : [])]);
    }
    expect(trendCalls().find((b) => b.action === 'get_referral_funnel')).toEqual({
      action: 'get_referral_funnel', from: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/), to: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    });
  });

  test('a refused report read is named above the figures that lack it', async () => {
    routeTrends({ actions: 'Admin action failed' });
    await openPage();
    expect(await screen.findByText('Some reports did not load, so this list may be short. Press “Reload”.')).toBeTruthy();
  });

  test('a refused read of one of the older reports is shown in its table, not as an empty table', async () => {
    routeTrends({ get_referral_funnel: 'Admin action failed' });
    await openPage('Money and AI');
    const table = screen.getByRole('region', { name: 'Referrals' });
    expect(within(table).getByRole('alert').textContent).toBe('This report did not load. Press “Reload”.');
    // anchored: the refusal is found in this same table on the line above
    expect(table.textContent).not.toMatch(/nothing recorded/i);
  });

  test('picking a version reads the report for that version; a refusal is shown, not an empty table', async () => {
    routeTrends();
    await openPage('Forged');
    routeTrends({ forged: 'Admin action failed' });
    await act(async () => { fireEvent.change(screen.getByLabelText('Version'), { target: { value: 'aaaaaaaaaa' } }); });
    await waitFor(() => expect(trendCalls().some((b) => b.report === 'forged' && b.filter.version === 'aaaaaaaaaa')).toBe(true));
    expect((await screen.findByRole('alert')).textContent).toBe('This report did not load. Press “Reload”.');
  });
});

describe('UsagePage in the place of the analytics dashboards: tab switch and refusal', () => {
  beforeEach(() => { trendInvoke().mockReset(); });

  test('mount reads the headline; the other tabs read their own reports', async () => {
    routeTrends();
    const Page = (await import('../../src/components/admin/usage/UsagePage.jsx')).default;
    await act(async () => { render(<Page />); });
    const read = () => trendCalls().filter((c) => c.action === 'get_usage_report').map((c) => c.report);
    expect(read()).toContain('headline');
    // anchored: the line above found the open tab's report in the same list
    expect(read()).not.toContain('returns');
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'What people do' })); });
    expect(read()).toContain('returns');
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Money and AI' })); });
    expect(trendCalls()).toContainEqual({ action: 'get_analytics_dashboard', dashboard: 'engine_generations' });
  });

  test('a refused report read is shown in place of the table', async () => {
    routeTrends({ get_usage_report: 'Insufficient privileges' });
    const Page = (await import('../../src/components/admin/usage/UsagePage.jsx')).default;
    await act(async () => { render(<Page />); });
    expect((await screen.findAllByText(/this report did not load/i)).length).toBeGreaterThan(0);
    expect(screen.queryByText(/nothing recorded in this time/i)).toBeNull();
  });
});
