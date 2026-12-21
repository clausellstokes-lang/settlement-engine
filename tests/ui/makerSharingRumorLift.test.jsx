/** @vitest-environment jsdom */
/**
 * tests/ui/makerSharingRumorLift.test.jsx: THE LIFT ON THE SHARING PAGE (LIFT 1; N-145; the chair's ruling on Q1).
 *
 * Above a phone's width the Sharing page draws, with its other choices, a group "Rumours & News": one row a liftable rumour
 * of the maker's record, its telling over where it is heard, with the curate screen's own eye, hidden by default. An eye's
 * press writes the share's overrides alone (one row written shown); it saves nothing and presses nothing. Taking a lifted
 * rumour back writes the overrides, then saves the town, then presses, in that order. A record with no liftable rumour
 * draws no such group.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen, waitFor, within } from '@testing-library/react';

/** @type {any[]} */ const sent = [];
/** The overrides the row holds, as the last write left them (the save reads them back before it stamps). */
const held = vi.hoisted(() => ({ overrides: /** @type {any} */ (null), failSave: false }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (/** @type {string} */ table) => {
    /** @type {any} */ const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: null, error: null });
    b.update = (/** @type {any} */ patch) => {
      sent.push({ write: table, keys: Object.keys(patch).sort(), patch });
      if (patch.gallery_member_overrides) held.overrides = patch.gallery_member_overrides;
      b.saving = !!patch.data;
      return b;
    };
    b.then = (/** @type {any} */ resolve) => resolve(held.failSave && b.saving ? { data: null, error: { message: 'refused' } }
      : { data: [{ id: 'zq-row', gallery_member_overrides: held.overrides }], error: null, count: 0 });
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: (/** @type {string} */ t) => builder(t),
      rpc: (/** @type {string} */ name) => {
        if (name === 'shared_page_status') return Promise.resolve({ data: null, error: null });
        sent.push({ rpc: name }); return Promise.resolve({ data: '2026-12-21T00:00:00Z', error: null });
      },
      auth: {
        getUser: () => Promise.resolve({ data: { user: { id: 'zq-maker' } } }),
        getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      },
    },
  };
});

const { default: MakerSharing } = await import('../../src/components/gallery/MakerSharing.jsx');
const { townRumorWordsOf, rumorLiftable } = await import('../../src/domain/rumors/rumorWords.js');
const { writeShareVeil } = await import('../../src/domain/display/galleryVeil.js');

const ME = { user: { id: 'zq-maker' } };
/** @type {any} */ let town;
/** @type {Array<{ id: string, telling: string, heard: string }>} */ let rows = [];
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = JSON.parse(JSON.stringify(pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} })));
  rows = townRumorWordsOf(town).filter((w) => rumorLiftable(town, w.id)).map((w) => ({ id: w.id, telling: w.telling, heard: w.heard }));
}, 120_000);
beforeEach(() => { sent.length = 0; held.overrides = null; held.failSave = false; });
afterEach(cleanup);

/** @param {any} overrides */
const row = (overrides) => ({ id: 'zq-row', gallery_member_overrides: overrides, gallery_share_dm: false, gallery_share_narrated: false,
  gallery_title: 'Zq', gallery_summary: '', gallery_description: '', gallery_image_url: null, is_public: true, public_slug: 'zq-slug', visibility: 'public', unlisted_slug: null });
const memberOverridesSent = () => sent.filter((x) => x.write === 'settlements' && x.keys.includes('gallery_member_overrides'));

