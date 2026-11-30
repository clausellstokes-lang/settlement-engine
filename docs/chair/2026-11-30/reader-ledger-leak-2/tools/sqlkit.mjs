/**
 * READER LEDGER-LEAK 2: the reader's own SQL kit. A migration chain applied under PGlite
 * (real Postgres compiled to WASM) statement by statement, by MY OWN splitter and MY OWN
 * scaffold (not the builder's `tests/security/migrationChainPglite.js`; the two are compared
 * by `b0-catalogue.mjs`).
 *
 * THE SCAFFOLD MODELS A SUPABASE PROJECT's DEFAULT PRIVILEGES, which the builder's does not:
 * on Supabase every table, function and sequence a migration creates in `public` is granted
 * to anon, authenticated and service_role by default, so ROW LEVEL SECURITY and explicit
 * revokes are the only gates. Under a bare scaffold anon is refused every table outright,
 * which proves nothing about production. `auth.uid()` reads the request's claim as Supabase's does.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';

/** Split SQL text at top-level semicolons (quotes, dollar quotes, comments respected). */
export function splitSql(sql) {
  const out = [];
  let cur = '';
  let i = 0;
  const n = sql.length;
  while (i < n) {
    const ch = sql[i];
    const two = sql.substr(i, 2);
    if (two === '--') { const nl = sql.indexOf('\n', i); const end = nl < 0 ? n : nl; cur += sql.slice(i, end); i = end; continue; }
    if (two === '/*') { // nested block comments, as Postgres reads them
      let depth = 1; let j = i + 2;
      while (j < n && depth > 0) { if (sql.substr(j, 2) === '/*') { depth += 1; j += 2; } else if (sql.substr(j, 2) === '*/') { depth -= 1; j += 2; } else j += 1; }
      cur += sql.slice(i, j); i = j; continue;
    }
    if (ch === "'") {
      const escapes = /[eE]$/.test(cur) && !/[A-Za-z0-9_][eE]$/.test(cur);
      let j = i + 1;
      while (j < n) {
        if (escapes && sql[j] === '\\') { j += 2; continue; }
        if (sql[j] === "'" && sql[j + 1] === "'") { j += 2; continue; }
        if (sql[j] === "'") break;
        j += 1;
      }
      cur += sql.slice(i, j + 1); i = j + 1; continue;
    }
    if (ch === '"') { let j = i + 1; while (j < n) { if (sql[j] === '"' && sql[j + 1] === '"') { j += 2; continue; } if (sql[j] === '"') break; j += 1; } cur += sql.slice(i, j + 1); i = j + 1; continue; }
    if (ch === '$') {
      const m = /^\$([A-Za-z_][A-Za-z_0-9]*)?\$/.exec(sql.slice(i, i + 80));
      if (m && !/[A-Za-z_0-9]$/.test(cur)) {
        const end = sql.indexOf(m[0], i + m[0].length);
        const stop = end < 0 ? n : end + m[0].length;
        cur += sql.slice(i, stop); i = stop; continue;
      }
    }
    if (ch === ';') { if (cur.trim()) out.push(cur); cur = ''; i += 1; continue; }
    cur += ch; i += 1;
  }
  if (cur.trim()) out.push(cur);
  return out.filter(s => s.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').trim());
}

export const SUPABASE_SCAFFOLD = `
  do $do$ begin
    if not exists (select from pg_roles where rolname = 'anon') then create role anon nologin noinherit; end if;
    if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated nologin noinherit; end if;
    if not exists (select from pg_roles where rolname = 'service_role') then create role service_role nologin noinherit bypassrls; end if;
  end $do$;
  create schema if not exists auth;
  create schema if not exists extensions;
  grant usage on schema public to anon, authenticated, service_role;
  grant usage on schema auth to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  create or replace function auth.uid() returns uuid language sql stable as $fn$
    select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''), nullif(current_setting('test.uid', true), ''))::uuid
  $fn$;
  create or replace function auth.role() returns text language sql stable as $fn$
    select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), nullif(current_setting('test.role', true), ''), 'anon')
  $fn$;
  create or replace function auth.jwt() returns jsonb language sql stable as $fn$
    select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
  $fn$;
  create or replace function auth.email() returns text language sql stable as $fn$
    select nullif(current_setting('request.jwt.claim.email', true), '')
  $fn$;
  grant execute on function auth.uid(), auth.role(), auth.jwt(), auth.email() to anon, authenticated, service_role;
  create table if not exists auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, raw_app_meta_data jsonb, created_at timestamptz default now(), email_confirmed_at timestamptz, last_sign_in_at timestamptz, banned_until timestamptz, is_anonymous boolean default false);
`;

export const migrationFiles = (root) => readdirSync(join(root, 'supabase', 'migrations')).filter(f => /^\d+.*\.sql$/.test(f)).sort();

/**
 * Apply a tree's migrations 001..`through` to a fresh PGlite, then `extraFiles` (absolute).
 * @returns {Promise<{ db: PGlite, files: number, applied: number, failed: Array<{ file: string, n: number, message: string, head: string }> }>}
 */
export async function chain(root, { through = Infinity, extraFiles = [], scaffold = SUPABASE_SCAFFOLD, onFile = null } = {}) {
  const db = new PGlite();
  await db.exec(scaffold);
  const dir = join(root, 'supabase', 'migrations');
  const files = migrationFiles(root).filter(f => Number.parseInt(f, 10) <= through).map(f => join(dir, f));
  let applied = 0;
  const failed = [];
  for (const file of [...files, ...extraFiles]) {
    const statements = splitSql(readFileSync(file, 'utf8'));
    for (const [n, stmt] of statements.entries()) {
      try { await db.exec(stmt); applied += 1; } catch (e) {
        failed.push({ file: file.slice(file.lastIndexOf('/') + 1), n, message: String(e.message).slice(0, 160), head: stmt.replace(/--[^\n]*/g, '').trim().slice(0, 90).replace(/\s+/g, ' ') });
      }
    }
    if (onFile) await onFile(file, db);
  }
  return { db, files: files.length + extraFiles.length, applied, failed };
}

/** Run `fn` as a role with a claim (the way PostgREST sets a request up), then reset. */
export async function asRole(db, role, uid, fn) {
  await db.exec(`select set_config('request.jwt.claim.sub', '${uid || ''}', false); select set_config('request.jwt.claim.role', '${role}', false); select set_config('test.uid', '${uid || ''}', false); select set_config('test.role', '${role}', false); set role ${role};`);
  try { return await fn(); } finally {
    await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false); select set_config('request.jwt.claim.role', '', false); select set_config('test.uid', '', false); select set_config('test.role', '', false);`);
  }
}

/** The catalogue of `public` functions: definer, volatility, config, who may execute. */
export async function functionCatalogue(db) {
  const { rows } = await db.query(`
    select p.oid::int as oid, p.proname as name, pg_get_function_identity_arguments(p.oid) as args,
           pg_get_function_result(p.oid) as result, p.prosecdef as definer, p.provolatile as volatility,
           coalesce(array_to_string(p.proconfig, ','), '') as config, l.lanname as lang,
           has_function_privilege('anon', p.oid, 'execute') as anon,
           has_function_privilege('authenticated', p.oid, 'execute') as authenticated,
           has_function_privilege('service_role', p.oid, 'execute') as service_role,
           md5(p.prosrc) as body_md5, length(p.prosrc) as body_len
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace join pg_language l on l.oid = p.prolang
    where n.nspname = 'public' and p.prokind in ('f', 'p')
    order by p.proname, 3`);
  return rows;
}
