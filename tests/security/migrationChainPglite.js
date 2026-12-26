/**
 * tests/security/migrationChainPglite.js — the WHOLE migration chain under PGlite, statement
 * by statement (the ledger-leak cure's SQL proof: the real tables, triggers and net-current
 * functions stand, then `get_gallery_dossier` is called as anon).
 *
 * A statement that fails for the environment PGlite does not model (pgcrypto, pg_cron,
 * storage, vault, …) is counted and skipped; the caller pins that the gallery chain itself
 * applied (its functions exist) rather than trusting the count. Statements are split at
 * top-level semicolons, respecting quotes, dollar quotes and comments.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PGlite } from '@electric-sql/pglite';

export const MIGRATIONS_DIR = resolve(process.cwd(), 'supabase', 'migrations');

/** @param {string} sql @returns {string[]} */
export function splitStatements(sql) {
  /** @type {string[]} */
  const out = [];
  let cur = '';
  let i = 0;
  /** @type {string|null} */
  let dollar = null;
  while (i < sql.length) {
    const ch = sql[i];
    if (dollar) {
      if (sql.startsWith(dollar, i)) { cur += dollar; i += dollar.length; dollar = null; continue; }
      cur += ch; i += 1; continue;
    }
    if (ch === '-' && sql[i + 1] === '-') { const nl = sql.indexOf('\n', i); const end = nl < 0 ? sql.length : nl; cur += sql.slice(i, end); i = end; continue; }
    if (ch === '/' && sql[i + 1] === '*') { const end = sql.indexOf('*/', i + 2); const stop = end < 0 ? sql.length : end + 2; cur += sql.slice(i, stop); i = stop; continue; }
    if (ch === "'") { let j = i + 1; while (j < sql.length) { if (sql[j] === "'" && sql[j + 1] === "'") { j += 2; continue; } if (sql[j] === "'") break; j += 1; } cur += sql.slice(i, j + 1); i = j + 1; continue; }
    if (ch === '$') { const m = /^\$[A-Za-z_0-9]*\$/.exec(sql.slice(i)); if (m) { dollar = m[0]; cur += dollar; i += dollar.length; continue; } }
    if (ch === ';') { if (cur.trim()) out.push(cur); cur = ''; i += 1; continue; }
    cur += ch; i += 1;
  }
  if (cur.trim()) out.push(cur);
  return out.filter(s => s.replace(/--[^\n]*/g, '').trim());
}

/** The Supabase-managed objects the chain references (as migrationSequenceAll scaffolds). */
const SCAFFOLD = `
  create schema if not exists auth;
  create or replace function auth.uid() returns uuid language sql stable as $fn$
    select nullif(current_setting('test.uid', true), '')::uuid
  $fn$;
  create or replace function auth.role() returns text language sql stable as $fn$
    select coalesce(nullif(current_setting('test.role', true), ''), 'anon')
  $fn$;
  create or replace function auth.jwt() returns jsonb language sql stable as $fn$ select '{}'::jsonb $fn$;
  create table if not exists auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, created_at timestamptz default now());
  do $do$ begin
    if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
    if not exists (select from pg_roles where rolname = 'anon') then create role anon; end if;
    if not exists (select from pg_roles where rolname = 'service_role') then create role service_role; end if;
  end $do$;
`;

/**
 * Apply migrations 001..`through` (inclusive; every file when omitted) plus any `extraFiles`
 * (absolute paths, in order) to a fresh PGlite.
 * @param {{ through?: number, extraFiles?: string[] }} [opts]
 * @returns {Promise<{ db: PGlite, applied: number, failed: number }>}
 */
