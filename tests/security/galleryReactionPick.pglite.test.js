/**
 * galleryReactionPick.pglite.test.js: EXECUTION tests for "Readers say", ONE PICK PER ACCOUNT PER SETTLEMENT (migration 219,
 * GALLERY VISITOR 1, unit (48); the owner's words of 2026-12-16; the twenty-first chair's message of 06:36 UTC).
 *
 * The galleryReactions.pglite harness: auth.uid() and account_is_active() are settable stubs, settlements a minimal mirror (with
 * its maker, user_id), and the REAL SQL runs inside in-process Postgres: 145's table DDL and its two functions, 125's velocity
 * counter, then the WHOLE of 219 over rows laid down the way 145 allowed (several phrases per account). What is pinned:
 *   • 219's removal: where an account held several rows on a settlement, its newest alone stands; other accounts untouched.
 *   • ONE ROW PER ACCOUNT: the key is (settlement_id, user_id); a second row for the same account is refused even by a direct
 *     insert; a pick moves the one row; pressing one's own pick again takes it off.
 *   • THE MAKER REFUSED: the settlement's own maker cannot pick on it.
 *   • TODAY'S CHECKS KEPT: sign-in required; a banned account refused ahead of the velocity counter; the bounded vocabulary (the
 *     function's wall and the table's CHECK); the public-settlement wall; 120 toggles an hour under the reactions' own key.
 *   • THE STATE'S SHAPE KEPT: get_gallery_reaction_state returns (reaction_key, reaction_count, mine), now counting picks.
 *
 * LIMITATION (as galleryReactions): pglite runs single-connection as superuser, so the end-user write posture (213 PART 2: no
 * insert, update or delete rule on the table) is held by tests/security/hostedDefaultGrants.pglite.test.js on the whole chain.
 */
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const dir = resolve(process.cwd(), 'supabase', 'migrations');
const MIG_145 = resolve(dir, '145_gallery_reactions.sql');
const MIG_125 = resolve(dir, '125_action_velocity_guards.sql');
const MIG_219 = resolve(dir, '219_gallery_reaction_one_pick.sql');
const allExist = existsSync(MIG_145) && existsSync(MIG_125) && existsSync(MIG_219);

