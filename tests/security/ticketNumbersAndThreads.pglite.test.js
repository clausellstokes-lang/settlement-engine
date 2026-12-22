/**
 * ticketNumbersAndThreads.pglite.test.js: migration 237, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js).
 *
 *   1. A ticket's number keeps every digit it has, and every ticket is filed, on either side of the first of seven digits.
 *   2. The readers of a settlement's comments, their likes, the names and a member's notices answer as the chain before 237, the
 *      likes less those of a comment that stands under a removed one.
 *   3. A removed comment takes every comment under it off every read, and nothing else.
 *   4. Each reader asks once which comments stand, however deep the thread: held by a count, never by a clock.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE, migrationFiles } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const uid = (n) => `23700000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [MAKER, ANNA, BRAM, CORA] = [1, 2, 3, 4].map(uid);
const TOWN = uid(10);
const SLUG = 'thread-town-237';
const [FIRST, REMOVED, THIRD] = [100, 200, 300].map(uid);

let chain;
let db;
let before;

const run = (on) => {
  const q = async (sql, params = []) => (await on.query(sql, params)).rows;
  const as = async (who, sql, params) => {
    await on.exec(`set test.uid = '${who ?? ''}'; set request.jwt.claim.role = '${who ? 'authenticated' : 'anon'}'; set role ${who ? 'authenticated' : 'anon'};`);
    try { return await q(sql, params); } finally { await on.exec('reset role; reset request.jwt.claim.role; reset test.uid;').catch(() => {}); }
  };
  return { q, as };
};

/** Three top comments: one with 45 replies in branches, one removed with a chain of four under it, one with none. */
const COMMENTS = (() => {
  const people = [ANNA, BRAM, CORA];
  const at = (n) => new Date(Date.UTC(2026, 0, 1, 0, n)).toISOString();
  const rows = [
    { id: FIRST, user: ANNA, body: 'The ford is wide.', at: at(1) },
    { id: REMOVED, user: BRAM, body: 'Taken away.', at: at(2), deleted: at(90) },
    { id: THIRD, user: CORA, body: 'A fine mill.', at: at(3) },
  ];
  for (let i = 1; i <= 45; i += 1) {
    const answers = i % 3 === 0 || i < 4 ? FIRST : i % 3 === 1 ? uid(100 + i - 1) : uid(100 + i - 3);
    rows.push({ id: uid(100 + i), user: people[i % 3], body: `Reply ${i}`, at: at(10 + i), reply: answers, thread: FIRST, deleted: [7, 20].includes(i) ? at(95) : null, hidden: i === 12 ? at(96) : null });
  }
  for (let i = 1; i <= 4; i += 1) rows.push({ id: uid(200 + i), user: people[i % 3], body: `Under ${i}`, at: at(60 + i), reply: uid(200 + i - 1), thread: REMOVED });
  return rows;
})();

async function seed(on) {
  const { q, as } = run(on);
  await on.exec(`insert into auth.users (id, email) values ${[MAKER, ANNA, BRAM, CORA].map((id, i) => `('${id}', 'member${i}@example.test')`).join(', ')};`);
  for (const [i, id] of [MAKER, ANNA, BRAM, CORA].entries()) await q('update public.profiles set external_name = $2 where id = $1', [id, ['maker_237', 'anna_237', 'bram_237', 'cora_237'][i]]);
  await q("insert into public.settlements (id, user_id, name, tier, data) values ($1, $2, 'Thread Town', 'village', '{}'::jsonb)", [TOWN, MAKER]);
  await as(MAKER, 'select public.publish_settlement($1)', [TOWN]);
  await q('update public.settlements set public_slug = $2 where id = $1', [TOWN, SLUG]);
  await lay(on, COMMENTS);
}
/** Comments, their likes and a notice to the maker for each reply, laid straight into the tables. */
async function lay(on, rows) {
  const { q } = run(on);
  for (const c of rows) {
    await q('insert into public.gallery_comments (id, settlement_id, user_id, body, created_at, updated_at, reply_to_id, thread_id, deleted_at, hidden_at) values ($1, $2, $3, $4, $5, $5, $6, $7, $8, $9)',
      [c.id, TOWN, c.user, c.body, c.at, c.reply ?? null, c.thread ?? null, c.deleted ?? null, c.hidden ?? null]);
    const n = Number(c.id.slice(-3));
    for (const who of [ANNA, BRAM, CORA].slice(0, n % 4)) await q('insert into public.gallery_comment_votes (comment_id, user_id) values ($1, $2)', [c.id, who]);
    if (c.reply) await q("insert into public.gallery_comment_notices (id, recipient_id, comment_id, kind, created_at, read_at) values ($1, $2, $3, 'reply', $4, $5)", [uid(5000 + n), MAKER, c.id, c.at, n % 5 === 0 ? c.at : null]);
  }
}

