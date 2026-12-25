/** @vitest-environment jsdom */
/**
 * gallerySideFacts.test.js - A SHARED SETTLEMENT OPENS, WHATEVER STANDS BESIDE IT. The real read over a stubbed server: its votes fail, its
 * reactions never answer and what else its maker shares comes late; the settlement is there at once. And one whose record is missing is told.
 */
import { beforeEach, expect, test, vi } from 'vitest';
import { catchReports } from '../helpers/reportsSent.js';

const db = vi.hoisted(() => ({ /** @type {Record<string, () => Promise<any>>} */ rpc: {} }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true, supabase: { rpc: (/** @type {string} */ name) => (db.rpc[name] ? db.rpc[name]() : Promise.resolve({ data: null, error: null })), auth: {} },
}));

const ROW = { id: 'row-1', public_slug: 'kelder', name: 'Kelder', tier: 'village', net_votes: 4, data: { name: 'Kelder', tier: 'village', institutions: [], npcs: [] } };
/** @type {ReturnType<typeof catchReports>} */ let sent;
/** @type {any} */ let gallery;
beforeEach(async () => {
  vi.resetModules();
  sent = catchReports();
  db.rpc = { get_gallery_dossier: async () => ({ data: [ROW], error: null }) };
  gallery = await import('../../src/lib/gallery.js');
});

test('one that fails and one that hangs keep the settlement from nothing; what comes, comes', async () => {
  db.rpc.get_gallery_vote_state = () => Promise.reject(new Error('down'));
  db.rpc.get_gallery_reaction_state = () => new Promise(() => {});
  db.rpc.list_gallery_from_maker = async () => ({ data: [{ id: 'row-2', public_slug: 'other', name: 'Other', tier: 'town' }], error: null });
  const page = await gallery.fetchPublicDossier('kelder', { throwOnError: true });
  expect(page).toMatchObject({ id: 'row-1', name: 'Kelder', netVotes: 4, voteState: null, reactionState: null, moreByCreator: [] });
  const [votes, , more] = page.beside;
  // a read that failed leaves the reader free to press, as it always did
  expect(await votes).toEqual({ voteState: { netVotes: 4, voted: false } });
  expect((await more).moreByCreator.map((/** @type {any} */ tile) => tile.name)).toEqual(['Other']);
});

test('the votes and the reactions as they come', async () => {
  db.rpc.get_gallery_vote_state = async () => ({ data: [{ net_votes: 7, voted: true }], error: null });
  db.rpc.get_gallery_reaction_state = async () => ({ data: [], error: null });
  const page = await gallery.fetchPublicDossier('kelder', { throwOnError: true });
  expect(await page.beside[0]).toEqual({ netVotes: 7, voteState: { netVotes: 7, voted: true } });
  expect(await page.beside[1]).toEqual({ reactionState: { counts: {}, mine: {} } });
  expect(sent.wire).toEqual([]);
});

test('phrases that could not be read are said to be so, and never "none picked"', async () => {
  db.rpc.get_gallery_reaction_state = async () => ({ data: null, error: { message: 'down' } });
  expect(await (await gallery.fetchPublicDossier('kelder')).beside[1]).toEqual({ reactionState: { counts: null, mine: {} } });
  db.rpc.get_gallery_reaction_state = () => Promise.reject(new Error('down'));
  expect(await (await gallery.fetchPublicDossier('kelder')).beside[1]).toEqual({ reactionState: { counts: null, mine: {} } });
});

test('a row without its record is told, without a seed and without its name', async () => {
  db.rpc.get_gallery_dossier = async () => ({ data: [{ ...ROW, data: null }], error: null });
  await gallery.fetchPublicDossier('kelder', { throwOnError: true }).catch(() => null);
  expect(sent.bodies().map((r) => [r.kind, r.forensics])).toEqual([['dossier.open.no_record', {}]]);
  expect(sent.wire[0]).not.toContain('Kelder');
});