function extractFn(src, name) {
  const m = src.match(new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${name}\\b[\\s\\S]*?\\$\\$;`, 'im'));
  if (!m) throw new Error(`could not extract ${name}`);
  return m[0];
}
function extractReactionsTable(src) {
  const m = src.match(/^create\s+table\s+if\s+not\s+exists\s+public\.gallery_reactions[\s\S]*?\);/im);
  if (!m) throw new Error('could not extract the gallery_reactions table DDL');
  return m[0];
}

const UID = '11111111-1111-1111-1111-111111111111';
const OTHER = '22222222-2222-2222-2222-222222222222';
const MAKER = '99999999-9999-9999-9999-999999999999';
const SETTLEMENT = '33333333-3333-3333-3333-333333333333';
const PRIVATE_SETTLEMENT = '44444444-4444-4444-4444-444444444444';

let db;
let removal = null;
const asUser = (uid) => db.exec(`set test.uid = '${uid}';`);
const asAnon = () => db.exec(`set test.uid = '';`);
const setActive = (v) => db.exec(`set test.active = '${v}';`);
const scalar = async (q) => (await db.query(q)).rows[0];
const toggle = (key, sid = SETTLEMENT) => db.query(`select * from public.toggle_gallery_reaction('${sid}', '${key}')`);
const state = (sid = SETTLEMENT) => db.query(`select * from public.get_gallery_reaction_state('${sid}') order by reaction_key`);
const rowsOf = async (uid) => (await db.query(`select reaction_key from public.gallery_reactions where user_id = '${uid}' and settlement_id = '${SETTLEMENT}'`)).rows.map((r) => r.reaction_key);

describe('reader picks: migration 219 is present (guards against a silent vacuous skip)', () => {
  it('219_gallery_reaction_one_pick.sql is present (a renamed or renumbered file must fail loudly)', () => {
    expect(existsSync(MIG_219), `migration 219 missing: ${MIG_219}`).toBe(true);
    expect(allExist).toBe(true);
  });
});

describe.runIf(allExist)('reader picks: execution against the real SQL (pglite)', () => {
  beforeAll(async () => {
    const src145 = readFileSync(MIG_145, 'utf-8');
    const src125 = readFileSync(MIG_125, 'utf-8');
    const src219 = readFileSync(MIG_219, 'utf-8');
    db = new PGlite();
    await db.exec(`
      create schema if not exists auth;
      create table auth.users (id uuid primary key);
      do $do$ begin
        if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
        if not exists (select from pg_roles where rolname = 'anon') then create role anon; end if;
      end $do$;
      create or replace function auth.uid() returns uuid language sql stable as $fn$
        select nullif(current_setting('test.uid', true), '')::uuid
      $fn$;
      create or replace function public.account_is_active(p uuid) returns boolean language sql stable as $fn$
        select coalesce(nullif(current_setting('test.active', true), '')::boolean, true)
      $fn$;
      create table public.settlements (id uuid primary key, is_public boolean not null default false, user_id uuid);
      create table public.user_action_rate_limits (
        user_key uuid not null, action text not null, window_start timestamptz not null, count integer not null default 0,
        primary key (user_key, action, window_start)
      );
    `);
    await db.exec(extractReactionsTable(src145));
    await db.exec(extractFn(src125, '_consume_action_rate_limit'));
    await db.exec(extractFn(src145, 'toggle_gallery_reaction'));
    await db.exec(extractFn(src145, 'get_gallery_reaction_state'));
    // Rows as 145 allowed them: several phrases per account, laid down before 219.
    await db.exec(`
      insert into auth.users (id) values ('${UID}'), ('${OTHER}'), ('${MAKER}');
      insert into public.settlements (id, is_public, user_id) values ('${SETTLEMENT}', true, '${MAKER}');
      insert into public.gallery_reactions (settlement_id, user_id, reaction_key, created_at) values
        ('${SETTLEMENT}', '${UID}', 'worth_walking', '2026-12-01T10:00:00Z'),
        ('${SETTLEMENT}', '${UID}', 'map_speaks', '2026-12-03T10:00:00Z'),
        ('${SETTLEMENT}', '${UID}', 'true_to_life', '2026-12-02T10:00:00Z'),
        ('${SETTLEMENT}', '${OTHER}', 'finely_wrought', '2026-12-01T10:00:00Z');
    `);
    await db.exec(src219);
    removal = (await db.query(`select user_id::text, reaction_key from public.gallery_reactions order by user_id`)).rows;
  }, PGLITE_BOOT_TIMEOUT_MS);

  beforeEach(async () => {
    await db.exec('truncate public.settlements, public.gallery_reactions, public.user_action_rate_limits cascade;');
    await db.exec(`
      insert into public.settlements (id, is_public, user_id) values
        ('${SETTLEMENT}', true, '${MAKER}'), ('${PRIVATE_SETTLEMENT}', false, '${MAKER}');
    `);
    await asUser(UID);
    await setActive('true');
  });

  it('219 keeps each account\'s newest row alone; other accounts untouched', () => {
    expect(removal).toEqual([
      { user_id: UID, reaction_key: 'map_speaks' },
      { user_id: OTHER, reaction_key: 'finely_wrought' },
    ]);
  });

  it('a pick: one row, the count 1 and the caller\'s own', async () => {
    expect((await toggle('worth_walking')).rows).toEqual([{ reaction_key: 'worth_walking', reaction_count: 1, mine: true }]);
    expect(await rowsOf(UID)).toEqual(['worth_walking']);
  });

  it('another phrase MOVES the pick: still one row', async () => {
    await toggle('worth_walking');
    expect((await toggle('map_speaks')).rows).toEqual([{ reaction_key: 'map_speaks', reaction_count: 1, mine: true }]);
    expect(await rowsOf(UID)).toEqual(['map_speaks']);
  });

  it('pressing one\'s own pick again takes it off', async () => {
    await toggle('worth_walking');
    expect((await toggle('worth_walking')).rows).toEqual([]);
    expect(await rowsOf(UID)).toEqual([]);
  });

  it('ONE ROW PER ACCOUNT even against a direct second insert (the key)', async () => {
    await toggle('worth_walking');
    await expect(db.query(`insert into public.gallery_reactions (settlement_id, user_id, reaction_key) values ('${SETTLEMENT}', '${UID}', 'map_speaks')`)).rejects.toThrow();
  });

  it('counts are readers per phrase; mine is the caller\'s own', async () => {
    await toggle('worth_walking');
    await asUser(OTHER);
    await toggle('worth_walking');
    const { rows } = await state();
    expect(rows).toEqual([{ reaction_key: 'worth_walking', reaction_count: 2, mine: true }]);
  });

  it('THE MAKER IS REFUSED on their own settlement, and nothing is written', async () => {
    await asUser(MAKER);
    await expect(toggle('worth_walking')).rejects.toThrow(/maker cannot pick/);
    expect((await scalar('select count(*)::int n from public.gallery_reactions')).n).toBe(0);
  });

  it('a signed-out caller is refused (kept)', async () => {
    await asAnon();
    await expect(toggle('worth_walking')).rejects.toThrow(/Sign in to react/);
  });

  it('a banned account is refused AHEAD of the velocity counter (kept)', async () => {
    await setActive('false');
    await expect(toggle('worth_walking')).rejects.toThrow(/not active/);
    expect((await scalar('select count(*)::int n from public.user_action_rate_limits')).n).toBe(0);
  });

  it('the bounded vocabulary: the function\'s wall and the table\'s CHECK (kept)', async () => {
    await expect(toggle('not_a_phrase')).rejects.toThrow(/Unknown reaction/);
    await expect(db.query(`insert into public.gallery_reactions (settlement_id, user_id, reaction_key) values ('${SETTLEMENT}', '${OTHER}', 'not_a_phrase')`)).rejects.toThrow();
  });

  it('the public-settlement wall (kept)', async () => {
    await expect(toggle('worth_walking', PRIVATE_SETTLEMENT)).rejects.toThrow(/not public/);
  });

  it('120 toggles an hour under the reactions\' own key, then refused (kept)', async () => {
    for (let i = 0; i < 120; i += 1) await toggle('true_to_life');
    await expect(toggle('true_to_life')).rejects.toThrow(/reacting too quickly/i);
    const row = await scalar(`select count from public.user_action_rate_limits where user_key='${UID}' and action='gallery_reaction'`);
    expect(row.count).toBe(120);
  }, 30000);

  it('the state keeps its shape: (reaction_key, reaction_count, mine), empty with no pick', async () => {
    const { rows, fields } = await state();
    expect(rows).toEqual([]);
    expect(fields.map((f) => f.name)).toEqual(['reaction_key', 'reaction_count', 'mine']);
  });
});

describe.runIf(allExist)('reader picks: the migration\'s text', () => {
  const src = allExist ? readFileSync(MIG_219, 'utf-8') : '';
  const code = src.replace(/--[^\n]*/g, '');
  it('restates the toggle with the same signature and grants: authenticated only, revoked from public', () => {
    expect(code).toMatch(/^create or replace function public\.toggle_gallery_reaction\(target_settlement_id uuid, reaction text\)\s+returns table \(reaction_key text, reaction_count integer, mine boolean\)/m);
    expect(code).toMatch(/revoke execute on function public\.toggle_gallery_reaction\(uuid, text\) from public;/);
    expect(code).toMatch(/grant execute on function public\.toggle_gallery_reaction\(uuid, text\) to authenticated;/);
    expect(code).toMatch(/security definer\s+set search_path = public, pg_temp/);
  });
  it('adds no rule for an end user on the table (213 PART 2 stands)', () => {
    expect(code).toMatch(/toggle_gallery_reaction/);
    expect(code).not.toMatch(/create policy/i); // anchored: the same code is found to hold the toggle on the line above
    expect(code).not.toMatch(/grant\s+(insert|update|delete|all)/i); // anchored: the same code is found to hold the toggle above
  });
  it('leaves the state read and the tiles\' reader alone', () => {
    expect(code).toMatch(/toggle_gallery_reaction/);
    expect(code).not.toMatch(/get_gallery_reaction_state|_gallery_tile/); // anchored: the same code is found to hold the toggle on the line above
  });
});
