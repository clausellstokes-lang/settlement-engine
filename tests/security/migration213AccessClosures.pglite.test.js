/**
 * migration213AccessClosures.pglite.test.js — what migration 213 closes, on the WHOLE chain as the
 * hosted platform runs it (tests/security/hostedDefaultHarness.js), and the legitimate roads it keeps.
 *
 * Each part is shown THREE ways: as it stands on the chain to 212 (before 213), as it stands on the
 * whole chain (after 213), and the road its legitimate caller takes, still working after 213.
 *   1. set_featured, set_featured_map and set_curated: closed to visitors; each refuses a caller
 *      with no staff role by itself. A signed-in admin still features and curates.
 *   2. gallery_comments: its author's direct-update rule is removed; the comment functions
 *      (add, list, delete) still work.
 *   3. founder_seats: its holder's direct-update rule is removed; set_founder_display_optin and
 *      the service role still write.
 *   4. storage.objects: the read rules of the three image buckets (gallery-images, map-backdrops,
 *      avatars) are narrowed to the caller's own folder; the owner still uploads, replaces
 *      (upsert) and removes in their own folder.
 *
 * WHAT PGLITE CANNOT SHOW: the public URL road. A public bucket's files are served at
 * /storage/v1/object/public/<bucket>/<path> by the storage server, which does not read these
 * rules; PGlite has no storage server. What it can show is the half that is the database's: the
 * three bucket rows stay public. storage.objects here is the harness's model (its table, the
 * platform's grants and its (bucket_id, name) uniqueness are given below, as the hosted project
 * has them).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bootHostedChain, ENVIRONMENTAL_FAILURE, MIGRATIONS_DIR, migrationFiles, standingCheckSql } from './hostedDefaultHarness.js';
import { FUNCTION_CLASSES, SIGNED_IN_ONLY } from './functionGrantClasses.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget

const ADMIN = '21200000-0000-4000-8000-000000000001';
const AUTHOR = '21200000-0000-4000-8000-000000000002';
const HOLDER = '21200000-0000-4000-8000-000000000003';
const OTHER = '21200000-0000-4000-8000-000000000004';
const SUPPORT = '21200000-0000-4000-8000-000000000005';
const PRIVATE_TOWN = '21200000-0000-4000-8000-0000000000a2';
const TOWN = '21200000-0000-4000-8000-0000000000a1';
const MAP = '21200000-0000-4000-8000-0000000000b1';
const COMMENT = '21200000-0000-4000-8000-0000000000c1';
const BUCKETS = ['gallery-images', 'map-backdrops', 'avatars'];
const STAFF_FUNCTIONS = [
  'set_featured(uuid,boolean,integer)',
  'set_featured_map(uuid,boolean,integer)',
  'set_curated(uuid,boolean,integer)',
];

/** The fixture every chain gets: four accounts (one admin), a public town and map, a comment, a held seat, and one file per bucket in the author's folder. */
async function seed(db) {
  await db.exec(`
    insert into auth.users (id, email) values
      ('${ADMIN}', 'admin@example.test'), ('${AUTHOR}', 'author@example.test'),
      ('${HOLDER}', 'holder@example.test'), ('${OTHER}', 'other@example.test'), ('${SUPPORT}', 'support@example.test');
    update public.profiles set role = 'admin' where id = '${ADMIN}';
    update public.profiles set role = 'support' where id = '${SUPPORT}';
    insert into public.settlements (id, user_id, name, tier, data, is_public)
      values ('${PRIVATE_TOWN}', '${AUTHOR}', 'Hidden', 'village', '{}'::jsonb, false);
    insert into public.settlements (id, user_id, name, tier, data, is_public, public_slug, published_at)
      values ('${TOWN}', '${AUTHOR}', 'Testford', 'village', '{}'::jsonb, true, 'testford-212', now());
    insert into public.saved_maps (id, user_id, name, is_public, public_slug, published_at)
      values ('${MAP}', '${AUTHOR}', 'Test map', true, 'test-map-212', now());
    insert into public.gallery_comments (id, settlement_id, user_id, body)
      values ('${COMMENT}', '${TOWN}', '${AUTHOR}', 'A fine town.');
    update public.founder_seats set holder_user_id = '${HOLDER}', held_since = now() where seat_id = 1;
    -- The hosted project's storage.objects: the platform grants the two roles the table (its rules
    -- decide the rows) and keeps one object per (bucket_id, name).
    grant select, insert, update, delete on storage.objects to anon, authenticated;
    create unique index if not exists storage_objects_bucket_name on storage.objects (bucket_id, name);
  `);
  for (const b of BUCKETS) {
    await db.query('insert into storage.objects (bucket_id, name, owner) values ($1, $2, $3)', [b, `${await ownFolder(db, b)}/cover.jpg`, AUTHOR]);
  }
}

/**
 * The author's own folder in a bucket. RE-AIMED BY 223 (GALLERY VISITOR 1, unit (54); signed by the twenty-first chair at 11:45 UTC
 * on 2026-12-16, its (2), the avatars arm alone): on a chain that carries 223, the avatars bucket's own folder is the author's own
 * avatar key (was: the author's account id, in every bucket); the other two buckets keep the account id.
 */
async function ownFolder(db, bucket) {
  if (bucket !== 'avatars') return AUTHOR;
  const has = (await db.query("select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'avatar_key'")).rows.length > 0;
  return has ? (await db.query('select avatar_key::text as k from public.profiles where id = $1', [AUTHOR])).rows[0].k : AUTHOR;
}

