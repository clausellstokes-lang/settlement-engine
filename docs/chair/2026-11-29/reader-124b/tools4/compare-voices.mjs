// READER 124b 2: node compare-voices.mjs <VOICES-A.jsonl> <VOICES-B.jsonl>: the same births and names under two trees (A: the line
// alone; B: 124b's tip). Per arm: the towns whose plan moves under A only, under B only, under both; and, town by town, the number
// of cards that move (power cards paired by roster position, as analyze-voices.mjs).
import { readFileSync } from 'node:fs';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const slug = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
function moved(olds, news, born, renamed) {
  const pairs = []; olds.forEach((o, i) => { if (o) pairs.push([o, i]); if (news[i]) pairs.push([news[i], i]); }); pairs.sort((a, b) => b[0].length - a[0].length);
  const canon = (t) => { let s = String(t); for (const [n, i] of pairs) { const bare = n.replace(/^the\s+/i, ''); s = s.replace(new RegExp(`(?:[Tt]he\\s+)?${esc(bare)}`, 'g'), `§P${i}`); } return s; };
  const posOf = (id, list) => { const i = list.findIndex((n) => n && (`faction.${slug(n)}` === id || n === id)); return i >= 0 ? `power@${i}` : `power:${id}`; };
  const keyed = (cards, list) => new Map(cards.map((c) => [c[0] === 'power' ? posOf(c[1], list) : `${c[0]}:${c[1]}`, c]));
  const B = keyed(born, olds); const R = keyed(renamed, news); const out = [];
  for (const k of new Set([...B.keys(), ...R.keys()])) { const b = B.get(k); const r = R.get(k); if (!b || !r || canon(b[2]) !== canon(r[2]) || b[3] !== r[3] || b[4] !== r[4]) out.push(k); }
  return out;
}
const load = (f) => { const m = new Map(); for (const l of readFileSync(f, 'utf8').split('\n')) { if (!l) continue; const j = JSON.parse(l); if (!j.error) m.set(j.seed, j); } return m; };
const [FA, FB] = process.argv.slice(2); const A = load(FA); const B = load(FB);
for (const arm of ['main', 'coup']) {
  let n = 0; let both = 0; const onlyA = []; const onlyB = []; let cardsA = 0; let cardsB = 0; let bMore = 0; let aMore = 0; let bornDiffer = 0;
  for (const [seed, a] of A) { const b = B.get(seed); if (!b) continue; const xa = arm === 'main' ? a : a.coup; const xb = arm === 'main' ? b : b.coup; if (!xa || !xb) continue; n += 1;
    if (JSON.stringify(xa.born) !== JSON.stringify(xb.born)) bornDiffer += 1;
    const ma = moved(xa.olds, xa.news, xa.born, xa.renamed); const mb = moved(xb.olds, xb.news, xb.born, xb.renamed); cardsA += ma.length; cardsB += mb.length;
    if (ma.length && mb.length) both += 1; else if (ma.length) onlyA.push(seed); else if (mb.length) onlyB.push(seed);
    if (mb.length > ma.length) bMore += 1; if (ma.length > mb.length) aMore += 1; }
  console.log(`${arm}: towns ${n}; the BORN plan differs between the two trees on ${bornDiffer}; the plan moves under both ${both}, under A only ${onlyA.length} (${onlyA.slice(0, 12).join(' ')}), under B only ${onlyB.length} (${onlyB.slice(0, 12).join(' ')}); cards that move: A ${cardsA}, B ${cardsB}; towns where B moves more cards than A ${bMore}, fewer ${aMore}`);
}
