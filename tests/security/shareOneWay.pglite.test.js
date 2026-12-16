/**
 * tests/security/shareOneWay.pglite.test.js: migration 222, a saved settlement shared ONE WAY AT A TIME, on the WHOLE
 * chain (SHARE MODEL 1; the twenty-first chair's seating of 2026-12-16 and its message of 09:35 UTC, on the owner's words
 * of that morning). The guarantees pinned here:
 *   G1  one way at a time: Public or a Private link, never both; the server refuses a row holding both.
 *   G2  the Gallery address never leads to the players' page, before or after any switch.
 *   G3  after Stop sharing neither address opens it.
 *   G4  the private link of a Public settlement opens the public page and nothing more; made Private link again, the
 *       same link opens the players' page. Against any account: players' links are one namespace, so no other row takes
 *       a live or a parked link through either column, and a publish facing a collision no new public slug cures ends
 *       with an error.
 *   G5  no share change deletes a comment, a like, a comment's like, a reader's phrase, a view or the view count.
 *   G6  while not Public, every read of those serves none of them and every write of them is refused.
 *   G7  the Summary (160) and the Description (4,000 visible: markup does not count) on every write path; a row holding
 *       a longer text before 222 keeps saving its other columns.
 *   G8  what the public page and the players' page each serve is unchanged field for field by 222.
 *   G9  a switch changes no share choice but the one switched; the page that opens after a switch shows the settlement
 *       under the same choices as before it.
 *   G10 a settlement an admin has taken down (soft deleted or banned) is read through no road, its parked link included,
 *       and its owner cannot share it again by any switch.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { chainDb } from './migrationChainPglite.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const OWNER = '00000000-0000-0000-0000-000000002220';
const READER = '00000000-0000-0000-0000-000000002221';
const S = '00000000-0000-0000-0000-00000000222a';
const LEGACY = '00000000-0000-0000-0000-00000000222b';
const THEIRS = '00000000-0000-0000-0000-00000000222d'; // another account's own settlement
const ADMIN = '00000000-0000-0000-0000-000000002222';
const TOWN = {
  name: 'Share Ford', tier: 'town',
  npcs: [
    { id: 'n1', name: 'Ana', role: 'Ferry warden', secret: 'DM ONLY ALPHA' },
    { id: 'n2', name: 'Bo', role: 'Toll keeper' },
  ],
};
/** what a switch may change: the way itself, and the stamps of a write */
const WAY = ['is_public', 'unlisted_slug', 'parked_unlisted_slug', 'visibility', 'published_at', 'updated_at'];
const sorted = (v) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x)
  ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x));

