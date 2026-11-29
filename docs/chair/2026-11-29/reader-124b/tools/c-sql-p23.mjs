import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
const TREE = '/home/user/wt-plant';
const require = createRequire(join(TREE, 'package.json'));
const { PGlite } = await import(require.resolve('@electric-sql/pglite'));
const MIG = resolve(TREE, 'supabase', 'migrations');
function netCurrentFn(name) { const files = readdirSync(MIG).filter((f) => /^\d.*\.sql$/.test(f)).sort(); const re = new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${name}\\b[\\s\\S]*?\\$\\$;`, 'igm'); let last = null; for (const f of files) { const m = readFileSync(resolve(MIG, f), 'utf-8').match(re); if (m && m.length) last = m[m.length - 1]; } return last; }
const db = new PGlite(); await db.exec('create schema if not exists public;'); await db.exec(netCurrentFn('_gallery_sanitize_public_json')); await db.exec(netCurrentFn('_gallery_dm_full_json'));
const run = async (fn, obj) => (await db.query(`select public.${fn}($1::jsonb) as out`, [JSON.stringify(obj)])).rows[0].out;
const j = readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map(JSON.parse).find((x) => x.seed === 'dp-thorp-1');
const pub = await run('_gallery_sanitize_public_json', j.rec); const full = await run('_gallery_dm_full_json', j.rec);
console.log('SQL public  kind[0]:', JSON.stringify(pub.powerStructure.factions[0].kind));
console.log('SQL dm-full kind[0]:', JSON.stringify(full.powerStructure.factions[0].kind));
