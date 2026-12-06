// MEASURE TOOL (SERVER-VEIL 6, unit L0): where the tile rows' time goes. One chain (the tree's, through 217), <rows> public
// records; the tile rows' body replaced in turn by `create or replace` (variants below, each derived from 217's own text), each
// read as the definer: 2 warm reads, then the median of <n>. The answers' sha256 per variant is printed beside it.
//   node --import <measure>/env-register.mjs <measure>/tile-variants.mjs <records-dir> <rows> <n> <out-file>
import { readFileSync, readdirSync, appendFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
const [dir, rowsArg, nArg, outFile] = process.argv.slice(2);
const { bootHostedChain } = await import(join(process.cwd(), 'tests/security/hostedDefaultHarness.js'));
const log = (o) => { appendFileSync(outFile, `${JSON.stringify(o)}\n`); };
writeFileSync(outFile, '');
const { db } = await bootHostedChain({ hostedDefaults: true });
const q = async (sql, args = []) => (await db.query(sql, args)).rows;
const src = readFileSync('supabase/migrations/217_hidden_power_any_case.sql', 'utf8');
const body = src.slice(src.indexOf('create or replace function public._gallery_public_tile_rows()'), src.indexOf('-- the posture 212 left'));
const LATERAL = /  cross join lateral \(select public\._gallery_hidden_power_names\(s\.data\) as names\) as hn\n/;
if (!LATERAL.test(body)) throw new Error('lateral line not found');
const unmask = (b) => b.replaceAll('public._gallery_mask_text(coalesce(', '(coalesce(').replaceAll('), hn.names) as', ')) as');
const V = {
  '217': body,
  'no names, no masks (147)': unmask(body).replace(LATERAL, ''),
  'names, no masks': unmask(body),
  'names gated, masks gated': body.replace(LATERAL, `  cross join lateral (select case when (s.data -> 'powerStructure' -> 'factions') @> '[{"hidden": true}]'::jsonb then public._gallery_hidden_power_names(s.data) else '{}'::text[] end as names) as hn\n`)
    .replaceAll('public._gallery_mask_text(coalesce(', "public._gallery_tile_mask_probe(hn.names, coalesce(").replaceAll('), hn.names) as', ')) as'),
  'the inline test alone (no names, no masks)': unmask(body).replace(LATERAL, `  cross join lateral (select (s.data -> 'powerStructure' -> 'factions') @> '[{"hidden": true}]'::jsonb as hides) as hn\n`),
};
// a probe-only gate (scratch, this chain only): the column as it is where the names are empty, else masked
await q(`create function public._gallery_tile_mask_probe(names text[], t text) returns text language sql immutable as $$
  select case when cardinality(names) = 0 then t else public._gallery_mask_text(t, names) end $$`);
const all = readdirSync(dir).filter((f) => f.endsWith('.json')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
const hides = (r) => (r.owner?.powerStructure?.factions || []).some((f) => f && f.hidden === true);
const N = Number(rowsArg);
const recs = N === 64 ? [...all.filter(hides).slice(0, 24), ...all.filter((r) => !hides(r)).slice(0, 40)] : all.slice(0, N);
const U = '00000000-0000-0000-0000-00000000a601';
await q('insert into auth.users(id) values ($1) on conflict do nothing', [U]); await q('insert into public.profiles(id) values ($1) on conflict do nothing', [U]);
await q("update public.profiles set tier = 'premium' where id = $1", [U]);
for (const [i, r] of recs.entries()) {
  await q(`insert into public.settlements(id, user_id, name, tier, data, is_public, public_slug, gallery_facet_culture, published_at)
    values ($1, $2, $3, 'town', $4::jsonb, true, $5, $6, $7)`, [`00000000-0000-0000-0000-${String(600_000_000_000 + i).padStart(12, '0')}`, U,
    r.owner?.name || 'S', JSON.stringify(r.owner), `m-${r.seed}`, r.plant && typeof r.plant === 'object' ? r.plant.facet_culture : null,
    new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString()]);
}
const n = Number(nArg);
for (const [name, sql] of Object.entries(V)) {
  await q(sql);
  const run = () => q('select * from public._gallery_public_tile_rows() order by id');
  await run(); await run();
  const ts = []; let out;
  for (let k = 0; k < n; k++) { const s = performance.now(); out = await run(); ts.push(performance.now() - s); }
  ts.sort((a, b) => a - b);
  const cols = out.map(({ updated_at: _u, published_at: _p, ...x }) => x);
  log({ variant: name, rows: out.length, median: +ts[Math.floor(n / 2)].toFixed(1), sha: createHash('sha256').update(JSON.stringify(cols)).digest('hex').slice(0, 12) });
}
log({ done: true });
