// FIGURES item 1: base against tip, every (seed, state, tab). Moved lines classed by tab; a moved line is "figure-only" when a
// removed line and an added line on the same page agree once every number, every standing word and the three printed-figure
// strings are masked. Anything else is listed in full.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const dir = process.argv[2];
const load = (tree) => {
  const m = new Map();
  for (const f of readdirSync(dir).filter((f) => f.startsWith(`${tree}-shard-`))) {
    for (const l of gunzipSync(readFileSync(`${dir}/${f}`)).toString('utf8').split('\n')) { if (!l) continue; const o = JSON.parse(l); m.set(`${o.seed}|${o.state}|${o.tab}`, o); }
  }
  return m;
};
const base = load('base'), tip = load('tip');
const WORDS = /\b(dominant|strong|significant|minor|suppressed)\b/gi;
const mask = (s) => s
  .replace('Income Sources: shares of the income listed', 'Income Sources')
  .replace(': shares among the powers listed', '')
  .replace('% of the income listed', '% of income')
  .replace(WORDS, 'W').replace(/\d+(\.\d+)?/g, 'N');
const bag = (xs) => { const m = new Map(); for (const x of xs) m.set(x, (m.get(x) || 0) + 1); return m; };
const minus = (a, b) => { const out = []; for (const [x, n] of a) { const d = n - (b.get(x) || 0); for (let k = 0; k < d; k++) out.push(x); } return out; };
const stats = { pages: 0, pagesMoved: 0, birthsDiffer: new Set(), missing: [], byTab: {}, other: [] };
const tabRow = (tab) => (stats.byTab[tab] ??= { pagesMoved: 0, added: 0, removed: 0, figureOnly: 0, other: 0, towns: new Set(), states: {} });
for (const [key, b] of base) {
  const t = tip.get(key);
  if (!t) { stats.missing.push(key); continue; }
  stats.pages++;
  if (b.birth !== t.birth) stats.birthsDiffer.add(b.seed);
  if (b.h === t.h) continue;
  const added = minus(bag(t.entries), bag(b.entries));
  const removed = minus(bag(b.entries), bag(t.entries));
  if (!added.length && !removed.length) continue; // order only
  stats.pagesMoved++;
  const r = tabRow(b.tab); r.pagesMoved++; r.added += added.length; r.removed += removed.length; r.towns.add(b.seed); r.states[b.state] = (r.states[b.state] || 0) + 1;
  const am = bag(added.map(mask)), rm = bag(removed.map(mask));
  const pairs = new Map(); for (const [k, n] of rm) pairs.set(k, Math.min(n, am.get(k) || 0));
  const take = (xs) => { const left = new Map(pairs); return xs.filter((x) => { const k = mask(x); const n = left.get(k) || 0; if (n > 0) { left.set(k, n - 1); return false; } return true; }); };
  const restR = take(removed), restA = take(added);
  r.figureOnly += removed.length - restR.length; r.other += restR.length + restA.length;
  for (const x of restR) stats.other.push(`${b.tab}\t${b.state}\t${b.seed}\t-\t${x}`);
  for (const x of restA) stats.other.push(`${b.tab}\t${b.state}\t${b.seed}\t+\t${x}`);
}
for (const key of tip.keys()) if (!base.has(key)) stats.missing.push(`tip-only ${key}`);
console.log(`pages compared ${stats.pages}; pages with a moved line ${stats.pagesMoved}; births differing ${stats.birthsDiffer.size}; missing ${stats.missing.length}`);
console.log('tab\tpagesMoved\ttowns\tunstamped\tstamped\tremoved\tadded\tfigureOnlyPairs\tother');
for (const [tab, r] of Object.entries(stats.byTab).sort()) console.log(`${tab}\t${r.pagesMoved}\t${r.towns.size}\t${r.states.unstamped || 0}\t${r.states.stamped || 0}\t${r.removed}\t${r.added}\t${r.figureOnly}\t${r.other}`);
console.log(`OTHER LINES ${stats.other.length}`);
if (process.argv[3]) { const { writeFileSync } = await import('node:fs'); writeFileSync(process.argv[3], stats.other.join('\n') + '\n'); }
