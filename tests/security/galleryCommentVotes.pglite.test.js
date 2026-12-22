/**
 * galleryCommentVotes.pglite.test.js: EXECUTION tests for a Gallery comment's one up vote (migration 218, GALLERY VISITOR 1,
 * unit 2; the owner's words of 2026-12-15, "comments get up votes as well" and "actually no downvote").
 *
 * The galleryReactions.pglite harness: auth.uid() and account_is_active() are settable stubs, settlements and gallery_comments
 * are minimal mirrors (the columns the migration reads: is_public; settlement_id, deleted_at, hidden_at), and the REAL migration
 * 218 SQL (the table DDL and both function bodies) plus the REAL migration 125 velocity counter run inside in-process Postgres.
 * What is pinned:
 *   • toggle semantics: on, off, per-caller `voted`, counts across users; ONE vote a reader a comment; no direction anywhere.
 *   • the vote's gates: sign-in required; a banned account rejected AHEAD of the velocity counter; only a LIVE comment (not
 *     author-deleted, not moderation-hidden) on a PUBLIC settlement; the 120/h ceiling through the SHARED 125 counter under its
 *     own key 'gallery_comment_vote'.
 *   • the read names no voter, is anon-safe, and returns nothing for a hidden or deleted comment or a private settlement.
 *   • structural pins: RLS on and one rule, select-own (an end user writes only through the toggle, 213 PART 2); the grant posture (toggle authenticated only; read
 *     authenticated and anon; both revoked from public); search_path pinned on both SECURITY DEFINER functions; no down vote.
 *
 * LIMITATION (as galleryReactions): pglite runs single-connection as superuser, so RLS policies are pinned by the migration's
 * text, not by role-switching execution.
 */
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const dir = resolve(process.cwd(), 'supabase', 'migrations');
const MIG_218 = resolve(dir, '218_gallery_comment_votes.sql');
const MIG_125 = resolve(dir, '125_action_velocity_guards.sql');
const allExist = existsSync(MIG_218) && existsSync(MIG_125);

