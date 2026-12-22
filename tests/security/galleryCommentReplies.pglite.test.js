/**
 * galleryCommentReplies.pglite.test.js: EXECUTION tests for a Gallery comment's replies, its @names and the notices they make
 * (migration 221, COMMUNITY REPLIES 1, half R1; the owner's words of 2026-12-16, "Also people can respond to comments as well and
 * to specific users with an @users type thing so make that a thing", and the twenty-first chair's ruling on them).
 *
 * The harness of galleryCommentVotes.pglite: auth.uid(), account_is_active() and civility_blocked() are settable stubs; auth.users,
 * settlements, profiles and gallery_comments are minimal mirrors of the columns the migration reads (019, 075, 148, 169); the REAL
 * migration 221 runs WHOLE, upon the REAL 125 velocity counter and the REAL 169 report and hide writers and 059 author delete.
 *
 * THE GUARANTEES, each a describe block below:
 *   G1 a reply answers a comment of the same settlement, and is stored under that thread's top comment, never deeper.
 *   G2 a reply is written only by a signed-in account and under every rule a comment is written under today (its length, its
 *      rate, its moderation, its report and its hiding).
 *   G3 a reply is never shown without the comment it answers.
 *   G4 a notice is read only by the account it is for, and only that account may mark it read or clear it.
 *   G5 a notice carries only what the settlement's page already shows to every reader.
 *   G6 no notice for your own reply or your own @name, and at most one per reply for each account.
 *   G7 an @name makes a notice only for an account that may be named on that settlement.
 *   G8 a reply or comment that is hidden or removed leaves no notice that shows its words.
 *
 * R1b (the owner's words of about 09:11 UTC on 2026-12-16, ordered by the chair at 09:25 UTC): the list takes an order, "top"
 *   (by likes, 218's table) or "newest"; the maker may pin one live top-level comment, shown first in both orders; the list
 *   pages by a keyset cursor, 20 top-level comments a page each with its first 20 replies, and a comment's further replies
 *   page 20 at a time. Every comment once across pages, in both orders, while comments arrive.
 *
 * THE MAKER'S CONSENT (the chair's cure of 09:08 UTC on 2026-12-16): a person is shown as a settlement's maker only when their
 *   profiles.public_identity_opt_in (195) is true. Without it the maker is nameable only as any commenter is, and never marked.
 *
 * LIMITATION (as galleryCommentVotes): pglite runs single-connection as superuser, so the table's deny-all wall is pinned by the
 * catalogue (RLS on, no rule, no client grant) and by the migration's text, not by role-switching execution.
 */
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const dir = resolve(process.cwd(), 'supabase', 'migrations');
const MIG_221 = resolve(dir, '221_gallery_comment_replies.sql');
const MIG_125 = resolve(dir, '125_action_velocity_guards.sql');
const MIG_169 = resolve(dir, '169_gallery_comment_moderation.sql');
const MIG_059 = resolve(dir, '059_enforce_account_status_rls.sql');
const MIG_218 = resolve(dir, '218_gallery_comment_votes.sql');
const allExist = [MIG_221, MIG_125, MIG_169, MIG_059, MIG_218].every(existsSync);

