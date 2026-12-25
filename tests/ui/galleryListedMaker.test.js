/**
 * galleryListedMaker.test.js: THE MAKER ON A LISTED GALLERY SETTLEMENT'S PAGE, AS THE CLIENT READS IT (GALLERY VISITOR 1, unit (53);
 * the twenty-first chair's orders of 07:34 and 08:11 UTC on 2026-12-16; the server's half: migration 220 and
 * tests/security/galleryMakerIdentity.pglite.test.js).
 *
 * What is guaranteed: the page's dossier carries a maker only from the listed read's `maker_name` (the public name of a maker
 * who opted in), by `publicIdentityOf` alone, with no picture until one may be shown; no other name of a row reaches it; the
 * party link carries none; and the maker's other listed settlements reach the page with their addresses, carrying no name.
 */
import { describe, expect, test, vi, afterEach } from 'vitest';

vi.mock('../../src/lib/supabase.js', () => ({
  supabase: { from: vi.fn(), rpc: vi.fn(),
    // this project's own storage: the one place a picture's address is built from
    storage: { from: (bucket) => ({ getPublicUrl: (p) => ({ data: { publicUrl: `https://zqproject.supabase.co/storage/v1/object/public/${bucket}/${p}` } }) }) } },
  isConfigured: true,
}));

import { supabase } from '../../src/lib/supabase.js';
import { fetchPublicDossier } from '../../src/lib/gallery.js';
import { listedMakerOf } from '../../src/lib/publicIdentity.js';

afterEach(() => vi.clearAllMocks());

const ROW = { id: '11111111-1111-1111-1111-111111111111', public_slug: 'zq-listed', name: 'Zq Town', tier: 'town', data: { name: 'Zq Town', tier: 'town' },
  published_at: '2026-01-01', view_count: 3, author_name: 'Zq Row Author' };
const OTHER = { id: '22222222-2222-2222-2222-222222222222', public_slug: 'zq-other', name: 'Zq Other', tier: 'village', published_at: '2026-01-02',
  author_name: 'Zq Row Author' };

/** The listed read answered by function name. */
function serve(row, more = [OTHER]) {
  supabase.rpc.mockImplementation(async (fn) => {
    if (fn === 'get_gallery_dossier') return { data: [row], error: null };
    if (fn === 'list_gallery_from_maker') return { data: more, error: null }; // RE-AIMED (224): was list_gallery_more_by_creator
    if (fn === 'get_gallery_vote_state') return { data: [{ net_votes: 0, voted: false }], error: null };
    return { data: [], error: null };
  });
}

describe('the maker of a listed settlement, by publicIdentityOf alone', () => {
  test('a maker who opted in: the served public name, and no picture yet', async () => {
    serve({ ...ROW, maker_name: 'Zq Ashen Quill' });
    const d = await fetchPublicDossier('zq-listed');
    expect(d.maker).toEqual({ displayName: 'Zq Ashen Quill', imageUrl: '', optedIn: true });
  });

  test('a maker who has not opted in (the read serves no name): no maker, and no other name of the row anywhere', async () => {
    for (const row of [{ ...ROW, maker_name: null }, { ...ROW }, { ...ROW, maker_name: '   ' }]) {
      serve(row);
      const d = await fetchPublicDossier('zq-listed');
      expect(d.maker).toBeNull();
      expect(JSON.stringify(d)).not.toContain('Zq Row Author'); // anchored: d is the served dossier, its maker asserted null on the line above
    }
  });

  test('listedMakerOf: a name only from a non-empty string; anything else is no maker', () => {
    for (const v of [null, undefined, '', '  ', 7, {}, ['Zq']]) expect(listedMakerOf(v)).toBeNull();
    expect(listedMakerOf(' Zq Name ')).toEqual({ displayName: 'Zq Name', imageUrl: '', optedIn: true });
  });

  test('"From the maker": the other listed settlements keep their addresses and carry no name', async () => {
    serve({ ...ROW, maker_name: 'Zq Ashen Quill' });
    // they come after the settlement, on their own: a failed one keeps it from opening no more
    const d = Object.assign({}, ...await Promise.all((await fetchPublicDossier('zq-listed')).beside));
    expect(d.moreByCreator.map((t) => t.slug)).toEqual(['zq-other']);
    expect(JSON.stringify(d.moreByCreator)).not.toContain('Zq Row Author'); // anchored: the tiles are present, their slugs asserted on the line above
  });

  // (54): the picture, by its served object name alone, addressed from this project's own storage
  const KEY = '7f2c1b9e-4d3a-4c8e-9b1a-0e5d6f7a8b9c';
  test('(54) a served picture\'s object name: its address is this project\'s own storage, under the served key', async () => {
    serve({ ...ROW, maker_name: 'Zq Ashen Quill', maker_avatar: `${KEY}/0123456789abcdef.webp` });
    const d = await fetchPublicDossier('zq-listed');
    expect(d.maker).toEqual({ displayName: 'Zq Ashen Quill', optedIn: true,
      imageUrl: `https://zqproject.supabase.co/storage/v1/object/public/avatars/${KEY}/0123456789abcdef.webp` });
  });

  test('(54) anything else the read might hand is no picture: another shape, a host, a path, a rung, or no name', async () => {
    for (const bad of ['https://evil.example/x.webp', `../${KEY}/0123456789abcdef.webp`, `${KEY}/0123456789abcdef-32.webp`,
      `${KEY}/sub/0123456789abcdef.webp`, 'zq/0123456789abcdef.webp', `${KEY}/0123456789ABCDEF.webp`, 7, null]) {
      serve({ ...ROW, maker_name: 'Zq Ashen Quill', maker_avatar: bad });
      expect((await fetchPublicDossier('zq-listed')).maker.imageUrl, String(bad)).toBe('');
    }
    serve({ ...ROW, maker_name: null, maker_avatar: `${KEY}/0123456789abcdef.webp` });
    expect((await fetchPublicDossier('zq-listed')).maker, 'no name, no maker and no picture').toBeNull();
  });
});
