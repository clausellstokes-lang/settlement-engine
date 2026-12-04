// READER CLOSE's own chain runner and catalogue (independent of tests/security/*).
import { PGlite } from '/home/user/settlement-engine/node_modules/@electric-sql/pglite/dist/index.js';
import { pgcrypto } from '/home/user/settlement-engine/node_modules/@electric-sql/pglite/dist/contrib/pgcrypto.js';
import { uuid_ossp } from '/home/user/settlement-engine/node_modules/@electric-sql/pglite/dist/contrib/uuid_ossp.js';
import { citext } from '/home/user/settlement-engine/node_modules/@electric-sql/pglite/dist/contrib/citext.js';
import { pg_trgm } from '/home/user/settlement-engine/node_modules/@electric-sql/pglite/dist/contrib/pg_trgm.js';
import { unaccent } from '/home/user/settlement-engine/node_modules/@electric-sql/pglite/dist/contrib/unaccent.js';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { PLATFORM, HOSTED_DEFAULTS } from './platform.mjs';

export const REPO = '/home/user/settlement-engine';
export const MIG = process.env.RC_MIG || join(REPO, 'supabase/migrations');
export const git = (...a) => execFileSync('git', ['-C', REPO, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });

// my own splitter: top-level ';' outside comments, quotes, identifiers and dollar quotes
export function split(src) {
  const out = []; let cur = ''; let i = 0; const n = src.length;
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '-' && d === '-') { const j = src.indexOf('\n', i); const e = j < 0 ? n : j; cur += src.slice(i, e); i = e; continue; }
    if (c === '/' && d === '*') { let depth = 1, j = i + 2; while (j < n && depth) { if (src[j] === '/' && src[j + 1] === '*') { depth++; j += 2; } else if (src[j] === '*' && src[j + 1] === '/') { depth--; j += 2; } else j++; } cur += src.slice(i, j); i = j; continue; }
    if (c === "'") { const esc = /(^|[^A-Za-z0-9_])[eE]$/.test(cur); let j = i + 1; while (j < n) { if (esc && src[j] === '\\') { j += 2; continue; } if (src[j] === "'") { if (src[j + 1] === "'") { j += 2; continue; } break; } j++; } cur += src.slice(i, j + 1); i = j + 1; continue; }
    if (c === '"') { let j = i + 1; while (j < n) { if (src[j] === '"') { if (src[j + 1] === '"') { j += 2; continue; } break; } j++; } cur += src.slice(i, j + 1); i = j + 1; continue; }
    if (c === '$' && !/[A-Za-z0-9_$]$/.test(cur)) { const m = /^\$([A-Za-z_][A-Za-z0-9_]*)?\$/.exec(src.slice(i, i + 64)); if (m) { const t = m[0]; const j = src.indexOf(t, i + t.length); const e = j < 0 ? n : j + t.length; cur += src.slice(i, e); i = e; continue; } }
    if (c === ';') { if (cur.trim()) out.push(cur); cur = ''; i++; continue; }
    cur += c; i++;
  }
  if (cur.trim()) out.push(cur);
  return out.filter((s) => s.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').trim());
}

export function localFiles() { return readdirSync(MIG).filter((f) => /^\d{3}_.*\.sql$/.test(f)).sort(); }
export const readLocal = (f) => readFileSync(join(MIG, f), 'utf8');

export async function boot({ hosted = true } = {}) {
  const db = new PGlite({ extensions: { pgcrypto, uuid_ossp, citext, pg_trgm, unaccent } });
  await db.exec(PLATFORM);
  await db.exec('set search_path = public, extensions;');
  if (hosted) await db.exec(HOSTED_DEFAULTS);
  return db;
}

// Apply one unit. strict: the whole text as ONE transaction (the CLI's per-file transaction);
// on failure: record, then replay statement by statement (each its own transaction) so the
// road continues and every failing statement is named.
export async function apply(db, label, sql, { strict = false, record = null } = {}) {
  const res = { label, whole: null, stmtFails: [] };
  try {
    await db.exec('begin;\n' + sql + '\n;commit;');
    res.whole = 'ok';
  } catch (e) {
    try { await db.exec('rollback;'); } catch {}
    res.whole = 'FAILED: ' + String(e.message).slice(0, 200);
    for (const s of split(sql)) {
      try { await db.exec(s); } catch (e2) { res.stmtFails.push({ stmt: s.replace(/\s+/g, ' ').trim().slice(0, 140), err: String(e2.message).slice(0, 160) }); }
    }
  }
  if (record) {
    await db.query('insert into supabase_migrations.schema_migrations(version, name) values ($1, $2) on conflict (version) do nothing', [record.version, record.name]);
  }
  return res;
}