function extractFn(src, name) {
  const all = [...src.matchAll(new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${name}\\b[\\s\\S]*?\\$\\$;`, 'gim'))];
  if (!all.length) throw new Error(`could not extract ${name}`);
  return all[all.length - 1][0];
}
function extractTable(src, name) {
  const m = src.match(new RegExp(`^create\\s+table\\s+if\\s+not\\s+exists\\s+public\\.${name}\\b[\\s\\S]*?\\n\\);`, 'im'));
  if (!m) throw new Error(`could not extract the ${name} table DDL`);
  return m[0];
}

// The cast: the maker (named), two named commenters, one commenter with no public name (shown as "A DM"), and a stranger who
// never commented (named, but on no page of this settlement).
const MAKER = '10000000-0000-0000-0000-000000000001';
const ANN = '10000000-0000-0000-0000-000000000002';
const BEN = '10000000-0000-0000-0000-000000000003';
const NONAME = '10000000-0000-0000-0000-000000000004';
const STRANGER = '10000000-0000-0000-0000-000000000005';
const TOWN = '20000000-0000-0000-0000-000000000001';
const OTHER_TOWN = '20000000-0000-0000-0000-000000000002';
const PRIVATE_TOWN = '20000000-0000-0000-0000-000000000003';

let db;
const asUser = (uid) => db.exec(`set test.uid = '${uid}';`);
const asAnon = () => db.exec(`set test.uid = '';`);
const setActive = (v) => db.exec(`set test.active = '${v}';`);
const q = (sql, params) => db.query(sql, params);
const one = async (sql, params) => (await q(sql, params)).rows[0];
const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;

const comment = async (uid, body, town = TOWN) => {
  await asUser(uid);
  return (await one(`select public.add_gallery_comment('${town}', ${lit(body)}) as id`)).id;
};
const reply = async (uid, target, body) => {
  await asUser(uid);
  return (await one(`select public.reply_gallery_comment('${target}', ${lit(body)}) as id`)).id;
};
const list = async (town = TOWN) => (await q(`select * from public.list_gallery_comments('${town}')`)).rows;
// One page of the list in an order, after a cursor (the last top-level row of the page before).
const page = async (order, after = null, town = TOWN) => (await q(
  'select * from public.list_gallery_comments($1, $2, $3, $4, $5)',
  [town, order, after ? after.like_count : null, after ? after.created_at : null, after ? after.id : null],
)).rows;
const replyPage = async (top, after = null) => (await q(
  'select * from public.list_gallery_comment_replies($1, $2, $3)', [top, after ? after.created_at : null, after ? after.id : null],
)).rows;
const like = (cid, n) => q(`insert into public.gallery_comment_votes (comment_id, user_id)
  select '${cid}', u.id from auth.users u order by u.id limit ${n}`);
const pin = async (uid, cid) => { await asUser(uid); await q(`select public.pin_gallery_comment('${cid}')`); };
const unpin = async (uid, cid) => { await asUser(uid); await q(`select public.unpin_gallery_comment('${cid}')`); };
// Top-level comments written straight into the table (the 20-an-hour counter is not what these cases pin), oldest first.
const seedTops = async (n, town = TOWN, uid = BEN) => (await q(`insert into public.gallery_comments (settlement_id, user_id, body, created_at)
  select '${town}', '${uid}', 'seed ' || g, now() - interval '1 day' + g * interval '1 second' from generate_series(1, ${n}) g
  returning id`)).rows.map((r) => r.id);
const tops = (rows) => rows.filter((x) => x.reply_to_id === null);
const notices = async (uid) => {
  await asUser(uid);
  return (await q('select * from public.list_my_gallery_comment_notices()')).rows;
};
const unread = async (uid) => {
  await asUser(uid);
  return (await one('select public.get_my_gallery_comment_notice_unread_count() as n')).n;
};
const rawNotices = async () => (await q('select recipient_id, comment_id, kind from public.gallery_comment_notices order by recipient_id, kind')).rows;
const row = async (id) => one(`select id, settlement_id, reply_to_id, thread_id from public.gallery_comments where id = '${id}'`);
const hide = (id) => q(`select public.set_gallery_comment_hidden('${id}', true, 'abuse', null)`);
const remove = async (uid, id) => { await asUser(uid); await q(`select public.delete_gallery_comment('${id}')`); };

describe('gallery comment replies: the migration is present (guards against a silent vacuous skip)', () => {
  it('221_gallery_comment_replies.sql is present (a renamed or renumbered file must fail loudly)', () => {
    expect(existsSync(MIG_221), `migration 221 missing: ${MIG_221}`).toBe(true);
    expect(allExist).toBe(true);
  });
});

describe.runIf(allExist)('gallery comment replies: execution against the real SQL (pglite)', () => {
  let src221 = '';
  beforeAll(async () => {
    src221 = readFileSync(MIG_221, 'utf-8');
    const src125 = readFileSync(MIG_125, 'utf-8');
    const src169 = readFileSync(MIG_169, 'utf-8');
    const src059 = readFileSync(MIG_059, 'utf-8');
    const src218 = readFileSync(MIG_218, 'utf-8');
    db = new PGlite();
    await db.exec(`
      create role anon; create role authenticated; create role service_role;
      create schema if not exists auth;
      create table auth.users (id uuid primary key);
      create or replace function auth.uid() returns uuid language sql stable as $fn$
        select nullif(current_setting('test.uid', true), '')::uuid
      $fn$;
      create or replace function public.account_is_active(p uuid) returns boolean language sql stable as $fn$
        select coalesce(nullif(current_setting('test.active', true), '')::boolean, true)
      $fn$;
      -- The civility guard's stub: one word stands for every refused string.
      create or replace function public.civility_blocked(p_text text) returns boolean language sql stable as $fn$
        select position('RUDEWORD' in coalesce(p_text, '')) > 0
      $fn$;
      create table public.profiles (
        id uuid primary key references auth.users(id) on delete cascade, external_name text, email text,
        public_identity_opt_in boolean not null default false
      );
      create table public.settlements (
        id uuid primary key, user_id uuid not null, is_public boolean not null default false,
        name text not null default '', gallery_title text, public_slug text, data jsonb not null default '{}'::jsonb
      );
      create table public.gallery_comments (
        id uuid primary key default gen_random_uuid(),
        settlement_id uuid not null references public.settlements(id) on delete cascade,
        user_id uuid not null references auth.users(id) on delete cascade,
        body text not null,
        created_at timestamptz not null default clock_timestamp(),
        updated_at timestamptz not null default now(),
        deleted_at timestamptz,
        hidden_at timestamptz, hidden_by uuid, hidden_reason text
      );
      create table public.user_action_rate_limits (
        user_key uuid not null, action text not null, window_start timestamptz not null, count integer not null default 0,
        primary key (user_key, action, window_start)
      );
    `);
    await db.exec(extractTable(src169, 'gallery_comment_reports'));
    await db.exec(extractTable(src218, 'gallery_comment_votes'));
    await db.exec(extractFn(src125, '_consume_action_rate_limit'));
    await db.exec(extractFn(src169, 'report_gallery_comment'));
    await db.exec(extractFn(src169, 'set_gallery_comment_hidden'));
    await db.exec(extractFn(src059, 'delete_gallery_comment'));
    await db.exec(src221); // THE WHOLE MIGRATION, as the owner applies it
    await db.exec(src221); // and again: it is idempotent
  }, PGLITE_BOOT_TIMEOUT_MS);

  beforeEach(async () => {
    await db.exec(`truncate public.gallery_comment_notices, public.gallery_comment_reports, public.gallery_comment_votes, public.gallery_comments,
      public.settlements, public.profiles, public.user_action_rate_limits, auth.users cascade;`);
    await db.exec(`
      insert into auth.users (id) values ('${MAKER}'), ('${ANN}'), ('${BEN}'), ('${NONAME}'), ('${STRANGER}');
      insert into public.profiles (id, external_name, email) values
        ('${MAKER}', 'QuietCartographer418', 'maker@example.test'), ('${ANN}', 'Ann_Writes', 'ann@example.test'),
        ('${BEN}', 'BenOfTheHill', 'ben@example.test'), ('${NONAME}', null, 'noname@example.test'),
        ('${STRANGER}', 'Stranger_Danger', 'stranger@example.test');
      -- 195's consent: the maker has given it here; the maker's consent block below takes it away.
      update public.profiles set public_identity_opt_in = true where id = '${MAKER}';
      insert into public.settlements (id, user_id, is_public, name, gallery_title, public_slug, data) values
        ('${TOWN}', '${MAKER}', true, 'private working name', 'Harrowmere', 'harrowmere-x1', '{"secret":"the maker''s notes"}'),
        ('${OTHER_TOWN}', '${MAKER}', true, 'Elsewhere', null, 'elsewhere-x2', '{}'),
        ('${PRIVATE_TOWN}', '${MAKER}', false, 'Hidden Vale', null, null, '{}');
    `);
    await setActive('true');
    await asUser(ANN);
  });

  describe('G1: a reply answers a comment of the same settlement, stored under the thread\'s top comment, never deeper', () => {
    it('a reply to a top comment is stored under it, on its settlement', async () => {
      const top = await comment(ANN, 'A fine town.');
      const r = await reply(BEN, top, '@Ann_Writes agreed.');
      expect(await row(r)).toEqual({ id: r, settlement_id: TOWN, reply_to_id: top, thread_id: top });
    });

    it('a reply to a reply joins the same thread under its top comment and records the one it answers', async () => {
      const top = await comment(ANN, 'A fine town.');
      const r1 = await reply(BEN, top, 'Agreed.');
      const r2 = await reply(NONAME, r1, 'Also agreed.');
      const r3 = await reply(ANN, r2, 'Thank you both.');
      expect(await row(r2)).toEqual({ id: r2, settlement_id: TOWN, reply_to_id: r1, thread_id: top });
      expect(await row(r3)).toEqual({ id: r3, settlement_id: TOWN, reply_to_id: r2, thread_id: top });
      // never deeper: every stored thread names a TOP comment (one that answers nothing)
      const deeper = await one(`select count(*)::int as n from public.gallery_comments c join public.gallery_comments t on t.id = c.thread_id
        where t.thread_id is not null or t.reply_to_id is not null`);
      expect(deeper.n).toBe(0);
    });

    it('a reply cannot be stored with only half its address', async () => {
      const top = await comment(ANN, 'A fine town.');
      await expect(q(`insert into public.gallery_comments (settlement_id, user_id, body, reply_to_id) values ('${TOWN}', '${BEN}', 'x', '${top}')`))
        .rejects.toThrow();
      await expect(q(`insert into public.gallery_comments (settlement_id, user_id, body, thread_id) values ('${TOWN}', '${BEN}', 'x', '${top}')`))
        .rejects.toThrow();
    });

    it('a reply is refused for a comment that does not exist, and stores nothing', async () => {
      await expect(reply(BEN, '30000000-0000-0000-0000-00000000dead', 'Hello')).rejects.toThrow(/not available/);
      expect((await one('select count(*)::int as n from public.gallery_comments')).n).toBe(0);
    });

    it('a reply is refused for a comment of a settlement that is no longer public', async () => {
      const top = await comment(ANN, 'A fine town.', OTHER_TOWN);
      await q(`update public.settlements set is_public = false where id = '${OTHER_TOWN}'`);
      await expect(reply(BEN, top, 'Hello')).rejects.toThrow(/not available/);
    });

    it('the reply writer takes no settlement of the caller\'s: the stored settlement is always the answered comment\'s', async () => {
      const top = await comment(ANN, 'A fine town.', OTHER_TOWN);
      const r = await reply(BEN, top, 'Hello');
      expect((await row(r)).settlement_id).toBe(OTHER_TOWN);
      expect(src221).toMatch(/function\s+public\.reply_gallery_comment\s*\(/i);
      expect(src221).not.toMatch(/function\s+public\.reply_gallery_comment\s*\([^)]*settlement/i); // anchored: the same source is found to declare the reply writer on the line above
    });
  });

  describe('G2: a reply is written only by a signed-in account, under every rule a comment is written under today', () => {
    let top;
    beforeEach(async () => { top = await comment(ANN, 'A fine town.'); });

    it('signed out: refused', async () => {
      await asAnon();
      await expect(q(`select public.reply_gallery_comment('${top}', 'Hello')`)).rejects.toThrow(/Sign in/);
    });

    it('a banned account: refused', async () => {
      await setActive('false');
      await expect(reply(BEN, top, 'Hello')).rejects.toThrow(/not active/);
    });

    it('its length: empty refused, 2000 kept, 2001 refused, as a comment', async () => {
      await expect(reply(BEN, top, '   ')).rejects.toThrow(/cannot be empty/);
      await expect(reply(BEN, top, 'x'.repeat(2001))).rejects.toThrow(/too long/);
      await expect(comment(BEN, 'x'.repeat(2001))).rejects.toThrow(/too long/);
      const r = await reply(BEN, top, `  ${'y'.repeat(2000)}  `);
      expect((await one(`select char_length(body) as n from public.gallery_comments where id = '${r}'`)).n).toBe(2000);
    });

    it('its moderation: the civility guard refuses a reply as it refuses a comment', async () => {
      await expect(reply(BEN, top, 'you RUDEWORD')).rejects.toThrow(/can.t be posted/);
      await expect(comment(BEN, 'you RUDEWORD')).rejects.toThrow(/can.t be posted/);
    });

    it('its rate: replies and comments share ONE counter of 20 an hour (the key \'gallery_comment\')', async () => {
      await asUser(BEN);
      for (let i = 0; i < 10; i += 1) await comment(BEN, `c${i}`);
      for (let i = 0; i < 10; i += 1) await reply(BEN, top, `r${i}`);
      await expect(reply(BEN, top, 'one too many')).rejects.toThrow(/too quickly/);
      await expect(comment(BEN, 'one too many')).rejects.toThrow(/too quickly/);
      const keys = (await q(`select distinct action from public.user_action_rate_limits where user_key = '${BEN}'`)).rows.map((r) => r.action);
      expect(keys).toEqual(['gallery_comment']);
    });

    it('a hidden comment cannot be answered, nor a reply under a removed comment', async () => {
      const r1 = await reply(BEN, top, 'Agreed.');
      await hide(top);
      await expect(reply(NONAME, top, 'Hello')).rejects.toThrow(/not available/);
      const top2 = await comment(ANN, 'Second.');
      const r2 = await reply(BEN, top2, 'Agreed.');
      await remove(ANN, top2);
      await expect(reply(NONAME, r2, 'Hello')).rejects.toThrow(/not available/);
      await expect(reply(NONAME, top2, 'Hello')).rejects.toThrow(/not available/);
      expect(r1).toBeTruthy();
    });

    it('its report: a reply is reported by the comment\'s own report, once a reader', async () => {
      const r = await reply(BEN, top, 'Agreed.');
      await asUser(NONAME);
      await q(`select public.report_gallery_comment('${r}', 'spam', 'x')`);
      await q(`select public.report_gallery_comment('${r}', 'spam', 'x')`);
      expect((await one(`select count(*)::int as n from public.gallery_comment_reports where comment_id = '${r}'`)).n).toBe(1);
    });

    it('its hiding: a hidden reply stays in place as a tombstone, no words and no name, as a comment', async () => {
      const r = await reply(BEN, top, 'Agreed, says Ben.');
      await hide(r);
      const shown = (await list()).find((x) => x.id === r);
      expect(shown).toMatchObject({ body: null, author_label: null, moderated: true, can_delete: false, is_maker: false });
      expect(JSON.stringify(await list())).not.toContain('Agreed, says Ben.'); // anchored: the same list is found to hold the reply's row on the lines above
    });

    it('its author may delete it as a comment, and nobody else', async () => {
      const r = await reply(BEN, top, 'Agreed.');
      await expect(remove(NONAME, r)).rejects.toThrow(/not owned/);
      await remove(BEN, r);
      expect((await list()).map((x) => x.id)).toEqual([top]);
    });

    it('add_gallery_comment and reply_gallery_comment are for signed-in readers only; the notices helper is no reader\'s', async () => {
      const grants = async (fn) => (await q(`select grantee from information_schema.routine_privileges
        where routine_schema = 'public' and routine_name = '${fn}' and privilege_type = 'EXECUTE' order by grantee`)).rows.map((r) => r.grantee);
      expect(await grants('reply_gallery_comment')).toEqual(expect.arrayContaining(['authenticated']));
      expect(await grants('reply_gallery_comment')).not.toEqual(expect.arrayContaining(['anon']));
      expect(await grants('reply_gallery_comment')).not.toContain('PUBLIC'); // anchored: the same grants are found to hold authenticated above
      expectAbsentWithAnchor(await grants('add_gallery_comment'), 'PUBLIC', 'authenticated');
      expectAbsentWithAnchor(await grants('add_gallery_comment'), 'anon', 'authenticated');
      const writer = await grants('_gallery_comment_notify');
      expect(writer.filter((g) => ['PUBLIC', 'anon', 'authenticated'].includes(g))).toEqual([]);
    });
  });

  describe('G3: a reply is never shown without the comment it answers', () => {
    it('replies come with their thread and the comment they answer', async () => {
      const top = await comment(ANN, 'A fine town.');
      const r1 = await reply(BEN, top, 'Agreed.');
      const r2 = await reply(NONAME, r1, 'Also.');
      const rows = await list();
      expect(rows.map((x) => [x.id, x.reply_to_id, x.thread_id])).toEqual([[top, null, null], [r1, top, top], [r2, r1, top]]);
    });

    it('a top comment its author removed takes every reply under it off the page', async () => {
      const top = await comment(ANN, 'A fine town.');
      const r1 = await reply(BEN, top, 'Agreed.');
      await reply(NONAME, r1, 'Also.');
      await remove(ANN, top);
      expect(await list()).toEqual([]);
    });

    it('a reply its author removed takes the replies that answer it off the page, and leaves the rest', async () => {
      const top = await comment(ANN, 'A fine town.');
      const r1 = await reply(BEN, top, 'Agreed.');
      const r2 = await reply(NONAME, r1, 'Also.');
      const r3 = await reply(ANN, top, 'Thanks.');
      await remove(BEN, r1);
      expect((await list()).map((x) => x.id)).toEqual([top, r3]);
      expect((await list()).map((x) => x.id)).not.toContain(r2); // anchored: the same list is found to hold the two kept ids on the line above
    });

    it('a hidden comment stays in place as its tombstone, so the replies under it stand under the tombstone', async () => {
      const top = await comment(ANN, 'A fine town.');
      const r1 = await reply(BEN, top, 'Agreed.');
      await hide(top);
      const rows = await list();
      expect(rows.map((x) => [x.id, x.moderated])).toEqual([[top, true], [r1, false]]);
    });

    it('a page holds 20 top comments, and every reply shown has the comment it answers in the list or on a page before', async () => {
      const ids = await seedTops(25);
      await db.exec('truncate public.user_action_rate_limits;');
      const r1 = await reply(ANN, ids[0], 'A reply to the oldest comment.');
      const r2 = await reply(NONAME, r1, 'And to that reply.');
      const first = await page('newest');
      expect(tops(first)).toHaveLength(20);
      expect(first.map((x) => x.id)).not.toContain(r1); // anchored: the same page's twenty top comments are found on the line above
      const second = await page('newest', tops(first).at(-1));
      expect(second.map((x) => x.id)).toEqual(expect.arrayContaining([ids[0], r1, r2]));
      const seen = new Set([...first, ...second].map((x) => x.id));
      for (const x of [...first, ...second]) if (x.reply_to_id) expect(seen.has(x.reply_to_id)).toBe(true);
    });

    it('a private settlement shows nothing, replies included', async () => {
      const top = await comment(ANN, 'A fine town.');
      await reply(BEN, top, 'Agreed.');
      await q(`update public.settlements set is_public = false where id = '${TOWN}'`);
      expect(await list()).toEqual([]);
    });
  });

  describe('G4: a notice is read only by the account it is for; only it may mark it read or clear it', () => {
    let noticeId;
    beforeEach(async () => {
      const top = await comment(ANN, 'A fine town.');
      await reply(BEN, top, 'Agreed.');
      noticeId = (await notices(ANN))[0].id;
    });

    it('the one it is for reads it; nobody else does, signed in or not', async () => {
      expect(await notices(ANN)).toHaveLength(1);
      expect(await notices(BEN)).toEqual([]);
      expect(await notices(STRANGER)).toEqual([]);
      await asAnon();
      expect((await q('select * from public.list_my_gallery_comment_notices()')).rows).toEqual([]);
      expect(await unread(ANN)).toBe(1);
      expect(await unread(BEN)).toBe(0);
    });

    it('only the one it is for may mark it read', async () => {
      await asUser(BEN);
      await expect(q(`select public.mark_gallery_comment_notice_read('${noticeId}')`)).rejects.toThrow(/not found/i);
      await asAnon();
      await expect(q(`select public.mark_gallery_comment_notice_read('${noticeId}')`)).rejects.toThrow();
      expect(await unread(ANN)).toBe(1);
      await asUser(ANN);
      await q(`select public.mark_gallery_comment_notice_read('${noticeId}')`);
      expect(await unread(ANN)).toBe(0);
      expect((await notices(ANN))[0].read_at).toBeTruthy();
    });

    it('only the one it is for may clear it', async () => {
      await asUser(BEN);
      await expect(q(`select public.clear_gallery_comment_notice('${noticeId}')`)).rejects.toThrow(/not found/i);
      await asAnon();
      await expect(q(`select public.clear_gallery_comment_notice('${noticeId}')`)).rejects.toThrow();
      expect(await notices(ANN)).toHaveLength(1);
      await asUser(ANN);
      await q(`select public.clear_gallery_comment_notice('${noticeId}')`);
      expect(await notices(ANN)).toEqual([]);
      expect((await one('select count(*)::int as n from public.gallery_comment_notices')).n).toBe(0);
    });

    it('the table is a wall: RLS on, no rule, no grant to any client role; the readers and writers are for signed-in readers only', async () => {
      const rls = await one(`select relrowsecurity from pg_class where oid = 'public.gallery_comment_notices'::regclass`);
      expect(rls.relrowsecurity).toBe(true);
      expect((await one(`select count(*)::int as n from pg_policies where tablename = 'gallery_comment_notices'`)).n).toBe(0);
      const tableGrants = (await q(`select grantee from information_schema.role_table_grants
        where table_schema = 'public' and table_name = 'gallery_comment_notices' and grantee in ('anon', 'authenticated', 'PUBLIC')`)).rows;
      expect(tableGrants).toEqual([]);
      for (const fn of ['list_my_gallery_comment_notices', 'get_my_gallery_comment_notice_unread_count',
        'mark_gallery_comment_notice_read', 'clear_gallery_comment_notice', 'list_gallery_comment_mention_names',
        'pin_gallery_comment', 'unpin_gallery_comment']) {
        const g = (await q(`select grantee from information_schema.routine_privileges
          where routine_schema = 'public' and routine_name = '${fn}' and privilege_type = 'EXECUTE'`)).rows.map((r) => r.grantee);
        expect(g, fn).toContain('authenticated');
        expect(g, fn).not.toContain('anon'); // anchored: the same grants are found to hold authenticated above
        expect(g, fn).not.toContain('PUBLIC'); // anchored: the same grants are found to hold authenticated above
      }
    });
  });

  describe('G5: a notice carries only what the settlement\'s page already shows to every reader', () => {
    it('the settlement\'s public name and link, the replier\'s name as the page shows it, the first words of the reply: and nothing else', async () => {
      const top = await comment(ANN, 'A fine town.');
      const long = `@Ann_Writes ${'word '.repeat(60)}END`;
      await reply(BEN, top, long);
      const [n] = await notices(ANN);
      expect(Object.keys(n).sort()).toEqual(['author_label', 'created_at', 'excerpt', 'id', 'kind', 'read_at', 'settlement_name', 'settlement_slug'].sort());
      expect(n).toMatchObject({ kind: 'reply', settlement_name: 'Harrowmere', settlement_slug: 'harrowmere-x1', author_label: 'BenOfTheHill', read_at: null });
      expect(long.startsWith(n.excerpt)).toBe(true);
      expect(n.excerpt.length).toBeLessThanOrEqual(140);
      const flat = JSON.stringify(n);
      for (const withheld of [BEN, ANN, MAKER, TOWN, top, 'ben@example.test', 'private working name', 'the maker', 'END']) {
        expect(flat).not.toContain(withheld); // anchored: the same notice is found to hold its author's shown name above
      }
    });

    it('a replier with no public name is shown as the page shows them; the maker with none as the page shows the maker', async () => {
      await q(`update public.profiles set external_name = null where id = '${MAKER}'`);
      const top = await comment(ANN, 'A fine town.');
      await reply(NONAME, top, 'Hello.');
      await reply(MAKER, top, 'Thank you.');
      const labels = (await notices(ANN)).map((n) => n.author_label).sort();
      expect(labels).toEqual(['A DM', 'Creator']);
      const page = (await list()).filter((x) => x.reply_to_id).map((x) => x.author_label).sort();
      expect(labels).toEqual(page);
    });

    it('a notice of a settlement that is no longer public is not shown, nor counted', async () => {
      const top = await comment(ANN, 'A fine town.');
      await reply(BEN, top, 'Agreed.');
      await q(`update public.settlements set is_public = false where id = '${TOWN}'`);
      expect(await notices(ANN)).toEqual([]);
      expect(await unread(ANN)).toBe(0);
    });
  });

  describe('G6: no notice for your own reply or @name, and at most one a reply for each account', () => {
    it('your own reply to your own comment makes no notice; nor your own @name', async () => {
      const top = await comment(ANN, 'A fine town.');
      await reply(ANN, top, '@Ann_Writes talking to myself.');
      await comment(ANN, 'And @Ann_Writes again.');
      expect(await rawNotices()).toEqual([]);
    });

    it('a reply that also @names the one it answers, twice, makes ONE notice for them', async () => {
      const top = await comment(ANN, 'A fine town.');
      const r = await reply(BEN, top, '@Ann_Writes yes, @ann_writes, @ANN_WRITES.');
      expect(await rawNotices()).toEqual([{ recipient_id: ANN, comment_id: r, kind: 'reply' }]);
    });

    it('one @name twice in a comment makes ONE notice', async () => {
      await comment(BEN, 'Hello.');
      const c = await comment(ANN, '@BenOfTheHill and @BenOfTheHill.');
      expect(await rawNotices()).toEqual([{ recipient_id: BEN, comment_id: c, kind: 'mention' }]);
    });

    it('a reply to a reply notifies the one answered, not the top comment\'s author', async () => {
      const top = await comment(ANN, 'A fine town.');
      const r1 = await reply(BEN, top, 'Agreed.');
      const r2 = await reply(NONAME, r1, 'Also.');
      const forR2 = (await rawNotices()).filter((n) => n.comment_id === r2);
      expect(forR2).toEqual([{ recipient_id: BEN, comment_id: r2, kind: 'reply' }]);
    });

    it('the table holds one notice a comment for each account, whatever writes it', async () => {
      const top = await comment(ANN, 'A fine town.');
      const r = await reply(BEN, top, 'Agreed.');
      await expect(q(`insert into public.gallery_comment_notices (recipient_id, comment_id, kind) values ('${ANN}', '${r}', 'mention')`)).rejects.toThrow();
    });
  });

  describe('G7: an @name makes a notice only for an account that may be named on that settlement', () => {
    it('the maker and a named commenter of this settlement are named', async () => {
      await comment(BEN, 'Hello.');
      const c = await comment(ANN, 'Hi @QuietCartographer418 and @BenOfTheHill.');
      expect((await rawNotices()).map((n) => [n.recipient_id, n.comment_id, n.kind]).sort())
        .toEqual([[MAKER, c, 'mention'], [BEN, c, 'mention']].sort());
    });

    it('a named account that never commented here is not named, however it is spelled', async () => {
      await comment(STRANGER, 'Hello from elsewhere.', OTHER_TOWN);
      await comment(ANN, 'Hi @Stranger_Danger.');
      expect(await rawNotices()).toEqual([]);
    });

    it('one whose only comment here is hidden or removed is not named', async () => {
      const b = await comment(BEN, 'Hello.');
      const n = await comment(NONAME, 'Hi.');
      await hide(b);
      await comment(ANN, 'Hi @BenOfTheHill.');
      expect(await rawNotices()).toEqual([]);
      await q(`update public.profiles set external_name = 'Named_Now' where id = '${NONAME}'`);
      await remove(NONAME, n);
      await comment(ANN, 'Hi @Named_Now.');
      expect(await rawNotices()).toEqual([]);
    });

    it('a commenter shown as "A DM" can be answered but not named', async () => {
      const n = await comment(NONAME, 'Hello.');
      await comment(ANN, 'Hi @A_DM and @ADM.');
      expect(await rawNotices()).toEqual([]);
      const r = await reply(ANN, n, 'Hello to you.');
      expect(await rawNotices()).toEqual([{ recipient_id: NONAME, comment_id: r, kind: 'reply' }]);
    });

    it('an @ inside a word is no @name', async () => {
      await comment(BEN, 'Hello.');
      await comment(ANN, 'mail me at ann@BenOfTheHill please');
      expect(await rawNotices()).toEqual([]);
    });

    it('the @ list offers, by public name only, the nameable of that settlement, the caller left out; nobody signed out', async () => {
      await comment(BEN, 'Hello.');
      await comment(NONAME, 'Hi.');
      await comment(STRANGER, 'Elsewhere.', OTHER_TOWN);
      await asUser(ANN);
      const names = (await q(`select * from public.list_gallery_comment_mention_names('${TOWN}')`)).rows;
      expect(names).toEqual([{ name: 'BenOfTheHill' }, { name: 'QuietCartographer418' }]);
      await asUser(BEN);
      expect((await q(`select * from public.list_gallery_comment_mention_names('${TOWN}')`)).rows).toEqual([{ name: 'QuietCartographer418' }]);
      await asAnon();
      expect((await q(`select * from public.list_gallery_comment_mention_names('${TOWN}')`)).rows).toEqual([]);
      await asUser(ANN);
      expect((await q(`select * from public.list_gallery_comment_mention_names('${PRIVATE_TOWN}')`)).rows).toEqual([]);
    });
  });

  describe('G8: a reply or comment that is hidden or removed leaves no notice that shows its words', () => {
    it('a hidden reply: its notice is gone from the reader and the count', async () => {
      const top = await comment(ANN, 'A fine town.');
      const r = await reply(BEN, top, 'Secret words of Ben.');
      await hide(r);
      expect(await notices(ANN)).toEqual([]);
      expect(await unread(ANN)).toBe(0);
    });

    it('a removed comment with an @name: its notice is gone', async () => {
      await comment(BEN, 'Hello.');
      const c = await comment(ANN, 'Hi @BenOfTheHill, secret words.');
      expect(await notices(BEN)).toHaveLength(1);
      await remove(ANN, c);
      expect(await notices(BEN)).toEqual([]);
      expect(await unread(BEN)).toBe(0);
    });

    it('a reply whose answered comment was removed: its notice is gone with it', async () => {
      const top = await comment(ANN, 'A fine town.');
      const r1 = await reply(BEN, top, 'Agreed.');
      await reply(NONAME, r1, 'Secret words.');
      expect(await notices(BEN)).toHaveLength(1);
      await remove(BEN, r1);
      expect(await notices(BEN)).toEqual([]);
    });

    it('no notice anywhere holds words: the table keeps only who, which comment and what kind', async () => {
      const cols = (await q(`select column_name from information_schema.columns where table_schema = 'public' and table_name = 'gallery_comment_notices' order by column_name`)).rows.map((r) => r.column_name);
      expect(cols).toEqual(['comment_id', 'created_at', 'id', 'kind', 'read_at', 'recipient_id']);
    });
  });

  describe('THE MAKER\'S CONSENT: a person is shown as the maker only with profiles.public_identity_opt_in', () => {
    const consent = (v) => q(`update public.profiles set public_identity_opt_in = ${v} where id = '${MAKER}'`);
    const mentionNames = async (uid) => {
      await asUser(uid);
      return (await q(`select * from public.list_gallery_comment_mention_names('${TOWN}')`)).rows.map((r) => r.name);
    };

    it('without the consent, the @ list omits a maker who has not commented, and holds them once they have', async () => {
      await consent(false);
      await comment(BEN, 'Hello.');
      expect(await mentionNames(ANN)).toEqual(['BenOfTheHill']);
      await comment(MAKER, 'Welcome.');
      expect(await mentionNames(ANN)).toEqual(['BenOfTheHill', 'QuietCartographer418']);
    });

    it('without the consent, an @name of a maker who has not commented tells nobody', async () => {
      await consent(false);
      await comment(ANN, 'Hi @QuietCartographer418.');
      expect(await rawNotices()).toEqual([]);
    });

    it('with the consent, the @ list holds the maker, commented or not', async () => {
      await consent(true);
      expect(await mentionNames(ANN)).toEqual(['QuietCartographer418']);
    });

    it('is_maker is false without the consent and true with it', async () => {
      await consent(false);
      const top = await comment(MAKER, 'Welcome.');
      expect((await list()).find((x) => x.id === top).is_maker).toBe(false);
      await consent(true);
      expect((await list()).find((x) => x.id === top).is_maker).toBe(true);
    });

    it('a withdrawn consent takes the maker out of the @ list and the mark at once', async () => {
      await consent(true);
      const top = await comment(ANN, 'A fine town.');
      expect(await mentionNames(ANN)).toEqual(['QuietCartographer418']);
      const r = await reply(MAKER, top, 'Thank you.');
      expect((await list()).find((x) => x.id === r).is_maker).toBe(true);
      await q(`select public.set_gallery_comment_hidden('${r}', true, 'test', null)`);
      await consent(false);
      expect(await mentionNames(ANN)).toEqual([]);
      await q(`select public.set_gallery_comment_hidden('${r}', false, null, null)`);
      expect((await list()).find((x) => x.id === r).is_maker).toBe(false);
      expect(await mentionNames(ANN)).toEqual(['QuietCartographer418']);
    });
  });

  describe('R1b ORDER: "top" by likes (ties newest first, then id), "newest" newest first; replies under their comment, oldest first', () => {
    it('top: most liked first; equal likes newest first', async () => {
      const [c1, c2, c3, c4] = await seedTops(4);
      await like(c2, 3); await like(c4, 1); await like(c1, 1);
      expect(tops(await page('top')).map((x) => [x.id, x.like_count])).toEqual([[c2, 3], [c4, 1], [c1, 1], [c3, 0]]);
      expect(tops(await list()).map((x) => x.id)).toEqual([c2, c4, c1, c3]);
    });

    it('newest: newest first, likes aside', async () => {
      const [c1, c2, c3, c4] = await seedTops(4);
      await like(c1, 3);
      expect(tops(await page('newest')).map((x) => x.id)).toEqual([c4, c3, c2, c1]);
    });

    it('equal likes and the same moment: then by id, in both orders', async () => {
      const ids = (await q(`insert into public.gallery_comments (id, settlement_id, user_id, body, created_at) values
        ('30000000-0000-0000-0000-00000000000a', '${TOWN}', '${BEN}', 'a', '2026-12-01T00:00:00Z'),
        ('30000000-0000-0000-0000-00000000000c', '${TOWN}', '${BEN}', 'c', '2026-12-01T00:00:00Z'),
        ('30000000-0000-0000-0000-00000000000b', '${TOWN}', '${BEN}', 'b', '2026-12-01T00:00:00Z') returning id`)).rows.map((r) => r.id).sort().reverse();
      expect(tops(await page('top')).map((x) => x.id)).toEqual(ids);
      expect(tops(await page('newest')).map((x) => x.id)).toEqual(ids);
    });

    it('replies stay under their comment, oldest first, in both orders', async () => {
      const [c1, c2] = await seedTops(2);
      await like(c1, 2);
      const r1 = await reply(ANN, c1, 'first');
      const r2 = await reply(NONAME, c2, 'second');
      const r3 = await reply(MAKER, c1, 'third');
      expect((await page('top')).map((x) => x.id)).toEqual([c1, r1, r3, c2, r2]);
      expect((await page('newest')).map((x) => x.id)).toEqual([c2, r2, c1, r1, r3]);
    });

    it('a tombstone carries no likes; an unknown order is refused', async () => {
      const [c1] = await seedTops(1);
      await like(c1, 2);
      await hide(c1);
      expect((await page('top'))[0]).toMatchObject({ id: c1, moderated: true, like_count: 0 });
      await expect(page('loudest')).rejects.toThrow();
    });
  });

  describe('R1b THE PIN: the maker pins one live comment or reply of their settlement, shown first in both orders', () => {
    it('the pinned comment comes first in both orders, once, marked', async () => {
      const [c1, c2, c3] = await seedTops(3);
      await like(c3, 2);
      await pin(MAKER, c1);
      for (const order of ['top', 'newest']) {
        const rows = tops(await page(order));
        expect(rows[0]).toMatchObject({ id: c1, is_pinned: true });
        expect(rows.filter((x) => x.is_pinned)).toHaveLength(1);
        expect(rows.map((x) => x.id).sort()).toEqual([c1, c2, c3].sort());
      }
    });

    it('only the maker pins or unpins: another reader, a visitor and a banned maker are refused', async () => {
      const [c1] = await seedTops(1);
      await expect(pin(ANN, c1)).rejects.toThrow();
      await asAnon();
      await expect(q(`select public.pin_gallery_comment('${c1}')`)).rejects.toThrow();
      await setActive('false');
      await expect(pin(MAKER, c1)).rejects.toThrow();
      await setActive('true');
      await pin(MAKER, c1);
      await expect(unpin(ANN, c1)).rejects.toThrow();
      expect((await page('top'))[0].is_pinned).toBe(true);
      await unpin(MAKER, c1);
      expect((await page('top'))[0].is_pinned).toBe(false);
    });

    it('a comment of another settlement is refused, even to a maker of their own', async () => {
      await q(`insert into public.settlements (id, user_id, is_public, name, public_slug) values ('20000000-0000-0000-0000-0000000000b1', '${BEN}', true, 'Bens', 'bens-x9')`);
      const [theirs] = await seedTops(1, '20000000-0000-0000-0000-0000000000b1', ANN);
      await expect(pin(MAKER, theirs)).rejects.toThrow();
      expect((await one(`select count(*)::int as n from public.gallery_comments where pinned_at is not null`)).n).toBe(0);
    });

    it('a reply pinned (the owner\'s word of about 09:34 UTC): first in both orders, headed by the name it answers, still in its thread', async () => {
      const [c1, c2] = await seedTops(2);
      await like(c2, 3);
      const r1 = await reply(ANN, c1, 'a reply to Ben');
      await pin(MAKER, r1);
      for (const order of ['top', 'newest']) {
        const rows = await page(order);
        expect(rows[0]).toMatchObject({ id: r1, is_pinned: true, reply_to_id: c1, answering_label: 'BenOfTheHill' });
        const inThread = rows.slice(1);
        expect(inThread.filter((x) => x.id === r1)).toEqual([expect.objectContaining({ id: r1, is_pinned: false, answering_label: null })]);
        const c1At = inThread.findIndex((x) => x.id === c1);
        expect(inThread[c1At + 1].id).toBe(r1);
        expect(rows.filter((x) => x.is_pinned)).toHaveLength(1);
      }
    });

    it('a pinned reply is headed "A DM" where the page shows no name for the one it answers, and so under a tombstone', async () => {
      const [c1] = await seedTops(1, TOWN, NONAME);
      const r1 = await reply(ANN, c1, 'to the nameless');
      await pin(MAKER, r1);
      expect((await page('top'))[0]).toMatchObject({ id: r1, answering_label: 'A DM' });
      const [c2] = await seedTops(1);
      const r2 = await reply(ANN, c2, 'to a comment soon hidden');
      await pin(MAKER, r2);
      await hide(c2);
      expect((await page('top'))[0]).toMatchObject({ id: r2, is_pinned: true, answering_label: 'A DM' });
      expect(JSON.stringify(await page('top'))).not.toContain('BenOfTheHill'); // anchored: the same page is found to hold the pinned reply on the line above
    });

    it('one pin at a time across comments and replies together', async () => {
      const [c1, c2] = await seedTops(2);
      const r1 = await reply(ANN, c1, 'a reply');
      await pin(MAKER, c2);
      await pin(MAKER, r1);
      expect((await q(`select id from public.gallery_comments where pinned_at is not null`)).rows.map((x) => x.id)).toEqual([r1]);
      await pin(MAKER, c1);
      expect((await q(`select id from public.gallery_comments where pinned_at is not null`)).rows.map((x) => x.id)).toEqual([c1]);
      expect((await page('newest')).filter((x) => x.is_pinned).map((x) => x.id)).toEqual([c1]);
    });

    it('a hidden or removed comment or reply is refused, and a reply under a removed comment', async () => {
      const [c1, c2, c3] = await seedTops(3);
      const r1 = await reply(ANN, c1, 'a reply');
      const r2 = await reply(BEN, r1, 'under it');
      await hide(c2);
      await expect(pin(MAKER, c2)).rejects.toThrow();
      await q(`update public.gallery_comments set deleted_at = now() where id = '${c3}'`);
      await expect(pin(MAKER, c3)).rejects.toThrow();
      await remove(ANN, r1);
      await expect(pin(MAKER, r1)).rejects.toThrow();
      await expect(pin(MAKER, r2)).rejects.toThrow();
      await pin(MAKER, c1); // the positive control: the live top comment pins
      expect((await q(`select id from public.gallery_comments where pinned_at is not null`)).rows.map((x) => x.id)).toEqual([c1]);
    });

    it('a pinned reply that is hidden, or whose comment is removed, is never shown pinned', async () => {
      const [c1, c2] = await seedTops(2);
      const r1 = await reply(ANN, c1, 'a reply');
      await pin(MAKER, r1);
      await hide(r1);
      expect((await page('top')).filter((x) => x.is_pinned)).toEqual([]);
      await q(`select public.set_gallery_comment_hidden('${r1}', false, null, null)`);
      expect((await page('top'))[0]).toMatchObject({ id: r1, is_pinned: true });
      await remove(BEN, c1);
      expect((await page('top')).filter((x) => x.is_pinned)).toEqual([]);
      expect(c2).toBeTruthy();
    });

    it('one pin at a time: pinning another moves the pin', async () => {
      const [c1, c2] = await seedTops(2);
      await pin(MAKER, c1);
      await pin(MAKER, c2);
      expect((await q(`select id from public.gallery_comments where pinned_at is not null`)).rows.map((r) => r.id)).toEqual([c2]);
      const rows = tops(await page('top'));
      expect(rows.map((x) => [x.id, x.is_pinned])).toEqual([[c2, true], [c1, false]]);
      await expect(q(`update public.gallery_comments set pinned_at = now() where id = '${c1}'`)).rejects.toThrow();
    });

    it('a pinned comment that is hidden is never shown pinned, nor first', async () => {
      const [c1, c2] = await seedTops(2);
      await pin(MAKER, c1);
      await hide(c1);
      for (const order of ['top', 'newest']) {
        const rows = tops(await page(order));
        expect(rows.map((x) => [x.id, x.is_pinned])).toEqual([[c2, false], [c1, false]]);
      }
    });

    it('the pinned comment is not met again on a later page', async () => {
      const ids = await seedTops(30);
      await pin(MAKER, ids[0]);
      const first = await page('newest');
      const second = await page('newest', tops(first).at(-1));
      const all = [...tops(first), ...tops(second)].map((x) => x.id);
      expect(all.filter((id) => id === ids[0])).toHaveLength(1);
      expect(new Set(all).size).toBe(30);
    });
  });

  describe('R1b PAGING: 20 top comments a page by a keyset cursor, each with its first 20 replies; further replies 20 at a time', () => {
    const walk = async (order, between) => {
      const seen = [];
      let after = null;
      for (let i = 0; i < 20; i += 1) {
        const rows = tops(await page(order, after));
        if (!rows.length) break;
        expect(rows.filter((x) => !x.is_pinned).length).toBeLessThanOrEqual(20);
        seen.push(...rows.map((x) => x.id));
        after = rows.filter((x) => !x.is_pinned).at(-1) || after;
        if (between) await between(i);
      }
      return seen;
    };

    for (const order of ['top', 'newest']) {
      it(`${order}: every comment exactly once across pages, with comments added between pages`, async () => {
        const ids = await seedTops(47);
        for (let i = 0; i < 47; i += 5) await like(ids[i], 1 + (i % 3));
        const seen = await walk(order, async (i) => {
          await db.exec('truncate public.user_action_rate_limits;');
          await comment(ANN, `arrived after page ${i}`);
        });
        expect(new Set(seen).size).toBe(seen.length);
        for (const id of ids) expect(seen.filter((x) => x === id)).toHaveLength(1);
      });
    }

    it('a cursor given in part is refused', async () => {
      await seedTops(2);
      const whole = tops(await page('newest'));
      expect(await page('newest', whole[0])).toHaveLength(1); // the positive control: a whole cursor pages
      await expect(q(`select * from public.list_gallery_comments('${TOWN}', 'newest', null, now(), null)`)).rejects.toThrow();
      await expect(q(`select * from public.list_gallery_comments('${TOWN}', 'top', 1, null, '${ANN}')`)).rejects.toThrow();
    });

    it('a comment comes with its first 20 replies and its reply count; the rest come 20 at a time, oldest first, once each', async () => {
      const [top] = await seedTops(1);
      const replies = (await q(`insert into public.gallery_comments (settlement_id, user_id, body, created_at, reply_to_id, thread_id)
        select '${TOWN}', '${ANN}', 'r' || g, now() + g * interval '1 second', '${top}', '${top}' from generate_series(1, 45) g
        returning id`)).rows.map((r) => r.id);
      const first = await page('newest');
      expect(first[0]).toMatchObject({ id: top, reply_count: 45 });
      expect(first.slice(1).map((x) => x.id)).toEqual(replies.slice(0, 20));
      const more1 = await replyPage(top, first.at(-1));
      expect(more1.map((x) => x.id)).toEqual(replies.slice(20, 40));
      const more2 = await replyPage(top, more1.at(-1));
      expect(more2.map((x) => x.id)).toEqual(replies.slice(40));
      expect(await replyPage(top, more2.at(-1))).toEqual([]);
    });

    it('the replies\' pages keep G3: a reply under a removed reply is neither paged nor counted', async () => {
      const [top] = await seedTops(1);
      const r1 = await reply(ANN, top, 'one');
      await reply(BEN, r1, 'two');
      const r3 = await reply(NONAME, top, 'three');
      await remove(ANN, r1);
      expect((await page('newest'))[0].reply_count).toBe(1);
      expect((await replyPage(top)).map((x) => x.id)).toEqual([r3]);
    });

    it('the replies\' pages are a top comment\'s only, of a public settlement, not removed', async () => {
      const [top] = await seedTops(1);
      const r1 = await reply(ANN, top, 'one');
      expect(await replyPage(r1)).toEqual([]);
      await q(`update public.settlements set is_public = false where id = '${TOWN}'`);
      expect(await replyPage(top)).toEqual([]);
      await q(`update public.settlements set is_public = true where id = '${TOWN}'`);
      await remove(BEN, top);
      expect(await replyPage(top)).toEqual([]);
    });
  });

  describe('the MAKER mark and the count', () => {
    it('is_maker marks the maker\'s live comments and replies only, never a tombstone', async () => {
      const top = await comment(MAKER, 'Welcome.');
      const r = await reply(MAKER, top, 'Also.');
      const b = await reply(BEN, top, 'Thanks.');
      await hide(r);
      const byId = Object.fromEntries((await list()).map((x) => [x.id, x.is_maker]));
      expect(byId).toEqual({ [top]: true, [r]: false, [b]: false });
    });

    it('a comment\'s list keeps its columns of today beside the new ones', async () => {
      await comment(ANN, 'A fine town.');
      const [x] = await list();
      expect(Object.keys(x).sort()).toEqual(['answering_label', 'author_label', 'body', 'can_delete', 'created_at', 'id', 'is_maker', 'is_pinned',
        'like_count', 'moderated', 'reply_count', 'reply_to_id', 'thread_id', 'updated_at'].sort());
    });
  });
});