/** Every page of a keyset read, by its last row's cursor. */
async function pages(read, cursorOf) {
  const out = [];
  for (let after = null, i = 0; i < 12; i += 1) {
    const rows = await read(after);
    out.push(rows);
    const next = cursorOf(rows);
    if (!next) return out;
    after = next;
  }
  throw new Error('the pages do not end');
}
/** Every read of the settlement's comments, as one reader is answered. */
async function reads(on, who) {
  const { as } = run(on);
  const out = { comments: await as(who, 'select * from public.list_gallery_comments($1)', [TOWN]) };
  for (const order of ['top', 'newest']) {
    out[order] = await pages((c) => as(who, 'select * from public.list_gallery_comments($1, $2, $3, $4, $5)', [TOWN, order, order === 'top' ? c?.like_count ?? null : null, c?.created_at ?? null, c?.id ?? null]),
      (rows) => rows.filter((r) => r.reply_to_id === null && !r.is_pinned).at(-1));
  }
  for (const [name, top] of Object.entries({ first: FIRST, removed: REMOVED, third: THIRD })) {
    out[`replies of the ${name}`] = await pages((c) => as(who, 'select * from public.list_gallery_comment_replies($1, $2, $3)', [top, c?.created_at ?? null, c?.id ?? null]), (rows) => rows.at(-1));
  }
  out.likes = await as(who, 'select * from public.get_gallery_comment_votes($1) order by comment_id', [TOWN]);
  if (who) {
    out.names = await as(who, 'select * from public.list_gallery_comment_mention_names($1)', [TOWN]);
    out.notices = await as(who, 'select * from public.list_my_gallery_comment_notices(100)');
    out.unread = await as(who, 'select public.get_my_gallery_comment_notice_unread_count() as n');
  }
  return out;
}
/** The comments of the rows laid that stand under a removed one (or are removed). */
const under = (() => {
  const by = new Map(COMMENTS.map((c) => [c.id, c]));
  const gone = (c) => Boolean(c && (c.deleted || gone(by.get(c.reply))));
  return new Set(COMMENTS.filter(gone).map((c) => c.id));
})();

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await seed(db);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); await before?.close(); });

