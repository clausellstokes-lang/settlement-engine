// usage: node census.mjs <root> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2];
const shared = await import(join(root, 'tests/components/phoneFloorCensus.shared.mjs'));
const rc = await import(join(root, 'tests/helpers/routeClosure.js'));
const ROUTES = await rc.routeClosures(root, rc.FOLLOW_ALL);
const entry = join(root, 'src/App.jsx'), cut = join(root, 'src/AppViews.jsx');
const seen = new Set([entry]); const q = [entry];
while (q.length) { const f = q.shift(); for (const s of rc.moduleSpecifiers(readFileSync(f, 'utf8'), rc.FOLLOW_ALL)) { const d = rc.resolveRelative(f, s); if (!d || seen.has(d) || d === cut) continue; seen.add(d); q.push(d); } }
const rel = (f) => f.slice(root.length + 1);
const SHELL = [...seen].map(rel).filter((r) => r.startsWith('src/components/'));
const surfaces = [...ROUTES.map((r) => ({ key: r.path, files: r.files.filter((f) => f.startsWith('src/components/')) })), { key: '(shell)', files: SHELL }];
const files = [...new Set(surfaces.flatMap((s) => s.files))].sort();
const per = {};
for (const f of files) { const c = shared.censusOfSource(readFileSync(join(root, f), 'utf8'), f); per[f] = { chrome: c.chrome.length, prose: c.prose.length, bare: c.bare.length, ruled: c.ruled.length, suppressed: c.suppressed.length, bareLines: c.bare, mis: c.misclassified }; }
const tot = Object.values(per).reduce((a, p) => a + p.chrome + p.prose + p.bare + p.ruled, 0);
writeFileSync(process.argv[3], JSON.stringify({ total: tot, nfiles: files.length, per, surfaces: Object.fromEntries(surfaces.map((s) => [s.key, s.files])) }, null, 1));
console.log('total', tot, 'files', files.length);
