// DOORS CHECK 2 — crosses the fetch log with the build's module list (measure.json) and checks
// the Account page's static closure for the gallery's reading module (guarantee 3, T-4 (a)).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const [measureP, fetchP, DIST] = process.argv.slice(2);
const M = JSON.parse(readFileSync(measureP, 'utf8')), F = JSON.parse(readFileSync(fetchP, 'utf8'));
const holder = Object.fromEntries(M.holders.map((h) => [h.file, h]));
const fmt = (fs) => { const hs = fs.filter((f) => holder[f]); const b = hs.reduce((a, h) => a + Object.values(holder[h].byFeature).reduce((x, y) => x + y, 0), 0); const raw = hs.reduce((a, h) => a + holder[h].raw, 0), gz = hs.reduce((a, h) => a + holder[h].gzip, 0), br = hs.reduce((a, h) => a + holder[h].brotli, 0); return `${hs.length} holder chunks (${raw} raw / ${gz} gzip / ${br} br; closed code in them ${b} B)${hs.length ? ': ' + hs.map((h) => h.replace('assets/', '').replace(/-[\w-]{8}\.js$/, '')).join(', ') : ''}`; };
for (const r of F) console.log(`${r.page} — at rest: ${fmt(r.rest)}${r.click.length ? ' | on the click: ' + fmt(r.click) : ''}`);
// sources per chunk, from the maps
const srcOf = {}; for (const f of readdirSync(join(DIST, 'assets')).filter((x) => x.endsWith('.js.map'))) srcOf['assets/' + f.slice(0, -4)] = JSON.parse(readFileSync(join(DIST, 'assets', f), 'utf8')).sources.map((s) => { const i = s.indexOf('/src/'); return i >= 0 ? s.slice(i + 1) : s; });
const acctChunk = Object.keys(srcOf).find((c) => srcOf[c].includes('src/components/AccountPage.jsx'));
const staticImports = (c) => { const code = readFileSync(join(DIST, c), 'utf8'); return [...code.matchAll(/(?:^|[;}\s])import\s*(?:[\w*{}\s,$]+from\s*)?["']\.\/([^"']+\.js)["']/g)].map((m) => 'assets/' + m[1]); };
const seen = new Set(); const stack = [acctChunk];
while (stack.length) { const c = stack.pop(); if (!c || seen.has(c)) continue; seen.add(c); for (const d of staticImports(c)) stack.push(d); }
const galleryIn = [...seen].filter((c) => (srcOf[c] || []).includes('src/lib/gallery.js'));
const acct = F.find((r) => r.page === 'Account');
const fetchedGallery = acct.rest.filter((c) => (srcOf[c] || []).includes('src/lib/gallery.js'));
console.log(`Account page's chunk ${acctChunk}: static closure ${seen.size} chunks; holding src/lib/gallery.js: ${galleryIn.length ? galleryIn.join(',') : 'none'}; fetched on opening /account and holding it: ${fetchedGallery.length ? fetchedGallery.join(',') : 'none'}`);
const gal = Object.keys(srcOf).filter((c) => srcOf[c].includes('src/lib/gallery.js')); console.log(`chunks holding src/lib/gallery.js in the build: ${gal.join(', ')}`);