describe('the lift on the Sharing page', () => {
  test('draws a row a liftable rumour, its telling over where it is heard, hidden by default', async () => {
    render(<MakerSharing saveId="zq-row" save={row(writeShareVeil({}, []))} settlement={town} auth={ME} />);
    const group = await screen.findByRole('group', { name: 'Rumours & News' });
    expect(rows.length).toBeGreaterThan(1);
    for (const r of rows) {
      const line = /** @type {HTMLElement} */ (within(group).getByText(r.telling).parentElement);
      expect(within(line).getByText(r.heard)).toBeTruthy();
      expect(within(line).getByText('Hidden from readers, by default')).toBeTruthy();
    }
  });
  test('an eye lifts a rumour: the overrides alone are written, one row shown; nothing saved, nothing pressed', async () => {
    render(<MakerSharing saveId="zq-row" save={row(writeShareVeil({}, []))} settlement={town} auth={ME} />);
    fireEvent.click(await screen.findByRole('button', { name: `Show ${rows[0].telling}` }));
    await waitFor(() => expect(memberOverridesSent().length).toBe(1));
    expect(memberOverridesSent()[0].keys.filter((k) => k !== 'gallery_updated_at')).toEqual(['gallery_member_overrides']);
    expect(memberOverridesSent()[0].patch.gallery_member_overrides.$veil.deltas).toEqual([{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    expect(sent.some((x) => x.rpc === 'update_shared_page' || (x.write && x.keys.includes('data')))).toBe(false);
  });
  test('an eye takes a lifted rumour back: the overrides, then the save, then the press', async () => {
    const lifted = writeShareVeil({}, [{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    render(<MakerSharing saveId="zq-row" save={row(lifted)} settlement={town} auth={ME} />);
    fireEvent.click(await screen.findByRole('button', { name: `Hide ${rows[0].telling}` }));
    await waitFor(() => expect(sent.some((x) => x.rpc === 'update_shared_page')).toBe(true), { timeout: 60_000 });
    const order = sent.filter((x) => x.rpc === 'update_shared_page' || x.write === 'settlements').map((x) => x.rpc || (x.keys.includes('data') ? 'save' : 'overrides'));
    expect(order).toEqual(['overrides', 'save', 'update_shared_page']);
    expect(memberOverridesSent()[0].patch.gallery_member_overrides.$veil.deltas).toEqual([]);
  }, 90_000);
  test('taken back while the share is off: the overrides, then the save, whose stamp no longer carries it; nothing pressed', async () => {
    const lifted = writeShareVeil({}, [{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    held.overrides = lifted;
    const off = { ...row(lifted), is_public: false, public_slug: null, visibility: 'public', unlisted_slug: null };
    render(<MakerSharing saveId="zq-row" save={off} settlement={town} auth={ME} />);
    fireEvent.click(await screen.findByRole('button', { name: `Hide ${rows[0].telling}` }));
    await waitFor(() => expect(sent.some((x) => x.write === 'settlements' && x.keys.includes('data'))).toBe(true), { timeout: 60_000 });
    const order = sent.filter((x) => x.rpc === 'update_shared_page' || x.write === 'settlements').map((x) => x.rpc || (x.keys.includes('data') ? 'save' : 'overrides'));
    expect(order).toEqual(['overrides', 'save']);
    const stamp = sent.find((x) => x.write === 'settlements' && x.keys.includes('data')).patch.data.publicProse;
    expect(JSON.stringify(stamp?.blocks?.['town:rumors'] ?? null).includes(rows[0].telling)).toBe(false);
  }, 90_000);
  test('taken back, and the save that follows refused: the lift is written back to the row, the error line shows, nothing pressed', async () => {
    const lifted = writeShareVeil({}, [{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    held.overrides = lifted;
    held.failSave = true;
    render(<MakerSharing saveId="zq-row" save={row(lifted)} settlement={town} auth={ME} />);
    fireEvent.click(await screen.findByRole('button', { name: `Hide ${rows[0].telling}` }));
    await waitFor(() => expect(memberOverridesSent().length).toBe(2), { timeout: 60_000 });
    expect(memberOverridesSent()[1].patch.gallery_member_overrides.$veil.deltas).toEqual([{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    expect(held.overrides.$veil.deltas).toEqual([{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(sent.some((x) => x.rpc === 'update_shared_page')).toBe(false);
  }, 90_000);
  test('"Hide all secrets" On whose save is refused: the rumours it took back are written back, the error line shows, nothing pressed', async () => {
    const lifted = writeShareVeil({}, [{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    held.overrides = lifted;
    held.failSave = true;
    render(<MakerSharing saveId="zq-row" save={row(lifted)} settlement={town} auth={ME} />);
    fireEvent.click(await screen.findByRole('button', { name: 'On' }));
    await waitFor(() => expect(memberOverridesSent().length).toBe(2), { timeout: 60_000 });
    expect(memberOverridesSent()[0].patch.gallery_member_overrides.$veil.deltas).toEqual([]);
    expect(held.overrides.$veil.deltas).toEqual([{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(sent.some((x) => x.rpc === 'update_shared_page')).toBe(false);
  }, 90_000);
  test('a record with no liftable rumour draws no such group', async () => {
    render(<MakerSharing saveId="zq-row" save={row(writeShareVeil({}, []))} settlement={{ name: 'Zq Town', npcs: [] }} auth={ME} />);
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByRole('group', { name: 'Rumours & News' })).toBe(null);
  });
});