export const CAT = {
  functions: `select n.nspname||'.'||p.proname||'('||pg_get_function_identity_arguments(p.oid)||')' as k,
      md5(pg_get_functiondef(p.oid)) as def, p.prosecdef as definer, p.provolatile as vol, p.proisstrict as strict, p.proleakproof as leak, p.proparallel as par,
      coalesce(array_to_string(p.proconfig, ','), '') as cfg, pg_get_userbyid(p.proowner) as owner,
      coalesce(p.proacl::text, '') as acl, coalesce(obj_description(p.oid, 'pg_proc'), '') as cmt
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname not in ('pg_catalog','information_schema','pg_toast') and not exists (select 1 from pg_depend d where d.objid=p.oid and d.deptype='e') order by 1`,
  policies: `select schemaname||'.'||tablename||':'||policyname as k, cmd, roles::text as roles, coalesce(qual,'') as qual, coalesce(with_check,'') as wc, permissive from pg_policies order by 1`,
  relations: `select n.nspname||'.'||c.relname as k, c.relkind, coalesce(c.relacl::text,'') as acl, c.relrowsecurity as rls, c.relforcerowsecurity as frls,
      pg_get_userbyid(c.relowner) as owner, coalesce(obj_description(c.oid,'pg_class'),'') as cmt,
      case when c.relkind in ('v','m') then md5(pg_get_viewdef(c.oid)) else '' end as viewdef,
      (select string_agg(a.attname||':'||format_type(a.atttypid,a.atttypmod)||':'||a.attnotnull||':'||coalesce(a.attacl::text,'')||':'||coalesce(pg_get_expr(ad.adbin, ad.adrelid),'')||':'||coalesce(col_description(c.oid,a.attnum),''), '|' order by a.attnum)
         from pg_attribute a left join pg_attrdef ad on ad.adrelid=a.attrelid and ad.adnum=a.attnum where a.attrelid=c.oid and a.attnum>0 and not a.attisdropped) as cols
    from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname not in ('pg_catalog','information_schema','pg_toast') and c.relkind in ('r','v','m','S','p','f')
      and not exists (select 1 from pg_depend d where d.objid=c.oid and d.deptype='e') order by 1`,
  constraints: `select conrelid::regclass::text||':'||conname as k, contype, pg_get_constraintdef(oid) as def from pg_constraint where connamespace not in ('pg_catalog'::regnamespace,'information_schema'::regnamespace) order by 1`,
  indexes: `select schemaname||'.'||indexname as k, indexdef from pg_indexes where schemaname not in ('pg_catalog','information_schema') order by 1`,
  triggers: `select tgrelid::regclass::text||':'||tgname as k, pg_get_triggerdef(oid) as def, tgenabled as en from pg_trigger where not tgisinternal order by 1`,
  defaultAcl: `select coalesce(pg_get_userbyid(defaclrole),'')||':'||coalesce(defaclnamespace::regnamespace::text,'*')||':'||defaclobjtype::text as k, defaclacl::text as acl from pg_default_acl order by 1`,
  schemas: `select nspname as k, coalesce(nspacl::text,'') as acl, pg_get_userbyid(nspowner) as owner from pg_namespace where nspname not like 'pg_%' and nspname <> 'information_schema' order by 1`,
  types: `select n.nspname||'.'||t.typname as k, t.typtype, coalesce((select string_agg(e.enumlabel, ',' order by e.enumsortorder) from pg_enum e where e.enumtypid=t.oid),'') as labels
    from pg_type t join pg_namespace n on n.oid=t.typnamespace where n.nspname not in ('pg_catalog','information_schema','pg_toast') and t.typtype in ('e','d','c') and not exists (select 1 from pg_class c where c.reltype=t.oid and c.relkind<>'c') order by 1`,
  extensions: `select extname as k, extversion, extnamespace::regnamespace::text as ns from pg_extension order by 1`,
};

export async function catalogue(db) {
  const out = {};
  for (const [k, q] of Object.entries(CAT)) out[k] = (await db.query(q)).rows;
  return out;
}

export function compare(a, b) {
  const res = {};
  for (const k of Object.keys(a)) {
    const A = new Map(a[k].map((r) => [r.k, JSON.stringify(r)]));
    const B = new Map(b[k].map((r) => [r.k, JSON.stringify(r)]));
    res[k] = { count: [A.size, B.size], onlyA: [...A.keys()].filter((x) => !B.has(x)), onlyB: [...B.keys()].filter((x) => !A.has(x)),
      differ: [...A.keys()].filter((x) => B.has(x) && A.get(x) !== B.get(x)) };
  }
  return res;
}
