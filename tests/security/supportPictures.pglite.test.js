/**
 * supportPictures.pglite.test.js: migration 268, on the WHOLE chain as the hosted platform runs it (tests/security/hostedDefaultHarness.js;
 * storage.objects is the harness's model of the platform's table, its rules the chain's own).
 *
 * A message to Support carries four pictures at most, written with it or not at all; a picture is of one message of its own account; no
 * client reads, changes or removes a file; whoever may read the ticket is told its pictures and nobody else; a day holds 24 of them.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bootHostedChain, ENVIRONMENTAL_FAILURE, MIGRATIONS_DIR } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const uid = (n) => `26800000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [ANNA, BERTA, STAFF, BLOCKED] = [1, 2, 3, 4].map(uid);
const BUCKET = 'support-pictures';
const FILE = '268_support_pictures.sql';
const RULE = 'support pictures: an account adds to its own folder';
const pic = (who, n) => `${who}/${uid(n)}.jpg`;
let chain;
let db;

const q = async (sql, params = []) => (await db.query(sql, params)).rows;
/** One statement in a browser's or the server's own session; a refusal comes back as its code and words. */
async function as(who, sql, params = [], role = 'authenticated') {
  await db.exec(`savepoint one; set local test.uid = '${who ?? ''}'; set local request.jwt.claim.role = '${role}'; set local role ${role};`);
  try {
    const { rows } = await db.query(sql, params);
    await db.exec('reset role; release savepoint one;');
    return rows;
  } catch (error) {
    await db.exec('rollback to savepoint one; release savepoint one; reset role;');
    return `${error.code} ${error.message}`;
  }
}
const server = (sql, params) => as(null, sql, params, 'service_role');
const upload = (who, name, bucket = BUCKET) => as(who, 'insert into storage.objects (bucket_id, name, owner) values ($1, $2, $3)', [bucket, name, who]);
/** Files laid by the storage server itself, `hours` ago. */
const lay = (names, hours = 0, size = 1000) => q(`insert into storage.objects (bucket_id, name, metadata, created_at)
  select '${BUCKET}', n, jsonb_build_object('size', $2::int), now() - make_interval(hours => $3) from unnest($1::text[]) n`, [names, size, hours]);
const send = (who, names, message = 'It broke.') => as(who, "select public.send_support_message('someone@example.test', 'Message from the Support page', $1, 'other', 'gen-1', $2) as id", [message, names]);
const ticket = (who, names) => server("select public.create_ticket_with_pictures($1, 'Subject', 'Words', 'someone@example.test', 'bug', 'high', '{}', '{}', $2) as r", [who, names]);
const reply = (who, id, names) => server("select public.post_ticket_reply_with_pictures($1, $2, 'More words', $3) as r", [who, id, names]);
const kept = () => q('select name, user_id, ticket_id, event_id, message_id, place from public.support_pictures order by ticket_id, message_id, place');
const count = async (table) => (await q(`select count(*)::int as n from ${table}`))[0].n;
const shown = async (who, id) => (await as(who, 'select name from public.list_support_pictures($1)', [id])).map?.((r) => r.name);

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await db.exec(`grant select, insert, update, delete on storage.objects to anon, authenticated, service_role;
    create unique index storage_objects_bucket_name on storage.objects (bucket_id, name);
    insert into auth.users (id, email) values ${[ANNA, BERTA, STAFF, BLOCKED].map((id, i) => `('${id}', 'member${i}@example.test')`).join(', ')};`);
  await q("update public.profiles set role = 'support' where id = $1", [STAFF]);
  await q('update public.profiles set banned_at = now() where id = $1', [BLOCKED]);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });
beforeEach(async () => { await db.exec('begin'); });
afterEach(async () => { await db.exec('rollback'); });

