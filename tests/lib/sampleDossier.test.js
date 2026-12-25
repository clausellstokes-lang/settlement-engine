/** @vitest-environment jsdom */
/**
 * tests/lib/sampleDossier.test.js: THE PAGE OF A SAMPLE NEVER FAILS (SAMPLE WORDS I, 2026-12-25; lib/sampleDossier.js). The server is asked first; a row is
 * taken as every row is; no row, a refusal, a call that throws or one that is not answered in time leaves the page to the sample's own record. At any
 * other address a miss stays a miss.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const held = vi.hoisted(() => ({ rpc: /** @type {(name: string) => any} */ (() => null), asked: /** @type {string[]} */ ([]) }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: { rpc: (/** @type {string} */ name) => { held.asked.push(name); return Promise.resolve().then(() => held.rpc(name)); } } }));
import { fetchPublicDossier } from '../../src/lib/gallery.js';
import { SAMPLE_WAIT_MS } from '../../src/lib/sampleDossier.js';
import { SAMPLE_NAMES } from '../../src/data/samples/names.js';

const row = { id: 'row-7', public_slug: 'cnocby', name: 'Cnocby', tier: 'village', data: { name: 'Cnocby', tier: 'village' }, gallery_share_dm: true, pressed: true, view_count: 9 };
beforeEach(() => { held.asked = []; vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

describe('at the address of a sample', () => {
  it('the server\'s row is the page', async () => {
    held.rpc = (name) => ({ data: name === 'get_gallery_dossier' ? [row] : null, error: null });
    const page = await fetchPublicDossier('cnocby', { throwOnError: true });
    expect(page).toMatchObject({ id: 'row-7', viewCount: 9 });
    expect(page).not.toHaveProperty('fromRecord');
  });

  it.each(/** @type {[string, () => any][]} */ ([
    ['no row', () => ({ data: [], error: null })],
    ['a refusal', () => ({ data: null, error: { message: 'no' } })],
    ['a call that throws', () => { throw new Error('offline'); }],
  ]))('%s: the page is drawn from the sample\'s own record', async (_, answer) => {
    held.rpc = answer;
    for (const { slug, name } of SAMPLE_NAMES) {
      const page = await fetchPublicDossier(slug, { throwOnError: true });
      expect(page).toMatchObject({ fromRecord: true, id: null, slug, name, shareDm: true, importable: false, maker: null, publishedAt: undefined });
      expect(page?.settlement.npcs.length).toBeGreaterThan(5);
      expect(page?.settlement).not.toHaveProperty('_seed');
    }
    expect(new Set(held.asked), 'no private link is asked for, and no visit counted').toEqual(new Set(['get_gallery_dossier']));
  });

  it('a server that does not answer is waited for a short while, then not', async () => {
    held.rpc = () => new Promise(() => {});
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    let page = /** @type {any} */ (null);
    void fetchPublicDossier('mossgate').then((p) => { page = p; });
    await vi.advanceTimersByTimeAsync(SAMPLE_WAIT_MS - 50);
    expect(page).toBeNull();
    await vi.advanceTimersByTimeAsync(100);
    vi.useRealTimers();
    await vi.waitFor(() => expect(page?.name).toBe('Mossgate'), { timeout: 5000 });
  });
});

it('at any other address a miss is a miss, and a read that failed says so', async () => {
  held.rpc = () => ({ data: null, error: null });
  expect(await fetchPublicDossier('0123456789ab')).toBeNull();
  held.rpc = () => ({ data: null, error: { message: 'no' } });
  await expect(fetchPublicDossier('0123456789ab', { throwOnError: true })).rejects.toThrow('no');
});