function extractFn(src, name) {
  const m = src.match(new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${name}\\b[\\s\\S]*?\\$\\$;`, 'im'));
  if (!m) throw new Error(`could not extract ${name}`);
  return m[0];
}
function extractTable(src) {
  const m = src.match(/^create\s+table\s+if\s+not\s+exists\s+public\.gallery_comment_votes[\s\S]*?\);/im);
  if (!m) throw new Error('could not extract the gallery_comment_votes table DDL');
  return m[0];
}

const UID = '11111111-1111-1111-1111-111111111111';
const OTHER = '22222222-2222-2222-2222-222222222222';
const SETTLEMENT = '33333333-3333-3333-3333-333333333333';
const PRIVATE_SETTLEMENT = '44444444-4444-4444-4444-444444444444';
const COMMENT = '55555555-5555-5555-5555-555555555555';
const HIDDEN = '66666666-6666-6666-6666-666666666666';
const DELETED = '77777777-7777-7777-7777-777777777777';
const PRIVATE_COMMENT = '88888888-8888-8888-8888-888888888888';

let db;
const asUser = (uid) => db.exec(`set test.uid = '${uid}';`);
const asAnon = () => db.exec(`set test.uid = '';`);
const setActive = (v) => db.exec(`set test.active = '${v}';`);
const scalar = async (q) => (await db.query(q)).rows[0];
const toggle = (cid = COMMENT) => db.query(`select * from public.toggle_gallery_comment_vote('${cid}')`);
const votes = (sid = SETTLEMENT) => db.query(`select * from public.get_gallery_comment_votes('${sid}') order by comment_id`);

describe('gallery comment votes: the migration is present (guards against a silent vacuous skip)', () => {
  it('218_gallery_comment_votes.sql is present (a renamed or renumbered file must fail loudly)', () => {
    expect(existsSync(MIG_218), `migration 218 missing: ${MIG_218}`).toBe(true);
    expect(allExist).toBe(true);
  });
});

describe.runIf(allExist)('gallery comment votes: execution against the real SQL (pglite)', () => {
  beforeAll(async () => {
    const src218 = readFileSync(MIG_218, 'utf-8');
    const src125 = readFileSync(MIG_125, 'utf-8');
    db = new PGlite();
    await db.exec(`
      create schema if not exists auth;
      create table auth.users (id uuid primary key);
      create or replace function auth.uid() returns uuid language sql stable as $fn$
        select nullif(current_setting('test.uid', true), '')::uuid
      $fn$;
      create or replace function public.account_is_active(p uuid) returns boolean language sql stable as $fn$
        select coalesce(nullif(current_setting('test.active', true), '')::boolean, true)
      $fn$;
      create table public.settlements (id uuid primary key, is_public boolean not null default false, user_id uuid);
      create table public.gallery_comments (
        id uuid primary key,
        settlement_id uuid not null references public.settlements(id) on delete cascade,
        user_id uuid not null,
        body text not null default '',
        deleted_at timestamptz,
        hidden_at timestamptz
      );
      create table public.user_action_rate_limits (
        user_key uuid not null, action text not null, window_start timestamptz not null, count integer not null default 0,
        primary key (user_key, action, window_start)
      );
    `);
    await db.exec(extractTable(src218));
    await db.exec(extractFn(src125, '_consume_action_rate_limit'));
    await db.exec(extractFn(src218, 'toggle_gallery_comment_vote'));
    await db.exec(extractFn(src218, 'get_gallery_comment_votes'));
  }, PGLITE_BOOT_TIMEOUT_MS);

  beforeEach(async () => {
    await db.exec('truncate public.settlements, public.gallery_comments, public.gallery_comment_votes, public.user_action_rate_limits, auth.users cascade;');
    await db.exec(`insert into auth.users (id) values ('${UID}'), ('${OTHER}');`);
    await db.exec(`
      insert into public.settlements (id, is_public, user_id) values ('${SETTLEMENT}', true, '${OTHER}'), ('${PRIVATE_SETTLEMENT}', false, '${OTHER}');
      insert into public.gallery_comments (id, settlement_id, user_id, deleted_at, hidden_at) values
        ('${COMMENT}', '${SETTLEMENT}', '${OTHER}', null, null),
        ('${HIDDEN}', '${SETTLEMENT}', '${OTHER}', null, now()),
        ('${DELETED}', '${SETTLEMENT}', '${OTHER}', now(), null),
        ('${PRIVATE_COMMENT}', '${PRIVATE_SETTLEMENT}', '${OTHER}', null, null);
    `);
    await asUser(UID);
    await setActive('true');
  });

  it('a vote on: the count is 1 and the caller voted', async () => {
    expect((await toggle()).rows).toEqual([{ vote_count: 1, voted: true }]);
  });

  it('a second press takes the vote back: the count is 0 and no row stands', async () => {
    await toggle();
    expect((await toggle()).rows).toEqual([{ vote_count: 0, voted: false }]);
    expect((await scalar('select count(*)::int n from public.gallery_comment_votes')).n).toBe(0);
  });

  it('one vote a reader a comment: the key holds even against a direct second INSERT', async () => {
    await toggle();
    await expect(db.query(`insert into public.gallery_comment_votes (comment_id, user_id) values ('${COMMENT}', '${UID}')`)).rejects.toThrow();
  });

  it('counts across readers; `voted` is the caller\'s own', async () => {
    await toggle();
    await asUser(OTHER);
    expect((await toggle()).rows).toEqual([{ vote_count: 2, voted: true }]);
    await asUser(UID);
    await toggle();
    await asUser(OTHER);
    expect((await votes()).rows).toEqual([{ comment_id: COMMENT, vote_count: 1, voted: true }]);
  });

  it('requires sign-in', async () => {
    await asAnon();
    await expect(toggle()).rejects.toThrow(/Sign in to vote/);
  });

  it('rejects a non-active (banned) account AHEAD of the velocity counter', async () => {
    await setActive('false');
    await expect(toggle()).rejects.toThrow(/not active/);
    expect((await scalar(`select count(*)::int n from public.user_action_rate_limits where user_key='${UID}'`)).n).toBe(0);
  });

  it('rejects a vote on a moderation-hidden, an author-deleted, or a private settlement\'s comment', async () => {
    for (const cid of [HIDDEN, DELETED, PRIVATE_COMMENT]) await expect(toggle(cid)).rejects.toThrow(/not available/);
    expect((await scalar('select count(*)::int n from public.gallery_comment_votes')).n).toBe(0);
  });

  it('allows 120 toggles an hour, then throttles the 121st (own key, the shared 125 counter)', async () => {
    for (let i = 0; i < 120; i += 1) await toggle();
    await expect(toggle()).rejects.toThrow(/too quickly/);
    const row = await scalar(`select count from public.user_action_rate_limits where user_key='${UID}' and action='gallery_comment_vote'`);
    expect(row.count).toBe(120); // the 121st's raise takes its own count back with it
    // A comment's vote never burns the settlement vote's or a reaction's budget (its own key).
    expect((await scalar(`select count(*)::int n from public.user_action_rate_limits where action <> 'gallery_comment_vote'`)).n).toBe(0);
  }, 30000);

  it('the read is anon-safe and names no voter', async () => {
    await toggle();
    await asAnon();
    const { rows, fields } = await votes();
    expect(rows).toEqual([{ comment_id: COMMENT, vote_count: 1, voted: false }]);
    expect(fields.map((f) => f.name)).toEqual(['comment_id', 'vote_count', 'voted']);
  });

  it('the read returns nothing for a hidden or deleted comment or a private settlement, even where rows stand', async () => {
    await db.exec(`insert into public.gallery_comment_votes (comment_id, user_id) values ('${HIDDEN}', '${UID}'), ('${DELETED}', '${UID}'), ('${PRIVATE_COMMENT}', '${UID}');`);
    expect((await votes()).rows).toEqual([]);
    expect((await votes(PRIVATE_SETTLEMENT)).rows).toEqual([]);
  });
});

describe.runIf(allExist)('gallery comment votes: RLS and grant posture pins (migration text)', () => {
  const src = allExist ? readFileSync(MIG_218, 'utf-8') : '';
  const code = src.replace(/--[^\n]*/g, '');

  it('RLS is enabled on gallery_comment_votes', () => {
    expect(code).toMatch(/alter table public\.gallery_comment_votes enable row level security;/);
  });

  it('carries one rule, select-own; no insert, update, delete or all rule: an end user writes only through the toggle (213 PART 2)', () => {
    expect(code).toMatch(/for select\s+using \(auth\.uid\(\) = user_id\);/);
    expect(code).not.toMatch(/for\s+(insert|update|delete|all)\b/i); // anchored: the same code is found to hold its select rule on the line above
    expect((code.match(/create policy/g) || []).length).toBe(1);
  });

  it('grant posture: the toggle is authenticated-only; the read includes anon; both revoked from public', () => {
    expect(code).toMatch(/revoke execute on function public\.toggle_gallery_comment_vote\(uuid\) from public;/);
    expect(code).toMatch(/grant execute on function public\.toggle_gallery_comment_vote\(uuid\) to authenticated;/);
    expect(code).toMatch(/revoke execute on function public\.get_gallery_comment_votes\(uuid\) from public;/);
    expect(code).toMatch(/grant execute on function public\.get_gallery_comment_votes\(uuid\) to authenticated, anon;/);
  });

  it('both SECURITY DEFINER functions pin search_path = public, pg_temp (131 convention)', () => {
    expect((code.match(/security definer\s+set search_path = public, pg_temp/g) || []).length).toBe(2);
  });

  it('no down vote: the table carries no direction and the code no negative value', () => {
    const table = extractTable(src);
    expect(table).toMatch(/create table/i);
    expect(table).not.toMatch(/direction|value|score|smallint|-1/i); // anchored: the same table text is found extracted on the line above
    expect(code).toMatch(/toggle_gallery_comment/);
    expect(code).not.toMatch(/down[_ ]?vote|downvote/i); // anchored: the same code is found to hold the toggle on the line above
  });
});
