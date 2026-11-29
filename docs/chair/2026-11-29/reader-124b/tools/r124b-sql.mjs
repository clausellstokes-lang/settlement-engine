// READER 124b: the SQL sanitizer on every renamed record, in pglite, net-current across the TIP's migrations (as the lane's
// pglite test extracts the functions). node r124b-sql.mjs <tree> <dump.jsonl> <out.json>
// For each record: _gallery_sanitize_public_json (the gallery and the party link) and _gallery_dm_full_json (the DM share);
// each power's kind as the SQL serves it, against the client's toPublicSafe default.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, writeFileSync, createReadStream } from 'node:fs';
import { join, resolve } from 'node:path';
import readline from 'node:readline';
const [TREE, DUMP, OUT] = process.argv.slice(2);
const require = createRequire(join(TREE, 'package.json'));
const { PGlite } = await import(require.resolve('@electric-sql/pglite'));
const MIG = resolve(TREE, 'supabase', 'migrations');
function netCurrentFn(name) {
  const files = readdirSync(MIG).filter((f) => /^\d.*\.sql$/.test(f)).sort();
  const re = new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${name}\\b[\\s\\S]*?\\$\\$;`, 'igm');
  let last = null;
  for (const f of files) { const m = readFileSync(resolve(MIG, f), 'utf-8').match(re); if (m && m.length) last = m[m.length - 1]; }
  return last;
}
const db = new PGlite();
await db.exec('create schema if not exists public;');
await db.exec(netCurrentFn('_gallery_sanitize_public_json'));
await db.exec(netCurrentFn('_gallery_dm_full_json'));
const run = async (fn, obj) => (await db.query(`select public.${fn}($1::jsonb) as out`, [JSON.stringify(obj)])).rows[0].out;
const R = { towns: 0, powers: 0, sqlKinds: 0, sqlEqualsClient: 0, sqlDiffersClient: 0, sqlDmKeys: 0, sqlKeysOffList: 0, fullKinds: 0, fullDmKeys: 0, sqlHoldsOld: 0, errors: 0, examples: [] };
const canon = (v) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x));
const LIST = ['ruler', 'body', 'families', 'archetype', 'office', 'craftPower'];
const rl = readline.createInterface({ input: createReadStream(DUMP), crlfDelay: Infinity });
for await (const l of rl) {
  if (!l) continue;
  const j = JSON.parse(l);
  try {
    R.towns += 1;
    const pub = await run('_gallery_sanitize_public_json', j.rec);
    const full = await run('_gallery_dm_full_json', j.rec);
    const sk = (pub?.powerStructure?.factions || []).map((f) => (f && 'kind' in f ? f.kind : null));
    const fk = (full?.powerStructure?.factions || []).map((f) => (f && 'kind' in f ? f.kind : null));
    R.powers += (j.rec.powerStructure?.factions || []).length;
    if (canon(sk) === canon(j.client)) R.sqlEqualsClient += 1; else { R.sqlDiffersClient += 1; if (R.examples.length < 8) R.examples.push({ seed: j.seed, sql: sk, client: j.client }); }
    for (const k of sk) { if (!k) continue; R.sqlKinds += 1; for (const key of Object.keys(k)) { if (/^dm/.test(key)) R.sqlDmKeys += 1; else if (!LIST.includes(key)) R.sqlKeysOffList += 1; } }
    for (const k of fk) { if (!k) continue; R.fullKinds += 1; for (const key of Object.keys(k)) if (/^dm/.test(key)) R.fullDmKeys += 1; }
    const s = JSON.stringify(pub);
    if ((j.olds || []).some((o) => o && s.includes(o))) { R.sqlHoldsOld += 1; if (R.examples.length < 12) R.examples.push({ seed: j.seed, holdsOld: (j.olds || []).filter((o) => o && s.includes(o)) }); }
  } catch (e) { R.errors += 1; if (R.examples.length < 12) R.examples.push({ seed: j.seed, error: String(e).slice(0, 300) }); }
}
writeFileSync(OUT, JSON.stringify(R, null, 1));
console.log(JSON.stringify(R, null, 1).slice(0, 3000));
