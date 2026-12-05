/**
 * tests/lib/partyLiveRead.test.js — LIVE (2026-12-05): the party link's reads on the client.
 *
 * Guarantees: the players' page learns whether to follow the game master's saves from the read it
 * already makes (`liveUpdates`, off unless the read says `live: true`); with the switch off a party
 * link makes exactly the calls it made before (no stamp read); the stamp read asks for the stamp alone
 * and returns a string or null, never anything else; the live re-read is the party link's own read
 * (get_unlisted_dossier, then the party-link projection), and only it can tell a failure from a miss.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';

vi.mock('../../src/lib/supabase.js', () => ({
  supabase: { from: vi.fn(), rpc: vi.fn(() => Promise.resolve({ data: null, error: null })) },
  isConfigured: true,
}));

import { supabase } from '../../src/lib/supabase.js';
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';
import { fetchUnlistedDossierVersion } from '../../src/lib/galleryUnlisted.js';

afterEach(() => vi.clearAllMocks());

const SLUG = 'u'.repeat(42);
const ROW = {
  id: 'set-1', name: 'Highkeep', tier: 'city', slug: SLUG, unlisted: true, author_name: 'The Owner', is_owner: false,
  dossier: { name: 'Highkeep', tier: 'city', npcs: [{ id: 'n1', name: 'Ada Thorne', role: 'Smith' }] },
  gallery_share_dm: false, gallery_member_overrides: null,
};

function serve(unlistedRow, { failUnlisted = false } = {}) {
  supabase.rpc.mockImplementation((name) => {
    if (name === 'get_gallery_dossier') return Promise.resolve({ data: [], error: null });
    if (name === 'get_unlisted_dossier') return Promise.resolve(failUnlisted ? { data: null, error: { message: 'down' } } : { data: unlistedRow, error: null });
    if (name === 'get_unlisted_dossier_version') return Promise.resolve({ data: 'c0ffee00-0000-4000-8000-000000000001', error: null });
    return Promise.resolve({ data: null, error: null });
  });
}

describe('the party link says whether it follows the saves', () => {
  it('liveUpdates is true only when the read says live: true', async () => {
    serve({ ...ROW, live: true });
    expect((await fetchPublicDossier(SLUG)).liveUpdates).toBe(true);
    serve({ ...ROW, live: false });
    expect((await fetchPublicDossier(SLUG)).liveUpdates).toBe(false);
    serve({ ...ROW }); // an older server: no key
    expect((await fetchPublicDossier(SLUG)).liveUpdates).toBe(false);
    serve({ ...ROW, live: 'true' });
    expect((await fetchPublicDossier(SLUG)).liveUpdates).toBe(false);
  });

  it('switch off: opening a party link makes exactly the calls it made before 215, and no stamp read', async () => {
    serve({ ...ROW, live: false });
    await fetchPublicDossier(SLUG);
    expect(supabase.rpc.mock.calls).toEqual([
      ['get_gallery_dossier', { dossier_slug: SLUG }],
      ['get_unlisted_dossier', { p_slug: SLUG }],
    ]);
  });

  it('the first open and the live re-read are one read: the same calls, the same page', async () => {
    serve({ ...ROW, live: true });
    const opened = await fetchPublicDossier(SLUG);
    supabase.rpc.mockClear();
    const reread = await fetchPartyLinkDossier(SLUG, { throwOnError: true });
    expect(supabase.rpc.mock.calls).toEqual([['get_unlisted_dossier', { p_slug: SLUG }]]);
    expect(reread).toEqual(opened);
  });

  it('only the live re-read tells a failed read from a missing link; the first open reads both as a miss', async () => {
    serve(null, { failUnlisted: true });
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await fetchPublicDossier(SLUG)).toBeNull();
    await expect(fetchPartyLinkDossier(SLUG, { throwOnError: true })).rejects.toThrow();
    serve(null);
    expect(await fetchPartyLinkDossier(SLUG, { throwOnError: true })).toBeNull();
    err.mockRestore();
  });
});

describe('the stamp read carries no content', () => {
  it('asks for the stamp of one slug and returns the string', async () => {
    serve({ ...ROW, live: true });
    expect(await fetchUnlistedDossierVersion(SLUG)).toBe('c0ffee00-0000-4000-8000-000000000001');
    expect(supabase.rpc.mock.calls).toEqual([['get_unlisted_dossier_version', { p_slug: SLUG }]]);
  });

  it('anything but a non-empty string reads as null', async () => {
    for (const data of [null, '', 42, { dossier: ROW.dossier }, [ROW]]) {
      supabase.rpc.mockImplementation(() => Promise.resolve({ data, error: null }));
      expect(await fetchUnlistedDossierVersion(SLUG), JSON.stringify(data)).toBeNull();
    }
  });

  it('a failed stamp read throws (the poll backs off) and no slug asks nothing', async () => {
    supabase.rpc.mockImplementation(() => Promise.resolve({ data: null, error: { message: 'down' } }));
    await expect(fetchUnlistedDossierVersion(SLUG)).rejects.toMatchObject({ permanent: false });
    supabase.rpc.mockClear();
    expect(await fetchUnlistedDossierVersion('')).toBeNull();
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it('a server without the stamp read (before 215) throws marked permanent, so the poll stops', async () => {
    for (const error of [{ code: 'PGRST202', message: 'Could not find the function' }, { code: '42883', message: 'function does not exist' }, { status: 404, message: 'Not Found' }]) {
      supabase.rpc.mockImplementation(() => Promise.resolve({ data: null, error }));
      await expect(fetchUnlistedDossierVersion(SLUG), JSON.stringify(error)).rejects.toMatchObject({ permanent: true });
    }
  });
});
