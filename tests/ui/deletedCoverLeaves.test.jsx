/** @vitest-environment jsdom */
/**
 * deletedCoverLeaves.test.jsx: A DELETED SETTLEMENT TAKES ITS COVER'S FILE WITH IT (MEND 1, unit (K); the twenty-fifth chair's ruling
 * of 23:57 UTC on 2026-12-21). By each of the Library's two roads (one settlement; several by "Select"), through its own delete
 * handlers: the file is removed only after the delete itself has landed, and nothing about a cover holds a delete back or undoes it.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';

const S = vi.hoisted(() => ({ log: [], db: {}, files: new Set(), refuse: {}, state: null }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: {
  from: () => ({ select: () => ({ eq: (_c, id) => ({ maybeSingle: async () => {
    S.log.push(`read ${id}`);
    if (S.refuse.read === 'hangs') return new Promise(() => {});
    if (S.refuse.read) throw new Error('down');
    return { data: S.db[id] ?? null, error: null };
  } }) }) }),
  storage: { from: () => ({ remove: async ([path]) => {
    S.log.push(`remove ${path}`);
    if (S.refuse.remove) throw new Error('down');
    S.files.delete(path); return { data: [], error: null };
  } }) },
} }));
vi.mock('../../src/lib/saves.js', () => ({ saves: { mutateBatch: vi.fn(async ({ deletes }) => {
  S.log.push(`delete ${deletes.join('+')}`);
  if (S.refuse.delete) throw new Error('not confirmed');
}) } }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), EVENTS: {} }));
vi.mock('../../src/store/index.js', () => ({ useStore: { getState: () => S.state } }));
vi.mock('../../src/store/savedSettlementsHydration.js', () => ({ captureSavedSettlementsHydration: () => ({ ownerId: 'u1' }), isCurrentSavedSettlementsHydration: () => true }));

import { createLibraryBatchPersister, createLibraryDeleteHandlers } from '../../src/components/settlements/libraryDeleteHandlers.js';

const url = (f) => `https://zq.example/storage/v1/object/public/gallery-images/u1/${f}.jpg`;
const row = (id, more = {}) => ({ id, name: `Zq ${id}`, tier: 'town', settlement: { name: `Zq ${id}` }, ...more });
const settle = () => new Promise((r) => { setTimeout(r, 10); });

// a holds a cover on its row and an older one in the copy its readers are served; b its row's alone; c stays
const A = row('a', { gallery_image_url: url('a-new'), public_slug: 'zq-a', is_public: true });
const B = row('b', { gallery_image_url: url('b') });
const C = row('c', { gallery_image_url: url('c'), public_slug: 'zq-c' });
const PLAIN = row('d');
const ALL = ['u1/a-new.jpg', 'u1/a-old.jpg', 'u1/b.jpg', 'u1/c.jpg'];

let errors;
function handlers() {
  const rows = [A, B, C, PLAIN];
  S.state = { savedSettlements: rows, removeSavedSettlement: () => ({ ok: true }), withSettlementDeletionLock: (_ids, op) => op({ mutationToken: 't' }) };
  errors = [];
  const seat = { ownerId: 'u1', detail: null, setDetail: () => {}, setPersistenceError: (e) => { if (e) errors.push(e); }, setSaves: (next) => { S.state.savedSettlements = next; return true; } };
  return createLibraryDeleteHandlers({ ...seat, saves: rows, setDeleteId: () => {}, persistBatch: createLibraryBatchPersister({ ...seat, previousSaves: rows }) });
}
const ROADS = {
  'one settlement': { go: (h) => h.deleteConfirmed('a'), ids: 'a', left: ['u1/b.jpg', 'u1/c.jpg'], known: ['u1/a-old.jpg', 'u1/b.jpg', 'u1/c.jpg'], stand: ['b', 'c', 'd'] },
  'several by "Select"': { go: (h) => h.bulkDeleteConfirmed(['a', 'b']), ids: 'a+b', left: ['u1/c.jpg'], known: ['u1/a-old.jpg', 'u1/c.jpg'], stand: ['c', 'd'] },
};
const standing = () => S.state.savedSettlements.map((s) => s.id).sort();
const files = () => [...S.files].sort();

beforeEach(() => {
  S.log = []; S.refuse = {}; S.files = new Set(ALL);
  S.db = { a: { is_public: true, gallery_image_url: url('a-new'), served: url('a-old') }, b: { gallery_image_url: url('b') }, c: { gallery_image_url: url('c') } };
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe.each(Object.keys(ROADS))('%s', (name) => {
  const road = ROADS[name];
  test('every file it held leaves, after the delete has landed; the others\' stand', async () => {
    expect(await road.go(handlers())).toEqual({ ok: true });
    await settle();
    expect(files()).toEqual(road.left);
    const landed = S.log.indexOf(`delete ${road.ids}`);
    expect(landed).toBeGreaterThan(-1);
    expect(S.log.findIndex((l) => l.startsWith('remove'))).toBeGreaterThan(landed);
  });
  test('a delete that did not land removes no file, and the settlements come back', async () => {
    S.refuse.delete = true;
    expect(await road.go(handlers())).toMatchObject({ ok: false });
    await settle();
    expect(files()).toEqual(ALL);
    expect(standing()).toEqual(['a', 'b', 'c', 'd']);
  });
  test('a removal that fails neither refuses nor undoes the delete, and says nothing', async () => {
    S.refuse.remove = true;
    expect(await road.go(handlers())).toEqual({ ok: true });
    await settle();
    expect([standing(), errors]).toEqual([road.stand, []]);
  });
  test.each([['fails', true], ['never answers', 'hangs']])('a read that %s holds nothing back: the address the Library knows leaves', async (_n, how) => {
    S.refuse.read = how;
    expect(await road.go(handlers())).toEqual({ ok: true });
    await settle();
    expect(files()).toEqual(road.known);
  });
});

test('a settlement that was never shared and has no cover is deleted with nothing asked', async () => {
  expect(await handlers().deleteConfirmed('d')).toEqual({ ok: true });
  await settle();
  expect(S.log).toEqual(['delete d']);
});
