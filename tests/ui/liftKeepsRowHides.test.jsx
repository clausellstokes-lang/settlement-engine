/** @vitest-environment jsdom */
/**
 * tests/ui/liftKeepsRowHides.test.jsx: A WRITE OF THE OVERRIDES KEEPS THE HIDES THIS PAGE DID NOT OPEN (LIFT 2, unit L1e, for
 * READER 3).
 *
 * Guaranteed: before each write of the share's overrides on the lift's three paths (the Rumours tab's eye in Edit, "Hide all
 * secrets" on the Sharing page, the closing eye's Done), the row is read as it stands; a hide the row holds that this page's
 * own copy did not know is kept, and a rumour the row no longer lifts is not lifted again; the save's stamp is composed from
 * the same overrides. A refused read refuses the write.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen, waitFor, renderHook, act, within } from '@testing-library/react';

/** @type {any[]} */ const sent = [];
const H = vi.hoisted(() => ({ row: /** @type {any} */ (null), failRead: false }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (/** @type {string} */ table) => {
    /** @type {any} */ const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: null, error: null });
    b.update = (/** @type {any} */ patch) => { sent.push({ write: table, keys: Object.keys(patch).sort(), patch }); b.patch = patch; return b; };
    b.then = (/** @type {any} */ resolve) => {
      if (!b.patch && H.failRead) return resolve({ data: null, error: { message: 'refused' } });
      if (b.patch?.gallery_member_overrides) H.row = b.patch.gallery_member_overrides;
      return resolve({ data: [{ id: 'zq-row', gallery_member_overrides: H.row, is_public: true, public_slug: 'zq-slug', unlisted_slug: null }], error: null, count: 0 });
    };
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
const { default: RumorsTab } = await import('../../src/components/new/tabs/RumorsTab.jsx');
const { default: useGalleryShareControls } = await import('../../src/hooks/useGalleryShareControls.js');
const { EditKitContext, INERT_KIT } = await import('../../src/components/editKit/EditKitContext.jsx');
const { useStore } = await import('../../src/store/index.js');
const { townRumorWordsOf, rumorLiftable } = await import('../../src/domain/rumors/rumorWords.js');
const { writeShareVeil, readShareVeil } = await import('../../src/domain/display/galleryVeil.js');
const { liftedRumorIdsOf, keepRowHides } = await import('../../src/domain/display/rumorLift.js');
const { publicProseOf } = await import('../../src/domain/display/publicProse.js');

const ME = { user: { id: 'zq-maker' } };
const SECRET = 'field:npc:zq-a:secret';
/** @type {any} */ let town;
/** @type {Array<{ id: string, telling: string }>} */ let rows = [];
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = JSON.parse(JSON.stringify(pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} })));
  rows = townRumorWordsOf(town).filter((w) => rumorLiftable(town, w.id)).map((w) => ({ id: w.id, telling: w.telling }));
}, 120_000);
beforeEach(() => { sent.length = 0; H.row = null; H.failRead = false; });
afterEach(cleanup);

const lift = (/** @type {string[]} */ ids, extra = /** @type {any[]} */ ([])) => writeShareVeil({}, [...extra, ...ids.map((id) => ({ address: `card:rumor:${id}`, hidden: false }))]);
/** @param {any} overrides */
const saveRow = (overrides) => ({ id: 'zq-row', gallery_member_overrides: overrides, gallery_share_dm: false, gallery_share_narrated: false,
  gallery_title: 'Zq', gallery_summary: '', gallery_description: '', gallery_image_url: null, is_public: true, public_slug: 'zq-slug', visibility: 'public', unlisted_slug: null, settlement: town });
const overridesWritten = () => sent.filter((x) => x.write === 'settlements' && x.keys.includes('gallery_member_overrides')).map((x) => x.patch.gallery_member_overrides);
const hidden = (/** @type {any} */ o, /** @type {string} */ a) => readShareVeil(o).deltas.some((d) => d.address === a && d.hidden === true);
/** @param {any} pageCopy */
function mountTab(pageCopy) {
  useStore.setState({ savedSettlements: [saveRow(pageCopy)], campaigns: [] });
  return render(<EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}><RumorsTab settlement={town} saveId="zq-row" /></EditKitContext.Provider>);
}

