/**
 * tests/security/editModeSharedCopy.pglite.test.js: migration 225, EDIT MODE's stored shapes and the SHARED COPY, on the
 * WHOLE chain (EDIT MODE 1; the twenty-second chair's seating of 2026-12-17, on the owner's order of 2026-12-16).
 * The guarantees pinned here (by label; the start file holds their words):
 *   E1  a thing whose eye is closed is never sent, by any read (the listed read, the players' read, the import read).
 *   E2  nothing made since the last press, or before the first, is sent; after the press the page is the row at the press.
 *   E3  with the secrets switch on Yes, a secret is never sent, and an edit of a secret is never sent.
 *   E4  edited words hold the Description's markup alone, and a font, a size and an ink from fixed sets, on every write.
 *   E5  only the maker presses, and no client writes the copy.
 *   E7  notes are never sent.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const OWNER = '00000000-0000-0000-0000-000000002250';
const READER = '00000000-0000-0000-0000-000000002251';
const S = '00000000-0000-0000-0000-00000000225a';
const SECRET = 'DM ONLY ALPHA';
const NOTE = 'NOTE ONLY BRAVO';
const TOWN = {
  name: 'Quill Ford', tier: 'town',
  npcs: [
    { id: 'n1', name: 'Ana', role: 'Ferry warden', secret: SECRET },
    { id: 'n2', name: 'Bo', role: 'Toll keeper' },
    { id: 'n3', name: 'Cy', role: 'Ferry hand' },
  ],
  notes: NOTE,
};
const HIDE_CY = writeShareVeil({}, [{ address: `card:npc:${galleryMemberKey(TOWN.npcs[2])}`, hidden: true }]);
const said = (v, words) => words.filter((w) => JSON.stringify(v ?? null).includes(w));

async function boot() {
  const { db } = await chainDb({ through: 225 });
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  // Supabase's default table privileges, which the chain does not model (row security decides the rows)
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  for (const id of [OWNER, READER]) {
    await q('insert into auth.users(id) values ($1) on conflict do nothing', [id]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [id]);
  }
  await q(`update public.profiles set tier = 'premium' where id = any($1)`, [[OWNER, READER]]);
  await q(`insert into public.settlements(id, user_id, name, tier, data, gallery_member_overrides, gallery_importable)
    values ($1, $2, 'Quill Ford', 'town', $3::jsonb, $4::jsonb, true)`, [S, OWNER, JSON.stringify(TOWN), JSON.stringify(HIDE_CY)]);
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const owner = (sql, args) => as('authenticated', OWNER, () => q(sql, args));
  const reader = (sql, args) => as('authenticated', READER, () => q(sql, args));
  const anon = (sql, args) => as('anon', '', () => q(sql, args));
  const tryIt = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };
  const press = () => owner('select public.update_shared_page($1)', [S]);
  const edit = (edits) => owner('update public.settlements set dossier_edits = $2::jsonb where id = $1', [S, JSON.stringify(edits)]);
  const gallery = async (slug) => (await anon('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [slug]))[0]?.d ?? null;
  const players = async (slug) => (await anon('select public.get_unlisted_dossier($1) as d', [slug]))[0]?.d ?? null;
  const imported = async (slug) => (await reader('select to_jsonb(d) as d from public.import_gallery_dossier($1) d', [slug]))[0]?.d ?? null;
  const tiles = async () => (await q('select id from public._gallery_public_tile_rows()')).map((r) => r.id);
  return { db, q, owner, reader, anon, tryIt, press, edit, gallery, players, imported, tiles };
}

describe('225 on the whole chain', () => {
  let w;
  beforeAll(async () => { w = await boot(); }, PGLITE_BOOT_TIMEOUT_MS);

  it('PRESENCE: the chain applied 225', async () => {
    const fns = (await w.q(`select proname from pg_proc where proname in ('update_shared_page', '_shared_row', '_served_edits',
      '_dossier_edits_guard')`)).map((r) => r.proname).sort();
    expect(fns).toEqual(['_dossier_edits_guard', '_served_edits', '_shared_row', 'update_shared_page']);
  });

  it('E5 only the maker presses; no client writes the copy; another account writes no edit', async () => {
    const pub = (await w.owner('select public.publish_settlement($1) as s', [S]))[0].s;
    expect(String((await w.tryIt(() => w.reader('select public.update_shared_page($1)', [S])))?.message)).toMatch(/not owned/);
    expect(String((await w.tryIt(() => w.anon('select public.update_shared_page($1)', [S])))?.message)).toMatch(/permission denied|not authenticated/);
    for (const set of ["shared_copy = '{\"data\":{}}'::jsonb", 'shared_at = now()']) {
      expect(String((await w.tryIt(() => w.owner(`update public.settlements set ${set} where id = $1`, [S])))?.message), set)
        .toMatch(/Update shared page alone/);
    }
    const theirs = await w.reader(`update public.settlements set dossier_edits = '[{"path":["name"],"html":"x"}]'::jsonb
      where id = $1 returning id`, [S]);
    expect(theirs).toEqual([]);
    expect((await w.q('select dossier_edits from public.settlements where id = $1', [S]))[0].dossier_edits).toEqual([]);
    expect(pub).toBeTruthy();
  });

  it('E2 the first share is a press; a save or an edit after a press is not served until the next', async () => {
    const pub = (await w.q('select public_slug from public.settlements where id = $1', [S]))[0].public_slug;
    // the first share is a press: a row shared by any write takes its copy in that write
    expect((await w.q('select shared_copy is not null as c from public.settlements where id = $1', [S]))[0].c).toBe(true);
    await w.press();
    const first = await w.gallery(pub);
    expect(first?.data?.npcs?.[1]?.role, 'positive control').toBe('Toll keeper');
    expect(await w.tiles()).toContain(S);
    await w.owner(`update public.settlements set data = jsonb_set(data, '{npcs,1,role}', '"Bridge keeper"') where id = $1`, [S]);
    await w.edit([{ path: ['npcs', 1, 'role'], html: 'Ferry master' }]);
    const after = await w.gallery(pub);
    expect(said(after, ['Bridge keeper', 'Ferry master']), 'a save and an edit after the press').toEqual([]);
    expect(after?.dossier_edits).toEqual([]);
    await w.press();
    const pressed = await w.gallery(pub);
    expect(pressed?.data?.npcs?.[1]?.role).toBe('Bridge keeper');
    expect(pressed?.dossier_edits).toEqual([{ path: ['npcs', '1', 'role'].map((x) => (x === '1' ? 1 : x)), html: 'Ferry master' }]);
    // the players' page: the same rule
    await w.owner('select public.share_settlement_unlisted($1)', [S]);
    const link = (await w.q('select unlisted_slug from public.settlements where id = $1', [S]))[0].unlisted_slug;
    await w.edit([{ path: ['npcs', 1, 'role'], html: 'Ferry lord' }]);
    const pl = await w.players(link);
    expect(pl?.dossier?.npcs?.[1]?.role, 'positive control').toBe('Bridge keeper');
    expect(said(pl, ['Ferry lord'])).toEqual([]);
    await w.press();
    expect(said(await w.players(link), ['Ferry lord'])).toEqual(['Ferry lord']);
    await w.owner('select public.publish_settlement($1)', [S]);
  });

  it('E1 E3 E7 a secret and the notes are never sent, nor an edit of them or within a closed eye, by any read', async () => {
    const pub = (await w.q('select public_slug from public.settlements where id = $1', [S]))[0].public_slug;
    await w.edit([
      { path: ['npcs', 0, 'secret'], html: 'EDITED SECRET DELTA' },
      { path: ['npcs', 2, 'role'], html: 'EDITED HIDDEN ECHO' },
      { path: ['notes'], html: 'EDITED NOTE FOXTROT' },
      { path: ['npcs', 0, 'role'], html: 'Ferry mistress' },
    ]);
    await w.press();
    const words = [SECRET, NOTE, 'EDITED SECRET DELTA', 'EDITED HIDDEN ECHO', 'EDITED NOTE FOXTROT'];
    const g = await w.gallery(pub);
    expect(said(g, ['Ferry mistress']), 'positive control: the edit of a served word is served').toEqual(['Ferry mistress']);
    expect(said(g, words), 'the listed read').toEqual([]);
    expect(said(await w.imported(pub), words), 'the import read').toEqual([]);
    await w.owner('select public.share_settlement_unlisted($1)', [S]);
    const link = (await w.q('select unlisted_slug from public.settlements where id = $1', [S]))[0].unlisted_slug;
    const pl = await w.players(link);
    expect(said(pl, ['Ferry mistress']), 'positive control').toEqual(['Ferry mistress']);
    expect(said(pl, words), "the players' read").toEqual([]);
    await w.owner('select public.publish_settlement($1)', [S]);
  });

  it('E4 the edits hold the Description\'s markup and the fixed sets alone, on every write', async () => {
    const refused = [
      { path: ['name'], html: '<script>alert(1)</script>' },
      { path: ['name'], html: '<img src=x onerror=alert(1)>' },
      { path: ['name'], html: '<a href="javascript:alert(1)">x</a>' },
      { path: ['name'], html: '<b style="color:red">x</b>' },
      { path: ['name'], html: '<span class="x">x</span>' },
      { path: ['name'], html: 'x', font: 'Comic Sans' },
      { path: ['name'], html: 'x', size: '40px' },
      { path: ['name'], html: 'x', ink: '#ff0000' },
      { path: ['name'], html: 'x', style: 'color:red' },
      { path: [], html: 'x' },
      { path: ['name'], html: 'x'.repeat(4001) },
    ];
    for (const e of refused) {
      expect(await w.tryIt(() => w.edit([e])), JSON.stringify(e).slice(0, 80)).not.toBeNull();
      expect(await w.tryIt(() => w.q('update public.settlements set dossier_edits = $2::jsonb where id = $1', [S, JSON.stringify([e])])),
        `the server's own write: ${JSON.stringify(e).slice(0, 60)}`).not.toBeNull();
    }
    const kept = { path: ['name'], html: '<p><b>Quill</b> <i>Ford</i> <a href="https://example.com/x">x</a><br></p>', font: 'nunito', size: 'large', ink: 'sepia' };
    expect(await w.tryIt(() => w.edit([kept]))).toBeNull();
  });
});
