// sab5-steppe.mjs (SOUTH ASIAN BUILD 5; a measure): in the Steppe-inspired rendered births, every printed line holding a
// ruler's, a lord's or a war-leader's word, by word, tier and view; then the distinct lines (digits masked).
//   node sab5-steppe.mjs <renderDir> [--lines=N] [--word=W]
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const WORDS = ['Great Khatun', 'Khagan', 'Khan', 'Khatun', 'Noyan', 'Begim', 'Beg', 'Biy', 'Darughachi', 'King', 'Queen', 'Sovereign', 'Lord', 'Lady', 'War-Leader', 'Warlord', 'Chieftain', 'Emperor', 'Empress', 'monarch', 'war-leader'];
const re = new RegExp(`\\b(${WORDS.join('|')})\\b`, 'g');
const [dir, ...flags] = process.argv.slice(2);
const N = Number((flags.find((f) => f.startsWith('--lines=')) || '--lines=8').split('=')[1]);
const only = (flags.find((f) => f.startsWith('--word=')) || '').split('=')[1];
const rows = readdirSync(join(dir, 'rows')).filter((f) => f.includes('steppe')).map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8')));
const by = new Map();
for (const t of rows) for (const [view, lines] of Object.entries(t.views || {})) for (const line of lines || []) {
  if (typeof line !== 'string') continue;
  const ws = new Set([...line.matchAll(re)].map((m) => m[1]));
  for (const w of ws) {
    const e = by.get(w) || { towns: new Set(), tiers: {}, views: {}, lines: 0, distinct: new Map() }; by.set(w, e);
    e.towns.add(t.seed); e.lines += 1; e.tiers[t.tier] = (e.tiers[t.tier] || 0) + 1;
    const vk = view.split('/')[0] + '/' + (view.split('/')[1] || ''); e.views[vk] = (e.views[vk] || 0) + 1;
    const k = line.replace(/\d+/g, '#').slice(0, 220); const d = e.distinct.get(k) || { n: 0, towns: new Set(), tiers: new Set() }; d.n += 1; d.towns.add(t.seed); d.tiers.add(t.tier); e.distinct.set(k, d);
  }
}
console.log(`steppe births: ${rows.length}`);
for (const [w, e] of [...by].sort((a, b) => b[1].lines - a[1].lines)) {
  if (only && w !== only) continue;
  console.log(`\n== ${w}: ${e.towns.size} towns, ${e.lines} lines; tiers ${JSON.stringify(e.tiers)}`);
  console.log('   views: ' + Object.entries(e.views).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([v, n]) => `${v} ${n}`).join('; '));
  for (const [k, d] of [...e.distinct].sort((a, b) => b[1].towns.size - a[1].towns.size).slice(0, N)) console.log(`   [${d.towns.size}t ${[...d.tiers].join(',')}] ${k}`);
}