describe('268 on the chain', () => {
  it('the chain replays; the only statements that raise are PGlite lacking pg_cron; the file runs a second time and changes nothing', async () => {
    expect(chain.files).toContain(FILE);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
    await lay([pic(ANNA, 1)]);
    await send(ANNA, [pic(ANNA, 1)]);
    const facts = async () => [await kept(),
      await q('select id, public, file_size_limit::int as most, allowed_mime_types as types from storage.buckets where id = $1', [BUCKET]),
      await q("select policyname, permissive, cmd, roles::text as roles from pg_policies where schemaname = 'storage' order by 1"),
      await q("select policyname from pg_policies where tablename = 'support_pictures'"),
      await q("select proname, proacl::text as acl from pg_proc where proname like '%support_picture%' or proname like '%with_pictures' or proname = 'send_support_message' order by 1"),
      await q("select conname from pg_constraint where conrelid = 'public.support_pictures'::regclass order by 1")];
    const before = await facts();
    await db.exec(readFileSync(join(MIGRATIONS_DIR, FILE), 'utf8'));
    expect(await facts()).toEqual(before);
    expect(before[0]).toHaveLength(1);
    expect(before[1]).toEqual([{ id: BUCKET, public: false, most: 3 * 1024 * 1024, types: ['image/jpeg'] }]);
    expect(before[2].filter((r) => /support/.test(r.policyname))).toEqual([{ policyname: RULE, permissive: 'PERMISSIVE', cmd: 'INSERT', roles: '{authenticated}' }]);
    expect(before[3]).toEqual([]);
  });

  it('where the role may not change the rules of storage, one warning says so and no picture can be added', async () => {
    const warnings = [];
    await db.exec(`drop policy "${RULE}" on storage.objects;
      create function public.zz_refuse() returns event_trigger language plpgsql as $f$ begin raise exception 'must be owner of table objects' using errcode = '42501'; end $f$;
      create event trigger zz_refuse on ddl_command_end when tag in ('CREATE POLICY') execute function public.zz_refuse();`);
    await db.exec(readFileSync(join(MIGRATIONS_DIR, FILE), 'utf8'), { onNotice: (n) => { if (n.severity === 'WARNING') warnings.push(n.message); } });
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatch(/^268: the rule of the support-pictures bucket was NOT set/);
    expect(await upload(ANNA, pic(ANNA, 1))).toMatch(/^42501/);
  });
});

