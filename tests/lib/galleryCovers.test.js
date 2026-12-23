/**
 * galleryCovers.test.js: A COVER LEAVES WITH ITS SHARE (MEND 1, unit (I); the twenty-fifth chair's order of 23:29 UTC on
 * 2026-12-21). Through the client's own writes ("Remove" or a new cover kept, the press, "Stop sharing"): an uploaded cover's file
 * is removed only after the server has confirmed the change, only when neither the maker's row nor the copy readers are served
 * still holds its address, tried once more where it fails, and never with a word or a refusal of its own.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';

// a stand-in server: one settlement's row, the press and the end of a share as 225 and 222 write them, and the bucket
const S = vi.hoisted(() => ({ row: null, files: null, log: [], refuse: {}, fails: 0 }));
vi.mock('../../src/lib/supabase.js', () => {
  const answer = async (name, act) => { S.log.push(name); if (S.refuse[name]) return { data: null, error: { message: 'no' } }; return { data: act?.() ?? null, error: null }; };
  return { isConfigured: true, supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: () => answer('read', () => ({ is_public: S.row.is_public, unlisted_slug: S.row.unlisted_slug, gallery_image_url: S.row.gallery_image_url, served: S.row.shared_copy })) }) }),
      update: (patch) => ({ eq: () => answer('write', () => { Object.assign(S.row, patch); }) }),
    }),
    rpc: (fn) => answer(fn, () => {
      if (fn === 'update_shared_page') S.row.shared_copy = S.row.gallery_image_url;
      if (fn === 'stop_sharing_settlement') Object.assign(S.row, { is_public: false, unlisted_slug: null });
      return 'ok';
    }),
    storage: { from: () => ({ remove: async ([path]) => {
      S.log.push(`remove ${path}`);
      if (S.fails > 0) { S.fails -= 1; return { data: null, error: { message: 'busy' } }; }
      S.files.delete(path); return { data: [], error: null };
    } }) },
  } };
});

import { updateGalleryMetadata, stopSharingSettlement } from '../../src/lib/gallery.js';
import { updateSharedPage } from '../../src/lib/sharedPage.js';
import { everyRow } from '../helpers/everyRow.js';

const url = (f) => `https://zq.example/storage/v1/object/public/gallery-images/u1/${f}.jpg`;
const settle = () => new Promise((r) => { setTimeout(r, 10); });
const files = () => [...S.files].map((f) => f.replace('u1/', '').replace('.jpg', '')).sort();
const removed = () => S.log.filter((l) => l.startsWith('remove'));
const seat = (row) => { S.row = { is_public: true, unlisted_slug: null, gallery_image_url: null, shared_copy: null, ...row }; };

const beforeRow = () => { S.files = new Set(['u1/a.jpg', 'u1/b.jpg', 'u1/c.jpg']); S.log = []; S.refuse = {}; S.fails = 0; };
beforeEach(beforeRow);

describe('Remove, and a new cover in place of an old one, on a shared settlement', () => {
  test('%s: the old file stands while readers are served it, and leaves at the press', () => everyRow([['Remove', '', ['b', 'c']], ['a new cover', url('b'), ['b', 'c']]], async (_n, next, left) => {
    seat({ gallery_image_url: url('a'), shared_copy: url('a') });
    await updateGalleryMetadata('s', { imageUrl: next });
    await settle();
    expect(files(), 'the shared page still shows it').toEqual(['a', 'b', 'c']);
    await updateSharedPage('s');
    await settle();
    expect(files()).toEqual(left);
    expect(S.log.indexOf('remove u1/a.jpg')).toBeGreaterThan(S.log.indexOf('update_shared_page'));
  }, beforeRow));

  test('a cover kept and replaced before any press leaves at once; the one readers see stands', async () => {
    seat({ gallery_image_url: url('b'), shared_copy: url('a') });
    await updateGalleryMetadata('s', { imageUrl: url('c') });
    await settle();
    expect(files()).toEqual(['a', 'c']);
  });
});

test('Remove on a settlement that is not shared: the file leaves, an old copy of a share that ended notwithstanding', async () => {
  seat({ is_public: false, gallery_image_url: url('a'), shared_copy: url('a') });
  await updateGalleryMetadata('s', { imageUrl: '' });
  await settle();
  expect(files()).toEqual(['b', 'c']);
});

describe('Stop sharing', () => {
  test('from either way: the row lets its cover go, and every file it held leaves; the page is told', async () => {
    for (const way of [{ is_public: true }, { is_public: false, unlisted_slug: 'zq' }]) {
      S.files = new Set(['u1/a.jpg', 'u1/b.jpg', 'u1/c.jpg']); S.log = [];
      seat({ ...way, gallery_image_url: url('b'), shared_copy: url('a') });
      expect(await stopSharingSettlement('s')).toBe(true);
      expect(S.row.gallery_image_url).toBeNull();
      expect(files()).toEqual(['c']);
    }
  });
  test('a row that refuses (a locked settlement) keeps its cover, and the share is ended all the same', async () => {
    seat({ gallery_image_url: url('a'), shared_copy: url('a') });
    S.refuse.write = true;
    expect(await stopSharingSettlement('s')).toBe(false);
    expect([S.row.is_public, files()]).toEqual([false, ['a', 'b', 'c']]);
  });
  test('a pasted address is no file of ours: it stays on the row', async () => {
    seat({ gallery_image_url: 'https://zq.example/other.jpg' });
    expect(await stopSharingSettlement('s')).toBe(false);
    expect([S.row.gallery_image_url, removed()]).toEqual(['https://zq.example/other.jpg', []]);
  });
});

describe('never before the server has confirmed, never on a guess', () => {
  test('a write refused, a press refused, an end refused: nothing is removed, and the refusal is the write\'s own', async () => {
    seat({ gallery_image_url: url('a'), shared_copy: url('b') });
    S.refuse = { write: true, update_shared_page: true, stop_sharing_settlement: true };
    await expect(updateGalleryMetadata('s', { imageUrl: '' })).rejects.toThrow('no');
    await expect(updateSharedPage('s')).rejects.toThrow('no');
    await expect(stopSharingSettlement('s')).rejects.toThrow('no');
    await settle();
    expect(removed()).toEqual([]);
  });
  test('where the two places cannot be read, nothing is removed and the write stands', async () => {
    seat({ gallery_image_url: url('a'), shared_copy: url('a') });
    S.refuse.read = true;
    await updateGalleryMetadata('s', { imageUrl: '' });
    await updateSharedPage('s');
    await stopSharingSettlement('s');
    await settle();
    expect(S.row.is_public).toBe(false);
    expect(removed()).toEqual([]);
  });
  test('a removal that fails is tried once more, then left, with no refusal', async () => {
    for (const [fails, tries, left] of [[1, 2, ['b', 'c']], [9, 2, ['a', 'b', 'c']]]) {
      S.files = new Set(['u1/a.jpg', 'u1/b.jpg', 'u1/c.jpg']); S.log = []; S.fails = fails;
      seat({ is_public: false, gallery_image_url: url('a') });
      await updateGalleryMetadata('s', { imageUrl: '' });
      await settle();
      expect([removed().length, files()]).toEqual([tries, left]);
    }
  });
  test('a write that carries no cover asks nothing', async () => {
    seat({ gallery_image_url: url('a') });
    await updateGalleryMetadata('s', { shareNarrated: true });
    expect(S.log).toEqual(['write']);
  });
});