export async function chainDb({ through = Infinity, extraFiles = [] } = {}) {
  const db = new PGlite();
  await db.exec(SCAFFOLD);
  const files = readdirSync(MIGRATIONS_DIR).filter(f => /^\d+.*\.sql$/.test(f)).sort()
    .filter(f => Number.parseInt(f, 10) <= through).map(f => join(MIGRATIONS_DIR, f));
  let applied = 0;
  let failed = 0;
  for (const file of [...files, ...extraFiles]) {
    for (const stmt of splitStatements(readFileSync(file, 'utf8'))) {
      try { await db.exec(stmt); applied += 1; } catch { failed += 1; }
    }
  }
  await layBeneath(db); // a proof of a rule beneath the last cut says so itself (tests/helpers/beneathGmOnly.js)
  return { db, applied, failed };
}

/** The ledger-leak cure's helpers (migration 204), in the order their bodies need them. */
export const LEDGER_CURE_HELPERS = Object.freeze([
  '_gallery_bare_user_edits', '_gallery_only_match', '_gallery_carry_key', '_gallery_carry_roster',
  '_gallery_carry_tie_role', '_gallery_carry_canonical_words',
]);

/**
 * Every helper the net-current sanitizer's root calls: 204's (above), and since 217 (SERVER-VEIL) the hidden names
 * (216's helper, re-created by 217) and the one text mask that masks them in any letter case, with its fold; since
 * SERVER-VEIL 2, a power row's name by the one rule (217's `_gallery_power_name`, with its number's text), which the names
 * and the root's drop read; since SERVER-VEIL 10 (H), the ids the served record keeps and the one token rewrite; since
 * SERVER-VEIL 13, a captured hidden power's minted ids parsed whole (217 (10)); since SERVER-VEIL 29, the names as the mask
 * and the ids' decision read them (217 (19b)); since 258, the plain letters the fold and the mask read, and 217's table under its second name.
 */
export const SANITIZER_HELPERS = Object.freeze([
  ...LEDGER_CURE_HELPERS, '_gallery_case_pairs', '_one_letter', '_odd_letters', '_plain_letters', '_gallery_fold_case', '_gallery_mask_text', '_gallery_js_number_text', '_gallery_power_name', '_gallery_hidden_power_names',
  '_gallery_entity_slug', '_gallery_entity_text', '_gallery_kept_entity_ids', '_gallery_unwrap_unkept_refs',
  '_gallery_stable_part', '_gallery_unseen_capture_id', '_gallery_unseen_minted_id', '_gallery_minted_key', '_gallery_unseen_capture_ids',
  '_gallery_door_spelt_names', '_says_again', '_pressing_line_faced',
]);

/**
 * The net-current (latest-wins) `create or replace function public.<name>` statement of each
 * name, joined in the given order: what a test that executes the net-current sanitizer alone
 * must load first, since its root call ends in these helpers (204's; 217's). A function kept under a second name (`KEPT_AS`)
 * is the statement of its first name, in the file that wrote it.
 * @param {ReadonlyArray<string>} [names]
 * @returns {string}
 */
export function netCurrentFunctionsSql(names = SANITIZER_HELPERS) {
  const files = readdirSync(MIGRATIONS_DIR).filter(f => /^\d+.*\.sql$/.test(f)).sort();
  return names.map((name) => {
    const [stated, from] = KEPT_AS[name] ?? [name, ''];
    const re = new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${stated}\\b[\\s\\S]*?\\$\\$;`, 'igm');
    let last = '';
    for (const f of files.filter(f => f.startsWith(from))) {
      const found = readFileSync(join(MIGRATIONS_DIR, f), 'utf8').match(re);
      if (found && found.length) last = found[found.length - 1];
    }
    return last.replace(`public.${stated}(`, `public.${name}(`);
  }).filter(Boolean).join('\n');
}
/** 258 keeps 217's table of case pairs under a second name: the name to its first name and the file that wrote it. @type {Record<string, [string, string]>} */
const KEPT_AS = { _gallery_case_pairs: ['_gallery_fold_case', '217_'] };
import { layBeneath } from '../helpers/beneathGmOnly.js'; // at the end, so no cited line moves