describe('a file in the bucket', () => {
  it('goes into the own folder alone, by a name of the one shape', async () => {
    expect(await upload(ANNA, pic(ANNA, 1))).toEqual([]);
    for (const name of [pic(BERTA, 2), `${ANNA}/map.jpg`, `${ANNA}/${uid(2)}.png`, `${ANNA}/a/${uid(2)}.jpg`, `${uid(2)}.jpg`]) {
      expect(await upload(ANNA, name), name).toMatch(/^42501/);
    }
    expect(await upload(null, pic(ANNA, 3))).toMatch(/^42501/);
    expect(await as(null, 'insert into storage.objects (bucket_id, name) values ($1, $2)', [BUCKET, pic(ANNA, 3)], 'anon')).toMatch(/^42501/);
    expect(await count('storage.objects')).toBe(1);
  });

  it('is read, listed, changed and removed by no client: not by its own account, not by staff, not by a visitor', async () => {
    await lay([pic(ANNA, 1)]);
    await send(ANNA, [pic(ANNA, 1)]);
    for (const [who, role] of [[ANNA, 'authenticated'], [BERTA, 'authenticated'], [STAFF, 'authenticated'], [null, 'anon']]) {
      expect(await as(who, 'select name from storage.objects where bucket_id = $1', [BUCKET], role)).toEqual([]);
      expect(await as(who, "update storage.objects set metadata = '{}' where bucket_id = $1 returning name", [BUCKET], role)).toEqual([]);
      expect(await as(who, 'delete from storage.objects where bucket_id = $1 returning name', [BUCKET], role)).toEqual([]);
      for (const sql of ['select * from public.support_pictures', 'delete from public.support_pictures',
        `insert into public.support_pictures (name, user_id, ticket_id, place) select '${pic(ANNA, 2)}', '${ANNA}', id, 2 from public.support_messages`]) {
        expect(await as(who, sql, [], role), sql).toMatch(/^42501/);
      }
    }
    expect([await count('storage.objects'), await count('public.support_pictures')]).toEqual([1, 1]);
  });

  it('is not added by a blocked account', async () => {
    expect(await upload(BLOCKED, pic(BLOCKED, 1))).toMatch(/^42501/);
  });

  it('is one of 24 in a day, and the day ends', async () => {
    await lay(Array.from({ length: 23 }, (_, i) => pic(ANNA, i + 1)));
    expect(await upload(ANNA, pic(ANNA, 24))).toEqual([]);
    expect(await upload(ANNA, pic(ANNA, 25))).toMatch(/^42501/);
    // the same file sent again is not counted twice: the storage server says that it is there
    expect(await upload(ANNA, pic(ANNA, 24))).toMatch(/^23505/);
    expect(await upload(BERTA, pic(BERTA, 1))).toEqual([]);
    await q("update storage.objects set created_at = now() - interval '25 hours'");
    expect(await upload(ANNA, pic(ANNA, 25))).toEqual([]);
  });

  it('is refused once the day holds 36 MB; a file of no known size counts as the largest', async () => {
    const MB = 1024 * 1024;
    await lay(Array.from({ length: 11 }, (_, i) => pic(ANNA, i + 1)), 0, 3 * MB);
    expect(await upload(ANNA, pic(ANNA, 12))).toEqual([]); // no size is told: 3 MB
    expect(await upload(ANNA, pic(ANNA, 13))).toMatch(/^42501/);
  });

  it('opens no other bucket', async () => {
    expect(await upload(ANNA, pic(ANNA, 1), 'other')).toMatch(/^42501/);
  });
});

