/**
 * requestsAndTickets.pglite.test.js: migration 238, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js).
 *
 *   1. The day, the state and the number of an account's requests are the server's own.
 *   2. An account is deleted once, on the day of its oldest open request; its other open requests end with that one, and its
 *      usage record leaves with it.
 *   3. A ticket is held to the same limits on every road.
 */
import { afterAll, beforeAll, beforeEach, afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bootHostedChain, ENVIRONMENTAL_FAILURE, MIGRATIONS_DIR, migrationFiles } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const uid = (n) => `23800000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [ANNA, BRAM, CORA, DIRK, STOPPED] = [1, 2, 3, 4, 5].map(uid);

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
const requests = (who) => q('select id, status, email, requested_at, created_at, processed_by, processed_at from public.deletion_requests where user_id = $1 order by requested_at, id', [who]);
const lay = (who, days) => q("insert into public.deletion_requests (user_id, email, requested_at) values ($1, 'someone@example.test', now() - make_interval(days => $2)) returning id", [who, days]).then(([r]) => r.id);
const work = async (grace = 7, limit = 500) => (await server('select public.process_account_deletions(null, $1, $2) as r', [grace, limit]))[0].r;
/** Every table of the database that names an actor, but the staff's own two logs: a table added later is in the list by itself. */
const STAFF_LOGS = ['admin_actions', 'audit_log'];
const usageTables = async () => {
  const all = (await q(`select t.table_name as t from information_schema.columns c join information_schema.tables t using (table_schema, table_name)
    where c.table_schema = 'public' and c.column_name = 'actor_id' and t.table_type = 'BASE TABLE' order by 1`)).map((r) => r.t);
  expect(all).toEqual(expect.arrayContaining([...STAFF_LOGS, 'analytics_events', 'world_pulse_effects']));
  return all.filter((t) => !STAFF_LOGS.includes(t));
};
/** One row of an account's usage record in each table that holds it. */
const layUsage = async (who, actor) => {
  await q('insert into public.analytics_identity_links (user_id, actor_id) values ($1, $2)', [who, actor]);
  await q('insert into public.analytics_device_links (device_key, actor_id) values ($1, $2)', [`device of ${actor}`, actor]);
  await q("insert into public.analytics_events (consent_tier, batch_id, seq, event, props, actor_id) values ('product', $1, 0, 'settlement_saved', '{}', $1)", [actor]);
  await q("insert into public.edit_events (batch_id, seq, edit_seq, settlement_uuid, kind, actor_id) values ($1, 0, 0, $1, 'rename-npc', $1)", [actor]);
  await q("insert into public.settlement_snapshots (settlement_uuid, capture_point, consent_tier, fingerprint_hash, actor_id) values ($1, 'saved', 'product', 'h', $1)", [actor]);
  await q('insert into public.world_pulse_effects (batch_id, seq, actor_id) values ($1, 0, $1)', [actor]);
};
const usageOf = async (tables, actor) => {
  const out = {};
  for (const t of tables) out[t] = (await q(`select count(*)::int as n from public.${t} where actor_id = $1`, [actor]))[0].n;
  return out;
};
const jobs = (who) => q('select deletion_request_id as id from public.account_deletion_cleanup_jobs where user_id = $1', [who]).then((rows) => rows.map((r) => r.id));

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await db.exec(`insert into auth.users (id, email) values ${[ANNA, BRAM, CORA, DIRK, STOPPED].map((id, i) => `('${id}', 'member${i}@example.test')`).join(', ')};`);
  await q('update public.profiles set banned_at = now() where id = $1', [STOPPED]);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });
beforeEach(async () => { await db.exec('begin'); });
afterEach(async () => { await db.exec('rollback'); });

describe('the chain with 238', () => {
  it('replays; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chain.files.some((f) => f.startsWith('238_'))).toBe(true);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });
});

describe("an account's own request", () => {
  const ASK = 'insert into public.deletion_requests (user_id, email, requested_at, status, processed_by, processed_at, created_at) values ($1, $2, $3, $4, $1, $3, $3)';

  it('is dated by the server and opened by it, whatever day and state are asked', async () => {
    const [now] = await q('select now() as at');
    for (const day of ['2001-01-01', '-infinity', '2099-01-01', 'infinity']) {
      for (const status of ['requested', 'done', 'cancelled', 'processing']) {
        await db.exec('savepoint each');
        expect(await as(ANNA, ASK, [ANNA, 'a@example.test', day, status]), `${day}, ${status}`).toEqual([]);
        expect(await requests(ANNA), `${day}, ${status}`).toMatchObject([{ status: 'requested', email: 'a@example.test', requested_at: now.at, created_at: now.at, processed_by: null, processed_at: null }]);
        await db.exec('rollback to savepoint each');
      }
    }
  });

  it('stands once, however often it is asked, and may be asked again once it has ended', async () => {
    const plain = 'insert into public.deletion_requests (user_id, email) select $1, $2 from generate_series(1, 30)';
    expect(await as(ANNA, plain, [ANNA, 'a@example.test'])).toEqual([]);
    expect(await as(ANNA, plain, [ANNA, 'a@example.test'])).toEqual([]);
    expect(await requests(ANNA)).toHaveLength(1);
    await q("update public.deletion_requests set status = 'cancelled' where user_id = $1", [ANNA]);
    expect(await as(ANNA, plain, [ANNA, 'a@example.test'])).toEqual([]);
    expect((await requests(ANNA)).map((r) => r.status).sort()).toEqual(['cancelled', 'requested']);
  });

  it("is for no other account, whether that one has asked or not, and the server's own road is as it was", async () => {
    const refusals = async () => [await as(ANNA, 'insert into public.deletion_requests (user_id) values ($1)', [BRAM]), await as(null, 'insert into public.deletion_requests (user_id) values ($1)', [BRAM], 'anon')];
    const before = await refusals();
    for (const said of before) expect(said).toMatch(/^42501 /);
    expect(await requests(BRAM)).toEqual([]);
    const asked = await lay(BRAM, 1);
    expect(await refusals()).toEqual(before);
    expect((await requests(BRAM)).map((r) => r.id)).toEqual([asked]);
    await q('delete from public.deletion_requests where id = $1', [asked]);
    await server("insert into public.deletion_requests (user_id, requested_at) values ($1, '2026-01-02T00:00:00Z')", [BRAM]);
    expect((await requests(BRAM))[0].requested_at.toISOString()).toBe('2026-01-02T00:00:00.000Z');
  });
});

describe('the work over requests that stand from before', () => {
  it("a closed account's usage record goes with the account, whatever table holds it, and no other account's", async () => {
    const actors = { [ANNA]: uid(91), [BRAM]: uid(92) };
    const tables = await usageTables();
    for (const [who, actor] of Object.entries(actors)) await layUsage(who, actor);
    expect(await usageOf(tables, actors[ANNA])).toEqual(Object.fromEntries(tables.map((t) => [t, 1])));
    await lay(ANNA, 8);
    await lay(BRAM, 1);
    expect((await work()).processed).toBe(1);
    expect(await usageOf(tables, actors[ANNA])).toEqual(Object.fromEntries(tables.map((t) => [t, 0])));
    expect(await usageOf(tables, actors[BRAM])).toEqual(Object.fromEntries(tables.map((t) => [t, 1])));
  });

  it('what comes in before the sign-in is closed goes with that step, however often it is taken', async () => {
    const tables = await usageTables();
    await lay(ANNA, 8);
    expect((await work()).processed).toBe(1);
    const [job] = await server('select job_id, lease_token from public.claim_account_deletion_cleanup_jobs(50, 30) where user_id = $1', [ANNA]);
    await layUsage(BRAM, uid(92));
    for (const n of [93, 94]) {
      await layUsage(ANNA, uid(n));
      expect(await server('select public.mark_account_deletion_auth_revoked($1, $2) as ok', [job.job_id, uid(77)]), 'another lease closes nothing').toEqual([{ ok: false }]);
      expect(await usageOf(tables, uid(n))).toEqual(Object.fromEntries(tables.map((t) => [t, 1])));
      expect(await server('select public.mark_account_deletion_auth_revoked($1, $2) as ok', [job.job_id, job.lease_token])).toEqual([{ ok: true }]);
      expect(await usageOf(tables, uid(n))).toEqual(Object.fromEntries(tables.map((t) => [t, 0])));
    }
    expect(await usageOf(tables, uid(92))).toEqual(Object.fromEntries(tables.map((t) => [t, 1])));
  });

  it('deletes an account once, on the day of its oldest open request, and ends its other rows with it', async () => {
    const oldest = await lay(ANNA, 9);
    for (const days of [8, 8, 2, 0, -400]) await lay(ANNA, days);
    const young = await lay(BRAM, 3);
    await lay(BRAM, 1);
    const one = await lay(CORA, 8);

    const first = await work();
    expect(first.processed).toBe(2);
    expect([...first.ids].sort()).toEqual([oldest, one].sort());
    expect(await jobs(ANNA)).toEqual([oldest]);
    expect((await requests(ANNA)).map((r) => [r.id === oldest, r.status, r.email, r.processed_at !== null])).toEqual([[true, 'processing', null, true], ...Array(5).fill([false, 'cancelled', null, true])]);
    expect((await requests(BRAM)).map((r) => [r.status, r.email])).toEqual(Array(2).fill(['requested', 'someone@example.test']));
    expect((await q('select id from public.profiles where deleted_at is not null order by id')).map((r) => r.id)).toEqual([ANNA, CORA]);

    expect((await work()).processed).toBe(0);
    const later = await work(2);
    expect(later.ids).toEqual([young]);
    expect((await requests(BRAM)).map((r) => r.status)).toEqual(['processing', 'cancelled']);
    expect((await work(0)).processed).toBe(0);
    for (const who of [ANNA, BRAM, CORA]) expect(await jobs(who)).toHaveLength(1);
  });

  it('ends the other rows of an account that was taken before, with no second job', async () => {
    const taken = await lay(ANNA, 12);
    expect((await work()).ids).toEqual([taken]);
    for (const status of ['processing', 'done']) {
      await q('update public.deletion_requests set status = $2 where id = $1', [taken, status]);
      const left = await lay(ANNA, 8);
      expect((await work()).processed).toBe(0);
      expect((await requests(ANNA)).find((r) => r.id === left).status).toBe('cancelled');
      expect(await jobs(ANNA)).toEqual([taken]);
    }
  });

  it('takes one request of an account in one run', async () => {
    const oldest = await lay(DIRK, 30);
    for (const days of [29, 28, 27]) await lay(DIRK, days);
    const bram = await lay(BRAM, 8);
    expect((await work(7, 2)).ids).toEqual([oldest, bram]);
    expect(await q("select count(*)::int as open from public.deletion_requests where status = 'requested'")).toEqual([{ open: 0 }]);
  });
});

describe('the day 238 is applied', () => {
  it('a request that stands with a day ahead is dated that day, and no other row is touched', async () => {
    const old = (await bootHostedChain({ upTo: 237 })).db;
    try {
      await old.exec(`insert into auth.users (id, email) values ${[ANNA, BRAM, CORA].map((id, i) => `('${id}', 'member${i}@example.test')`).join(', ')};
        insert into public.deletion_requests (user_id, requested_at, status) values ('${ANNA}', '2099-01-01Z', 'requested'), ('${BRAM}', '2026-01-02Z', 'requested'), ('${CORA}', '2099-01-01Z', 'done');`);
      await old.exec(readFileSync(join(MIGRATIONS_DIR, migrationFiles().find((f) => f.startsWith('238_'))), 'utf8'));
      const rows = (await old.query("select user_id as who, status, requested_at > now() - interval '1 hour' and requested_at <= now() as today, requested_at as at from public.deletion_requests order by user_id")).rows;
      expect(rows.map((r) => [r.who, r.status, r.today])).toEqual([[ANNA, 'requested', true], [BRAM, 'requested', false], [CORA, 'done', false]]);
      expect(rows.slice(1).map((r) => r.at.toISOString().slice(0, 10))).toEqual(['2026-01-02', '2099-01-01']);
    } finally { await old.close(); }
  }, PGLITE_BOOT_TIMEOUT_MS);
});

describe('the accounts closed before 238 is applied', () => {
  it('have no usage record left after it, every open account keeps its own, and a second run changes nothing', async () => {
    const outer = db;
    const old = (await bootHostedChain({ upTo: 237 })).db;
    try {
      db = old; // the helpers above, on this chain
      await old.exec(`insert into auth.users (id, email) values ${[ANNA, BRAM, CORA].map((id, i) => `('${id}', 'member${i}@example.test')`).join(', ')};
        update public.profiles set deleted_at = now() - interval '40 days' where id in ('${ANNA}', '${CORA}');`);
      const tables = await usageTables();
      await layUsage(ANNA, uid(91));
      await layUsage(BRAM, uid(92)); // CORA is closed and has none
      const file = readFileSync(join(MIGRATIONS_DIR, migrationFiles().find((f) => f.startsWith('238_'))), 'utf8');
      const count = file.match(/^-- {3}with gone as [\s\S]*? as rows_to_erase;$/m)[0].replace(/^-- {3}/gm, '');
      const counted = async () => Object.values((await q(count))[0]).map(Number);
      expect(await counted(), 'the count in the head: accounts, those with a record, rows').toEqual([2, 1, tables.length]);
      const all = async () => { const out = {}; for (const t of [...tables, ...STAFF_LOGS, 'profiles']) out[t] = await q(`select to_jsonb(x) as r from public.${t} x order by 1::text`); return out; };
      await old.exec(file);
      expect(await usageOf(tables, uid(91))).toEqual(Object.fromEntries(tables.map((t) => [t, 0])));
      expect(await usageOf(tables, uid(92))).toEqual(Object.fromEntries(tables.map((t) => [t, 1])));
      expect(await counted()).toEqual([2, 0, 0]);
      const once = await all();
      await old.exec(file);
      expect(await all(), 'a second run').toEqual(once);
    } finally { db = outer; await old.close(); }
  }, PGLITE_BOOT_TIMEOUT_MS);
});

describe('a ticket filed from a page', () => {
  const FILE = 'insert into public.support_messages (user_id, email, subject, message, category) values ($1, $2, $3, $4, $5) returning ticket_number';
  const words = (over = {}) => ({ user_id: ANNA, email: 'a@example.test', subject: 'A question', message: 'Words', category: 'other', ...over });
  const put = (row, who = ANNA) => {
    const keys = Object.keys(row);
    return as(who, `insert into public.support_messages (${keys.join(', ')}) values (${keys.map((_, i) => `$${i + 1}`).join(', ')}) returning ticket_number, created_at`, keys.map((k) => (k === 'metadata' ? JSON.stringify(row[k]) : row[k])));
  };

  it('is filed as the pages file it, with a number and a day of the server', async () => {
    const [now] = await q('select now() as at');
    for (const row of [words({ generation_ref: 'gen_12' }), words({ metadata: { tag: 'hall_request' } }), words({ message: 'x'.repeat(10_000), subject: 'y'.repeat(200) }), words({ created_at: '2099-01-01' }), words({ created_at: '-infinity' })]) {
      expect(await put(row)).toEqual([{ ticket_number: expect.stringMatching(/^SF-\d{6}$/), created_at: now.at }]);
    }
  });

  it('twenty in an hour are filed and no more, an account apart, and the hour passes', async () => {
    expect(await as(ANNA, "insert into public.support_messages (user_id, email, subject, message) select $1, 'a@example.test', 'S', 'M' from generate_series(1, 21)", [ANNA])).toMatch(/^P0001 Too many support messages/);
    for (let i = 0; i < 20; i += 1) expect(await put(words())).toHaveLength(1);
    expect(await put(words())).toMatch(/^P0001 Too many support messages just now/);
    expect(await put(words({ user_id: BRAM }), BRAM)).toHaveLength(1);
    expect(await server(FILE, [ANNA, 'a@example.test', 'S', 'M', 'other'])).toHaveLength(1);
    await q("update public.support_messages set created_at = now() - interval '61 minutes' where user_id = $1", [ANNA]);
    expect(await put(words())).toHaveLength(1);
  });

  it('is refused when any of its words is past the length', async () => {
    const long = 'long'.repeat(3000);
    for (const key of ['subject', 'message', 'email', 'payment_ref', 'pdf_ref', 'generation_ref', 'gallery_ref']) expect(await put(words({ [key]: long })), key).toMatch(/^22001 This message is too long/);
    expect(await put(words({ metadata: { note: Array.from({ length: 6000 }, (_, i) => (i * 7919).toString(36)).join('') } })), 'metadata').toMatch(/^22001 This message is too long/);
  });

  it('is refused to an account that is stopped, and with a value only staff set', async () => {
    expect(await put(words({ user_id: STOPPED }), STOPPED)).toMatch(/^42501 /);
    for (const over of [{ status: 'closed' }, { priority: 'urgent' }, { assignee: BRAM }, { linked_faq: 'faq' }, { operator_message_id: uid(99) }, { user_id: BRAM }]) expect(await put(words(over)), JSON.stringify(over)).toMatch(/^42501 /);
    expect(await as(null, "insert into public.support_messages (user_id, email, subject, message) values ($1, 'a@example.test', 'S', 'M')", [ANNA], 'anon')).toMatch(/^42501 A new ticket is filed by its own author/);
    expect(await q('select count(*)::int as n from public.support_messages')).toEqual([{ n: 0 }]);
  });
});