async function boot(through) {
  const { db } = await chainDb({ through });
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  // Supabase's default table privileges, which the chain does not model (row security decides the rows): the five
  // tables a client writes here directly, none of which any migration revokes.
  await q(`grant select, insert, update, delete on public.settlements, public.gallery_comments, public.gallery_votes,
    public.gallery_reactions, public.gallery_comment_votes to anon, authenticated`);
  for (const id of [OWNER, READER, ADMIN]) {
    await q('insert into auth.users(id) values ($1) on conflict do nothing', [id]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [id]);
  }
  await q(`update public.profiles set role = 'admin' where id = $1`, [ADMIN]);
  await q(`update public.profiles set tier = 'premium' where id = $1`, [OWNER]); // more saves than the free three
  // one maker's name on both chains (a profile's public name is drawn at random)
  await q(`update public.profiles set external_name = 'FordMaker' where id = $1`, [OWNER]);
  await q(`insert into public.settlements(id, user_id, name, tier, data) values ($1, $2, 'Share Ford', 'town', $3::jsonb)`,
    [S, OWNER, JSON.stringify(TOWN)]);
  await q(`insert into public.settlements(id, user_id, name, tier, data) values ($1, $2, 'Their Ford', 'town', '{}'::jsonb)`, [THEIRS, READER]);
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const owner = (sql, args) => as('authenticated', OWNER, () => q(sql, args));
  const reader = (sql, args) => as('authenticated', READER, () => q(sql, args));
  const anon = (sql, args) => as('anon', '', () => q(sql, args));
  const tryIt = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };
  const row = async () => (await q('select * from public.settlements where id = $1', [S]))[0];
  const publish = async () => (await owner('select public.publish_settlement($1) as s', [S]))[0].s;
  const linkUp = async () => (await owner('select public.share_settlement_unlisted($1) as s', [S]))[0].s;
  const stop = () => owner('select public.stop_sharing_settlement($1)', [S]);
  const galleryPage = async (slug) => (await anon('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [slug]))[0]?.d ?? null;
  const playersPage = async (slug) => (await anon('select public.get_unlisted_dossier($1) as d', [slug]))[0]?.d ?? null;
  const target = async (slug) => (await anon('select public.get_private_link_target($1) as t', [slug]))[0]?.t ?? null;
  const version = async (slug) => (await anon('select public.get_unlisted_dossier_version($1) as v', [slug]))[0]?.v ?? null;
  return { db, q, as, owner, reader, anon, tryIt, row, publish, linkUp, stop, galleryPage, playersPage, target, version };
}

describe('222 on the whole chain', () => {
  let w;
  let cut;
  beforeAll(async () => { w = await boot(222); }, PGLITE_BOOT_TIMEOUT_MS);
  beforeAll(async () => { cut = await boot(221); }, PGLITE_BOOT_TIMEOUT_MS);

  it('PRESENCE: the chain applied 222 (its functions, its columns, its constraint)', async () => {
    const fns = (await w.q(`select proname from pg_proc where proname in ('stop_sharing_settlement', 'get_private_link_target',
      'get_gallery_summaries', '_gallery_text_limits')`)).map((r) => r.proname).sort();
    expect(fns).toEqual(['_gallery_text_limits', 'get_gallery_summaries', 'get_private_link_target', 'stop_sharing_settlement']);
    expect((await w.q(`select 1 from pg_constraint where conname = 'settlements_one_way'`)).length).toBe(1);
    expect(Object.keys(await w.row())).toEqual(expect.arrayContaining(['parked_unlisted_slug', 'gallery_summary']));
  });

  it('G1 one way at a time: each choice ends the other, and the server refuses a row holding both', async () => {
    const link = await w.linkUp();
    let r = await w.row();
    expect([r.is_public, r.unlisted_slug]).toEqual([false, link]);
    const pub = await w.publish();
    r = await w.row();
    expect([r.is_public, r.unlisted_slug, r.parked_unlisted_slug, r.public_slug]).toEqual([true, null, link, pub]);
    expect(await w.linkUp()).toBe(link);
    r = await w.row();
    expect([r.is_public, r.unlisted_slug, r.parked_unlisted_slug]).toEqual([false, link, null]);
    // the owner's own write and the server's own write alike are refused both
    const byOwner = await w.tryIt(() => w.owner('update public.settlements set is_public = true where id = $1', [S]));
    expect(String(byOwner?.message)).toMatch(/settlements_one_way/);
    const byServer = await w.tryIt(() => w.q('update public.settlements set is_public = true where id = $1', [S]));
    expect(String(byServer?.message)).toMatch(/settlements_one_way/);
    await w.stop();
  });

  it('G2 the Gallery address never leads to the players\' page, before or after any switch', async () => {
    const pub = await w.publish();
    expect((await w.galleryPage(pub))?.public_slug).toBe(pub);
    expect(await w.playersPage(pub)).toBeNull();
    const link = await w.linkUp();
    expect(await w.galleryPage(pub), 'Public to Private link: the Gallery address stops working').toBeNull();
    expect(await w.playersPage(pub)).toBeNull();
    expect(await w.target(pub)).toBeNull();
    expect((await w.playersPage(link))?.id, 'positive control: the link opens the players\' page').toBe(S);
    await w.publish();
    await w.stop();
    expect(await w.galleryPage(pub)).toBeNull();
    expect(await w.playersPage(pub)).toBeNull();
  });

  it('G3 after Stop sharing neither address opens it, from Public (its link parked) and from Private link', async () => {
    const link = await w.linkUp();
    const pub = await w.publish();
    await w.stop();
    for (const slug of [pub, link]) {
      expect(await w.galleryPage(slug)).toBeNull();
      expect(await w.playersPage(slug)).toBeNull();
      expect(await w.target(slug)).toBeNull();
      expect(await w.version(slug)).toBeNull();
    }
    expect(await w.publish(), 'shared again: the Gallery address comes back').toBe(pub);
    expect(await w.target(link), 'the stopped link stays stopped').toBeNull();
    await w.stop();
    const link2 = await w.linkUp();
    expect(link2, 'a later private link is a new one').not.toBe(link);
    await w.stop();
    expect(await w.playersPage(link2)).toBeNull();
    // the two older ends: Remove from gallery ends the parked link; ending the link ends it parked too
    const link3 = await w.linkUp();
    await w.publish();
    await w.owner('select public.unpublish_settlement($1)', [S]);
    expect(await w.target(link3)).toBeNull();
    expect(await w.playersPage(link3)).toBeNull();
    await w.publish();
    expect(await w.target(link3), 'Remove from gallery ended the parked link').toBeNull();
    const link4 = await w.linkUp();
    await w.publish();
    await w.owner('select public.revoke_settlement_unlisted($1)', [S]);
    expect(await w.target(link4)).toBeNull();
    expect(await w.linkUp(), 'the ended link does not come back').not.toBe(link4);
    await w.stop();
  });

  it('G4 the private link of a Public settlement opens the public page and nothing more', async () => {
    const link = await w.linkUp();
    await w.q('update public.settlements set party_live = true where id = $1', [S]);
    expect(await w.version(link), 'positive control: a live link answers its stamp').not.toBeNull();
    const pub = await w.publish();
    expect(await w.target(link)).toBe(pub);
    expect(await w.playersPage(link), 'no players\' page').toBeNull();
    expect(await w.version(link)).toBeNull();
    const answer = await w.anon('select * from public.get_private_link_target($1)', [link]);
    expect(answer).toEqual([{ get_private_link_target: pub }]);
    expect(await w.target('no-such-link')).toBeNull();
    expect(await w.linkUp()).toBe(link);
    expect(await w.target(link), 'Private link again: no public page').toBeNull();
    expect((await w.playersPage(link))?.id).toBe(S);
    await w.q('update public.settlements set party_live = false where id = $1', [S]);
    await w.stop();
  });

  describe('G4, against any account: players\' links are one namespace', () => {
    const theirs = (col, v) => w.tryIt(() => w.reader(col === 'unlisted_slug'
      ? "update public.settlements set unlisted_slug = $2, visibility = 'unlisted' where id = $1"
      : `update public.settlements set ${col} = $2 where id = $1`, [THEIRS, v]));
    const theirRow = async () => (await w.q('select unlisted_slug, parked_unlisted_slug from public.settlements where id = $1', [THEIRS]))[0];

    it('a parked link is taken by no other account through either column, and it still opens the public page, then the players\' page', async () => {
      const link = await w.linkUp();
      const pub = await w.publish();
      expect(String((await theirs('unlisted_slug', link))?.message)).toMatch(/another settlement|unique|duplicate/i);
      expect(String((await theirs('parked_unlisted_slug', link))?.message)).toMatch(/another settlement|unique|duplicate/i);
      expect(await theirRow()).toEqual({ unlisted_slug: null, parked_unlisted_slug: null });
      expect(await w.target(link)).toBe(pub);
      expect(await w.playersPage(link)).toBeNull();
      expect(await w.linkUp(), 'back to Private link: the same link').toBe(link);
      expect((await w.playersPage(link))?.id).toBe(S);
      await w.stop();
    });

    it('a live link is taken by no other account through either column, and it is parked and served as before', async () => {
      const link = await w.linkUp();
      expect(String((await theirs('parked_unlisted_slug', link))?.message)).toMatch(/another settlement|unique|duplicate/i);
      expect(String((await theirs('unlisted_slug', link))?.message)).toMatch(/another settlement|unique|duplicate/i);
      expect(await theirRow()).toEqual({ unlisted_slug: null, parked_unlisted_slug: null });
      expect((await w.playersPage(link))?.id).toBe(S);
      const pub = await w.publish();
      expect(await w.target(link)).toBe(pub);
      expect(await w.linkUp()).toBe(link);
      expect((await w.playersPage(link))?.id).toBe(S);
      await w.stop();
    });

    it('a row moves its own link between its two columns, and a stopped link is free again', async () => {
      const link = await w.linkUp();
      await w.publish();
      expect(await w.linkUp()).toBe(link);
      await w.stop();
      expect(await theirs('unlisted_slug', link), 'an ended link holds no place').toBeNull();
      await w.q("update public.settlements set unlisted_slug = null, visibility = 'public' where id = $1", [THEIRS]);
    });

    it('a publish facing a collision no new public slug cures ends with an error', () => {
      const child = spawnSync(process.execPath, [resolve(process.cwd(), 'tests/security/shareOneWayPublishCollision.child.mjs')],
        { encoding: 'utf8', timeout: 60_000 });
      expect(child.signal, 'the publish ended').toBeNull();
      const out = JSON.parse(String(child.stdout).trim().split('\n').pop() || '{}');
      expect(out).toMatchObject({ ended: true, code: '23505' });
    }, 90_000);
  });

  describe('G10 a settlement an admin has taken down', () => {
    const DOWN = {
      'soft deleted': (id) => w.q('select public.admin_soft_delete_settlement($1, $2, true, null)', [ADMIN, id]),
      banned: (id) => w.q("select public.admin_set_content_banned($1, 'settlement', $2, true, null)", [ADMIN, id]),
    };
    let n = 0;
    const fresh = async () => {
      n += 1;
      const id = `00000000-0000-0000-0000-0000000222e${n}`;
      await w.q(`insert into public.settlements(id, user_id, name, tier, data) values ($1, $2, 'Down Ford', 'town', $3::jsonb)`, [id, OWNER, JSON.stringify(TOWN)]);
      const up = async () => (await w.owner('select public.share_settlement_unlisted($1) as s', [id]))[0].s;
      const pub = async () => (await w.owner('select public.publish_settlement($1) as s', [id]))[0].s;
      return { id, up, pub };
    };
    const noRoad = async (pub, link) => {
      expect(await w.galleryPage(pub)).toBeNull();
      expect(await w.playersPage(link)).toBeNull();
      expect(await w.target(link)).toBeNull();
      expect(await w.version(link)).toBeNull();
      expect(await w.anon('select * from public.get_gallery_summaries($1)', [[pub]])).toEqual([]);
    };

    for (const [kind, takeDown] of Object.entries(DOWN)) {
      it(`${kind} while shared by its private link: no road opens it, and no switch shares it again`, async () => {
        const t = await fresh();
        const link = await t.up();
        await w.q('update public.settlements set party_live = true where id = $1', [t.id]);
        expect((await w.playersPage(link))?.id, 'positive control').toBe(t.id);
        await takeDown(t.id);
        await noRoad('no-public-slug', link);
        expect(await w.tryIt(() => t.pub()), 'Public refused').not.toBeNull();
        expect(await w.tryIt(() => t.up()), 'Private link refused').not.toBeNull();
        await noRoad('no-public-slug', link);
      });

      it(`${kind} while Public with its link parked: no road opens it, and no switch shares it again`, async () => {
        const t = await fresh();
        const link = await t.up();
        const pub = await t.pub();
        expect(await w.target(link), 'positive control').toBe(pub);
        await takeDown(t.id);
        await noRoad(pub, link);
        expect(await w.tryIt(() => t.pub()), 'Public refused').not.toBeNull();
        expect(await w.tryIt(() => t.up()), 'Private link refused').not.toBeNull();
        await noRoad(pub, link);
      });
    }
  });

  describe('the community of a settlement (G5, G6)', () => {
    let pub;
    let comment;
    const counts = async () => (await w.q(`select
      (select count(*) from public.gallery_comments where settlement_id = $1)::int as comments,
      (select count(*) from public.gallery_comments where settlement_id = $1 and deleted_at is null)::int as standing,
      (select count(*) from public.gallery_votes where settlement_id = $1)::int as likes,
      (select count(*) from public.gallery_comment_votes v join public.gallery_comments c on c.id = v.comment_id where c.settlement_id = $1)::int as comment_likes,
      (select count(*) from public.gallery_reactions where settlement_id = $1)::int as phrases,
      (select count(*) from public.gallery_views where settlement_id = $1)::int as views,
      (select view_count from public.settlements where id = $1) as view_count`, [S]))[0];
    let before;

    beforeAll(async () => {
      pub = await w.publish();
      comment = (await w.reader('select public.add_gallery_comment($1, $2) as id', [S, 'A fine ford for a quiet session.']))[0].id;
      await w.reader('select * from public.toggle_gallery_vote($1)', [S]);
      await w.reader('select * from public.toggle_gallery_reaction($1, $2)', [S, 'worth_walking']);
      await w.reader('select * from public.toggle_gallery_comment_vote($1)', [comment]);
      await w.anon('select public.bump_public_view($1, $2)', [pub, 'viewer-token-0001']);
      before = await counts();
    });

    it('positive control: while Public each of them stands and is served', async () => {
      expect(before).toMatchObject({ comments: 1, standing: 1, likes: 1, comment_likes: 1, phrases: 1 });
      expect(before.views + before.view_count).toBeGreaterThan(0);
      expect((await w.anon('select * from public.list_gallery_comments($1)', [S])).length).toBe(1);
      expect((await w.reader('select * from public.gallery_votes')).length).toBe(1);
    });

    it('G5 no share change deletes any of them, and made Public again all of it returns as it was', async () => {
      const shown = async () => sorted({
        comments: await w.anon('select id, body from public.list_gallery_comments($1)', [S]),
        likes: await w.reader('select * from public.get_gallery_vote_state($1)', [S]),
        phrases: await w.reader('select * from public.get_gallery_reaction_state($1)', [S]),
        commentLikes: await w.reader('select * from public.get_gallery_comment_votes($1)', [S]),
      });
      const shownBefore = await shown();
      for (const move of [() => w.linkUp(), () => w.stop(), () => w.publish(), () => w.linkUp(), () => w.publish(),
        () => w.owner('select public.unpublish_settlement($1)', [S]), () => w.publish()]) {
        await move();
        expect(await counts()).toEqual(before);
      }
      expect(await shown()).toBe(shownBefore);
    });

    for (const way of ['Private link', 'not shared']) {
      it(`G6 while ${way}: no read serves them and every write of them is refused`, async () => {
        await (way === 'Private link' ? w.linkUp() : w.stop());
        expect(await w.anon('select * from public.list_gallery_comments($1)', [S])).toEqual([]);
        expect(await w.reader('select * from public.list_gallery_comments($1)', [S])).toEqual([]);
        for (const read of ['get_gallery_vote_state', 'get_gallery_reaction_state', 'get_gallery_comment_votes']) {
          const served = await w.reader(`select * from public.${read}($1)`, [S]);
          expect(served.filter((r) => (r.net_votes ?? r.reaction_count ?? r.vote_count ?? 0) > 0 || r.voted || r.mine), read).toEqual([]);
        }
        for (const own of ['gallery_comments', 'gallery_votes', 'gallery_reactions', 'gallery_comment_votes']) {
          expect(await w.reader(`select * from public.${own}`), `the author's own ${own}`).toEqual([]);
        }
        const writes = [
          () => w.reader('select public.add_gallery_comment($1, $2)', [S, 'Another word on the ford.']),
          () => w.reader('select * from public.toggle_gallery_vote($1)', [S]),
          () => w.reader('select * from public.toggle_gallery_reaction($1, $2)', [S, 'finely_wrought']),
          () => w.reader('select * from public.toggle_gallery_comment_vote($1)', [comment]),
          () => w.reader('select public.delete_gallery_comment($1)', [comment]),
          () => w.reader('delete from public.gallery_votes where settlement_id = $1', [S]),
          () => w.reader('delete from public.gallery_reactions where settlement_id = $1', [S]),
          () => w.reader('update public.gallery_comments set deleted_at = now() where id = $1', [comment]),
          () => w.reader("insert into public.gallery_votes(settlement_id, user_id) values ($1, $2)", [S, READER]),
          () => w.anon('select public.bump_public_view($1, $2)', [pub, 'viewer-token-0002']),
        ];
        for (const write of writes) {
          await w.tryIt(write);
          expect(await counts()).toEqual(before);
        }
        expect(await w.galleryPage(pub), 'the Gallery does not list it').toBeNull();
        await w.publish();
        expect(await counts()).toEqual(before);
      });
    }
  });

  describe('G7 the two limits by visible count, on every write path', () => {
    const set = (who, col, v) => w.tryIt(() => who(`update public.settlements set ${col} = $2 where id = $1`, [S, v]));
    const ownerSet = (col, v) => set(w.owner, col, v);
    const serverSet = (col, v) => set(w.q, col, v);

    it('the Summary: 160 characters taken, 161 refused, by the owner and by the server alike', async () => {
      expect(await ownerSet('gallery_summary', 'a'.repeat(160))).toBeNull();
      expect(String((await ownerSet('gallery_summary', 'a'.repeat(161)))?.message)).toMatch(/160/);
      expect(String((await serverSet('gallery_summary', 'b'.repeat(161)))?.message)).toMatch(/160/);
      expect((await w.row()).gallery_summary).toBe('a'.repeat(160));
    });

    it('the Description: 4,000 visible taken whatever its markup, 4,001 visible refused', async () => {
      expect(await ownerSet('gallery_description', 'd'.repeat(4000))).toBeNull();
      const marked = `<p><strong>${'d'.repeat(1000)}</strong></p><ul><li>${'e'.repeat(2998)}</li></ul><p>&amp;</p>`;
      expect(await ownerSet('gallery_description', marked), '3,999 letters and one entity').toBeNull();
      expect(String((await ownerSet('gallery_description', `<p>${'d'.repeat(4001)}</p>`))?.message)).toMatch(/4,000/);
      expect(String((await ownerSet('gallery_description', `${'d'.repeat(4000)}&amp;`))?.message)).toMatch(/4,000/);
      expect(String((await serverSet('gallery_description', 'f'.repeat(4001)))?.message)).toMatch(/4,000/);
      const inserted = await w.tryIt(() => w.owner(`insert into public.settlements(user_id, name, tier, data, gallery_description)
        values ($1, 'Long', 'town', '{}'::jsonb, $2)`, [OWNER, 'g'.repeat(4001)]));
      expect(String(inserted?.message)).toMatch(/4,000/);
      expect((await w.row()).gallery_description).toBe(marked);
    });

    it('a row holding a longer text before 222 took the migration and keeps saving its other columns', async () => {
      await w.q('alter table public.settlements disable trigger trg_gallery_text_limits');
      await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_description)
        values ($1, $2, 'Legacy', 'town', '{}'::jsonb, $3)`, [LEGACY, OWNER, 'h'.repeat(5000)]);
      await w.q('alter table public.settlements enable trigger trg_gallery_text_limits');
      expect(await w.tryIt(() => w.owner('update public.settlements set name = $2 where id = $1', [LEGACY, 'Legacy Ford']))).toBeNull();
      expect(await w.tryIt(() => w.owner('update public.settlements set gallery_description = gallery_description, name = $2 where id = $1', [LEGACY, 'Legacy Ford 2']))).toBeNull();
      expect(String((await w.tryIt(() => w.owner('update public.settlements set gallery_description = $2 where id = $1', [LEGACY, 'i'.repeat(4500)])))?.message)).toMatch(/4,000/);
      expect((await w.q('select name from public.settlements where id = $1', [LEGACY]))[0].name).toBe('Legacy Ford 2');
    });

    it('the Summary is served for a Public settlement alone', async () => {
      const pub = await w.publish();
      expect(await w.anon('select * from public.get_gallery_summaries($1)', [[pub]])).toEqual([{ public_slug: pub, gallery_summary: 'a'.repeat(160) }]);
      await w.linkUp();
      expect(await w.anon('select * from public.get_gallery_summaries($1)', [[pub]])).toEqual([]);
      await w.stop();
      expect(await w.anon('select * from public.get_gallery_summaries($1)', [[pub]])).toEqual([]);
    });
  });

  describe('G8 and G9: the pages and the choices', () => {
    const CHOICES = {
      gallery_share_narrated: false, gallery_share_dm: true, gallery_importable: true, gallery_title: 'The Ford',
      gallery_image_alt: 'A ferry', gallery_tags: ['river', 'ferry'], party_live: true,
      gallery_member_overrides: { n2: { hidden: true }, $veil: { v: 1, mode: 'live', deltas: [] } },
    };
    const choose = (x, id) => x.q(`update public.settlements set gallery_share_narrated = $2, gallery_share_dm = $3, gallery_importable = $4,
      gallery_title = $5, gallery_image_alt = $6, gallery_tags = $7, party_live = $8, gallery_member_overrides = $9::jsonb where id = $1`,
    [id, CHOICES.gallery_share_narrated, CHOICES.gallery_share_dm, CHOICES.gallery_importable, CHOICES.gallery_title,
      CHOICES.gallery_image_alt, CHOICES.gallery_tags, CHOICES.party_live, JSON.stringify(CHOICES.gallery_member_overrides)]);
    const rest = (r) => Object.fromEntries(Object.entries(r).filter(([k]) => !WAY.includes(k)));
    /** a page less the two stamps of a write (a re-publish dates the share anew, as before 222) */
    const page = (d) => sorted({ ...d, published_at: undefined, updated_at: undefined });

    it('G8 the public page and the players\' page each serve field for field what they served before 222', async () => {
      const G8 = '00000000-0000-0000-0000-00000000222c';
      for (const x of [w, cut]) {
        await x.q(`insert into public.settlements(id, user_id, name, tier, data, published_at) values ($1, $2, 'Eight Ford', 'town', $3::jsonb,
          '2026-12-01T10:00:00Z')`, [G8, OWNER, JSON.stringify(TOWN)]);
        await choose(x, G8);
        await x.q("update public.settlements set gallery_description = 'Plain', public_slug = 'g8-ford', is_public = true where id = $1", [G8]);
      }
      const shown = await w.galleryPage('g8-ford');
      expect(shown?.id, 'positive control').toBe(G8);
      expect(page(shown)).toBe(page(await cut.galleryPage('g8-ford')));
      for (const x of [w, cut]) {
        await x.q("update public.settlements set is_public = false, unlisted_slug = 'g8-link', visibility = 'unlisted' where id = $1", [G8]);
      }
      const served = await w.playersPage('g8-link');
      expect(served?.id, 'positive control').toBe(G8);
      expect(page(served)).toBe(page(await cut.playersPage('g8-link')));
    });

    it('G9 a switch changes no share choice but the one switched, and the page after a switch is the page before', async () => {
      await choose(w, S);
      const kept = rest(await w.row());
      const pub = await w.publish();
      const publicBefore = await w.galleryPage(pub);
      const link = await w.linkUp();
      const playersBefore = await w.playersPage(link);
      for (const [move, check] of [
        [() => w.publish(), async () => expect(page(await w.galleryPage(pub))).toBe(page(publicBefore))],
        [() => w.linkUp(), async () => expect(page(await w.playersPage(link))).toBe(page(playersBefore))],
        [() => w.publish(), null],
        [() => w.stop(), null],
        [() => w.publish(), async () => expect(page(await w.galleryPage(pub))).toBe(page(publicBefore))],
        [() => w.owner('select public.unpublish_settlement($1)', [S]), null],
      ]) {
        await move();
        expect(rest(await w.row())).toEqual(kept);
        if (check) await check();
      }
    });
  });
});