describe('a message and its pictures', () => {
  it('from the Support page: one ticket, its pictures in their order, by the rules of a direct insert', async () => {
    const names = [3, 1, 2, 4].map((n) => pic(ANNA, n));
    await lay(names);
    const [{ id }] = await send(ANNA, names);
    expect(await kept()).toEqual(names.map((name, i) => ({ name, user_id: ANNA, ticket_id: id, event_id: null, message_id: id, place: i + 1 })));
    const [row] = await q('select user_id, status, priority, category, subject, message, generation_ref, ticket_number from public.support_messages where id = $1', [id]);
    expect(row).toMatchObject({ user_id: ANNA, status: 'new', priority: 'normal', category: 'other', message: 'It broke.', generation_ref: 'gen-1' });
    expect(row.ticket_number).toMatch(/^SF-\d{6}$/);
    expect(await send(ANNA, [], 'x'.repeat(10001))).toMatch(/^22001/); // 238's limit stands on this road
  });

  it('from the account: with the ticket, and with a reply', async () => {
    await lay([1, 2, 3].map((n) => pic(ANNA, n)));
    const [{ r }] = await ticket(ANNA, [pic(ANNA, 1)]);
    expect(r).toMatchObject({ status: 'new' });
    const [{ r: answered }] = await reply(ANNA, r.id, [pic(ANNA, 2), pic(ANNA, 3)]);
    const rows = await kept();
    expect(rows.map((x) => [x.name, x.message_id, x.event_id]).sort()).toEqual([
      [pic(ANNA, 1), r.id, null], [pic(ANNA, 2), answered.id, answered.id], [pic(ANNA, 3), answered.id, answered.id]]);
    // each picture stands under a line of the thread
    const thread = (await as(ANNA, 'select id from public.list_ticket_thread($1)', [r.id])).map((x) => x.id);
    expect(thread).toEqual(expect.arrayContaining([r.id, answered.id]));
  });

  it.each([
    ['five of them', () => [1, 2, 3, 4, 5].map((n) => pic(ANNA, n))],
    ['one that was never uploaded', () => [pic(ANNA, 1), pic(ANNA, 9)]],
    ["one of another's folder", () => [pic(BERTA, 6)]],
    ['one twice', () => [pic(ANNA, 1), pic(ANNA, 1)]],
    ['one with no name', () => [pic(ANNA, 1), null]],
    ['one that has stood almost a day', () => [pic(ANNA, 7)]],
  ])('%s: nothing is sent, on any of the three roads', async (_what, names) => {
    await lay([...[1, 2, 3, 4, 5].map((n) => pic(ANNA, n)), pic(BERTA, 6)]);
    await lay([pic(ANNA, 7)], 23);
    const [{ id }] = await as(ANNA, "insert into public.support_messages (user_id, email, subject, message) values ($1, 'a@example.test', 's', 'm') returning id", [ANNA]);
    const before = [await count('public.support_messages'), await count('public.support_ticket_events')];
    for (const answer of [await send(ANNA, names()), await ticket(ANNA, names()), await reply(ANNA, id, names())]) expect(answer).toMatch(/^(22023|23505)/);
    expect([await count('public.support_messages'), await count('public.support_ticket_events')]).toEqual(before);
    expect(await kept()).toEqual([]);
  });

  it('a picture belongs to one message', async () => {
    await lay([pic(ANNA, 1)]);
    await send(ANNA, [pic(ANNA, 1)]);
    expect(await send(ANNA, [pic(ANNA, 1)])).toMatch(/^23505/);
    expect(await ticket(ANNA, [pic(ANNA, 1)])).toMatch(/^23505/);
    expect([await count('public.support_messages'), (await kept()).length]).toEqual([1, 1]);
  });

  it("no picture is laid on a message that stands, nor on another's ticket", async () => {
    await lay([pic(ANNA, 1), pic(STAFF, 2)]);
    const [{ id }] = await send(ANNA, []);
    // a later transaction: the message was written a moment ago
    await q("alter table public.support_messages disable trigger user");
    await q("update public.support_messages set created_at = now() - interval '1 second'");
    expect(await as(ANNA, 'select public.keep_my_support_pictures($1, $2)', [id, [pic(ANNA, 1)]])).toMatch(/^42501/);
    expect(await as(BERTA, 'select public.keep_my_support_pictures($1, $2)', [id, [pic(BERTA, 1)]])).toMatch(/^42501/);
    expect(await reply(STAFF, id, [pic(STAFF, 2)])).toMatch(/^42501/); // staff answer in words
    expect(await reply(BERTA, id, [])).toMatch(/not authorized/);
    expect(await kept()).toEqual([]);
  });

  it('a blocked account sends none, on any road', async () => {
    await lay([pic(BLOCKED, 1)]);
    for (const answer of [await send(BLOCKED, [pic(BLOCKED, 1)]), await ticket(BLOCKED, [pic(BLOCKED, 1)])]) expect(answer).toMatch(/account is not active/);
    expect(await count('public.support_messages')).toBe(0);
  });

  it('the day holds 24 of them, whatever the files say', async () => {
    const names = Array.from({ length: 25 }, (_, i) => pic(ANNA, i + 1));
    await lay(names);
    for (let i = 0; i < 24; i += 4) expect(await send(ANNA, names.slice(i, i + 4))).toHaveLength(1);
    expect(await send(ANNA, names.slice(24))).toMatch(/^P0001 Too many pictures/);
    expect(await count('public.support_messages')).toBe(6);
  });

  it("the server's functions are the server's, and a visitor calls none", async () => {
    await lay([pic(ANNA, 1)]);
    const calls = ["select public.create_ticket_with_pictures($1, 's', 'm', 'e', 'bug', 'low', '{}', '{}', '{}')", "select public.post_ticket_reply_with_pictures($1, $1, 'm', '{}')",
      'select public._keep_support_pictures($1, $1, null, null)', 'select public.support_pictures_without_message(10) where $1::uuid is not null'];
    for (const sql of calls) expect(await as(ANNA, sql, [ANNA]), sql).toMatch(/^42501 permission denied/);
    expect(await server(calls[2], [ANNA])).toMatch(/^42501 permission denied/);
    for (const sql of ["select public.send_support_message('e', 's', 'm', 'other', null, '{}')", 'select public.keep_my_support_pictures(gen_random_uuid(), null)', 'select * from public.list_support_pictures(gen_random_uuid())']) {
      expect(await as(null, sql, [], 'anon'), sql).toMatch(/^42501 permission denied/);
    }
  });
});

