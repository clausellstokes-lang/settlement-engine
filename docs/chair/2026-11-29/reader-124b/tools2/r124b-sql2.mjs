// READER 124b, second read: the SQL twin on every renamed record, in pglite, net-current across the TREE's migrations (the latest
// `create or replace function` of each name). node r124b-sql2.mjs <tree> <dump.jsonl> <out.json>
// _gallery_sanitize_public_json (the public road) against the client's public road row by row (by name); _gallery_dm_full_json (the DM
// share) keeps the dm keys; every served kind on a served row; none off a row; the born names nowhere.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, writeFileSync, createReadStream } from 'node:fs';
import { join, resolve } from 'node:path';
import readline from 'node:readline';
const [TREE, DUMP, OUT] = process.argv.slice(2);
const require = createRequire(join(TREE, 'package.json'));
const { PGlite } = await import(require.resolve('@electric-sql/pglite'));
const MIG = resolve(TREE, 'supabase', 'migrations');
const { TRAVELLING_KIND_KEYS } = { TRAVELLING_KIND_KEYS: JSON.parse(process.env.TRAVEL || '[]') };
function netCurrentFn(name) {
  const files = readdirSync(MIG).filter((f) => /^\d.*\.sql$/.test(f)).sort();
  const re = new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${name}\\b[\\s\\S]*?\\$\\$;`, 'igm');
  let last = null; let at = null;
  for (const f of files) { const m = readFileSync(resolve(MIG, f), 'utf-8').match(re); if (m && m.length) { last = m[m.length - 1]; at = f; } }
  return { sql: last, at };
}
const db = new PGlite();
await db.exec('create schema if not exists public;');
const P = netCurrentFn('_gallery_sanitize_public_json'); const F = netCurrentFn('_gallery_dm_full_json');
await db.exec(P.sql); await db.exec(F.sql);
const run = async (fn, obj) => (await db.query(`select public.${fn}($1::jsonb) as out`, [JSON.stringify(obj)])).rows[0].out;
const canon = (v) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x));
const nameOf = (f) => (f && (f.faction || f.name)) || null;
function kindsIn(v, path = '$', out = []) {
  if (Array.isArray(v)) v.forEach((x, i) => kindsIn(x, `${path}[${i}]`, out));
  else if (v && typeof v === 'object') { for (const [k, x] of Object.entries(v)) { if (k === 'kind' && x && typeof x === 'object' && !Array.isArray(x) && 'families' in x) out.push(path + '.kind'); kindsIn(x, `${path}.${k}`, out); } }
  return out;
}
const R = { fns: { public: P.at, dmFull: F.at }, towns: 0, rows: 0, ownerKinds: 0, sqlKinds: 0, sqlRowsEqualClient: 0, sqlRowsDifferClient: 0, sqlTownsEqualClient: 0, sqlDmKeys: 0, sqlKeysOffList: 0, sqlKindsOffRow: 0, fullKinds: 0, fullDmKeys: 0, fullKindsOffRow: 0, sqlHoldsOld: 0, errors: 0, examples: [] };
const rl = readline.createInterface({ input: createReadStream(DUMP), crlfDelay: Infinity });
for await (const l of rl) {
  if (!l) continue;
  const j = JSON.parse(l);
  try {
    R.towns += 1;
    const pub = await run('_gallery_sanitize_public_json', j.rec);
    const full = await run('_gallery_dm_full_json', j.rec);
    const owner = j.rec.powerStructure?.factions || []; R.rows += owner.length; R.ownerKinds += owner.filter((f) => f?.kind).length;
    const sqlRows = (pub?.powerStructure?.factions || []).map((f) => ({ n: nameOf(f), kind: f?.kind ?? null }));
    let townEq = true;
    for (const c of j.client) { const s = sqlRows.find((x) => x.n === c.n); if (s && canon(s.kind) === canon(c.kind)) R.sqlRowsEqualClient += 1; else { R.sqlRowsDifferClient += 1; townEq = false; if (R.examples.length < 8) R.examples.push({ seed: j.seed, n: c.n, sql: s?.kind ?? 'NO ROW', client: c.kind }); } }
    if (sqlRows.length !== j.client.length) townEq = false;
    if (townEq) R.sqlTownsEqualClient += 1;
    for (const s of sqlRows) { if (!s.kind) continue; R.sqlKinds += 1; for (const key of Object.keys(s.kind)) { if (/^dm/.test(key)) R.sqlDmKeys += 1; else if (!TRAVELLING_KIND_KEYS.includes(key)) R.sqlKeysOffList += 1; } }
    R.sqlKindsOffRow += kindsIn(pub).filter((p) => !/^\$\.powerStructure\.factions\[\d+\]\.kind$/.test(p)).length;
    for (const f of full?.powerStructure?.factions || []) { if (!f?.kind) continue; R.fullKinds += 1; R.fullDmKeys += Object.keys(f.kind).filter((k) => /^dm/.test(k)).length; }
    R.fullKindsOffRow += kindsIn(full).filter((p) => !/^\$\.powerStructure\.factions\[\d+\]\.kind$/.test(p)).length;
    const s = JSON.stringify(pub);
    if ((j.olds || []).some((o) => o && s.includes(o))) { R.sqlHoldsOld += 1; if (R.examples.length < 12) R.examples.push({ seed: j.seed, holdsOld: (j.olds || []).filter((o) => o && s.includes(o)) }); }
  } catch (e) { R.errors += 1; if (R.examples.length < 12) R.examples.push({ seed: j.seed, error: String(e).slice(0, 300) }); }
}
writeFileSync(OUT, JSON.stringify(R, null, 1));
console.log(JSON.stringify(R, null, 1).slice(0, 3000));
