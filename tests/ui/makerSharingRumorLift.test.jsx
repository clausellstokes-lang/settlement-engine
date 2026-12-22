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
const held = vi.hoisted(() => ({ overrides: /** @type {any} */ (null), failSave: false, failOverrides: false, failPress: false }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (/** @type {string} */ table) => {
    /** @type {any} */ const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: null, error: null });
    b.update = (/** @type {any} */ patch) => {
      sent.push({ write: table, keys: Object.keys(patch).sort(), patch });
      b.patch = patch;
      return b;
    };
    b.then = (/** @type {any} */ resolve) => {
      const p = b.patch;
      if (p && ((held.failSave && p.data) || (held.failOverrides && p.gallery_member_overrides && !p.data))) {
        sent.push({ refused: p.data ? 'save' : 'overrides' });
        return resolve({ data: null, error: { message: 'refused' } });
      }
      if (p?.gallery_member_overrides) held.overrides = p.gallery_member_overrides;
      return resolve({ data: [{ id: 'zq-row', gallery_member_overrides: held.overrides }], error: null, count: 0 });
    };
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: (/** @type {string} */ t) => builder(t),
      rpc: (/** @type {string} */ name) => {
        if (name === 'shared_page_status') return Promise.resolve({ data: null, error: null });
        sent.push({ rpc: name });
        return Promise.resolve(held.failPress && name === 'update_shared_page' ? { data: null, error: { message: 'refused' } } : { data: '2026-12-21T00:00:00Z', error: null });
      },
      auth: {
        getUser: () => Promise.resolve({ data: { user: { id: 'zq-maker' } } }),
        getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      },
    },
  };
});

const { default: MakerSharing } = await import('../../src/components/gallery/MakerSharing.jsx');
const { useStore } = await import('../../src/store/index.js');
const { SHARING } = await import('../../src/copy/sharing.js');
/** The page as the app mounts it: its row read from the store, so the eye draws what was written. @param {any} row @param {any} settlement */
function mountRow(row, settlement) {
  useStore.setState({ savedSettlements: [row] });
  const Host = () => <MakerSharing saveId="zq-row" save={useStore((st) => st.savedSettlements.find((x) => x.id === 'zq-row'))} settlement={settlement} auth={ME} />;
  return render(<Host />);
}
const { townRumorWordsOf, rumorLiftable } = await import('../../src/domain/rumors/rumorWords.js');
// RE-AIMED (S, the owner's words of 2026-12-21, "So remove the rumors and news section from share"; LIFT 2): the lift's press stands on the maker's own Rumours tab in Edit; each press case mounts it there, its checks unchanged
const { default: RumorsTab } = await import('../../src/components/new/tabs/RumorsTab.jsx');
const { EditKitContext, INERT_KIT } = await import('../../src/components/editKit/EditKitContext.jsx');
/** The maker's own Rumours tab in Edit, its row read from the store. @param {any} row @param {any} settlement */
function mountTab(row, settlement) {
  // READER 2's fault (the chair's ruling): the lift reads the save's own stored record, which a saved row holds
  useStore.setState({ savedSettlements: [{ ...row, settlement }], campaigns: [] });
  return render(<EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}><RumorsTab settlement={settlement} saveId="zq-row" /></EditKitContext.Provider>);
}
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
beforeEach(() => { sent.length = 0; held.overrides = null; held.failSave = false; held.failOverrides = false; held.failPress = false; });
afterEach(cleanup);

/** @param {any} overrides */
const row = (overrides) => ({ id: 'zq-row', gallery_member_overrides: overrides, gallery_share_dm: false, gallery_share_narrated: false,
  gallery_title: 'Zq', gallery_summary: '', gallery_description: '', gallery_image_url: null, is_public: true, public_slug: 'zq-slug', visibility: 'public', unlisted_slug: null });
const memberOverridesSent = () => sent.filter((x) => x.write === 'settlements' && x.keys.includes('gallery_member_overrides'));