describe('the chain with 237', () => {
  it('replays; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chain.files.some((f) => f.startsWith('237_'))).toBe(true);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });
});

describe('a ticket\'s number', () => {
  it('keeps every digit it has, padded to six where it is shorter', async () => {
    const { q } = run(db);
    const said = {};
    for (const n of ['1', '42', '999999', '1000000', '1234567', '100000000000']) said[n] = (await q('select public.format_ticket_number($1::bigint) as t', [n]))[0].t;
    expect(said).toEqual({ 1: 'SF-000001', 42: 'SF-000042', 999999: 'SF-999999', 1000000: 'SF-1000000', 1234567: 'SF-1234567', 100000000000: 'SF-100000000000' });
  });
  it('every ticket is filed under a number of its own, on either side of the first of seven digits', async () => {
    const { q, as } = run(db);
    for (const start of [99999, 999998]) {
      await q("select setval('public.support_ticket_seq', $1)", [start]);
      for (let i = 0; i < 12; i += 1) await as([ANNA, BRAM, CORA][i % 3], "insert into public.support_messages (user_id, email, subject, message) values ($1, 'member@example.test', 'A question', 'How do I print it?')", [[ANNA, BRAM, CORA][i % 3]]);
    }
    const numbers = (await q('select ticket_number as t from public.support_messages order by length(ticket_number), ticket_number')).map((r) => r.t);
    expect(new Set(numbers).size).toBe(24);
    expect([numbers[0], numbers[11], numbers[12], numbers[13]]).toEqual(['SF-100000', 'SF-100011', 'SF-999999', 'SF-1000000']);
  });
});

describe('the comments, their likes, the names and the notices', () => {
  it('every read answers as the chain before 237, the likes less those under a removed comment', async () => {
    before = (await bootHostedChain({ upTo: Math.max(...migrationFiles().map((f) => Number(f.slice(0, 3))).filter((n) => n < 237)) })).db;
    await seed(before);
    let dropped = 0;
    for (const who of [null, MAKER, ANNA]) {
      const [old, now] = [await reads(before, who), await reads(db, who)];
      expect({ ...now, likes: null }, String(who)).toEqual({ ...old, likes: null });
      expect(now.likes, String(who)).toEqual(old.likes.filter((r) => !under.has(r.comment_id)));
      dropped += old.likes.length - now.likes.length;
      expect(now.top.flat().length, 'the first page holds the thread').toBeGreaterThan(20);
      expect(now['replies of the first'].flat().length).toBe(COMMENTS.filter((c) => c.thread === FIRST && !under.has(c.id)).length);
      if (who === MAKER) expect(now.unread[0].n).toBeGreaterThan(10);
    }
    expect(dropped, 'the rows laid hold likes under a removed comment').toBeGreaterThan(0);
  }, PGLITE_BOOT_TIMEOUT_MS);
  it('a removed comment takes every comment under it off every read, and nothing else', async () => {
    const { q } = run(db);
    await db.exec('begin');
    try {
      await q('update public.gallery_comments set deleted_at = now() where id = $1', [FIRST]);
      for (const who of [null, MAKER, ANNA]) {
        const said = JSON.stringify(await reads(db, who));
        expect(COMMENTS.filter((c) => c.id === FIRST || c.thread === FIRST).filter((c) => said.includes(c.id)).map((c) => c.id), String(who)).toEqual([]);
        expect(said, String(who)).toContain(THIRD);
        expect(said, 'nor by its words').not.toMatch(/Reply \d/); // anchored: the same reading is found to hold the third comment on the line above
      }
    } finally { await db.exec('rollback'); }
  });
  it('each read asks once which comments stand, for a chain of 60', async () => {
    const { q, as } = run(db);
    const chainOf = Array.from({ length: 61 }, (_, i) => ({ id: uid(400 + i), user: [ANNA, BRAM, CORA][i % 3], body: `Deep ${i}`, at: new Date(Date.UTC(2026, 1, 1, 0, i)).toISOString(), ...(i ? { reply: uid(400 + i - 1), thread: uid(400) } : {}) }));
    await db.exec('begin');
    try {
      await db.exec('delete from public.gallery_comments;');
      await lay(db, chainOf);
      await db.exec(`update public.gallery_comment_notices set read_at = null;
        create sequence public._standing; create sequence public._shown;
        alter function public._gallery_comments_standing(uuid[]) rename to _standing_as_it_is;
        alter function public._gallery_comment_shown(uuid) rename to _shown_as_it_is;
        create function public._gallery_comments_standing(target_ids uuid[]) returns setof uuid language plpgsql volatile as $f$ begin perform nextval('public._standing'); return query select * from public._standing_as_it_is(target_ids); end $f$;
        create function public._gallery_comment_shown(target_comment_id uuid) returns boolean language plpgsql volatile as $f$ begin perform nextval('public._shown'); return public._shown_as_it_is(target_comment_id); end $f$;`);
      const count = async () => (await q('select (select case when is_called then last_value else 0 end from public._standing)::int as standing, (select case when is_called then last_value else 0 end from public._shown)::int as shown'))[0];
      const asked = {};
      for (const [what, who, sql, params] of [
        ['the comments', null, 'select * from public.list_gallery_comments($1)', [TOWN]],
        ['the newest', null, "select * from public.list_gallery_comments($1, 'newest')", [TOWN]],
        ['the replies', null, 'select * from public.list_gallery_comment_replies($1)', [uid(400)]],
        ['the names', ANNA, 'select * from public.list_gallery_comment_mention_names($1)', [TOWN]],
        ['the likes', null, 'select * from public.get_gallery_comment_votes($1)', [TOWN]],
        ['the notices', MAKER, 'select * from public.list_my_gallery_comment_notices(100)', []],
        ['the unread count', MAKER, 'select public.get_my_gallery_comment_notice_unread_count() as n', []],
      ]) {
        const was = await count();
        const rows = await as(who, sql, params);
        const now = await count();
        asked[what] = [now.standing - was.standing, now.shown - was.shown];
        expect(rows.length, what).toBeGreaterThan(0);
        if (what === 'the unread count') expect(rows[0].n).toBe(60);
        if (what === 'the notices') expect(rows.length).toBe(60);
      }
      expect(asked).toEqual(Object.fromEntries(Object.keys(asked).map((k) => [k, [1, 0]])));
    } finally { await db.exec('rollback'); }
  });
  it('the helper answers no client', async () => {
    for (const who of [null, ANNA]) await expect(run(db).as(who, "select public._gallery_comments_standing('{}'::uuid[])")).rejects.toThrow(/permission denied for function _gallery_comments_standing/);
  });
});
