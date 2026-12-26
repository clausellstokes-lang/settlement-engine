/** @vitest-environment jsdom */
/**
 * frozenExportReadsItsRow.test.jsx: A FROZEN SETTLEMENT CAN BE EXPORTED (MEND 2 (C), HELD).
 *
 * Pricing and the Terms promise the export of a frozen settlement; the library's read keeps nothing
 * of a frozen row in the browser, so its card's "Export PDF" had nothing to write. That press alone
 * now asks the server for the one settlement, writes the file and keeps nothing of it. The first
 * case runs the real library read: an entry as the site holds it, not one built by hand.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
// The line itself is closed for good (config/bookmarkLines.js; the owner, 2026-12-26). What stands behind it is still held here, with the line open.
vi.mock('../../src/config/bookmarkLines.js', async (orig) => ({ .../** @type {any} */ (await orig()), EXPORT_LINE_SHOWN: true }));
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const generateSettlementPDF = vi.fn(() => Promise.resolve());
vi.mock('../../src/utils/generateSettlementPDF.js', () => ({
  generateSettlementPDF: (/** @type {any[]} */ ...a) => generateSettlementPDF(...a),
  default: (/** @type {any[]} */ ...a) => generateSettlementPDF(...a),
}));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: { track: vi.fn(), paidAction: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
const gate = { open: true };
vi.mock('../../src/components/primitives/exportLaunchGate.js', async (orig) => ({ .../** @type {any} */ (await orig()), exportsOpenFor: () => gate.open }));

const server = { rows: /** @type {any[]} */ ([]), error: /** @type {any} */ (null), asks: /** @type {any[]} */ ([]), writes: 0 };
vi.mock('../../src/lib/supabase.js', () => {
  const from = (/** @type {string} */ table) => {
    const ask = { table, cols: '', eq: /** @type {any[]} */ ([]), one: false };
    const answer = () => (server.error ? { data: null, error: server.error }
      : { data: server.rows.filter((r) => ask.eq.every(([k, v]) => r[k] === v)), error: null });
    const chain = {
      select: (/** @type {string} */ c) => { ask.cols = c; server.asks.push(ask); return chain; },
      eq: (/** @type {string} */ k, /** @type {any} */ v) => { ask.eq.push([k, v]); return chain; },
      limit: () => Promise.resolve(answer()),
      order: () => Promise.resolve(answer()),
      update: () => { server.writes += 1; return chain; }, insert: () => { server.writes += 1; return chain; }, upsert: () => { server.writes += 1; return chain; },
    };
    return chain;
  };
  return { supabase: { from, rpc: () => { server.writes += 1; return Promise.resolve({ data: null, error: null }); },
    auth: { getUser: () => Promise.resolve({ data: { user: { id: 'u1' } } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), getSession: () => Promise.resolve({ data: { session: null } }) } }, isConfigured: true };
});

const { saves } = await import('../../src/lib/saves.js');
const { useStore } = await import('../../src/store/index.js');
const { SettlementCard } = await import('../../src/components/settlements/SettlementCard.jsx');

const frozenRow = (/** @type {string} */ id) => ({
  id, name: 'Quillmere', tier: 'village', data: { name: 'Quillmere', tier: 'village', npcs: [], marker: id }, config: { settType: 'village' },
  access_state: 'inactive_plan', inactive_reason: 'plan_lapsed', campaign_state: { phase: 'draft' }, updated_at: '2026-12-21T00:00:00.000Z',
});
async function mountCard() {
  const s = (await saves.list()).find((/** @type {any} */ e) => e.id === 'sb-1');
  expect(s.settlement, 'the library keeps nothing of a frozen settlement').toBeNull();
  server.asks.length = 0;
  render(<table><tbody>
    <SettlementCard s={s} allModifiers={new Map()} onView={() => {}} deleteId={null} setDeleteId={() => {}}
      deleteConfirmed={() => {}} campaigns={[]} addToCampaign={() => {}} removeFromCampaign={() => {}} regionalCounts={{}}
      onReactivate={() => {}} canReactivate reactivatingId={null} onCanonize={() => {}} nameFor={(/** @type {any} */ id) => String(id)}
      onCreateCampaign={() => {}} onNavigate={() => {}} canManageCampaigns={false} />
  </tbody></table>);
  return s;
}
beforeEach(() => {
  generateSettlementPDF.mockClear();
  Object.assign(server, { rows: [frozenRow('sb-1'), frozenRow('sb-2')], error: null, asks: [], writes: 0 });
  gate.open = true;
  useStore.setState({ getSettlementDeletionBlock: () => null, getCampaignMutationBlock: () => null, getCampaignMembershipBlock: () => null });
});
afterEach(cleanup);

describe('a frozen settlement can be exported', () => {
  test('the press asks for that one row alone, writes its own record, and keeps nothing of it', async () => {
    const s = await mountCard();
    expect(server.asks, 'nothing is asked before the press').toHaveLength(0);
    const held = JSON.stringify(useStore.getState());
    fireEvent.click(await screen.findByRole('button', { name: /Export PDF/i }));
    await waitFor(() => expect(generateSettlementPDF).toHaveBeenCalledTimes(1));
    const [settlement, options] = /** @type {any[]} */ (generateSettlementPDF.mock.calls[0]);
    expect(settlement).toMatchObject({ name: 'Quillmere', marker: 'sb-1' });
    expect(Object.keys(options).sort()).toEqual(['customTraditions', 'phase']);
    expect(server.asks).toHaveLength(1);
    expect(server.asks[0]).toMatchObject({ table: 'settlements', eq: [['id', 'sb-1']] });
    // Frozen it stays: nothing written, nothing of the blob in the entry or the store, the list still empty of it.
    expect(server.writes).toBe(0);
    expect(s.settlement).toBeNull();
    expect(JSON.stringify(useStore.getState())).toBe(held);
    expect((await saves.list()).every((/** @type {any} */ e) => e.settlement === null && e.accessState === 'inactive_plan')).toBe(true);
    expect((await saves.read('sb-1'))?.settlement).toBeNull();
  });

  test('before purchases open the card is as it is: the launch gate draws no press, and nothing is asked', async () => {
    gate.open = false;
    await mountCard();
    // anchored: the frozen card's own gold action is drawn beside where the export stands.
    expect(screen.getByRole('button', { name: 'Reactivate' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Export PDF/i })).toBeNull();
    expect(server.asks).toHaveLength(0);
  });

  for (const [why, set] of /** @type {[string, () => void][]} */ ([
    ['the server refuses', () => { server.error = { code: '42501', message: 'permission denied' }; }],
    ['the row is gone', () => { server.rows = []; }],
  ])) {
    test(`${why}: no file, and the card's own words for it`, async () => {
      await mountCard();
      set();
      fireEvent.click(await screen.findByRole('button', { name: /Export PDF/i }));
      expect(await screen.findByText('The PDF was not made. Try again.')).toBeTruthy();
      expect(generateSettlementPDF).not.toHaveBeenCalled();
    });
  }
});
