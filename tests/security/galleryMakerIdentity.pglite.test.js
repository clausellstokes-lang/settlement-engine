/**
 * galleryMakerIdentity.pglite.test.js: EXECUTION tests for the maker's public identity on a LISTED Gallery settlement's
 * page (GALLERY VISITOR 1, units (52) and (53); the twenty-first chair's orders of 07:34 and 08:11 UTC on 2026-12-16).
 *
 * The whole migration chain under PGlite (`migrationChainPglite.js :: chainDb`), read AS ANON, as a visitor's browser reads.
 * What is guaranteed:
 *   • THE NAME: the listed read serves `maker_name`, the maker's public name, ONLY when the maker has opted in to a public
 *     identity, and only from that public name; never a name the account has not chosen to show.
 *   • NOTHING THAT IDENTIFIES THE ACCOUNT: no value the read serves is the account's id.
 *   • THE MAKER'S OTHER LISTED SETTLEMENTS: the existing read the Community tab's "From the maker" uses serves nothing that
 *     is the account's id or its sign-in address, and never the account's display name.
 *
 * LIMITATION: pglite runs single-connection; the grant posture of each function is held by the default-grants register
 * (tests/security/functionGrantClasses.js) through tests/security/hostedDefaultGrants.pglite.test.js.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { chainDb, MIGRATIONS_DIR } from './migrationChainPglite.js';
import { bootHostedChain, standingCheckSql } from './hostedDefaultHarness.js';
import { FUNCTION_CLASSES, SIGNED_IN_ONLY } from './functionGrantClasses.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const MIG_220 = resolve(MIGRATIONS_DIR, '220_gallery_maker_identity.sql');

const OPTED = '00000000-0000-0000-0000-0000000220a1';
const SILENT = '00000000-0000-0000-0000-0000000220a2';
const NO_PUBLIC_NAME = '00000000-0000-0000-0000-0000000220a3';
const ACCOUNTS = [OPTED, SILENT, NO_PUBLIC_NAME];

/** @type {import('@electric-sql/pglite').PGlite} */
let db;
const q = async (/** @type {string} */ sql, /** @type {unknown[]} */ args = []) => (await db.query(sql, args)).rows;
const anon = async (/** @type {() => Promise<any>} */ fn) => {
  await db.exec("set test.uid = ''");
  await db.exec('set role anon');
  try { return await fn(); } finally { await db.exec('reset role'); }
};
/** Every string the row carries, at any depth. */
const stringsOf = (/** @type {any} */ v) => JSON.stringify(v ?? null);

