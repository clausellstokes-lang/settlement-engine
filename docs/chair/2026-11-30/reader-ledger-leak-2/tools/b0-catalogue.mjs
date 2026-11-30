#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe b0-catalogue: THE MIGRATION AS A MIGRATION, and what it moves.
 *
 *   CURE=<tree> MASTER=<tree> node b0-catalogue.mjs <out.json>
 *
 * (1) master's whole chain (001..203) under PGlite by my own splitter and a Supabase-like
 *     scaffold; the statements that fail, by file (the environment's, or the chain's?).
 * (2) the catalogue of `public` (every function: definer, volatility, search_path, who may
 *     execute; every table: RLS on or off; every policy) BEFORE 204.
 * (3) the cure's 204 applied AS A FILE on top; the catalogue AFTER; the difference, whole.
 *     This is the account `scripts/ops/migrationRehearsalCore.mjs`'s wave (6w) and 204's own
 *     header must equal: which functions, no table, no column, no policy, no stored row.
 * (4) every SECURITY DEFINER function anon or authenticated may execute whose body names
 *     `settlements` (the candidates for "what reaches a non-owner").
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CURE, MASTER, now } from './lib.mjs';
import { chain, functionCatalogue, migrationFiles, splitSql } from './sqlkit.mjs';
import { readFileSync } from 'node:fs';

const out = process.argv[2] || 'b0-catalogue.json';
const t0 = Date.now();
const { db, files, applied, failed } = await chain(MASTER, { through: 203 });
const tables = async () => (await db.query(`
  select c.relname as name, c.relkind as kind, c.relrowsecurity as rls, c.relforcerowsecurity as force_rls,
         (select count(*)::int from information_schema.columns k where k.table_schema = 'public' and k.table_name = c.relname) as columns,
         has_table_privilege('anon', c.oid, 'select') as anon_select, has_table_privilege('authenticated', c.oid, 'select') as auth_select
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'v', 'm', 'p') order by 1`)).rows;
const policies = async () => (await db.query(`select tablename, policyname, cmd, array_to_string(roles, ',') as roles, qual, with_check from pg_policies where schemaname = 'public' order by 1, 2`)).rows;
const triggers = async () => (await db.query(`select event_object_table as tbl, trigger_name as name, string_agg(event_manipulation, ',' order by event_manipulation) as events from information_schema.triggers where trigger_schema = 'public' group by 1, 2 order by 1, 2`)).rows;
const columns = async () => (await db.query(`select table_name || '.' || column_name || ':' || data_type as c from information_schema.columns where table_schema = 'public' order by 1`)).rows.map(r => r.c);

const before = { functions: await functionCatalogue(db), tables: await tables(), policies: await policies(), triggers: await triggers(), columns: await columns() };
const file204 = join(CURE, 'supabase', 'migrations', migrationFiles(CURE).find(f => f.startsWith('204')));
const failed204 = [];
const stmts = splitSql(readFileSync(file204, 'utf8'));
for (const [n, s] of stmts.entries()) { try { await db.exec(s); } catch (e) { failed204.push({ n, message: e.message, head: s.trim().slice(0, 80) }); } }
const after = { functions: await functionCatalogue(db), tables: await tables(), policies: await policies(), triggers: await triggers(), columns: await columns() };

const key = (f) => `${f.name}(${f.args})`;
const B = new Map(before.functions.map(f => [key(f), f]));
const A = new Map(after.functions.map(f => [key(f), f]));
const moved = [];
for (const [k, a] of A) {
  const b = B.get(k);
  if (!b) { moved.push({ fn: k, change: 'NEW', definer: a.definer, config: a.config, anon: a.anon, authenticated: a.authenticated, service_role: a.service_role, volatility: a.volatility }); continue; }
  const what = ['result', 'definer', 'volatility', 'config', 'lang', 'anon', 'authenticated', 'service_role', 'body_md5'].filter(f => String(a[f]) !== String(b[f]));
  if (what.length) moved.push({ fn: k, change: what.map(f => (f === 'body_md5' ? 'body' : `${f}: ${b[f]} -> ${a[f]}`)).join('; ') });
}
for (const k of B.keys()) if (!A.has(k)) moved.push({ fn: k, change: 'DROPPED' });
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);

const definerOpen = after.functions.filter(f => f.definer && (f.anon || f.authenticated));
const src = new Map((await db.query(`select p.oid::int as oid, p.prosrc as src from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'`)).rows.map(r => [r.oid, r.src]));
const namesSettlements = definerOpen.filter(f => /\bsettlements\b/.test(src.get(f.oid) || ''));
const R = {
  probe: 'b0-catalogue', at: now(), seconds: Math.round((Date.now() - t0) / 1000),
  masterChain: { files, applied, failed: failed.length, failedByFile: failed.reduce((m, f) => { m[f.file] = (m[f.file] || 0) + 1; return m; }, {}), failedMessages: [...new Set(failed.map(f => f.message.replace(/"[^"]*"/g, '"…"')))].slice(0, 40), failedList: failed },
  file204: { statements: stmts.length, failed: failed204 },
  moved,
  tablesSame: same(before.tables, after.tables), columnsSame: same(before.columns, after.columns), policiesSame: same(before.policies, after.policies), triggersSame: same(before.triggers, after.triggers),
  counts: { functions: after.functions.length, definer: after.functions.filter(f => f.definer).length, definerOpenToAnon: after.functions.filter(f => f.definer && f.anon).length, definerOpenToAuthenticated: after.functions.filter(f => f.definer && f.authenticated).length, tables: after.tables.length, tablesNoRls: after.tables.filter(t => t.kind === 'r' && !t.rls).map(t => t.name), views: after.tables.filter(t => t.kind !== 'r').map(t => `${t.name}(${t.kind})`), policies: after.policies.length },
  settlementsPolicies: after.policies.filter(p => p.tablename === 'settlements'),
  definerOpenNamingSettlements: namesSettlements.map(f => ({ fn: key(f), result: f.result.slice(0, 200), anon: f.anon, authenticated: f.authenticated, config: f.config })),
  catalogueAfter: after,
};
writeFileSync(out, JSON.stringify(R, null, 1));
console.log(`master chain: ${files} files, ${applied} statements applied, ${failed.length} failed, in ${R.seconds}s`);
console.log('failed by file:', JSON.stringify(R.masterChain.failedByFile));
console.log('failed messages:', JSON.stringify(R.masterChain.failedMessages, null, 0));
console.log(`204 as a file: ${stmts.length} statements, failed ${failed204.length}`, JSON.stringify(failed204));
console.log('WHAT 204 MOVES IN THE CATALOGUE:'); for (const m of moved) console.log('  ', JSON.stringify(m));
console.log(`tables same ${R.tablesSame}; columns same ${R.columnsSame}; policies same ${R.policiesSame}; triggers same ${R.triggersSame}`);
console.log('counts:', JSON.stringify(R.counts));
console.log('policies on settlements:'); for (const p of R.settlementsPolicies) console.log('  ', JSON.stringify(p));
console.log(`SECURITY DEFINER functions open to anon/authenticated that name settlements (${namesSettlements.length}):`);
for (const f of R.definerOpenNamingSettlements) console.log(`   ${f.anon ? 'anon' : '    '} ${f.authenticated ? 'auth' : '    '} ${f.fn}  ->  ${f.result.replace(/\s+/g, ' ').slice(0, 110)}`);
await db.close();
