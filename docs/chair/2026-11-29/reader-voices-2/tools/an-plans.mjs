// node an-plans.mjs <corpus C|V> [detailOut.json]
// Reads out/plans-<corpus>.*.jsonl (the probe's lines) and prints: the per-commit totals of MY measures, and what each
// commit moves against the one before it (towns, quotes: speaks / speaker / line / words).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const [CORPUS, DETAIL] = process.argv.slice(2);
const dir = '/home/user/rv2/out';
const PREFIX = process.env.RV2_PREFIX || 'plans';
const files = readdirSync(dir).filter((f) => new RegExp(`^${PREFIX}-${CORPUS}\\.\\d+\\.jsonl$`).test(f));
const rows = files.flatMap((f) => readFileSync(`${dir}/${f}`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)));
const errors = rows.filter((r) => r.error);
const ok = rows.filter((r) => !r.error);
console.log(`${CORPUS}: ${rows.length} towns, errors ${errors.length}, record written into by a plan ${ok.filter((r) => r.mutated).length}, JSON round trip plans the same ${ok.filter((r) => r.roundTripSame).length}, through normalizeSettlement the same ${ok.filter((r) => r.normSame).length}`);
for (const e of errors.slice(0, 5)) console.log('ERR', e.seed, e.error.slice(0, 300));
const names = Object.keys(ok[0].per);
// rebuild every plan
for (const r of ok) { let prev = null; for (const n of names) { if (r.per[n].same) r.per[n].plan = prev; prev = r.per[n].plan; } }
const keys = ['quotes', 'noLine', 'noSpeaker', 'floor', 'capped', 'liar', 'later', 'laterUnspentAll', 'laterUnspentAtDraw', 'laterUnspentCouldAll', 'laterUnspentCouldAtDraw', 'tabsRepeat', 'tabsWithQuotes'];
console.log(['commit', ...keys].join('\t'));
for (const n of names) console.log([n, ...keys.map((k) => ok.reduce((a, r) => a + r.per[n].m[k], 0))].join('\t'));
const diff = (a, b) => {
  const qa = new Map(a.quotes.map((q) => [q.k, q])); const qb = new Map(b.quotes.map((q) => [q.k, q]));
  const out = { appeared: [], gone: [], speaker: [], line: [], words: [], liar: 0, speakersMoved: 0, outcomes: 0 };
  for (const [k, q] of qb) {
    const p = qa.get(k);
    if (!p) { out.appeared.push(k); continue; }
    if (p.sp !== q.sp) out.speaker.push(k);
    else if (p.line !== q.line) out.line.push(k);
    else if (p.text !== q.text || p.name !== q.name || p.role !== q.role || p.temper !== q.temper || p.liar !== q.liar) out.words.push(k);
    if ((p.liar !== null || q.liar !== null) && JSON.stringify(p) !== JSON.stringify(q)) out.liar += 1;
  }
  for (const k of qa.keys()) if (!qb.has(k)) out.gone.push(k);
  const ks = new Set([...Object.keys(a.speakers), ...Object.keys(b.speakers)]);
  for (const k of ks) if (a.speakers[k] !== b.speakers[k]) out.speakersMoved += 1;
  const os = new Set([...Object.keys(a.outcome), ...Object.keys(b.outcome)]);
  for (const k of os) if (a.outcome[k] !== b.outcome[k]) out.outcomes += 1;
  out.quotesMoved = out.appeared.length + out.gone.length + out.speaker.length + out.line.length + out.words.length;
  return out;
};
const detail = {};
const pairs = names.slice(1).map((n, i) => [names[i], n]);
pairs.push([names[0], names[names.length - 1]]);
// B = e4f0024b9 (the source before V-8 (7)) to the tip, as the builder's table reads it
if (names.includes('e4f0024b9')) pairs.push(['e4f0024b9', names[names.length - 1]]);
console.log(['from', 'to', 'towns', 'quotesMoved', 'appeared', 'gone', 'speaker', 'line', 'words', 'liarQuotes', 'speakersMoved(cards)', 'outcomes'].join('\t'));
for (const [a, b] of pairs) {
  const t = { towns: 0, quotesMoved: 0, appeared: 0, gone: 0, speaker: 0, line: 0, words: 0, liar: 0, speakersMoved: 0, outcomes: 0 };
  const list = [];
  for (const r of ok) {
    const d = diff(r.per[a].plan, r.per[b].plan);
    if (d.quotesMoved || d.speakersMoved || d.outcomes) { t.towns += d.quotesMoved ? 1 : 0; list.push({ seed: r.seed, ...d }); }
    t.quotesMoved += d.quotesMoved; t.appeared += d.appeared.length; t.gone += d.gone.length; t.speaker += d.speaker.length; t.line += d.line.length; t.words += d.words.length; t.liar += d.liar; t.speakersMoved += d.speakersMoved; t.outcomes += d.outcomes;
  }
  detail[`${a}..${b}`] = list;
  console.log([a, b, t.towns, t.quotesMoved, t.appeared, t.gone, t.speaker, t.line, t.words, t.liar, t.speakersMoved, t.outcomes].join('\t'));
}
if (DETAIL) writeFileSync(DETAIL, JSON.stringify(detail));
