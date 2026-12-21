/** @vitest-environment jsdom */
/**
 * tests/ui/overridesWritersKeepRowHides.test.jsx: THE FIVE OLDER WRITERS OF A SHARE'S OVERRIDES KEEP THE HIDES THE ROW HOLDS (LIFT 2,
 * unit L1f, READER 3's finding).
 *
 * Guaranteed, writer by writer (the share dialog's mode toggle and its snapshot refresh, the dialog's first export, the carry
 * across a rename, the carry across a regeneration): just before the write the row is read as it stands, and every hide it
 * holds that this write did not open is kept (a hide set on another device is not dropped); a refused read writes nothing.
 * LIMIT: the read then the write is not one step; a hide set between them can still be lost (no atomic cure is ordered).
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { produce } from 'immer';
import { cleanup, render, screen, fireEvent, waitFor, renderHook, act } from '@testing-library/react';

/** @type {any[]} */ const sent = [];
const H = vi.hoisted(() => ({ row: /** @type {any} */ (null), failRead: false, failHides: 0, hides: 0, reads: 0, onHides: /** @type {() => void} */ (() => {}), slow: 0, answered: 0, carried: /** @type {any} */ (null), publish: /** @type {any[]} */ ([]) }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (/** @type {string} */ table) => {
    /** @type {any} */ const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: null, error: null });
    b.update = (/** @type {any} */ patch) => { sent.push({ write: table, keys: Object.keys(patch).sort(), patch }); b.patch = patch; return b; };
    b.then = (/** @type {any} */ resolve) => {
      if (!b.patch) H.reads += 1;
      if (b.patch?.gallery_member_overrides) H.onHides();
      if (b.patch?.gallery_member_overrides && (H.hides += 1) === H.failHides) return resolve({ data: null, error: { message: 'refused' } });
      if (!b.patch && H.failRead) return resolve({ data: null, error: { message: 'refused' } });
      const answer = { data: [{ id: 'zq-row', gallery_member_overrides: H.row }], error: null, count: 0 };
      if (b.patch?.gallery_member_overrides && H.hides === H.slow) return setTimeout(() => { H.answered = H.slow; resolve(answer); }, 80);
      return resolve(answer);
    };
    return b;
  };
  return { isConfigured: true, supabase: { from: (/** @type {string} */ t) => builder(t), rpc: () => Promise.resolve({ data: 'zq-slug', error: null }),
    auth: { getUser: () => Promise.resolve({ data: { user: { id: 'u1' } } }), getSession: () => Promise.resolve({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } };
});
vi.mock('../../src/lib/gallery.js', async (orig) => ({
  ...(/** @type {any} */ (await orig())),
  publishSettlement: async (/** @type {string} */ id, /** @type {any} */ metadata) => { H.publish.push(metadata); return 'zq-slug'; },
}));
vi.mock('../../src/domain/display/veilRename.js', () => ({ carryVeilAcrossRename: () => H.carried }));
vi.mock('../../src/domain/display/veilRegeneration.js', () => ({ carryVeilAcrossRegeneration: () => H.carried }));

const { default: useGalleryShareControls } = await import('../../src/hooks/useGalleryShareControls.js');
const { default: ShareToGallery } = await import('../../src/components/ShareToGallery.jsx');
const { carryShareVeil, renameFactionImpl } = await import('../../src/store/settlementRenameHelpers.js');
const { carryShareVeilAfterRegen, foldRegeneratedRoster } = await import('../../src/store/settlementSliceHelpers.js');
const { saves: savesService } = await import('../../src/lib/saves.js');
const { useStore } = await import('../../src/store/index.js');
const { writeShareVeil, readShareVeil } = await import('../../src/domain/display/galleryVeil.js');
const { choose, applyButton } = await import('../helpers/shareChoice.js');

const SECRET = 'field:npc:zq-a:secret';
const OTHER = 'field:npc:zq-b:secret';
const ROW_HIDES = () => writeShareVeil({}, [{ address: SECRET, hidden: true }]);
const hidden = (/** @type {any} */ o, /** @type {string} */ a) => readShareVeil(o).deltas.some((d) => d.address === a && d.hidden === true);
const written = () => sent.filter((x) => x.write === 'settlements' && x.keys.includes('gallery_member_overrides')).map((x) => x.patch.gallery_member_overrides);
beforeEach(() => { sent.length = 0; H.row = ROW_HIDES(); H.failRead = false; H.failHides = 0; H.hides = 0; H.reads = 0; H.onHides = () => {}; H.slow = 0; H.answered = 0; H.carried = writeShareVeil({}, [{ address: OTHER, hidden: true }]); H.publish = []; });
afterEach(cleanup);

const hookOf = () => renderHook(() => useGalleryShareControls({
  saveId: 'zq-row', settlement: { id: 'zq-row', name: 'Ashby' }, shareDm: false, memberOverrides: writeShareVeil({}, []),
  setMemberOverrides: () => {}, importable: false, setImportable: () => {}, isPublic: true, watching: false,
  updateSavedSettlement: () => {}, onSaved: () => {}, setBusy: () => {}, setError: () => {}, galleryMemberOverrides: null,
}));

describe('the share dialog\'s mode toggle (handleMode)', () => {
  test('keeps the row\'s hide', async () => {
    const { result } = hookOf();
    await act(async () => { await result.current.handleMode('live'); });
    await waitFor(() => expect(written().length).toBe(1));
    expect(hidden(written()[0], SECRET)).toBe(true);
  });
  test('a refused read writes nothing', async () => {
    H.failRead = true;
    const { result } = hookOf();
    await act(async () => { await result.current.handleMode('live'); });
    await new Promise((r) => setTimeout(r, 50));
    expect(written()).toEqual([]);
  });
});

describe('the share dialog\'s snapshot refresh (handleRefreshSnapshot)', () => {
  test('keeps the row\'s hide', async () => {
    const { result } = hookOf();
    await act(async () => { await result.current.handleRefreshSnapshot(); });
    await waitFor(() => expect(written().length).toBe(1));
    expect(hidden(written()[0], SECRET)).toBe(true);
  });
  test('a refused read writes nothing', async () => {
    H.failRead = true;
    const { result } = hookOf();
    await act(async () => { await result.current.handleRefreshSnapshot(); });
    await new Promise((r) => setTimeout(r, 50));
    expect(written()).toEqual([]);
  });
});

describe('the share dialog\'s first export (ShareToGallery\'s publish)', () => {
  const SETTLEMENT = { name: 'Rivermouth', tier: 'town', population: 2400, config: { culture: 'generic' },
    institutions: [{ name: 'Parish church', category: 'Religious', priorityCategory: 'religion', desc: 'One for the parish.', tags: ['religious'] }],
    npcs: [{ id: 'n1', name: 'Aldric', role: 'Reeve', personality: { flaw: 'vain' } }] };
  const mount = () => {
    useStore.setState({ auth: { ...(useStore.getState().auth || {}), user: { id: 'u1' } }, savedSettlements: [], campaigns: [] });
    render(<ShareToGallery saveId="zq-row" campaignState={{ phase: 'canon' }} settlement={SETTLEMENT} isPublic={false} publicSlug={null}
      visibility="public" unlistedSlug={null} galleryImportable={false} galleryMemberOverrides={null} />);
  };
  test('keeps the row\'s hide', async () => {
    mount();
    choose('Public');
    fireEvent.click(applyButton('Share'));
    await waitFor(() => expect(H.publish.length).toBe(1));
    expect(hidden(H.publish[0].memberOverrides, SECRET)).toBe(true);
  });
  test('a refused read publishes nothing', async () => {
    H.failRead = true;
    mount();
    choose('Public');
    fireEvent.click(applyButton('Share'));
    await new Promise((r) => setTimeout(r, 300));
    expect(H.publish).toEqual([]);
    expect(screen.getByRole('radio', { name: 'Public' })).toBeTruthy();
  });
});

/** A small store holding one open town with a power, its people and its share overrides. @param {any} overrides */
const storeOf = (overrides) => {
  const persist = vi.fn(async () => true);
  /** @type {any} */ let state;
  const set = (/** @type {(d: any) => void} */ fn) => { state = produce(state, fn); };
  state = { phase: 'draft', activeSaveId: 'zq-row', campaigns: [], locks: {}, persistActiveSaveEdit: persist,
    settlement: { name: 'Ashby', npcs: [{ id: 'npc_1', name: 'Mara' }], powerStructure: { factions: [{ faction: 'Zq Old', name: 'Zq Old' }] } },
    savedSettlements: [{ id: 'zq-row', gallery_member_overrides: overrides }],
    updateSavedSettlement: (/** @type {string} */ id, /** @type {any} */ patch) => set((d) => { Object.assign(d.savedSettlements[0], patch); }) };
  return { get: () => state, set, persist };
};

describe('the carries across a rename and a regeneration', () => {
  /** @param {any} spy */
  const getOf = (spy) => () => ({ settlement: { name: 'Ashby' }, activeSaveId: 'zq-row', updateSavedSettlement: spy,
    savedSettlements: [{ id: 'zq-row', gallery_member_overrides: writeShareVeil({}, []) }] });
  test('the rename\'s carry keeps the row\'s hide beside the carried one', async () => {
    await carryShareVeil(getOf(vi.fn()), 'zq-row', writeShareVeil({}, []), {}, null, true);
    await waitFor(() => expect(written().length).toBe(1));
    expect(hidden(written()[0], SECRET)).toBe(true);
    expect(hidden(written()[0], OTHER)).toBe(true);
  });
  // MOVED TO THE NEW RULE (H1, the chair's order): was "a refused read writes nothing to the row" (the record sent, the row not
  // written); now neither is.
  test('the rename: a refused read sends no record and writes nothing to the row', async () => {
    H.failRead = true;
    const t = storeOf(writeShareVeil({}, []));
    const out = await renameFactionImpl(t.get, t.set, 0, 'Zq New');
    await new Promise((r) => setTimeout(r, 100));
    expect(out.changed).toBe(false);
    expect(t.persist).not.toHaveBeenCalled();
    expect(written()).toEqual([]);
  });
  test('the regeneration\'s carry keeps the row\'s hide beside the carried one', async () => {
    await carryShareVeilAfterRegen(getOf(vi.fn()), {}, {}, null, true);
    await waitFor(() => expect(written().length).toBe(1));
    expect(hidden(written()[0], SECRET)).toBe(true);
    expect(hidden(written()[0], OTHER)).toBe(true);
  });
  test('the regeneration\'s carry: a refused read writes nothing to the row', async () => {
    H.failRead = true;
    await carryShareVeilAfterRegen(getOf(vi.fn()), {}, {}, null, true);
    await new Promise((r) => setTimeout(r, 100));
    expect(written()).toEqual([]);
  });
});

describe('THE HIDE GOES FIRST (LIFT 3, unit H1): the closed set on the row before the change, and nothing moves without it', () => {
  const rename = (/** @type {any} */ t) => renameFactionImpl(t.get, t.set, 0, 'Zq New');
  const parts = () => ({ npcs: [{ id: 'npc_1', name: 'Tob' }] });
  const fold = (/** @type {any} */ t) => foldRegeneratedRoster(t.get, t.set, parts(), { preserved: [] }, true);
  const powerOf = (/** @type {any} */ t) => t.get().settlement.powerStructure.factions[0].faction;
  const personOf = (/** @type {any} */ t) => t.get().settlement.npcs[0].name;

  test('the rename: the first write lands before the record is sent; the last keeps every hide', async () => {
    const t = storeOf(writeShareVeil({}, []));
    t.persist.mockImplementation(() => { sent.push({ write: 'record', keys: [] }); return true; });
    expect((await rename(t)).changed).toBe(true);
    await waitFor(() => expect(written().length).toBe(2));
    expect(sent.map((x) => x.write)).toEqual(['settlements', 'record', 'settlements']);
    for (const w of written()) for (const a of [SECRET, OTHER]) expect(hidden(w, a)).toBe(true);
  });
  test('the rename: a refused first write refuses the rename whole', async () => {
    H.failHides = 1;
    const t = storeOf(writeShareVeil({}, []));
    const before = t.get();
    expect((await rename(t)).changed).toBe(false);
    expect(t.get()).toBe(before);
    expect(t.persist).not.toHaveBeenCalled();
  });
  test('the rename: a refused last write leaves the closed set on the row', async () => {
    H.failHides = 2;
    const t = storeOf(writeShareVeil({}, []));
    expect((await rename(t)).changed).toBe(true);
    await waitFor(() => expect(H.hides).toBe(2));
    expect(hidden(written()[0], SECRET) && hidden(written()[0], OTHER)).toBe(true);
    expect(powerOf(t)).toBe('Zq New');
  });
  test('another town opened, or the town edited, while the row is written: the rename and the regeneration are refused', async () => {
    for (const move of [(/** @type {any} */ d) => { d.activeSaveId = 'zq-other'; }, (/** @type {any} */ d) => { d.settlement.name = 'Zq Edited'; }]) {
      for (const road of [async (/** @type {any} */ t) => (await rename(t)).changed === false, async (/** @type {any} */ t) => (await fold(t)).refused === true]) {
        const t = storeOf(writeShareVeil({}, []));
        H.onHides = () => t.set(move);
        expect(await road(t)).toBe(true);
        expect([powerOf(t), personOf(t)]).toEqual(['Zq Old', 'Mara']);
        expect(t.persist).not.toHaveBeenCalled();
      }
    }
  });
  test('two renames, one after the other: the second waits for the first\'s last write, and no hide is written over', async () => {
    const t = storeOf(writeShareVeil({}, []));
    H.slow = 2; // the first rename's last write answers late
    /** @type {number[]} */ const answeredAt = [];
    H.onHides = () => { answeredAt.push(H.answered); };
    await rename(t);
    await renameFactionImpl(t.get, t.set, 0, 'Zq Newer');
    await waitFor(() => expect(written().length).toBe(4));
    expect(answeredAt).toEqual([0, 0, 2, 2]);
    expect(powerOf(t)).toBe('Zq Newer');
  });
  test('the regeneration: a refused read, then a refused first write, lands nothing', async () => {
    for (const how of ['read', 'write']) {
      H.failRead = how === 'read'; H.failHides = how === 'write' ? 1 : 0; H.hides = 0;
      const t = storeOf(writeShareVeil({}, []));
      const before = t.get();
      expect(await fold(t)).toEqual({ refused: true });
      expect(t.get()).toBe(before);
    }
  });
  test('the regeneration: a refused last write leaves the closed set, where a showing of a person who does not stay is gone', async () => {
    const shown = writeShareVeil({}, [{ address: OTHER, hidden: false }]);
    H.row = shown; H.carried = writeShareVeil({}, []); H.failHides = 2;
    const t = storeOf(shown);
    await fold(t);
    await waitFor(() => expect(H.hides).toBe(2));
    expect(readShareVeil(written()[0]).deltas).toEqual([]);
    expect(personOf(t)).toBe('Tob');
  });
  test('THE PLAIN ROAD: no share overrides, no read, no write and no wait', async () => {
    const t = storeOf(null);
    const going = fold(t);
    expect(personOf(t), 'landed at once').toBe('Tob');
    await going;
    expect((await rename(t)).changed).toBe(true);
    expect(t.persist).toHaveBeenCalledTimes(1);
    expect([H.reads, sent.length]).toEqual([0, 0]);
  });
  test('NO CLOUD: share overrides held, no read and no wait; the store keeps the carried set', async () => {
    const was = savesService.isConfigured;
    savesService.isConfigured = false;
    try {
      const t = storeOf(writeShareVeil({}, []));
      const going = fold(t);
      expect(personOf(t), 'landed at once').toBe('Tob');
      await going;
      expect((await rename(t)).changed).toBe(true);
      expect(H.reads).toBe(0);
      expect(t.get().savedSettlements[0].gallery_member_overrides).toEqual(H.carried);
    } finally { savesService.isConfigured = was; }
  });
});