/** Run `sql` as `role` (with `uid` as auth.uid()), and say what happened: { rows, count } or { error }. */
async function as(db, role, uid, sql, params = []) {
  await db.exec(`set test.uid = '${uid ?? ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try {
    const r = await db.query(sql, params);
    return { rows: r.rows, count: r.affectedRows ?? 0 };
  } catch (e) {
    return { error: String(e?.message || e) };
  } finally {
    await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;');
  }
}

const canExecute = async (db, role, sig) =>
  (await db.query(`select has_function_privilege('${role}', 'public.${sig}'::regprocedure, 'execute') as ok`)).rows[0].ok;
const policyNames = async (db, schema, table) =>
  (await db.query('select policyname from pg_policies where schemaname = $1 and tablename = $2 order by 1', [schema, table])).rows.map((r) => r.policyname);
const one = async (db, sql) => (await db.query(sql)).rows[0];

/** 213's own text, and its PART 2 loop (the by-property drop), never a copy. */
const SRC_212 = readFileSync(join(MIGRATIONS_DIR, migrationFiles().find((f) => f.startsWith('213_'))), 'utf8');
const LOOP_212 = SRC_212.slice(SRC_212.indexOf('do $$\ndeclare\n  r record;'), SRC_212.indexOf('end $$;', SRC_212.indexOf('do $$\ndeclare\n  r record;')) + 7);
const ticketNo = (t) => Number(String(t).replace(/^SF-/, ''));
const LOOP_DROPS = [
  'founder_seats UPDATE Holder updates own founder seat',
  'gallery_comment_reports INSERT Users can report gallery comments',
  'gallery_comments INSERT Users can comment on public settlements',
  'gallery_comments UPDATE Users can soft delete their own gallery comments',
  'gallery_map_reports INSERT Users can report public maps',
  'gallery_reactions DELETE Users can remove their own gallery reactions',
  'gallery_reactions INSERT Users can react to public settlements',
  'gallery_reports INSERT Users can report public gallery dossiers',
  'gallery_votes DELETE Users can remove their own gallery votes',
  'gallery_votes INSERT Users can upvote public settlements',
];
/** Run `sql` (one or many statements) and return the notices of the given severity, as 'table CMD name' for 213's drops. */
async function noticesOf(db, sql, severity = 'NOTICE') {
  const seen = [];
  await db.exec(sql, { onNotice: (n) => { if (n.severity === severity) seen.push(n.message); } });
  return seen;
}
const dropsIn = (notices) => notices.map((m) => /^213: dropped the (\w+) rule "(.+)" on public\.(\w+)/.exec(m)).filter(Boolean)
  .map(([, cmd, name, table]) => `${table} ${cmd} ${name}`).sort();

let before; // the chain to 212
let after; // the whole chain

beforeAll(async () => {
  before = await bootHostedChain({ upTo: 212 });
  after = await bootHostedChain();
  await seed(before.db);
  await seed(after.db);
}, PGLITE_BOOT_TIMEOUT_MS);

afterAll(async () => {
  await before?.db.close();
  await after?.db.close();
});

describe('the chain', () => {
  it('carries 212, and replays with no failure but PGlite lacking pg_cron', () => {
    expect(migrationFiles().some((f) => f.startsWith('213_'))).toBe(true);
    expect(after.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });
});

describe('1. the featuring and curating functions', () => {
  it('before 213: a visitor holds execute on all three', async () => {
    for (const sig of STAFF_FUNCTIONS) expect(await canExecute(before.db, 'anon', sig)).toBe(true);
  });
  it('before 213: a call with no role is not refused by the function itself', async () => {
    const r = await as(before.db, 'anon', null, `select public.set_curated('${TOWN}', false, null)`);
    expect(r.error).toBeUndefined();
  });
  it('after 213: a visitor holds execute on none of the three, and a call is refused', async () => {
    for (const sig of STAFF_FUNCTIONS) expect(await canExecute(after.db, 'anon', sig)).toBe(false);
    for (const call of [
      `select public.set_featured('${TOWN}', true, 1)`,
      `select public.set_featured_map('${MAP}', true, 1)`,
      `select public.set_curated('${TOWN}', true, 1)`,
    ]) expect((await as(after.db, 'anon', null, call)).error).toMatch(/permission denied/);
    expect(await one(after.db, `select is_featured, is_curated from public.settlements where id = '${TOWN}'`)).toEqual({ is_featured: false, is_curated: false });
    expect(await one(after.db, `select is_featured from public.saved_maps where id = '${MAP}'`)).toEqual({ is_featured: false });
  });
  it('after 213: each refuses a caller with no role by itself, even the owner, who always holds execute', async () => {
    for (const call of [
      `select public.set_featured('${TOWN}', true, 1)`,
      `select public.set_featured_map('${MAP}', true, 1)`,
      `select public.set_curated('${TOWN}', true, 1)`,
    ]) expect(await after.db.query(call).then(() => 'executed', (e) => String(e.message))).toMatch(/Only admins/);
    expect(await one(after.db, `select is_featured, is_curated from public.settlements where id = '${TOWN}'`)).toEqual({ is_featured: false, is_curated: false });
  });
  it('after 213: signed-in users keep execute on all three', async () => {
    for (const sig of STAFF_FUNCTIONS) expect(await canExecute(after.db, 'authenticated', sig)).toBe(true);
  });
  it('after 213: a signed-in non-admin is refused by all three', async () => {
    for (const call of [
      `select public.set_featured('${TOWN}', true, 1)`,
      `select public.set_featured_map('${MAP}', true, 1)`,
      `select public.set_curated('${TOWN}', true, 1)`,
    ]) expect((await as(after.db, 'authenticated', OTHER, call)).error).toMatch(/Only admins/);
  });
  it('after 213: a signed-in support-role user is refused by all three', async () => {
    for (const call of [
      `select public.set_featured('${TOWN}', true, 1)`,
      `select public.set_featured_map('${MAP}', true, 1)`,
      `select public.set_curated('${TOWN}', true, 1)`,
    ]) expect((await as(after.db, 'authenticated', SUPPORT, call)).error).toMatch(/Only admins/);
  });
  it('after 213: a signed-in admin features and curates a public town and features a public map, then undoes each', async () => {
    expect((await as(after.db, 'authenticated', ADMIN, `select public.set_featured('${TOWN}', true, 2)`)).error).toBeUndefined();
    expect((await as(after.db, 'authenticated', ADMIN, `select public.set_curated('${TOWN}', true, 3)`)).error).toBeUndefined();
    expect((await as(after.db, 'authenticated', ADMIN, `select public.set_featured_map('${MAP}', true, 4)`)).error).toBeUndefined();
    expect(await one(after.db, `select is_featured, featured_order, is_curated, curated_order from public.settlements where id = '${TOWN}'`))
      .toEqual({ is_featured: true, featured_order: 2, is_curated: true, curated_order: 3 });
    expect(await one(after.db, `select is_featured, featured_order from public.saved_maps where id = '${MAP}'`)).toEqual({ is_featured: true, featured_order: 4 });
    expect((await as(after.db, 'authenticated', ADMIN, `select public.set_featured('${TOWN}', false, null)`)).error).toBeUndefined();
    expect((await as(after.db, 'authenticated', ADMIN, `select public.set_curated('${TOWN}', false, null)`)).error).toBeUndefined();
    expect((await as(after.db, 'authenticated', ADMIN, `select public.set_featured_map('${MAP}', false, null)`)).error).toBeUndefined();
    expect(await one(after.db, `select is_featured, is_curated from public.settlements where id = '${TOWN}'`)).toEqual({ is_featured: false, is_curated: false });
    expect(await one(after.db, `select is_featured from public.saved_maps where id = '${MAP}'`)).toEqual({ is_featured: false });
    // Each call wrote its audit row with the admin as the actor.
    const audit = (await after.db.query(`select actor_id::text as actor, action from public.admin_actions
      where action like 'gallery_%' order by created_at, action`)).rows;
    expect(audit.length).toBe(6);
    expect(audit.every((a) => a.actor === ADMIN)).toBe(true);
  });
});

describe("2. gallery_comments: the author's direct-update rule", () => {
  const RULE = 'Users can soft delete their own gallery comments';
  it('before 213: the rule stands, and the author changes their row directly', async () => {
    expect(await policyNames(before.db, 'public', 'gallery_comments')).toContain(RULE);
    const r = await as(before.db, 'authenticated', AUTHOR, `update public.gallery_comments set updated_at = now() where id = '${COMMENT}'`);
    expect(r).toMatchObject({ count: 1 });
  });
  it('after 213: the rule is removed, and a direct update by the author changes no row', async () => {
    expectPresentThenAbsent(await policyNames(before.db, 'public', 'gallery_comments'), await policyNames(after.db, 'public', 'gallery_comments'), RULE);
    const r = await as(after.db, 'authenticated', AUTHOR, `update public.gallery_comments set body = 'changed', updated_at = now() where id = '${COMMENT}'`);
    expect(r.error ?? r.count).toBe(0);
    expect(await one(after.db, `select body from public.gallery_comments where id = '${COMMENT}'`)).toEqual({ body: 'A fine town.' });
  });
  it('after 213: the author adds, lists and deletes a comment through the comment functions', async () => {
    const added = await as(after.db, 'authenticated', AUTHOR, 'select public.add_gallery_comment($1, $2) as r', [TOWN, 'Another fine word.']);
    expect(added.error).toBeUndefined();
    const listed = await as(after.db, 'authenticated', AUTHOR, 'select * from public.list_gallery_comments($1)', [TOWN]);
    expect(listed.error).toBeUndefined();
    expect(listed.rows.map((r) => r.body)).toEqual(expect.arrayContaining(['A fine town.', 'Another fine word.']));
    const deleted = await as(after.db, 'authenticated', AUTHOR, 'select public.delete_gallery_comment($1)', [COMMENT]);
    expect(deleted.error).toBeUndefined();
    expect((await one(after.db, `select deleted_at is not null as gone from public.gallery_comments where id = '${COMMENT}'`)).gone).toBe(true);
  });
});

describe("2b. gallery_comments: the direct insert rule", () => {
  const RULE = 'Users can comment on public settlements';
  it('before 213: the rule stands, and the town\'s author adds a comment row directly', async () => {
    expect(await policyNames(before.db, 'public', 'gallery_comments')).toContain(RULE);
    const r = await as(before.db, 'authenticated', AUTHOR, 'insert into public.gallery_comments (settlement_id, user_id, body) values ($1, $2, $3)', [TOWN, AUTHOR, 'Hello.']);
    expect(r).toMatchObject({ count: 1 });
  });
  it('after 213: the rule is removed, and the same direct insert is refused', async () => {
    expectPresentThenAbsent(await policyNames(before.db, 'public', 'gallery_comments'), await policyNames(after.db, 'public', 'gallery_comments'), RULE);
    const r = await as(after.db, 'authenticated', AUTHOR, 'insert into public.gallery_comments (settlement_id, user_id, body) values ($1, $2, $3)', [TOWN, AUTHOR, 'Hello.']);
    expect(r.error).toMatch(/row-level security/);
  });
  it('after 213: a signed-in user comments through the function, and another reports it through the function', async () => {
    const added = await as(after.db, 'authenticated', OTHER, 'select public.add_gallery_comment($1, $2) as r', [TOWN, 'A word through the function.']);
    expect(added.error).toBeUndefined();
    const row = await one(after.db, `select id from public.gallery_comments where user_id = '${OTHER}' and body = 'A word through the function.'`);
    expect(row?.id).toBeTruthy();
    const reported = await as(after.db, 'authenticated', AUTHOR, 'select public.report_gallery_comment($1, $2, $3)', [row.id, 'spam', 'Reported through the function.']);
    expect(reported.error).toBeUndefined();
    expect((await one(after.db, `select count(*)::int as n from public.gallery_comment_reports where comment_id = '${row.id}' and user_id = '${AUTHOR}'`)).n).toBe(1);
  });
});

describe('2c. votes, reactions and reports: written only through their functions', () => {
  it("before 213: the town's author votes and unvotes, reacts and un-reacts, and files each report, directly", async () => {
    const w = (sql, params) => as(before.db, 'authenticated', AUTHOR, sql, params);
    expect(await w('insert into public.gallery_votes (settlement_id, user_id) values ($1, $2)', [TOWN, AUTHOR])).toMatchObject({ count: 1 });
    expect(await w('delete from public.gallery_votes where settlement_id = $1 and user_id = $2', [TOWN, AUTHOR])).toMatchObject({ count: 1 });
    expect(await w("insert into public.gallery_reactions (settlement_id, user_id, reaction_key) values ($1, $2, 'worth_walking')", [TOWN, AUTHOR])).toMatchObject({ count: 1 });
    expect(await w('delete from public.gallery_reactions where settlement_id = $1 and user_id = $2', [TOWN, AUTHOR])).toMatchObject({ count: 1 });
    expect(await w("insert into public.gallery_reports (settlement_id, user_id, reason, body, status) values ($1, $2, 'spam', 'b', 'open')", [TOWN, AUTHOR])).toMatchObject({ count: 1 });
    expect(await w("insert into public.gallery_map_reports (map_id, user_id, reason, body, status) values ($1, $2, 'spam', 'b', 'open')", [MAP, AUTHOR])).toMatchObject({ count: 1 });
    expect(await w("insert into public.gallery_comment_reports (comment_id, user_id, reason, body, status) values ($1, $2, 'spam', 'b', 'open')", [COMMENT, AUTHOR])).toMatchObject({ count: 1 });
  });
  it('after 213: each of those direct writes is refused (an insert by the rules; a delete removes nothing)', async () => {
    const w = (sql, params) => as(after.db, 'authenticated', AUTHOR, sql, params);
    expect((await w('insert into public.gallery_votes (settlement_id, user_id) values ($1, $2)', [TOWN, AUTHOR])).error).toMatch(/row-level security/);
    expect((await w("insert into public.gallery_reactions (settlement_id, user_id, reaction_key) values ($1, $2, 'worth_walking')", [TOWN, AUTHOR])).error).toMatch(/row-level security/);
    expect((await w("insert into public.gallery_reports (settlement_id, user_id, reason, body, status) values ($1, $2, 'spam', 'b', 'open')", [TOWN, AUTHOR])).error).toMatch(/row-level security/);
    expect((await w("insert into public.gallery_map_reports (map_id, user_id, reason, body, status) values ($1, $2, 'spam', 'b', 'open')", [MAP, AUTHOR])).error).toMatch(/row-level security/);
    expect((await w("insert into public.gallery_comment_reports (comment_id, user_id, reason, body, status) values ($1, $2, 'spam', 'b', 'open')", [COMMENT, AUTHOR])).error).toMatch(/row-level security/);
    await after.db.query('insert into public.gallery_votes (settlement_id, user_id) values ($1, $2)', [TOWN, AUTHOR]);
    await after.db.query("insert into public.gallery_reactions (settlement_id, user_id, reaction_key) values ($1, $2, 'worth_walking')", [TOWN, AUTHOR]);
    expect(await w('delete from public.gallery_votes where settlement_id = $1 and user_id = $2', [TOWN, AUTHOR])).toMatchObject({ count: 0 });
    expect(await w('delete from public.gallery_reactions where settlement_id = $1 and user_id = $2', [TOWN, AUTHOR])).toMatchObject({ count: 0 });
    await after.db.query('delete from public.gallery_votes where user_id = $1', [AUTHOR]);
    await after.db.query('delete from public.gallery_reactions where user_id = $1', [AUTHOR]);
  });
  it('after 213: a signed-in user votes and unvotes, reacts and un-reacts, and files each report through the functions', async () => {
    const f = (sql, params) => as(after.db, 'authenticated', OTHER, sql, params);
    const votes = async () => (await one(after.db, `select count(*)::int as n from public.gallery_votes where settlement_id = '${TOWN}' and user_id = '${OTHER}'`)).n;
    const reacts = async () => (await one(after.db, `select count(*)::int as n from public.gallery_reactions where settlement_id = '${TOWN}' and user_id = '${OTHER}'`)).n;
    expect((await f('select public.toggle_gallery_vote($1)', [TOWN])).error).toBeUndefined();
    expect(await votes()).toBe(1);
    expect((await f('select public.toggle_gallery_vote($1)', [TOWN])).error).toBeUndefined();
    expect(await votes()).toBe(0);
    expect((await f("select public.toggle_gallery_reaction($1, 'worth_walking')", [TOWN])).error).toBeUndefined();
    expect(await reacts()).toBe(1);
    expect((await f("select public.toggle_gallery_reaction($1, 'worth_walking')", [TOWN])).error).toBeUndefined();
    expect(await reacts()).toBe(0);
    expect((await f("select public.report_gallery_dossier($1, 'spam', 'Through the function.')", [TOWN])).error).toBeUndefined();
    expect((await f("select public.report_gallery_map($1, 'spam', 'Through the function.')", [MAP])).error).toBeUndefined();
    const comment = (await after.db.query(`insert into public.gallery_comments (settlement_id, user_id, body)
      values ('${TOWN}', '${AUTHOR}', 'A word to report.') returning id`)).rows[0].id;
    expect((await f("select public.report_gallery_comment($1, 'spam', 'Through the function.')", [comment])).error).toBeUndefined();
    for (const [t, col, id] of [['gallery_reports', 'settlement_id', TOWN], ['gallery_map_reports', 'map_id', MAP], ['gallery_comment_reports', 'comment_id', comment]]) {
      expect((await one(after.db, `select count(*)::int as n from public.${t} where ${col} = '${id}' and user_id = '${OTHER}'`)).n).toBe(1);
    }
  });
  it("after 213: the functions' own guards still refuse (an unknown reaction; a town that is not public)", async () => {
    const f = (sql, params) => as(after.db, 'authenticated', OTHER, sql, params);
    expect((await f("select public.toggle_gallery_reaction($1, 'not_a_reaction')", [TOWN])).error).toMatch(/Unknown reaction/);
    expect((await f('select public.toggle_gallery_vote($1)', [PRIVATE_TOWN])).error).toMatch(/not public/);
    expect((await f("select public.toggle_gallery_reaction($1, 'worth_walking')", [PRIVATE_TOWN])).error).toMatch(/not public/);
  });
});

describe("2d. 213's by-property drop (PART 2's loop)", () => {
  it('on the chain to 203 and on the chain to 212 it drops exactly the end-user write rules of the seven tables, each named in a NOTICE', async () => {
    for (const upTo of [203, 212]) {
      const c = await bootHostedChain({ upTo });
      try {
        expect(dropsIn(await noticesOf(c.db, LOOP_212))).toEqual(LOOP_DROPS);
        expect(dropsIn(await noticesOf(c.db, LOOP_212))).toEqual([]);
      } finally {
        await c.db.close();
      }
    }
  }, PGLITE_BOOT_TIMEOUT_MS);
  it('it drops a rule under another name and one written FOR ALL, and keeps a staff-only rule and a service-role rule', async () => {
    await after.db.exec(`create policy zz_stranger on public.gallery_comments for insert with check (auth.uid() = user_id);
      create policy zz_all on public.gallery_votes for all using (auth.uid() = user_id);
      create policy zz_staff on public.gallery_reports for update using (public.current_user_is_support_or_higher()) with check (public.current_user_is_support_or_higher());
      create policy zz_service on public.gallery_reactions for all to service_role using (true);`);
    try {
      expect(dropsIn(await noticesOf(after.db, LOOP_212))).toEqual(['gallery_comments INSERT zz_stranger', 'gallery_votes ALL zz_all']);
      const kept = (await after.db.query("select policyname from pg_policies where policyname like 'zz_%' order by 1")).rows.map((r) => r.policyname);
      expect(kept).toEqual(['zz_service', 'zz_staff']);
    } finally {
      await after.db.exec('drop policy if exists zz_stranger on public.gallery_comments; drop policy if exists zz_all on public.gallery_votes; drop policy zz_staff on public.gallery_reports; drop policy zz_service on public.gallery_reactions;');
    }
  });
});

describe("2e. 213's by-property drop keeps a rule only when BOTH its expressions call a staff test", () => {
  it('it drops a rule whose USING calls a staff test but whose CHECK does not, and one the other way round', async () => {
    await after.db.exec(`create policy zz_half_using on public.gallery_reports for update using (public.current_user_is_support_or_higher()) with check (true);
      create policy zz_half_check on public.gallery_votes for update using (true) with check (public.current_user_is_privileged());`);
    try {
      expect(dropsIn(await noticesOf(after.db, LOOP_212))).toEqual(['gallery_reports UPDATE zz_half_using', 'gallery_votes UPDATE zz_half_check']);
      expect((await after.db.query("select policyname from pg_policies where policyname like 'zz_half_%'")).rows).toEqual([]);
    } finally {
      await after.db.exec('drop policy if exists zz_half_using on public.gallery_reports; drop policy if exists zz_half_check on public.gallery_votes;');
    }
  });
});

describe("2f. 213's by-property drop keeps a rule only when each expression IS a bare staff call", () => {
  it('it drops a rule that ORs a staff call with an end-user branch, and one written with has_role; a bare staff rule is kept', async () => {
    await after.db.exec(`create policy zz_or on public.gallery_comments for update
        using (public.current_user_is_support_or_higher() or auth.uid() = user_id)
        with check (public.current_user_is_support_or_higher() or auth.uid() = user_id);
      create policy zz_has_role on public.gallery_votes for delete using (public.has_role(auth.uid(), array['admin']));
      create policy zz_bare on public.gallery_reports for update using (public.current_user_is_privileged()) with check (public.current_user_is_privileged());`);
    try {
      expect(dropsIn(await noticesOf(after.db, LOOP_212))).toEqual(['gallery_comments UPDATE zz_or', 'gallery_votes DELETE zz_has_role']);
      expect((await after.db.query("select policyname from pg_policies where policyname in ('zz_or', 'zz_has_role', 'zz_bare')")).rows.map((r) => r.policyname)).toEqual(['zz_bare']);
    } finally {
      await after.db.exec('drop policy if exists zz_or on public.gallery_comments; drop policy if exists zz_has_role on public.gallery_votes; drop policy if exists zz_bare on public.gallery_reports;');
    }
  });
});

describe("3. founder_seats: the holder's direct-update rule", () => {
  const RULE = 'Holder updates own founder seat';
  it('before 213: the rule stands, and the holder changes their seat row directly', async () => {
    expect(await policyNames(before.db, 'public', 'founder_seats')).toContain(RULE);
    const r = await as(before.db, 'authenticated', HOLDER, 'update public.founder_seats set updated_at = now()');
    expect(r).toMatchObject({ count: 1 });
  });
  it('after 213: the rule is removed, and a direct update by the holder changes no row', async () => {
    expectPresentThenAbsent(await policyNames(before.db, 'public', 'founder_seats'), await policyNames(after.db, 'public', 'founder_seats'), RULE);
    const r = await as(after.db, 'authenticated', HOLDER, "update public.founder_seats set display_name_status = 'approved'");
    expect(r.error ?? r.count).toBe(0);
    expect(await one(after.db, 'select display_name_status from public.founder_seats where seat_id = 1')).toEqual({ display_name_status: 'pending' });
  });
  it('after 213: the holder sets their display name through set_founder_display_optin, and it waits for moderation', async () => {
    const r = await as(after.db, 'authenticated', HOLDER, "select public.set_founder_display_optin('Holder Name', null) as r");
    expect(r.error).toBeUndefined();
    expect(await one(after.db, 'select display_name_optin, display_name_status from public.founder_seats where seat_id = 1'))
      .toEqual({ display_name_optin: 'Holder Name', display_name_status: 'pending' });
  });
  it('after 213: the service role still writes the seat row', async () => {
    const r = await as(after.db, 'service_role', null, "update public.founder_seats set security_status = 'flagged' where seat_id = 1");
    expect(r).toMatchObject({ count: 1 });
    await after.db.exec("update public.founder_seats set security_status = 'normal' where seat_id = 1");
  });
});

describe('4. storage.objects: the read rules of the three image buckets', () => {
  const visible = async (db, role, uid) =>
    (await as(db, role, uid, 'select bucket_id, name from storage.objects order by bucket_id, name')).rows;
  const authorFiles = BUCKETS.map((b) => ({ bucket_id: b, name: `${AUTHOR}/cover.jpg` })).sort((a, b) => a.bucket_id.localeCompare(b.bucket_id));
  // (54), signed at 11:45 (2): on the whole chain the author's avatars file stands in the author's own key folder
  const ownFilesAfter = async () => (await Promise.all(BUCKETS.map(async (b) => ({ bucket_id: b, name: `${await ownFolder(after.db, b)}/cover.jpg` }))))
    .sort((a, b) => a.bucket_id.localeCompare(b.bucket_id));
  it("before 213: a visitor and another signed-in user each read the author's files in all three buckets", async () => {
    expect(await visible(before.db, 'anon', null)).toEqual(authorFiles);
    expect(await visible(before.db, 'authenticated', OTHER)).toEqual(authorFiles);
  });
  it("after 213: a visitor reads none of them, and another signed-in user reads none of them", async () => {
    expect(await visible(after.db, 'anon', null)).toEqual([]);
    expect(await visible(after.db, 'authenticated', OTHER)).toEqual([]);
  });
  it('after 213: each read rule is scoped to its bucket and the caller\'s own folder', async () => {
    const rules = (await after.db.query(`select policyname, qual from pg_policies
      where schemaname = 'storage' and tablename = 'objects' and cmd = 'SELECT' order by policyname`)).rows;
    expect(rules.length).toBe(3);
    for (const b of BUCKETS) {
      const rule = rules.find((r) => r.qual.includes(`'${b}'`));
      // RE-AIMED BY 223, the avatars arm alone (signed at 11:45 (2)): its folder is the caller's own avatar key (was: auth.uid())
      if (b === 'avatars') expect(rule?.qual).toMatch(/foldername\(name\)\)\[1\] = \( SELECT \(p\.avatar_key\)::text AS avatar_key\s+FROM profiles p\s+WHERE \(p\.id = auth\.uid\(\)\)\)/);
      else expect(rule?.qual).toMatch(/foldername\(name\)\)\[1\] = \(auth\.uid\(\)\)::text/);
      expect(rule?.qual).not.toMatch(/ OR /i); // anchored: the rule is found and its own folder test asserted on the line above
    }
  });
  it('after 213: the owner reads, uploads, replaces (upsert) and removes in their own folder, in all three buckets', async () => {
    // RE-AIMED BY 223, the avatars arm alone (signed at 11:45 (2)): the owner's object names are in the owner's own avatar key
    // folder (was: `${AUTHOR}/...` in every bucket); every assertion kept
    expect(await visible(after.db, 'authenticated', AUTHOR)).toEqual(await ownFilesAfter());
    for (const b of BUCKETS) {
      const mine = `${await ownFolder(after.db, b)}/new.jpg`;
      const up = await as(after.db, 'authenticated', AUTHOR,
        'insert into storage.objects (bucket_id, name, owner) values ($1, $2, $3)', [b, mine, AUTHOR]);
      expect(up).toMatchObject({ count: 1 });
      const upsert = await as(after.db, 'authenticated', AUTHOR,
        `insert into storage.objects (bucket_id, name, owner, metadata) values ($1, $2, $3, '{"v":2}'::jsonb)
         on conflict (bucket_id, name) do update set metadata = excluded.metadata, updated_at = now()`, [b, mine, AUTHOR]);
      expect(upsert).toMatchObject({ count: 1 });
      const removed = await as(after.db, 'authenticated', AUTHOR,
        'delete from storage.objects where bucket_id = $1 and name = $2 returning name', [b, mine]);
      expect(removed.rows).toEqual([{ name: mine }]);
    }
  });
  it("after 213: a signed-in user still cannot write into another user's folder", async () => {
    for (const b of BUCKETS) {
      const r = await as(after.db, 'authenticated', OTHER,
        'insert into storage.objects (bucket_id, name, owner) values ($1, $2, $3)', [b, `${AUTHOR}/planted.jpg`, OTHER]);
      expect(r.error).toMatch(/row-level security/);
    }
  });
  it("after 213: a file at a bucket's top level (no folder) is read by no visitor and no signed-in user", async () => {
    for (const b of BUCKETS) await after.db.query('insert into storage.objects (bucket_id, name, owner) values ($1, $2, $3)', [b, 'loose.jpg', AUTHOR]);
    try {
      for (const [role, uid] of [['anon', null], ['authenticated', OTHER], ['authenticated', AUTHOR]]) {
        const r = await as(after.db, role, uid, "select name from storage.objects where name = 'loose.jpg'");
        expect(r.rows).toEqual([]);
      }
    } finally {
      await after.db.exec("delete from storage.objects where name = 'loose.jpg'");
    }
  });
  it('after 213: the three buckets stay public (the public URL road is the storage server\'s, outside PGlite)', async () => {
    const rows = (await after.db.query(`select id, public from storage.buckets where id = any($1) order by id`, [BUCKETS])).rows;
    expect(rows).toEqual([...BUCKETS].sort().map((id) => ({ id, public: true })));
  });
});

describe('5. support_messages: a new ticket\'s staff-owned columns', () => {
  const ticket = (extra = '') => `insert into public.support_messages (user_id, email, subject, message, category${extra ? ', ' + extra.split('=')[0] : ''})
    values ('${OTHER}', 'other@example.test', 'In-app feedback', 'Hello.', 'other'${extra ? ', ' + extra.split('=').slice(1).join('=') : ''}) returning ticket_number, status, priority, assignee, linked_faq`;
  const STAFF_VALUES = [`status='resolved'`, `priority='urgent'`, `assignee='${ADMIN}'`, `linked_faq='faq-212'`];
  it('before 213: a signed-in user\'s direct insert may set each staff-owned column of a new ticket', async () => {
    for (const v of STAFF_VALUES) expect(await as(before.db, 'authenticated', OTHER, ticket(v))).toMatchObject({ count: 1 });
    const chosen = await as(before.db, 'authenticated', OTHER, ticket(`ticket_number='SF-212999'`));
    expect(chosen.rows).toEqual([expect.objectContaining({ ticket_number: 'SF-212999' })]);
  });
  it('after 213: each staff-owned value is refused on a direct insert', async () => {
    for (const v of STAFF_VALUES) expect((await as(after.db, 'authenticated', OTHER, ticket(v))).error).toMatch(/set by staff/);
  });
  it('after 213: a chosen ticket number is replaced by a minted one', async () => {
    const r = await as(after.db, 'authenticated', OTHER, ticket(`ticket_number='SF-212999'`));
    expect(r.count).toBe(1);
    expect(r.rows[0].ticket_number).toMatch(/^SF-\d+$/);
    expect(r.rows[0].ticket_number).not.toBe('SF-212999'); // anchored: the same row's minted number is matched by the line above
  });
  it("after 213: the two pages' inserts (in-app feedback, the founder's letter) are accepted with a new ticket's defaults", async () => {
    const feedback = await as(after.db, 'authenticated', OTHER, `insert into public.support_messages (user_id, email, subject, message, category, generation_ref)
      values ('${OTHER}', 'other@example.test', 'In-app feedback', 'Hello.', 'other', 'gen-212') returning ticket_number, status, priority, assignee, linked_faq`);
    const letter = await as(after.db, 'authenticated', OTHER, `insert into public.support_messages (user_id, email, subject, message, category, metadata)
      values ('${OTHER}', 'other@example.test', 'A letter', 'Hello.', 'other', '{"tag":"hall-request"}'::jsonb) returning ticket_number, status, priority, assignee, linked_faq`);
    for (const r of [feedback, letter]) {
      expect(r.count).toBe(1);
      expect(r.rows[0]).toMatchObject({ status: 'new', priority: 'normal', assignee: null, linked_faq: null });
      expect(r.rows[0].ticket_number).toMatch(/^SF-\d+$/);
    }
  });
  it('after 213: the service role keeps the values it writes, its ticket number included', async () => {
    const r = await as(after.db, 'service_role', null, ticket(`ticket_number='SF-212888'`).replace("'other')", "'other')").replace('category, ticket_number', 'category, ticket_number'));
    expect(r.rows).toEqual([expect.objectContaining({ ticket_number: 'SF-212888' })]);
    const staffSet = await as(after.db, 'service_role', null, ticket(`status='resolved'`));
    expect(staffSet.rows).toEqual([expect.objectContaining({ status: 'resolved' })]);
  });
  it('after 213: a ticket filed directly for another user is refused', async () => {
    const r = await as(after.db, 'authenticated', OTHER, `insert into public.support_messages (user_id, email, subject, message)
      values ('${AUTHOR}', 'other@example.test', 'In-app feedback', 'Hello.')`);
    expect(r.error).toMatch(/filed by its own author/);
  });
  it("after 213: a refused direct insert takes no ticket number: the page's next insert gets the next number in order", async () => {
    const page = async () => (await as(after.db, 'authenticated', OTHER, ticket())).rows[0].ticket_number;
    const first = await page();
    expect((await as(after.db, 'authenticated', OTHER, ticket(`status='resolved'`))).error).toMatch(/set by staff/);
    expect((await as(after.db, 'authenticated', OTHER, ticket(`priority='urgent'`))).error).toMatch(/set by staff/);
    expect(ticketNo(await page())).toBe(ticketNo(first) + 1);
  });
  it("after 213: a direct insert naming an existing ticket number is stored with a minted one, and the page's next insert follows in order", async () => {
    const existing = (await as(after.db, 'authenticated', OTHER, ticket())).rows[0].ticket_number;
    const named = await as(after.db, 'authenticated', OTHER, ticket(`ticket_number='${existing}'`));
    expect(named.count).toBe(1);
    expect(ticketNo(named.rows[0].ticket_number)).toBe(ticketNo(existing) + 1);
    expect(ticketNo((await as(after.db, 'authenticated', OTHER, ticket())).rows[0].ticket_number)).toBe(ticketNo(existing) + 2);
  });
});

describe('5c. support_messages: inserts as the pages send them (no RETURNING) and the server\'s own roads', () => {
  const plain = (userId) => `insert into public.support_messages (user_id, email, subject, message, category, generation_ref)
    values (${userId === null ? 'null' : `'${userId}'`}, 'x@example.test', 'In-app feedback', 'Hello.', 'other', 'gen-212c')`;
  const latest = async (n) => (await after.db.query(`select ticket_number from public.support_messages
    where generation_ref = 'gen-212c' order by created_at desc, ticket_number desc limit ${n}`)).rows.map((r) => ticketNo(r.ticket_number)).reverse();
  it("after 213: the page's insert without RETURNING is accepted, and two in a row take consecutive numbers", async () => {
    expect(await as(after.db, 'authenticated', OTHER, plain(OTHER))).toMatchObject({ count: 1 });
    expect(await as(after.db, 'authenticated', OTHER, plain(OTHER))).toMatchObject({ count: 1 });
    const [a, b] = await latest(2);
    expect(b).toBe(a + 1);
  });
  it('after 213: without RETURNING, a ticket filed for another account is refused, and so is a visitor\'s', async () => {
    expect((await as(after.db, 'authenticated', OTHER, plain(AUTHOR))).error).toMatch(/filed by its own author/);
    expect((await as(after.db, 'anon', null, plain(null))).error).toMatch(/filed by its own author|row-level security/);
  });
  it("after 213: a visitor's refused insert takes no ticket number: the page's next insert gets the next number in order", async () => {
    expect(await as(after.db, 'authenticated', OTHER, plain(OTHER))).toMatchObject({ count: 1 });
    const [a] = await latest(1);
    expect((await as(after.db, 'anon', null, plain(null))).error).toMatch(/filed by its own author/);
    expect(await as(after.db, 'authenticated', OTHER, plain(OTHER))).toMatchObject({ count: 1 });
    const [b] = await latest(1);
    expect(b).toBe(a + 1);
  });
  it('after 213: the service role and create_ticket (a definer, the server\'s road) still get the next number when they name none', async () => {
    const svc = await as(after.db, 'service_role', null, `insert into public.support_messages (user_id, email, subject, message)
      values ('${OTHER}', 'x@example.test', 'By the server', 'Hello.') returning ticket_number`);
    expect(svc.rows[0].ticket_number).toMatch(/^SF-\d+$/);
    const made = await as(after.db, 'service_role', null, "select public.create_ticket($1, 'Through create_ticket', 'Hello.', 'x@example.test') as r", [OTHER]);
    expect(made.error).toBeUndefined();
    expect(ticketNo(made.rows[0].r.ticket_number)).toBe(ticketNo(svc.rows[0].ticket_number) + 1);
  });
});

describe("5b. support_messages: the ticket owner's direct update rule", () => {
  const RULE = 'Users update own support ticket';
  const fileTicket = async (db) => (await db.query(`insert into public.support_messages (user_id, email, subject, message)
    values ('${OTHER}', 'other@example.test', 'In-app feedback', 'Hello.') returning id`)).rows[0].id;
  const WRITES = [
    "created_at = now() - interval '3 years'",
    "message = 'Rewritten.', subject = 'Rewritten'",
    "category = 'billing'",
    `metadata = '{"x":1}'::jsonb`,
  ];
  it("before 213: the rule stands, and the ticket's owner rewrites it directly (each write moves its updated_at)", async () => {
    expect(await policyNames(before.db, 'public', 'support_messages')).toContain(RULE);
    const id = await fileTicket(before.db);
    for (const w of WRITES) {
      await before.db.query(`update public.support_messages set updated_at = now() - interval '1 day' where id = '${id}'`);
      expect(await as(before.db, 'authenticated', OTHER, `update public.support_messages set ${w} where id = '${id}'`)).toMatchObject({ count: 1 });
      expect((await one(before.db, `select updated_at > now() - interval '1 hour' as moved from public.support_messages where id = '${id}'`)).moved).toBe(true);
    }
  });
  it("after 213: the rule is removed, and none of those direct writes changes the owner's ticket", async () => {
    expectPresentThenAbsent(await policyNames(before.db, 'public', 'support_messages'), await policyNames(after.db, 'public', 'support_messages'), RULE);
    const id = await fileTicket(after.db);
    for (const w of WRITES) expect(await as(after.db, 'authenticated', OTHER, `update public.support_messages set ${w} where id = '${id}'`)).toMatchObject({ count: 0 });
    expect(await one(after.db, `select message, category from public.support_messages where id = '${id}'`)).toEqual({ message: 'Hello.', category: 'general' });
  });
  it("after 213: the owner still reads his ticket; staff still set its status by their road (set_ticket_status, as the admin edge function calls it with the service role), and by that road alone (256)", async () => {
    const id = await fileTicket(after.db);
    expect((await as(after.db, 'authenticated', OTHER, `select id from public.support_messages where id = '${id}'`)).rows).toEqual([{ id }]);
    const r = await as(after.db, 'service_role', null, 'select public.set_ticket_status($1, $2, $3, $4)', [SUPPORT, id, 'resolved', 'closing the loop']);
    expect(r.error).toBeUndefined();
    expect((await one(after.db, `select status from public.support_messages where id = '${id}'`)).status).toBe('resolved');
    expect(await policyNames(after.db, 'public', 'support_messages')).toEqual(['Users create support messages', 'Users read own support messages']);
  });
});

describe('6. a refusal of privilege on storage.objects (213 PART 4 in its own blocks)', () => {
  it('a bucket block catches only that refusal: a misspelt function or column inside it still fails the paste, and changes no rule', async () => {
    const start = SRC_212.indexOf("do $$ begin if to_regclass('storage.objects') is not null then");
    const block = SRC_212.slice(start, SRC_212.indexOf('end if; end $$;', start) + 'end if; end $$;'.length);
    const misspelt = [block.replace('storage.foldername(name)', 'storage.foldernme(name)'), block.replace("bucket_id = 'gallery-images'", "bucket_idd = 'gallery-images'")];
    const rulesBefore = await policyNames(after.db, 'storage', 'objects');
    for (const sql of misspelt) {
      expect(sql).not.toBe(block);
      await expect(after.db.exec(sql)).rejects.toThrow(/does not exist/);
      expect(await policyNames(after.db, 'storage', 'objects')).toEqual(rulesBefore);
    }
    expect(rulesBefore).toContain('gallery images: owner reads own folder');
  });
  it('leaves the bucket rules unchanged with one plain WARNING per bucket, the rest of 213 applies, and the standing check still shows the three rules', async () => {
    const c = await bootHostedChain({ upTo: 212 });
    try {
      await c.db.exec(`
        create schema zz_plant;
        create function zz_plant.refuse_storage_policy() returns event_trigger language plpgsql as $f$
        declare r record;
        begin
          for r in select object_identity from pg_event_trigger_ddl_commands() loop
            if r.object_identity like '% on storage.objects' then raise exception 'must be owner of table objects' using errcode = '42501'; end if;
          end loop;
        end $f$;
        create function zz_plant.refuse_storage_drop() returns event_trigger language plpgsql as $f$
        declare r record;
        begin
          for r in select object_identity from pg_event_trigger_dropped_objects() loop
            if r.object_identity like '% on storage.objects' then raise exception 'must be owner of table objects' using errcode = '42501'; end if;
          end loop;
        end $f$;
        create event trigger zz_refuse_create on ddl_command_end when tag in ('CREATE POLICY') execute function zz_plant.refuse_storage_policy();
        create event trigger zz_refuse_drop on sql_drop execute function zz_plant.refuse_storage_drop();`);
      const warnings = await noticesOf(c.db, SRC_212, 'WARNING');
      expect(warnings.length).toBe(3);
      for (const b of BUCKETS) expect(warnings.some((w) => w.includes(`the ${b} bucket were NOT changed`))).toBe(true);
      expect(await canExecute(c.db, 'anon', 'set_featured(uuid,boolean,integer)')).toBe(false);
      expect(await policyNames(c.db, 'public', 'gallery_comments')).toEqual(['Comment authors can read their own gallery comments']);
      const rows = (await c.db.query(standingCheckSql(FUNCTION_CLASSES, SIGNED_IN_ONLY))).rows.map((r) => r.function);
      expect(rows).toEqual([
        // SERVER-VEIL 7 (K): this chain stops before 217, where the hosted default still hands a client the sanitizer and
        // the per-member reveal and a visitor the save's checker (the register classes the chain's head)
        '_gallery_apply_member_overrides(jsonb,jsonb,jsonb,boolean,boolean,boolean)',
        '_gallery_sanitize_public_json(jsonb,text[])',
        '_gallery_world_snapshot_is_safe(jsonb)',
        // FIX 8: before 244 and 256 a client is handed these three (NOBODY since 256; SERVER since 244)
        'admin_grant_credits(uuid,integer,text)', 'admin_set_role(uuid,text)', 'bump_map_import(text)',
        // FIX 4: before 232 the hosted default hands a client these two (NOBODY since 232)
        'has_role(uuid,text[])',
        // FIX 6: and before 253 these two (SERVER since 253)
        'list_curated_dossiers()',
        'list_founder_seats_public()',
        'profile_has_premium_access(uuid)',
        'rule storage.objects [SELECT]: Avatar images are publicly readable',
        'rule storage.objects [SELECT]: gallery images are publicly readable',
        'rule storage.objects [SELECT]: map backdrops are publicly readable',
      ]);
    } finally {
      await c.db.close();
    }
  }, PGLITE_BOOT_TIMEOUT_MS);
});

