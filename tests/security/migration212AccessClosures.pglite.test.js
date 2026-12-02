/**
 * migration212AccessClosures.pglite.test.js — what migration 212 closes, on the WHOLE chain as the
 * hosted platform runs it (tests/security/hostedDefaultHarness.js), and the legitimate roads it keeps.
 *
 * Each part is shown THREE ways: as it stands on the chain to 211 (before 212), as it stands on the
 * whole chain (after 212), and the road its legitimate caller takes, still working after 212.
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
import { bootHostedChain, ENVIRONMENTAL_FAILURE, migrationFiles } from './hostedDefaultHarness.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget

const ADMIN = '21200000-0000-4000-8000-000000000001';
const AUTHOR = '21200000-0000-4000-8000-000000000002';
const HOLDER = '21200000-0000-4000-8000-000000000003';
const OTHER = '21200000-0000-4000-8000-000000000004';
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
      ('${HOLDER}', 'holder@example.test'), ('${OTHER}', 'other@example.test');
    update public.profiles set role = 'admin' where id = '${ADMIN}';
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
    await db.query('insert into storage.objects (bucket_id, name, owner) values ($1, $2, $3)', [b, `${AUTHOR}/cover.jpg`, AUTHOR]);
  }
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

let before; // the chain to 211
let after; // the whole chain

beforeAll(async () => {
  before = await bootHostedChain({ upTo: 211 });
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
    expect(migrationFiles().some((f) => f.startsWith('212_'))).toBe(true);
    expect(after.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });
});

describe('1. the featuring and curating functions', () => {
  it('before 212: a visitor holds execute on all three', async () => {
    for (const sig of STAFF_FUNCTIONS) expect(await canExecute(before.db, 'anon', sig)).toBe(true);
  });
  it('before 212: a call with no role is not refused by the function itself', async () => {
    const r = await as(before.db, 'anon', null, `select public.set_curated('${TOWN}', false, null)`);
    expect(r.error).toBeUndefined();
  });
  it('after 212: a visitor holds execute on none of the three, and a call is refused', async () => {
    for (const sig of STAFF_FUNCTIONS) expect(await canExecute(after.db, 'anon', sig)).toBe(false);
    for (const call of [
      `select public.set_featured('${TOWN}', true, 1)`,
      `select public.set_featured_map('${MAP}', true, 1)`,
      `select public.set_curated('${TOWN}', true, 1)`,
    ]) expect((await as(after.db, 'anon', null, call)).error).toMatch(/permission denied/);
    expect(await one(after.db, `select is_featured, is_curated from public.settlements where id = '${TOWN}'`)).toEqual({ is_featured: false, is_curated: false });
    expect(await one(after.db, `select is_featured from public.saved_maps where id = '${MAP}'`)).toEqual({ is_featured: false });
  });
  it('after 212: each refuses a caller with no role by itself, even the owner, who always holds execute', async () => {
    for (const call of [
      `select public.set_featured('${TOWN}', true, 1)`,
      `select public.set_featured_map('${MAP}', true, 1)`,
      `select public.set_curated('${TOWN}', true, 1)`,
    ]) expect(await after.db.query(call).then(() => 'executed', (e) => String(e.message))).toMatch(/Only admins/);
    expect(await one(after.db, `select is_featured, is_curated from public.settlements where id = '${TOWN}'`)).toEqual({ is_featured: false, is_curated: false });
  });
  it('after 212: signed-in users keep execute on all three', async () => {
    for (const sig of STAFF_FUNCTIONS) expect(await canExecute(after.db, 'authenticated', sig)).toBe(true);
  });
  it('after 212: a signed-in non-admin is refused by all three', async () => {
    for (const call of [
      `select public.set_featured('${TOWN}', true, 1)`,
      `select public.set_featured_map('${MAP}', true, 1)`,
      `select public.set_curated('${TOWN}', true, 1)`,
    ]) expect((await as(after.db, 'authenticated', OTHER, call)).error).toMatch(/Only admins/);
  });
  it('after 212: a signed-in admin features and curates a public town and features a public map, then undoes each', async () => {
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
  it('before 212: the rule stands, and the author changes their row directly', async () => {
    expect(await policyNames(before.db, 'public', 'gallery_comments')).toContain(RULE);
    const r = await as(before.db, 'authenticated', AUTHOR, `update public.gallery_comments set updated_at = now() where id = '${COMMENT}'`);
    expect(r).toMatchObject({ count: 1 });
  });
  it('after 212: the rule is removed, and a direct update by the author changes no row', async () => {
    expectPresentThenAbsent(await policyNames(before.db, 'public', 'gallery_comments'), await policyNames(after.db, 'public', 'gallery_comments'), RULE);
    const r = await as(after.db, 'authenticated', AUTHOR, `update public.gallery_comments set body = 'changed', updated_at = now() where id = '${COMMENT}'`);
    expect(r.error ?? r.count).toBe(0);
    expect(await one(after.db, `select body from public.gallery_comments where id = '${COMMENT}'`)).toEqual({ body: 'A fine town.' });
  });
  it('after 212: the author adds, lists and deletes a comment through the comment functions', async () => {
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
  it('before 212: the rule stands, and the town\'s author adds a comment row directly', async () => {
    expect(await policyNames(before.db, 'public', 'gallery_comments')).toContain(RULE);
    const r = await as(before.db, 'authenticated', AUTHOR, 'insert into public.gallery_comments (settlement_id, user_id, body) values ($1, $2, $3)', [TOWN, AUTHOR, 'Hello.']);
    expect(r).toMatchObject({ count: 1 });
  });
  it('after 212: the rule is removed, and the same direct insert is refused', async () => {
    expectPresentThenAbsent(await policyNames(before.db, 'public', 'gallery_comments'), await policyNames(after.db, 'public', 'gallery_comments'), RULE);
    const r = await as(after.db, 'authenticated', AUTHOR, 'insert into public.gallery_comments (settlement_id, user_id, body) values ($1, $2, $3)', [TOWN, AUTHOR, 'Hello.']);
    expect(r.error).toMatch(/row-level security/);
  });
  it('after 212: a signed-in user comments through the function, and another reports it through the function', async () => {
    const added = await as(after.db, 'authenticated', OTHER, 'select public.add_gallery_comment($1, $2) as r', [TOWN, 'A word through the function.']);
    expect(added.error).toBeUndefined();
    const row = await one(after.db, `select id from public.gallery_comments where user_id = '${OTHER}' and body = 'A word through the function.'`);
    expect(row?.id).toBeTruthy();
    const reported = await as(after.db, 'authenticated', AUTHOR, 'select public.report_gallery_comment($1, $2, $3)', [row.id, 'spam', 'Reported through the function.']);
    expect(reported.error).toBeUndefined();
    expect((await one(after.db, `select count(*)::int as n from public.gallery_comment_reports where comment_id = '${row.id}' and user_id = '${AUTHOR}'`)).n).toBe(1);
  });
});

describe("3. founder_seats: the holder's direct-update rule", () => {
  const RULE = 'Holder updates own founder seat';
  it('before 212: the rule stands, and the holder changes their seat row directly', async () => {
    expect(await policyNames(before.db, 'public', 'founder_seats')).toContain(RULE);
    const r = await as(before.db, 'authenticated', HOLDER, 'update public.founder_seats set updated_at = now()');
    expect(r).toMatchObject({ count: 1 });
  });
  it('after 212: the rule is removed, and a direct update by the holder changes no row', async () => {
    expectPresentThenAbsent(await policyNames(before.db, 'public', 'founder_seats'), await policyNames(after.db, 'public', 'founder_seats'), RULE);
    const r = await as(after.db, 'authenticated', HOLDER, "update public.founder_seats set display_name_status = 'approved'");
    expect(r.error ?? r.count).toBe(0);
    expect(await one(after.db, 'select display_name_status from public.founder_seats where seat_id = 1')).toEqual({ display_name_status: 'pending' });
  });
  it('after 212: the holder sets their display name through set_founder_display_optin, and it waits for moderation', async () => {
    const r = await as(after.db, 'authenticated', HOLDER, "select public.set_founder_display_optin('Holder Name', null) as r");
    expect(r.error).toBeUndefined();
    expect(await one(after.db, 'select display_name_optin, display_name_status from public.founder_seats where seat_id = 1'))
      .toEqual({ display_name_optin: 'Holder Name', display_name_status: 'pending' });
  });
  it('after 212: the service role still writes the seat row', async () => {
    const r = await as(after.db, 'service_role', null, "update public.founder_seats set security_status = 'flagged' where seat_id = 1");
    expect(r).toMatchObject({ count: 1 });
    await after.db.exec("update public.founder_seats set security_status = 'normal' where seat_id = 1");
  });
});

describe('4. storage.objects: the read rules of the three image buckets', () => {
  const visible = async (db, role, uid) =>
    (await as(db, role, uid, 'select bucket_id, name from storage.objects order by bucket_id, name')).rows;
  const authorFiles = BUCKETS.map((b) => ({ bucket_id: b, name: `${AUTHOR}/cover.jpg` })).sort((a, b) => a.bucket_id.localeCompare(b.bucket_id));
  it("before 212: a visitor and another signed-in user each read the author's files in all three buckets", async () => {
    expect(await visible(before.db, 'anon', null)).toEqual(authorFiles);
    expect(await visible(before.db, 'authenticated', OTHER)).toEqual(authorFiles);
  });
  it("after 212: a visitor reads none of them, and another signed-in user reads none of them", async () => {
    expect(await visible(after.db, 'anon', null)).toEqual([]);
    expect(await visible(after.db, 'authenticated', OTHER)).toEqual([]);
  });
  it('after 212: each read rule is scoped to its bucket and the caller\'s own folder', async () => {
    const rules = (await after.db.query(`select policyname, qual from pg_policies
      where schemaname = 'storage' and tablename = 'objects' and cmd = 'SELECT' order by policyname`)).rows;
    expect(rules.length).toBe(3);
    for (const b of BUCKETS) {
      const rule = rules.find((r) => r.qual.includes(`'${b}'`));
      expect(rule?.qual).toMatch(/foldername\(name\)\)\[1\] = \(auth\.uid\(\)\)::text/);
    }
  });
  it('after 212: the owner reads, uploads, replaces (upsert) and removes in their own folder, in all three buckets', async () => {
    expect(await visible(after.db, 'authenticated', AUTHOR)).toEqual(authorFiles);
    for (const b of BUCKETS) {
      const up = await as(after.db, 'authenticated', AUTHOR,
        'insert into storage.objects (bucket_id, name, owner) values ($1, $2, $3)', [b, `${AUTHOR}/new.jpg`, AUTHOR]);
      expect(up).toMatchObject({ count: 1 });
      const upsert = await as(after.db, 'authenticated', AUTHOR,
        `insert into storage.objects (bucket_id, name, owner, metadata) values ($1, $2, $3, '{"v":2}'::jsonb)
         on conflict (bucket_id, name) do update set metadata = excluded.metadata, updated_at = now()`, [b, `${AUTHOR}/new.jpg`, AUTHOR]);
      expect(upsert).toMatchObject({ count: 1 });
      const removed = await as(after.db, 'authenticated', AUTHOR,
        'delete from storage.objects where bucket_id = $1 and name = $2 returning name', [b, `${AUTHOR}/new.jpg`]);
      expect(removed.rows).toEqual([{ name: `${AUTHOR}/new.jpg` }]);
    }
  });
  it("after 212: a signed-in user still cannot write into another user's folder", async () => {
    for (const b of BUCKETS) {
      const r = await as(after.db, 'authenticated', OTHER,
        'insert into storage.objects (bucket_id, name, owner) values ($1, $2, $3)', [b, `${AUTHOR}/planted.jpg`, OTHER]);
      expect(r.error).toMatch(/row-level security/);
    }
  });
  it('after 212: the three buckets stay public (the public URL road is the storage server\'s, outside PGlite)', async () => {
    const rows = (await after.db.query(`select id, public from storage.buckets where id = any($1) order by id`, [BUCKETS])).rows;
    expect(rows).toEqual([...BUCKETS].sort().map((id) => ({ id, public: true })));
  });
});

describe('5. support_messages: a new ticket\'s staff-owned columns', () => {
  const ticket = (extra = '') => `insert into public.support_messages (user_id, email, subject, message, category${extra ? ', ' + extra.split('=')[0] : ''})
    values ('${OTHER}', 'other@example.test', 'In-app feedback', 'Hello.', 'other'${extra ? ', ' + extra.split('=').slice(1).join('=') : ''}) returning ticket_number, status, priority, assignee, linked_faq`;
  const STAFF_VALUES = [`status='resolved'`, `priority='urgent'`, `assignee='${ADMIN}'`, `linked_faq='faq-212'`];
  it('before 212: a signed-in user\'s direct insert may set each staff-owned column of a new ticket', async () => {
    for (const v of STAFF_VALUES) expect(await as(before.db, 'authenticated', OTHER, ticket(v))).toMatchObject({ count: 1 });
    const chosen = await as(before.db, 'authenticated', OTHER, ticket(`ticket_number='SF-212999'`));
    expect(chosen.rows).toEqual([expect.objectContaining({ ticket_number: 'SF-212999' })]);
  });
  it('after 212: each staff-owned value is refused on a direct insert', async () => {
    for (const v of STAFF_VALUES) expect((await as(after.db, 'authenticated', OTHER, ticket(v))).error).toMatch(/row-level security/);
  });
  it('after 212: a chosen ticket number is replaced by a minted one', async () => {
    const r = await as(after.db, 'authenticated', OTHER, ticket(`ticket_number='SF-212999'`));
    expect(r.count).toBe(1);
    expect(r.rows[0].ticket_number).toMatch(/^SF-\d+$/);
    expect(r.rows[0].ticket_number).not.toBe('SF-212999'); // anchored: the same row's minted number is matched by the line above
  });
  it("after 212: the two pages' inserts (in-app feedback, the founder's letter) are accepted with a new ticket's defaults", async () => {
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
  it('after 212: the service role keeps the values it writes, its ticket number included', async () => {
    const r = await as(after.db, 'service_role', null, ticket(`ticket_number='SF-212888'`).replace("'other')", "'other')").replace('category, ticket_number', 'category, ticket_number'));
    expect(r.rows).toEqual([expect.objectContaining({ ticket_number: 'SF-212888' })]);
    const staffSet = await as(after.db, 'service_role', null, ticket(`status='resolved'`));
    expect(staffSet.rows).toEqual([expect.objectContaining({ status: 'resolved' })]);
  });
});

