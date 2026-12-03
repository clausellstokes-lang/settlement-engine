// THE CLOSE, unit C3: the migration rehearsal under PGlite (no hosted database).
// (i) the clean chain 001..head; (ii) production's road: 001..203, master's 204, the hand-run
// statements of the security migration (213's text as the owner ran it: the file as it stood on
// the line at f4d5d3e1f, named 212, less its PART 5, which needs the release's deploy), then
// 205..head. Prints each road's per-file failures and compares the final catalogues.
// (iv) runs the owner's four count queries of OWNER-REQUEST step 2, parsed out of that file.
// Run from the repository root: node docs/chair/2026-12-01/fourteenth/close/tools/rehearse.mjs <out.json>
import { readFileSync, writeFileSync, readdirSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { PGlite } from '@electric-sql/pglite';
import { splitStatements, MIGRATIONS_DIR } from '../../../../../../tests/security/migrationChainPglite.js';

const SCAFFOLD = readFileSync(join(process.cwd(), 'tests/security/migrationChainPglite.js'), 'utf8')
  .match(/const SCAFFOLD = `([\s\S]*?)`;/)[1];

async function road(files) {
  const db = new PGlite();
  await db.exec(SCAFFOLD);
  const fails = {};
  let applied = 0;
  for (const [label, sql] of files) {
    for (const stmt of splitStatements(sql)) {
      try { await db.exec(stmt); applied += 1; } catch (e) {
        (fails[label] ||= []).push(String(e.message).slice(0, 160));
      }
    }
  }
  return { db, fails, applied };
}

const CATALOGUE = {
  functions: `select n.nspname || '.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as k,
      md5(p.prosrc) as src, p.prosecdef as definer, p.provolatile as vol, coalesce(array_to_string(p.proconfig, ','), '') as cfg,
      coalesce(p.proacl::text, '') as acl, coalesce(obj_description(p.oid, 'pg_proc'), '') as cmt
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'auth', 'storage') order by 1`,
  policies: `select schemaname || '.' || tablename || ':' || policyname as k, cmd, roles::text as roles,
      coalesce(qual, '') as qual, coalesce(with_check, '') as wc, permissive from pg_policies order by 1`,
  tables: `select n.nspname || '.' || c.relname as k, c.relkind, coalesce(c.relacl::text, '') as acl, c.relrowsecurity as rls,
      (select string_agg(a.attname || ':' || format_type(a.atttypid, a.atttypmod) || ':' || coalesce(a.attacl::text, ''), ',' order by a.attnum)
         from pg_attribute a where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped) as cols
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname in ('public', 'storage') and c.relkind in ('r', 'v', 'm', 'S') order by 1`,
  triggers: `select tgrelid::regclass::text || ':' || tgname as k, pg_get_triggerdef(oid) as def from pg_trigger where not tgisinternal order by 1`,
  defaultAcl: `select coalesce(defaclrole::regrole::text, '') || ':' || defaclobjtype::text as k, defaclacl::text as acl from pg_default_acl order by 1`,
};

async function catalogue(db) {
  const out = {};
  for (const [name, q] of Object.entries(CATALOGUE)) out[name] = (await db.query(q)).rows;
  return out;
}

function compare(a, b) {
  const diffs = {};
  for (const k of Object.keys(a)) {
    const A = new Map(a[k].map(r => [r.k, JSON.stringify(r)]));
    const B = new Map(b[k].map(r => [r.k, JSON.stringify(r)]));
    const onlyA = [...A.keys()].filter(x => !B.has(x));
    const onlyB = [...B.keys()].filter(x => !A.has(x));
    const differ = [...A.keys()].filter(x => B.has(x) && A.get(x) !== B.get(x));
    diffs[k] = { count: A.size, onlyClean: onlyA, onlyProd: onlyB, differ };
  }
  return diffs;
}

const files = readdirSync(MIGRATIONS_DIR).filter(f => /^\d+.*\.sql$/.test(f)).sort();
const read = (f) => [f, readFileSync(join(MIGRATIONS_DIR, f), 'utf8')];
const head = Math.max(...files.map(f => Number.parseInt(f, 10)));

// the hand-run statements: the security migration's own text as the owner ran it (the line's 212 at f4d5d3e1f), less PART 5
const sec = execFileSync('git', ['show', 'f4d5d3e1f:supabase/migrations/212_close_staff_comment_seat_bucket_paths.sql'], { encoding: 'utf8' });
const p5 = sec.indexOf('-- ════ PART 5');
const p6 = sec.indexOf('-- ════ PART 6');
const handRun = sec.slice(0, p5) + sec.slice(p6);

const clean = await road(files.map(read));
const prod = await road([
  ...files.filter(f => Number.parseInt(f, 10) <= 204).map(read),
  ['HAND-RUN(212 at f4d5d3e1f, less PART 5)', handRun],
  ...files.filter(f => Number.parseInt(f, 10) >= 205).map(read),
]);
const ca = await catalogue(clean.db);
const cb = await catalogue(prod.db);
const diff = compare(ca, cb);

// (iv) the owner's four count queries, parsed out of OWNER-REQUEST.md, on both final databases
const owner = execFileSync('git', ['show', '8faa616da:docs/chair/2026-11-30/ledger-leak-rebuild/OWNER-REQUEST.md'], { encoding: 'utf8' });
const block = owner.match(/```sql\n([\s\S]*?)```/)[1];
const queries = splitStatements(block).map(s => s.trim()).filter(s => /select count/.test(s));
const counts = {};
for (const [name, db] of [['clean', clean.db], ['prod', prod.db]]) {
  counts[name] = [];
  for (const q of queries) {
    try { counts[name].push((await db.query(q)).rows[0].count); } catch (e) { counts[name].push('ERROR ' + e.message); }
  }
}
const sameFails = JSON.stringify(Object.entries(clean.fails).filter(([f]) => Number.parseInt(f, 10) >= 205))
  === JSON.stringify(Object.entries(prod.fails).filter(([f]) => Number.parseInt(f, 10) >= 205));
const result = {
  head, files: files.length,
  clean: { applied: clean.applied, failsByFile: Object.fromEntries(Object.entries(clean.fails).map(([k, v]) => [k, v.length])) },
  prod: { applied: prod.applied, failsByFile: Object.fromEntries(Object.entries(prod.fails).map(([k, v]) => [k, v.length])) },
  failsAt205Plus: { clean: Object.fromEntries(Object.entries(clean.fails).filter(([f]) => Number.parseInt(f, 10) >= 205)),
    prod: Object.fromEntries(Object.entries(prod.fails).filter(([f]) => Number.parseInt(f, 10) >= 205 || f.startsWith('HAND'))), same: sameFails },
  catalogue: Object.fromEntries(Object.entries(diff).map(([k, v]) => [k, { count: v.count, onlyClean: v.onlyClean.length, onlyProd: v.onlyProd.length, differ: v.differ }])),
  ownerQueries: { n: queries.length, counts },
};
writeFileSync(process.argv[2] || '/dev/stdout', JSON.stringify(result, null, 1));
console.log(JSON.stringify({ head, catalogue: result.catalogue, same205: sameFails, owner: counts }, null, 1));