/** RE-AIMED (row 695): a rumour's eye is named by its act alone, so it is found in the entry its rumour stands in. @param {string} telling @param {string} name */
const eyeBeside = async (telling, name) => within(/** @type {HTMLElement} */ ((await screen.findByText(telling)).closest('[data-testid="town-rumor"]'))).findByRole('button', { name });
describe('the lift on the Sharing page', () => {
  // RE-AIMED (S, the owner's words of 2026-12-21, "So remove the rumors and news section from share"; LIFT 2): was a group "Rumours & News", one row a liftable rumour; now no such group and no rumour row on the page
  test('draws no "Rumours & News" group, no rumour row and no state words', async () => {
    render(<MakerSharing saveId="zq-row" save={row(writeShareVeil({}, []))} settlement={town} auth={ME} />);
    await new Promise((r) => setTimeout(r, 300));
    expect(screen.queryByRole('group', { name: 'Rumours & News' })).toBe(null);
    expect(rows.length).toBeGreaterThan(1);
    for (const r of rows) {
      expect(screen.queryByText(r.telling)).toBe(null);
      expect(screen.queryByText(r.heard)).toBe(null);
    }
    expect(screen.queryByText('Hidden from readers, by default')).toBe(null);
  });
  test('an eye lifts a rumour: the overrides alone are written, one row shown; nothing saved, nothing pressed', async () => {
    mountTab(row(writeShareVeil({}, [])), town);
    fireEvent.click(await eyeBeside(rows[0].telling, 'Show this rumour'));
    await waitFor(() => expect(memberOverridesSent().length).toBe(1));
    expect(memberOverridesSent()[0].keys.filter((k) => k !== 'gallery_updated_at')).toEqual(['gallery_member_overrides']);
    expect(memberOverridesSent()[0].patch.gallery_member_overrides.$veil.deltas).toEqual([{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    expect(sent.some((x) => x.rpc === 'update_shared_page' || (x.write && x.keys.includes('data')))).toBe(false);
  });
  // RE-AIMED (L1c, the chair's order of 2026-12-21: a take-back saves first): was the overrides, then the save, then the press
  test('an eye takes a lifted rumour back: the save, then the overrides, then the press', async () => {
    const lifted = writeShareVeil({}, [{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    mountTab(row(lifted), town);
    fireEvent.click(await eyeBeside(rows[0].telling, 'Hide this rumour'));
    await waitFor(() => expect(sent.some((x) => x.rpc === 'update_shared_page')).toBe(true), { timeout: 60_000 });
    const order = sent.filter((x) => x.rpc === 'update_shared_page' || x.write === 'settlements').map((x) => x.rpc || (x.keys.includes('data') ? 'save' : 'overrides'));
    expect(order).toEqual(['save', 'overrides', 'update_shared_page']);
    expect(memberOverridesSent()[0].patch.gallery_member_overrides.$veil.deltas).toEqual([]);
  }, 90_000);
  // RE-AIMED (L1c): was the overrides, then the save
  test('taken back while the share is off: the save, whose stamp no longer carries it, then the overrides; nothing pressed', async () => {
    const lifted = writeShareVeil({}, [{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    held.overrides = lifted;
    const off = { ...row(lifted), is_public: false, public_slug: null, visibility: 'public', unlisted_slug: null };
    mountTab(off, town);
    fireEvent.click(await eyeBeside(rows[0].telling, 'Hide this rumour'));
    await waitFor(() => expect(sent.some((x) => x.write === 'settlements' && x.keys.includes('data'))).toBe(true), { timeout: 60_000 });
    const order = sent.filter((x) => x.rpc === 'update_shared_page' || x.write === 'settlements').map((x) => x.rpc || (x.keys.includes('data') ? 'save' : 'overrides'));
    expect(order).toEqual(['save', 'overrides']);
    const stamp = sent.find((x) => x.write === 'settlements' && x.keys.includes('data')).patch.data.publicProse;
    expect(JSON.stringify(stamp?.blocks?.['town:rumors'] ?? null).includes(rows[0].telling)).toBe(false);
  }, 90_000);
  // RE-AIMED (L1c): was the lift written back after the overrides; now the save comes first and a refusal writes nothing
  test('L1c, the save refused: nothing is written, the eye reads shown on the page, the error line shows, nothing pressed', async () => {
    const lifted = writeShareVeil({}, [{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    held.overrides = lifted;
    held.failSave = true;
    mountTab(row(lifted), town);
    fireEvent.click(await eyeBeside(rows[0].telling, 'Hide this rumour'));
    expect(await screen.findByRole('alert', {}, { timeout: 60_000 })).toBeTruthy();
    expect(memberOverridesSent()).toEqual([]);
    expect(held.overrides).toBe(lifted);
    expect(await eyeBeside(rows[0].telling, 'Hide this rumour'), 'the eye reads shown').toBeTruthy();
    expect(sent.some((x) => x.rpc === 'update_shared_page')).toBe(false);
  }, 90_000);
  test('L1c, the overrides write refused after a good save: the stamp is clean, the eye reads shown, the error line shows, nothing pressed', async () => {
    const lifted = writeShareVeil({}, [{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    held.overrides = lifted;
    held.failOverrides = true;
    mountTab(row(lifted), town);
    fireEvent.click(await eyeBeside(rows[0].telling, 'Hide this rumour'));
    expect(await screen.findByRole('alert', {}, { timeout: 60_000 })).toBeTruthy();
    const saved = sent.find((x) => x.write === 'settlements' && x.keys.includes('data'));
    expect(JSON.stringify(saved.patch.data.publicProse?.blocks?.['town:rumors'] ?? null).includes(rows[0].telling), 'the stamp is clean').toBe(false);
    expect(held.overrides).toBe(lifted);
    expect(await eyeBeside(rows[0].telling, 'Hide this rumour'), 'the eye reads shown').toBeTruthy();
    expect(sent.some((x) => x.rpc === 'update_shared_page')).toBe(false);
  }, 90_000);
  test('L1c, the press refused: the eye reads hidden, the page says the shared page does not show the latest changes', async () => {
    const lifted = writeShareVeil({}, [{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    held.overrides = lifted;
    held.failPress = true;
    mountTab(row(lifted), town);
    fireEvent.click(await eyeBeside(rows[0].telling, 'Hide this rumour'));
    expect(await screen.findByText(SHARING.changes, {}, { timeout: 60_000 })).toBeTruthy();
    expect(await eyeBeside(rows[0].telling, 'Show this rumour'), 'the eye reads hidden').toBeTruthy();
    expect(screen.getByRole('alert').textContent).toBe(SHARING.updateFailed);
  }, 90_000);
  // RE-AIMED (R1, the chair's ruling: R follows L1c's order, the save first): was the take-back written, then the lift written
  // back (two writes of the overrides); now the refused save comes first and nothing is written
  test('"Hide all secrets" On whose save is refused: nothing is written, the rumours stay shown, the error line shows, nothing pressed', async () => {
    const lifted = writeShareVeil({}, [{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    held.overrides = lifted;
    held.failSave = true;
    render(<MakerSharing saveId="zq-row" save={row(lifted)} settlement={town} auth={ME} />);
    fireEvent.click(await screen.findByRole('button', { name: 'On' }));
    expect(await screen.findByRole('alert', {}, { timeout: 60_000 })).toBeTruthy();
    expect(memberOverridesSent()).toEqual([]);
    expect(held.overrides.$veil.deltas).toEqual([{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    expect(sent.some((x) => x.rpc === 'update_shared_page')).toBe(false);
  }, 90_000);
  // READER 2 (b): On never takes the rumours back in the overrides without the save that composes the stamp again
  test('"Hide all secrets" On with rumours shown and no record handed: nothing is written, the error line shows, nothing pressed', async () => {
    const lifted = writeShareVeil({}, [{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    held.overrides = lifted;
    render(<MakerSharing saveId="zq-row" save={row(lifted)} settlement={null} auth={ME} />);
    fireEvent.click(await screen.findByRole('button', { name: 'On' }));
    expect(await screen.findByRole('alert', {}, { timeout: 10_000 })).toBeTruthy();
    expect(sent.filter((x) => x.write === 'settlements')).toEqual([]);
    expect(held.overrides).toBe(lifted);
    expect(sent.some((x) => x.rpc === 'update_shared_page')).toBe(false);
  }, 60_000);
  test('a record with no liftable rumour draws no such group', async () => {
    render(<MakerSharing saveId="zq-row" save={row(writeShareVeil({}, []))} settlement={{ name: 'Zq Town', npcs: [] }} auth={ME} />);
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByRole('group', { name: 'Rumours & News' })).toBe(null);
  });
});
