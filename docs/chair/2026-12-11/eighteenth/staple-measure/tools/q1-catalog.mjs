// node q1-catalog.mjs <repoRoot> <relModule...> : list top-level export entries whose JSON names bread grain terms
import path from 'node:path'; import { pathToFileURL } from 'node:url';
const root = path.resolve(process.argv[2]);
const RE = /\b(grains?|granar\w*|bread|bakers?|bakery|bakeries|bakehouse\w*|flour|mills?|miller|milled|milling|wheat|barley|rye|oats|porridge|hardtack|staples?)\b|grain_fields|fertile_floodplain|river_mills/i;
const FP = /sawmill|wood grain/i;
for (const rel of process.argv.slice(3)) {
  let m; try { m = await import(pathToFileURL(path.join(root, rel)).href); } catch (e) { console.log(`## ${rel}: import failed ${e.message.slice(0,80)}`); continue; }
  console.log(`## ${rel}`);
  for (const [k, v] of Object.entries(m)) {
    if (!v || typeof v !== 'object') continue;
    const ents = Array.isArray(v) ? v.map((e, i) => [e?.name || e?.id || e?.key || String(i), e]) : Object.entries(v);
    const hits = ents.filter(([n, e]) => { const s = n + ' ' + JSON.stringify(e ?? null); return RE.test(s.replace(/sawmill\w*/gi, '')); }).map(([n]) => n);
    if (hits.length) console.log(`  ${k}: ${hits.length}/${ents.length} ${JSON.stringify(hits).slice(0, 900)}`);
  }
}