describe('who is told a ticket has pictures', () => {
  it('its own account and staff who read tickets; nobody else', async () => {
    await lay([pic(ANNA, 1), pic(ANNA, 2)]);
    const [{ id }] = await send(ANNA, [pic(ANNA, 1), pic(ANNA, 2)]);
    expect(await shown(ANNA, id)).toEqual([pic(ANNA, 1), pic(ANNA, 2)]);
    expect(await shown(STAFF, id)).toEqual([pic(ANNA, 1), pic(ANNA, 2)]);
    expect(await shown(BERTA, id)).toEqual([]);
    expect(await shown(null, id)).toEqual([]);
    await q('update public.profiles set disabled_at = now() where id = $1', [STAFF]);
    expect(await shown(STAFF, id)).toEqual([]);
  });
});

describe('when pictures go', () => {
  const orphans = async () => (await server('select public.support_pictures_without_message() as n')).map((r) => r.n);

  it('a file with no message is named to the worker after a day, not before; one that a message holds never is', async () => {
    await lay([pic(ANNA, 1), pic(ANNA, 2)]);
    await send(ANNA, [pic(ANNA, 1)]);
    expect(await orphans()).toEqual([]);
    await q("update storage.objects set created_at = now() - interval '25 hours'");
    expect(await orphans()).toEqual([pic(ANNA, 2)]);
    await q("insert into storage.objects (bucket_id, name, created_at) values ('gallery-images', 'x/y.jpg', now() - interval '9 days')");
    expect(await orphans()).toEqual([pic(ANNA, 2)]);
  });

  it('a ticket deleted takes its pictures and those of its replies; a reply deleted takes its own', async () => {
    await lay([1, 2, 3].map((n) => pic(ANNA, n)));
    const [{ r }] = await ticket(ANNA, [pic(ANNA, 1)]);
    const [{ r: one }] = await reply(ANNA, r.id, [pic(ANNA, 2)]);
    await reply(ANNA, r.id, [pic(ANNA, 3)]);
    await q('delete from public.support_ticket_events where id = $1', [one.id]);
    expect((await kept()).map((x) => x.name).sort()).toEqual([pic(ANNA, 1), pic(ANNA, 3)]);
    await q('delete from public.support_messages where id = $1', [r.id]);
    expect(await kept()).toEqual([]);
    expect(await shown(STAFF, r.id)).toEqual([]);
    await q("update storage.objects set created_at = now() - interval '25 hours'");
    expect((await orphans()).sort()).toEqual([1, 2, 3].map((n) => pic(ANNA, n)));
  });

  it("an account's deletion takes them at once, and no other account's", async () => {
    await lay([pic(ANNA, 1), pic(BERTA, 2)]);
    const [{ id }] = await send(ANNA, [pic(ANNA, 1)]);
    await send(BERTA, [pic(BERTA, 2)]);
    await q("insert into public.deletion_requests (user_id, email, requested_at) values ($1, 'a@example.test', now() - interval '8 days')", [ANNA]);
    expect((await server('select public.process_account_deletions(null, 7, 100) as r'))[0].r.processed).toBe(1);
    expect((await kept()).map((x) => x.name)).toEqual([pic(BERTA, 2)]);
    expect(await shown(STAFF, id)).toEqual([]);
    expect(await count('public.support_messages')).toBe(2); // the ticket's words stay, as before
  });
});