/** RE-AIMED (row 695): a rumour's eye is named by its act alone, so it is found in the entry its rumour stands in. @param {string} telling @param {string} name */
const eyeBeside = async (telling, name) => within(/** @type {HTMLElement} */ ((await screen.findByText(telling)).closest('[data-testid="town-rumor"]'))).findByRole('button', { name });
describe('the Rumours tab\'s eye in Edit', () => {
  test('a lift keeps a hide the row holds that this page did not know', async () => {
    H.row = writeShareVeil({}, [{ address: SECRET, hidden: true }]);
    mountTab(writeShareVeil({}, []));
    fireEvent.click(await eyeBeside(rows[0].telling, 'Show this rumour'));
    await waitFor(() => expect(overridesWritten().length).toBe(1));
    expect(hidden(overridesWritten()[0], SECRET)).toBe(true);
    expect([...liftedRumorIdsOf(overridesWritten()[0])]).toEqual([rows[0].id]);
  });
  test('a take-back does not lift again a rumour the row no longer lifts; the stamp is composed from the same overrides', async () => {
    H.row = lift([rows[0].id]);
    mountTab(lift([rows[0].id, rows[1].id]));
    fireEvent.click(await eyeBeside(rows[0].telling, 'Hide this rumour'));
    await waitFor(() => expect(sent.some((x) => x.rpc === 'update_shared_page')).toBe(true), { timeout: 60_000 });
    expect(liftedRumorIdsOf(overridesWritten()[0]).size).toBe(0);
    const save = sent.find((x) => x.write === 'settlements' && x.keys.includes('data'));
    expect(publicProseOf(save.patch.data, 'town:rumors')).toBe(null);
  }, 90_000);
  test('the row\'s read refused: nothing is written, the error line shows', async () => {
    H.failRead = true;
    mountTab(writeShareVeil({}, []));
    fireEvent.click(await eyeBeside(rows[0].telling, 'Show this rumour'));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(sent.filter((x) => x.write === 'settlements')).toEqual([]);
  });
});

describe('"Hide all secrets" on the Sharing page', () => {
  test('On keeps a hide the row holds that this page did not know, in the save and the row', async () => {
    const other = 'field:npc:zq-b:secret';
    H.row = lift([rows[0].id], [{ address: other, hidden: true }]);
    useStore.setState({ savedSettlements: [saveRow(lift([rows[0].id]))] });
    render(<MakerSharing saveId="zq-row" save={saveRow(lift([rows[0].id]))} settlement={town} auth={ME} />);
    fireEvent.click(await screen.findByRole('button', { name: 'On' }));
    await waitFor(() => expect(sent.some((x) => x.rpc === 'update_shared_page')).toBe(true), { timeout: 60_000 });
    expect(hidden(overridesWritten()[0], other)).toBe(true);
    expect(liftedRumorIdsOf(overridesWritten()[0]).size).toBe(0);
  }, 90_000);
});

describe('the closing eye\'s Done', () => {
  test('Done keeps a hide the row holds that this page did not know', async () => {
    H.row = lift([rows[0].id], [{ address: SECRET, hidden: true }]);
    const { result } = renderHook(() => useGalleryShareControls({
      saveId: 'zq-row', settlement: town, shareDm: false, memberOverrides: lift([rows[0].id]),
      setMemberOverrides: () => {}, importable: false, setImportable: () => {}, isPublic: true, watching: false,
      updateSavedSettlement: () => {}, onSaved: () => {}, setBusy: () => {}, setError: () => {}, galleryMemberOverrides: null,
    }));
    await act(async () => { await result.current.handleCurateDone([]); });
    expect(hidden(overridesWritten()[0], SECRET)).toBe(true);
    expect(liftedRumorIdsOf(overridesWritten()[0]).size).toBe(0);
  }, 90_000);
});

describe('L1e2 (READER 3): the refused reads and the page\'s own opening', () => {
  test('the Sharing page: On whose row read is refused writes nothing and shows the error line', async () => {
    H.failRead = true;
    useStore.setState({ savedSettlements: [saveRow(lift([rows[0].id]))] });
    render(<MakerSharing saveId="zq-row" save={saveRow(lift([rows[0].id]))} settlement={town} auth={ME} />);
    fireEvent.click(await screen.findByRole('button', { name: 'On' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(sent.filter((x) => x.write === 'settlements')).toEqual([]);
    expect(sent.some((x) => x.rpc === 'update_shared_page')).toBe(false);
  });
  test('the closing eye: Done whose row read is refused writes nothing and says so', async () => {
    H.failRead = true;
    /** @type {any[]} */ const errors = [];
    const { result } = renderHook(() => useGalleryShareControls({
      saveId: 'zq-row', settlement: town, shareDm: false, memberOverrides: lift([rows[0].id]),
      setMemberOverrides: () => {}, importable: false, setImportable: () => {}, isPublic: true, watching: false,
      updateSavedSettlement: () => {}, onSaved: () => {}, setBusy: () => {}, setError: (/** @type {any} */ e) => { errors.push(e); }, galleryMemberOverrides: null,
    }));
    await act(async () => { await result.current.handleCurateDone([]); });
    expect(sent.filter((x) => x.write === 'settlements')).toEqual([]);
    expect(errors.filter(Boolean).length).toBe(1);
  });
  test('a hide this page itself opens stays open, though the row still holds it hidden', () => {
    const before = writeShareVeil({}, [{ address: SECRET, hidden: true }]);
    const next = writeShareVeil({}, [{ address: SECRET, hidden: false }]);
    const row = writeShareVeil({}, [{ address: SECRET, hidden: true }]);
    expect(hidden(keepRowHides(row, before, next), SECRET)).toBe(false);
    expect(hidden(keepRowHides(row, writeShareVeil({}, []), next), SECRET), 'the control: a hide this page did not know is kept').toBe(true);
  });
});