let n = 0;
async function listed(/** @type {string} */ owner) {
  n += 1;
  const id = `00000000-0000-0000-0000-${String(220_000_000_000 + n).padStart(12, '0')}`;
  const slug = `maker-${n}`;
  await q(`insert into public.settlements(id, user_id, name, tier, data, is_public, public_slug, gallery_share_dm, visibility)
    values ($1, $2, $3, 'town', $4::jsonb, true, $5, false, 'public')`,
  [id, owner, `Town ${n}`, JSON.stringify({ name: `Town ${n}`, tier: 'town' }), slug]);
  return slug;
}
const dossier = (/** @type {string} */ slug) => anon(async () => (await q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
const moreBy = (/** @type {string} */ slug) => anon(async () => q('select * from public.list_gallery_more_by_creator($1, 6)', [slug]));

describe('the maker identity migration is present (guards against a silent vacuous skip)', () => {
  it('220_gallery_maker_identity.sql is present', () => {
    expect(existsSync(MIG_220)).toBe(true);
  });
  it('223_gallery_maker_picture.sql is present (unit (54))', () => {
    expect(existsSync(resolve(MIGRATIONS_DIR, '223_gallery_maker_picture.sql'))).toBe(true);
  });
});

describe('the maker on a listed Gallery settlement, as a visitor reads it', () => {
  /** @type {Record<string, string[]>} */
  const slugs = {};
  beforeAll(async () => {
    ({ db } = await chainDb());
    for (const id of ACCOUNTS) {
      await q('insert into auth.users(id, email) values ($1, $2) on conflict do nothing', [id, `${id.slice(-4)}@example.test`]);
      await q('insert into public.profiles(id) values ($1) on conflict do nothing', [id]);
      await q("update public.profiles set tier = 'premium' where id = $1", [id]);
    }
    await q("update public.profiles set external_name = 'Ashen Quill', display_name = 'Private Person', public_identity_opt_in = true where id = $1", [OPTED]);
    await q("update public.profiles set external_name = 'Quiet Hand', display_name = 'Another Person', public_identity_opt_in = false where id = $1", [SILENT]);
    await q("update public.profiles set external_name = null, display_name = 'From The Provider', public_identity_opt_in = true where id = $1", [NO_PUBLIC_NAME]);
    for (const id of ACCOUNTS) slugs[id] = [await listed(id), await listed(id), await listed(id)];
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('the read serves the maker\'s public name when the maker opted in', async () => {
    const row = await dossier(slugs[OPTED][0]);
    expect(row).toBeTruthy();
    expect(Object.keys(row)).toContain('maker_name');
    expect(row.maker_name).toBe('Ashen Quill');
  });

  // RE-AIMED (MAKERS 1, THE CHAIR'S NAMED CHANGE, the owner's word of 2026-12-21: an account's public name and picture show on
  // all it shares; the old switch gates nothing): was "no name for a maker who has not opted in" (maker_name null)
  it('a maker whose switch is off: the public name, exactly as with the switch on', async () => {
    const row = await dossier(slugs[SILENT][0]);
    expect(Object.keys(row)).toContain('maker_name');
    expect(row.maker_name).toBe('Quiet Hand');
  });

  it('only the public name: an opted-in maker with no public name gets none, and never another name of the account', async () => {
    const row = await dossier(slugs[NO_PUBLIC_NAME][0]);
    expect(Object.keys(row)).toContain('maker_name');
    expect(row.maker_name).toBeNull();
    for (const id of ACCOUNTS) expect(stringsOf((await dossier(slugs[id][0])).maker_name)).not.toMatch(/Person|Provider/); // anchored: each row is read and its maker_name key asserted present by the cases above
  });

  it('the read serves nothing that is the account\'s id or its sign-in address', async () => {
    for (const id of ACCOUNTS) {
      const s = stringsOf(await dossier(slugs[id][0]));
      expect(s).toContain(`"${slugs[id][0]}"`);
      expect(s).not.toContain(id); // anchored: s is the served row, asserted to carry its own slug on the line above
      expect(s).not.toContain('@example.test'); // anchored: s is the served row, asserted to carry its own slug on the line above
    }
  });

  it('"From the maker": the maker\'s other listed settlements carry nothing that is the account\'s id or its sign-in address', async () => {
    for (const id of ACCOUNTS) {
      const rows = await moreBy(slugs[id][0]);
      const s = stringsOf(rows);
      expect(rows.length).toBe(2);
      expect(s).not.toContain(id); // anchored: rows is the served list, its length asserted 2 on the line above
      expect(s).not.toContain('@example.test'); // anchored: rows is the served list, its length asserted 2 on the line above
    }
  });

  it('"From the maker": never the account\'s display name', async () => {
    for (const id of ACCOUNTS) expect(stringsOf(await moreBy(slugs[id][0]))).not.toMatch(/Person|Provider/); // anchored: the same read serves two rows per maker (asserted in the case above)
  });
});

/**
 * THE MAKER'S PICTURE (GALLERY VISITOR 1, unit (54); migration 223; the chair's ruling of 10:43 UTC on 2026-12-16, (A) with its
 * conditions). The hosted chain (tests/security/hostedDefaultHarness.js :: bootHostedChain: the platform's storage, its roles and
 * the hosted grants), read and written as each role. What is guaranteed:
 *   • THE KEY: each profile has its own random avatar key, not its account id; no user can write it.
 *   • THE BUCKET: an account lists, downloads, writes, replaces and sweeps only under its OWN key; never under another's key, never
 *     under an account id, and a visitor lists nothing.
 *   • THE READ: the listed read serves a picture's object name only when the maker opted in and the stored address is a storage
 *     address of the avatars bucket under the maker's own key; an address under any other folder, on any other host, or filled
 *     from a sign-in provider is never served; what is served carries nothing that is the account's id.
 */
describe('(54) the maker\'s picture: the key, the bucket\'s rules, the listed read', () => {
  const A = '00000000-0000-0000-0000-0000000223a1';
  const B = '00000000-0000-0000-0000-0000000223b2';
  const HASH = '0123456789abcdef';
  /** @type {import('@electric-sql/pglite').PGlite} */
  let h;
  const hq = async (/** @type {string} */ sql, /** @type {unknown[]} */ args = []) => (await h.query(sql, args)).rows;
  const as = async (/** @type {string | null} */ uid, /** @type {() => Promise<any>} */ fn) => {
    const role = uid ? 'authenticated' : 'anon';
    await h.exec(`set test.uid = '${uid || ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
    try { return await fn(); } finally { await h.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
  };
  const keyOf = async (/** @type {string} */ id) => (await hq('select avatar_key::text as k from public.profiles where id = $1', [id]))[0].k;
  const tryWrite = async (/** @type {string} */ uid, /** @type {string} */ sql) => as(uid, async () => { try { await h.exec(sql); return 'ok'; } catch (e) { lastRefusal = String(e?.message || e); return 'refused'; } });
  let lastRefusal = '';
  let keyA; let keyB; let slugA;

  beforeAll(async () => {
    ({ db: h } = await bootHostedChain());
    for (const id of [A, B]) await hq('insert into auth.users (id, email) values ($1, $2) on conflict do nothing', [id, `${id.slice(-4)}@example.test`]);
    for (const id of [A, B]) await hq('insert into public.profiles (id) values ($1) on conflict do nothing', [id]);
    await hq("update public.profiles set external_name = 'Ashen Quill', public_identity_opt_in = true where id = $1", [A]);
    await hq("update public.profiles set external_name = 'Quiet Hand', public_identity_opt_in = false where id = $1", [B]);
    keyA = await keyOf(A); keyB = await keyOf(B);
    await hq("insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict do nothing");
    // the platform's own grant on the storage table (the hosted project grants it; the harness models the table, not the grant):
    // what an account may do there is then the rules' alone
    await h.exec('grant select, insert, update, delete on storage.objects to anon, authenticated;');
    slugA = 'pic-a';
    await hq(`insert into public.settlements (id, user_id, name, tier, data, is_public, public_slug, gallery_share_dm, visibility)
      values ('00000000-0000-0000-0000-0000002230a1', $1, 'Town A', 'town', '{"name":"Town A","tier":"town"}'::jsonb, true, $2, false, 'public')`, [A, slugA]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('the key: each profile\'s own, random, not its account id, unique, and no user can write it', async () => {
    expect(keyA).toMatch(/^[0-9a-f-]{36}$/);
    expect(keyA).not.toBe(A); // anchored: keyA is asserted a key on the line above
    expect(keyA).not.toBe(keyB); // anchored: keyA is asserted a key above
    const [{ upd, sel }] = await hq("select has_column_privilege('authenticated', 'public.profiles', 'avatar_key', 'UPDATE') as upd, has_column_privilege('authenticated', 'public.profiles', 'avatar_url', 'UPDATE') as sel");
    expect(sel).toBe(true);
    expect(upd).toBe(false);
    expect(await tryWrite(A, `update public.profiles set avatar_key = '${keyB}' where id = '${A}'`)).toBe('refused');
    expect(await keyOf(A)).toBe(keyA);
  });

  // THE KEY'S ONE WRITER (the chair's ruling of 11:45 UTC, its (1)): the database's own default, when the account's own profile row
  // is made (handle_new_user, 075, a definer trigger: no execute is granted to anyone); nothing writes it after.
  it('the key\'s one writer: (a) only the account\'s own row, made once; (c) a caller with no account writes none', async () => {
    const C = '00000000-0000-0000-0000-0000000223c3';
    await hq('insert into auth.users (id, email) values ($1, $2)', [C, 'c3@example.test']);
    const [{ k: keyC }] = await hq('select avatar_key::text as k from public.profiles where id = $1', [C]);
    expect(keyC).toMatch(/^[0-9a-f-]{36}$/);
    expect([keyC === keyA, keyC === keyB, await keyOf(A) === keyA, await keyOf(B) === keyB]).toEqual([false, false, true, true]);
    // (c) a visitor (no account) and another account write no profile's key
    expect(await tryWrite(null, `update public.profiles set avatar_key = gen_random_uuid() where id = '${A}'`)).toBe('refused');
    expect(await as(B, async () => { try { return (await hq(`update public.profiles set avatar_key = gen_random_uuid() where id = '${A}' returning id`)).length; } catch { return 0; } })).toBe(0);
    expect(await keyOf(A)).toBe(keyA);
    // the writer is a TRIGGER function (it returns trigger): it carries the hosted default execute grant, as every trigger function
    // does (the standing check leaves trigger functions out), but no visitor or account can call it: a call is refused
    const [{ rt }] = await hq("select prorettype::regtype::text as rt from pg_proc where oid = 'public.handle_new_user()'::regprocedure");
    expect(rt).toBe('trigger');
    for (const uid of [null, B]) {
      expect(await as(uid, async () => { try { await hq('select public.handle_new_user()'); return 'called'; } catch { return 'refused'; } })).toBe('refused');
    }
  });

  // (b) AN OBJECT NAME ONLY IN THE CALLER'S OWN KEY: an owner's upload outside its own key (its account id's folder, another key) is
  // refused (the case below, its second and third lines)
  it('the bucket: an account writes, replaces, lists and sweeps under its own key alone', async () => {
    const own = `${keyA}/${HASH}.webp`;
    expect(await tryWrite(A, `insert into storage.objects (bucket_id, name) values ('avatars', '${own}')`), lastRefusal).toBe('ok');
    expect(await tryWrite(A, `insert into storage.objects (bucket_id, name) values ('avatars', '${keyB}/${HASH}.webp')`)).toBe('refused');
    expect(await tryWrite(A, `insert into storage.objects (bucket_id, name) values ('avatars', '${A}/${HASH}.webp')`)).toBe('refused');
    expect(await tryWrite(null, `insert into storage.objects (bucket_id, name) values ('avatars', '${keyA}/fedcba9876543210.webp')`)).toBe('refused');
    // the owner lists (and so downloads) its own, and replaces it in place (an upsert)
    expect(await as(A, async () => (await hq("select name from storage.objects where bucket_id = 'avatars'")).map((r) => r.name))).toEqual([own]);
    expect(await as(A, async () => (await hq("update storage.objects set metadata = '{\"v\":2}'::jsonb where bucket_id = 'avatars' and name = $1 returning name", [own])).length)).toBe(1);
    // another account and a visitor list nothing of it, replace nothing of it, sweep nothing of it
    expect(await as(B, async () => (await hq("select name from storage.objects where bucket_id = 'avatars'")).length)).toBe(0);
    expect(await as(null, async () => (await hq("select name from storage.objects where bucket_id = 'avatars'")).length)).toBe(0);
    expect(await as(B, async () => (await hq("update storage.objects set metadata = '{}'::jsonb where bucket_id = 'avatars' returning name")).length)).toBe(0);
    expect(await as(B, async () => (await hq("delete from storage.objects where bucket_id = 'avatars' returning name")).length)).toBe(0);
    // the owner sweeps its own
    expect(await as(A, async () => (await hq("delete from storage.objects where bucket_id = 'avatars' and name = $1 returning name", [own])).length)).toBe(1);
  });

  const served = async () => (await as(null, async () => hq('select * from public.get_gallery_dossier($1)', [slugA])))[0];
  const setUrl = (/** @type {string | null} */ url) => hq('update public.profiles set avatar_url = $2 where id = $1', [A, url]);

  it('the read: a picture the maker uploaded under its own key, opted in: its object name alone', async () => {
    await setUrl(`https://abcdefghijklmnopqrst.supabase.co/storage/v1/object/public/avatars/${keyA}/${HASH}.webp`);
    const row = await served();
    expect(Object.keys(row)).toContain('maker_avatar');
    expect(row.maker_avatar).toBe(`${keyA}/${HASH}.webp`);
    expect(JSON.stringify(row)).not.toContain(A); // anchored: the row is asserted to carry its picture on the line above
  });

  it('the read: never another folder, another host, a provider\'s picture, a rung or a maker who has not opted in', async () => {
    const base = 'https://abcdefghijklmnopqrst.supabase.co/storage/v1/object/public/avatars';
    const refused = [
      `${base}/${keyB}/${HASH}.webp`, // another account's key
      `${base}/${A}/${HASH}.webp`, // the account id as the folder
      `${base}/${keyA}/sub/${HASH}.webp`, // a deeper folder
      `https://evil.example/storage/v1/object/public/avatars/${keyA}/${HASH}.webp`, // another host
      `http://abcdefghijklmnopqrst.supabase.co/storage/v1/object/public/avatars/${keyA}/${HASH}.webp`, // not https
      `https://abcdefghijklmnopqrst.supabase.co.evil.example/storage/v1/object/public/avatars/${keyA}/${HASH}.webp`,
      `${base}/${keyA}/${HASH}-128.webp`, // a rung, not the master
      `${base}/${keyA}/${HASH}.webp?x=1`,
      'https://lh3.googleusercontent.com/a/provider-picture', // filled from a sign-in provider
      null,
    ];
    for (const url of refused) {
      await setUrl(url);
      expect((await served()).maker_avatar, String(url)).toBeNull();
    }
    await setUrl(`${base}/${keyA}/${HASH}.webp`);
    await hq('update public.profiles set public_identity_opt_in = false where id = $1', [A]);
    // RE-AIMED (MAKERS 1, THE CHAIR'S NAMED CHANGE, the owner's word of 2026-12-21): the switch off, exactly the maker's own picture
    expect((await served()).maker_avatar, 'the switch off').toBe(`${keyA}/${HASH}.webp`);
    await hq('update public.profiles set public_identity_opt_in = true where id = $1', [A]);
    expect((await served()).maker_avatar, 'anchored: opted in again, served').toBe(`${keyA}/${HASH}.webp`);
  });

  it('the standing check accepts the own-key read rule of the avatars bucket alone, and still refuses an OR', async () => {
    const check = standingCheckSql(FUNCTION_CLASSES, SIGNED_IN_ONLY);
    const rows = await hq(check);
    expect(rows.filter((r) => /storage\.objects/.test(r.function))).toEqual([]);
    await h.exec(`create policy "zz probe: avatars own key or open" on storage.objects for select
      using (bucket_id = 'avatars' and ((storage.foldername(name))[1] = (select p.avatar_key::text from public.profiles p where p.id = auth.uid()) or true))`);
    await h.exec(`create policy "zz probe: another bucket by key" on storage.objects for select
      using (bucket_id = 'gallery-images' and (storage.foldername(name))[1] = (select p.avatar_key::text from public.profiles p where p.id = auth.uid()))`);
    const after = (await hq(check)).map((r) => r.function).filter((f) => /storage\.objects/.test(f));
    expect(after.sort()).toEqual(['rule storage.objects [SELECT]: zz probe: another bucket by key', 'rule storage.objects [SELECT]: zz probe: avatars own key or open']);
    await h.exec('drop policy "zz probe: avatars own key or open" on storage.objects; drop policy "zz probe: another bucket by key" on storage.objects;');
  });
});

/**
 * "FROM THE MAKER", PAGED (GALLERY VISITOR 1; migration 224; the chair's rulings of 09:25 and 11:34 UTC on 2026-12-16, its (2)).
 * The hosted chain, read as a visitor. What is guaranteed:
 *   (a) the read serves no field the old read (list_gallery_more_by_creator) does not serve, and no maker name;
 *   (b) it returns only that maker's settlements that are listed: never the one being read, never an unlisted one, a players'-link
 *       one, one taken down by staff, one under a moderation ban, another maker's, nor any while the maker's account is banned;
 *   (c) its order is likes x 20 + views, highest first, then the day published, newest first, then id; 20 a page by a keyset;
 *   (d) over a fixed set of rows, the pages neither repeat nor skip a settlement.
 */
describe('(224) "From the maker", paged', () => {
  const M = '00000000-0000-0000-0000-0000002240a1';
  const OTHER_MAKER = '00000000-0000-0000-0000-0000002240b2';
  const VOTER = (i) => `00000000-0000-0000-0000-0000002249${String(i).padStart(2, '0')}`;
  const sid = (i) => `00000000-0000-0000-0000-00002241${String(i).padStart(4, '0')}`;
  /** @type {import('@electric-sql/pglite').PGlite} */
  let g;
  const gq = async (/** @type {string} */ sql, /** @type {unknown[]} */ args = []) => (await g.query(sql, args)).rows;
  const anonRead = async (/** @type {string} */ sql, /** @type {unknown[]} */ args = []) => {
    await g.exec("set test.uid = ''; set request.jwt.claim.role = 'anon'; set role anon;");
    try { return await gq(sql, args); } finally { await g.exec('reset role; reset request.jwt.claim.role;'); }
  };
  const page = (/** @type {any[]} */ args) => anonRead('select * from public.list_gallery_from_maker($1, $2, $3, $4)', args);
  const all = async (/** @type {string} */ slug) => {
    const seen = [];
    let cur = [slug, null, null, null];
    for (let n = 0; n < 20; n += 1) {
      const rows = await page(cur);
      if (!rows.length) break;
      expect(rows.length, 'a page holds at most 20').toBeLessThanOrEqual(20);
      seen.push(...rows);
      const last = rows.at(-1);
      cur = [slug, Number(last.net_votes) * 20 + Number(last.view_count), last.published_at, last.id];
    }
    return seen;
  };
  const LISTED = 45; // three pages: 20, 20, 5
  const mk = async (/** @type {number} */ i, /** @type {Record<string, unknown>} */ o = {}) => {
    const row = { owner: M, isPublic: true, views: 0, published: '2026-10-01T00:00:00Z', ...o };
    await gq(`insert into public.settlements (id, user_id, name, tier, data, is_public, public_slug, view_count, published_at, unlisted_slug, visibility)
      values ($1, $2, $3, 'town', '{"name":"T","tier":"town"}'::jsonb, $4, $5, $6, $7, $8, $9)`,
    [sid(i), row.owner, `T${i}`, row.isPublic, row.isPublic ? `fm-${i}` : null, row.views, row.published, row.link || null, row.link ? 'unlisted' : 'public']);
  };

  beforeAll(async () => {
    ({ db: g } = await bootHostedChain());
    for (const id of [M, OTHER_MAKER, ...Array.from({ length: 6 }, (_, i) => VOTER(i))]) await gq('insert into auth.users (id, email) values ($1, $2) on conflict do nothing', [id, `${id.slice(-6)}@example.test`]);
    await gq("update public.profiles set external_name = 'Zq Maker Name', display_name = 'Zq Display', public_identity_opt_in = false, tier = 'premium' where id = $1", [M]);
    await gq("update public.profiles set tier = 'premium' where id = $1", [OTHER_MAKER]);
    await mk(0, { views: 1 }); // the one being read
    // 45 listed, with ties: views cycle 0..4, a few likes, and days that repeat
    for (let i = 1; i <= LISTED; i += 1) await mk(i, { views: i % 5, published: `2026-10-${String(1 + (i % 3)).padStart(2, '0')}T00:00:00Z` });
    for (const [i, voters] of [[3, 2], [7, 1], [11, 6], [20, 1]]) for (let v = 0; v < voters; v += 1) await gq('insert into public.gallery_votes (settlement_id, user_id) values ($1, $2)', [sid(i), VOTER(v)]);
    await mk(100, { isPublic: false }); // unlisted
    await mk(101, { isPublic: false, link: 'fm-link-101' }); // a players' link alone
    // each in the product's own order: shared first, then taken down or banned by the write the admin's own road makes
    // (053's take-down: the flag and unpublished; 171's ban: the flag, unpublished and no link)
    await mk(102); await gq('update public.settlements set admin_deleted_at = now(), is_public = false where id = $1', [sid(102)]); // taken down
    await mk(103); await gq("update public.settlements set moderation_banned_at = now(), is_public = false, is_featured = false, is_curated = false, unlisted_slug = null, visibility = 'public' where id = $1", [sid(103)]); // banned
    await mk(104, { owner: OTHER_MAKER, views: 999 }); // another maker's
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('224_gallery_from_the_maker.sql is present', () => {
    expect(existsSync(resolve(MIGRATIONS_DIR, '224_gallery_from_the_maker.sql'))).toBe(true);
  });

  it('(a) no field the old read does not serve, and no maker name', async () => {
    const rows = await page(['fm-0', null, null, null]);
    expect(rows.length).toBe(20);
    const old = await anonRead('select * from public.list_gallery_more_by_creator($1, 6)', ['fm-0']);
    expect(old.length).toBeGreaterThan(0);
    const oldKeys = new Set(Object.keys(old[0]));
    expect(Object.keys(rows[0]).filter((k) => !oldKeys.has(k))).toEqual([]);
    expect(Object.keys(rows[0])).not.toContain('author_name'); // anchored: the row's keys are read on the line above
    const s = JSON.stringify(rows);
    expect(s).toContain('fm-'); // the rows are the listings
    expect(s).not.toMatch(/Zq Maker Name|Zq Display/); // anchored: the rows are asserted present on the line above
    expect(s).not.toContain(M); // anchored: the rows are asserted present above
  });

  it('(b) only the maker\'s listed settlements: never the one read, unlisted, a players\' link, taken down, banned, or another maker\'s', async () => {
    const ids = (await all('fm-0')).map((r) => r.id);
    expect(ids.length).toBe(LISTED);
    expect(new Set(ids)).toEqual(new Set(Array.from({ length: LISTED }, (_, i) => sid(i + 1))));
    for (const i of [0, 100, 101, 102, 103, 104]) expect(ids, `settlement ${i}`).not.toContain(sid(i)); // anchored: the whole set is asserted equal above
    // a source that is not listed names no maker; a banned maker's account shows nothing
    expect(await page(['fm-100', null, null, null])).toEqual([]);
    await gq('update public.profiles set banned_at = now() where id = $1', [M]);
    expect(await page(['fm-0', null, null, null])).toEqual([]);
    await gq('update public.profiles set banned_at = null where id = $1', [M]);
    expect((await page(['fm-0', null, null, null])).length, 'anchored: in good standing again').toBe(20);
  });

  it('(c) the order: likes x 20 + views, then the day published, newest first, then id', async () => {
    const rows = await all('fm-0');
    const key = (r) => [Number(r.net_votes) * 20 + Number(r.view_count), new Date(r.published_at).getTime(), r.id];
    const sorted = [...rows].sort((a, b) => {
      const [x, y] = [key(a), key(b)];
      return y[0] - x[0] || y[1] - x[1] || (y[2] > x[2] ? 1 : y[2] < x[2] ? -1 : 0);
    });
    expect(rows.map((r) => r.id)).toEqual(sorted.map((r) => r.id));
    expect(rows[0].id).toBe(sid(11)); // six likes: 120 and more
  });

  it('(d) over a fixed set of rows, the pages neither repeat nor skip a settlement', async () => {
    const sizes = [];
    let cur = ['fm-0', null, null, null];
    const seen = [];
    for (;;) {
      const rows = await page(cur);
      if (!rows.length) break;
      sizes.push(rows.length);
      seen.push(...rows.map((r) => r.id));
      const last = rows.at(-1);
      cur = ['fm-0', Number(last.net_votes) * 20 + Number(last.view_count), last.published_at, last.id];
    }
    expect(sizes).toEqual([20, 20, 5]);
    expect(seen.length).toBe(new Set(seen).size);
    expect(new Set(seen)).toEqual(new Set(Array.from({ length: LISTED }, (_, i) => sid(i + 1))));
  });
});
