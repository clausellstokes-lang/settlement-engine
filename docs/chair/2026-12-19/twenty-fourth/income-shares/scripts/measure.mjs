// INCOME SHARES 1, M-INC: THE MEASURE'S TABLES, from the corpus (corpus.mjs) and the prototype (reckoner.mjs).
// Run from the repository root:
//   node docs/chair/2026-12-19/twenty-fourth/income-shares/scripts/measure.mjs <corpus.jsonl> <tables.md> [settings.json]
// Writes the tables as text (never the rows). Prints to the terminal alone what goes BY MESSAGE (f, hidden powers).
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const R = await import(resolve(process.cwd(), 'docs/chair/2026-12-19/twenty-fourth/income-shares/scripts/reckoner.mjs'));
const { shareIncomeRows } = await import(resolve(process.cwd(), 'src/generators/economy/incomeLineSiblings.js'));
const { INCOME_LINE_HOUSES } = await import(resolve(process.cwd(), 'src/domain/townEdit/weightIncomeLines.js'));
const { liveInstitutions } = await import(resolve(process.cwd(), 'src/domain/institutions/institutionRoster.js'));
const { catalogIdForName } = await import(resolve(process.cwd(), 'src/data/institutionalCatalog.js'));
const { houseStateFactor } = await import(resolve(process.cwd(), 'src/domain/institutions/houseState.js'));
const { sizesFromTown } = await import(resolve(process.cwd(), 'src/domain/townEdit/weightSizes.js'));

const [, , corpusPath, outPath, settingsPath] = process.argv;
const given = settingsPath ? JSON.parse(readFileSync(settingsPath, 'utf8')) : {};
const S = { ...R.INCOME_SHARE_SETTINGS, ...given };
const towns = readFileSync(corpusPath, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const base = towns.filter((t) => !t.forced);
const L = [];
const q = (a) => { if (!a.length) return ['', '', '']; const s = [...a].sort((x, y) => x - y); return [s[0], s[Math.floor(s.length / 2)], s[s.length - 1]]; };
const r1 = (x) => (typeof x === 'number' ? Math.round(x * 100) / 100 : x);
const table = (head, rows) => { L.push(`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`); for (const r of rows) L.push(`| ${r.map(r1).join(' | ')} |`); L.push(''); };
const lawfulOf = (rows) => rows.filter((r) => !r.isCriminal);
const chief = (rows) => rows.slice().sort((a, b) => b.percentage - a.percentage)[0]?.source ?? null;

// run the prototype once per town
const runs = towns.map((t) => { const a = R.rowsAfter(t, given); return { t, before: t.economicState.incomeSources, after: a.rows, rr: a.r }; });
const baseRuns = runs.filter((x) => !x.t.forced);

L.push('# M-INC tables (INCOME SHARES 1)', '', `Corpus: ${base.length} towns by the seeds c24-<size>-<n> (${SIZES.map((z) => `${z} ${base.filter((t) => t.tier === z).length}`).join(', ')}), and ${towns.length - base.length} same-seed towns with a crisis or an isolated route forced. Settings: the prototype's table${settingsPath ? ' with ' + JSON.stringify(given) : ''}.`, '');

// (b) the lines and how often each is written, by size
const allSources = [...new Set(base.flatMap((t) => t.economicState.incomeSources.map((r) => r.source)))].sort();
L.push('## (b) Every line written on the corpus, towns per size that carry it');
table(['Line', 'Kind', ...SIZES], allSources.map((src) => [src, INCOME_LINE_HOUSES[src] ? 'houses' : R.GOODS_LINE_CHAINS[src] ? 'goods (chain)' : R.TRADE_LINES.includes(src) ? 'trade, no house' : base.some((t) => t.economicState.incomeSources.some((r) => r.source === src && r.isCriminal)) ? 'criminal (held)' : base.some((t) => t.economicState.incomeSources.some((r) => r.source === src && r.institution)) ? "an institution's own" : 'no house (R6)', ...SIZES.map((z) => base.filter((t) => t.tier === z && t.economicState.incomeSources.some((r) => r.source === src)).length)]));

// (c) the pool
L.push('## (c) The pool: live houses that make a line (least, middle, most), their sizes against the town, how far they work, and the pool under the curve');
const poolRows = [];
for (const src of Object.keys(INCOME_LINE_HOUSES)) for (const z of SIZES) {
  const ts = base.filter((t) => t.tier === z && t.economicState.incomeSources.some((r) => r.source === src));
  if (!ts.length) continue;
  const counts = []; const pools = []; let below = 0, fits = 0, above = 0, half = 0, none = 0, all = 0, noHouse = 0;
  for (const t of ts) {
    const hs = liveInstitutions(t).filter((i) => INCOME_LINE_HOUSES[src].includes(String(catalogIdForName(i.name) || i.catalogId || '')));
    counts.push(hs.length); if (!hs.length) noHouse += 1;
    let x = 0;
    for (const h of hs) { const sz = sizesFromTown(h.name, z); all += 1; if (sz?.above) above += 1; else if (sz?.below) below += 1; else fits += 1; const w = houseStateFactor(h, t); if (w === 0) none += 1; else if (w < 1) half += 1; x += R.sizeCount(h.name, z, S) * (R.TRADE_LINES.includes(src) ? 1 : w); }
    if (hs.length) pools.push(R.poolCurve(x, S));
  }
  const [a, b, c] = q(counts); const [, pm] = q(pools);
  poolRows.push([src, z, ts.length, `${a}/${b}/${c}`, `${below}/${fits}/${above}`, `${all - half - none}/${half}/${none}`, noHouse, pm]);
}
table(['Line', 'Size', 'Towns', 'Houses least/middle/most', 'Houses below/fit/above', 'Working full/half/none', 'Towns with no matching house', 'Middle pool'], poolRows);

// (d) the chain
L.push('## (d) The chain: goods lines by step, by size (raw / worked / whole / whole and sold; of them filled by import; no chain on the record)');
const chainRows = [];
for (const src of Object.keys(R.GOODS_LINE_CHAINS)) for (const z of SIZES) {
  const ts = base.filter((t) => t.tier === z && t.economicState.incomeSources.some((r) => r.source === src));
  if (!ts.length) continue;
  const c = { raw: 0, worked: 0, whole: 0, sold: 0, imported: 0, 'no-chain': 0 };
  for (const t of ts) { const g = R.chainGrade(src, t); c[g.grade] = (c[g.grade] || 0) + 1; if (g.imported) c.imported += 1; }
  chainRows.push([src, z, ts.length, c.raw, c.worked, c.whole, c.sold, c.imported, c['no-chain']]);
}
table(['Line', 'Size', 'Towns', 'Raw', 'Worked', 'Whole', 'Whole, sold', 'Import link', 'No chain'], chainRows);

// (e) trade: what passes
L.push('## (e) Trade: what a record holds of what passes, by size (least/middle/most), and the factor it gives');
table(['Size', 'Exports', 'Imports', 'Transit', 'Passing', 'Trade factor'], SIZES.map((z) => {
  const ts = base.filter((t) => t.tier === z); const n = (k) => ts.map((t) => (t.economicState[k] || []).length);
  return [z, q(n('primaryExports')).join('/'), q(n('primaryImports')).join('/'), q(n('transit')).join('/'), q(ts.map((t) => R.passingOf(t, S))).join('/'), q(runs.filter((x) => !x.t.forced && x.t.tier === z).map((x) => r1(x.rr.tradeFactor))).join('/')];
}));

// (f) the power lean (counts only; the hidden powers go by message)
L.push('## (f) The power lean: for each line with houses, the standing of the power its houses back (towns)');
const leanRows = new Map(); let hiddenLean = 0, hiddenTowns = 0;
for (const x of baseRuns) {
  if (x.t.powerStructure.factions.some((f) => f.hidden === true)) hiddenTowns += 1;
  for (const o of x.rr.lines) {
    if (!o.f || o.f.own) continue;
    if (o.f.leanPower === '(not open)') hiddenLean += 1;
    const k = o.source; const e = leanRows.get(k) || { kind: new Map(), seat: 0, first: 0, suppressed: 0, none: 0 };
    if (o.f.leanKind) e.kind.set(o.f.leanKind, (e.kind.get(o.f.leanKind) || 0) + 1);
    e[o.f.standing || 'none'] += 1; leanRows.set(k, e);
  }
}
table(['Line', 'Kind backed (towns)', 'Holds the seat', 'First without it', 'Suppressed', 'No lean'], [...leanRows.entries()].filter(([, e]) => e.kind.size).sort().map(([k, e]) => [k, [...e.kind.entries()].map(([a, b]) => `${a} ${b}`).join(', '), e.seat, e.first, e.suppressed, e.none]));
const marks = {};
for (const t of base) for (const f of t.powerStructure.factions) for (const key of ['captureState', 'legitimacyCrisis', 'modifier']) if (f[key] != null) { const v = `${key}=${String(typeof f[key] === 'object' ? JSON.stringify(f[key]) : f[key]).slice(0, 40)}`; marks[v] = (marks[v] || 0) + 1; }
L.push('Marks a power row holds that might say it is put down (field=value: rows over the corpus):', '', Object.entries(marks).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `- ${k}: ${v}`).join('\n'), '');
let leanMax = 0;
for (const x of baseRuns) { const z = R.rowsAfter(x.t, { ...given, leanSeat: 0, leanFirst: 0, leanSuppressed: 0 }).rows; for (const r of x.after) { const o = z.find((y) => y.source === r.source); if (o) leanMax = Math.max(leanMax, Math.abs(o.percentage - r.percentage)); } }
let leanPre = 0;
for (const x of baseRuns) { const z = R.reckonIncome(x.t, { ...given, leanSeat: 0, leanFirst: 0, leanSuppressed: 0 }); const zt = z.lines.reduce((a, o) => a + o.w, 0) || 1; const at = x.rr.lines.reduce((a, o) => a + o.w, 0) || 1;
  for (const o of x.rr.lines) { const p = z.lines.find((y) => y.source === o.source); if (p) leanPre = Math.max(leanPre, Math.abs(o.w / at - p.w / zt) * (100 - x.rr.held)); } }
L.push(`The lean's largest move of one line's share over the corpus, before the sharer: ${r1(leanPre)} points; as printed, after the sharer's own rounding (its remainder to the largest lawful row, unchanged): ${leanMax} points (bound ${S.leanBound}).`, '');

// (g) what moves
L.push('## (g) What moves: each line\'s share today and under the prototype, by size (least/middle/most; the middle town\'s change)');
const gRows = [];
for (const src of allSources) for (const z of SIZES) {
  const xs = baseRuns.filter((x) => x.t.tier === z && x.before.some((r) => r.source === src));
  if (xs.length < 5) continue;
  const b = xs.map((x) => x.before.find((r) => r.source === src).percentage);
  const a = xs.map((x) => x.after.find((r) => r.source === src)?.percentage ?? 0);
  const d = xs.map((_, i) => a[i] - b[i]);
  gRows.push([src, z, xs.length, q(b).join('/'), q(a).join('/'), q(d)[1]]);
}
table(['Line', 'Size', 'Towns', 'Today', 'Prototype', 'Middle change'], gRows);
const summary = (xs) => {
  let chiefMoved = 0, gain = 0, lose = 0, crimEqual = 0, sum100 = 0, tithesTop = 0, lead20 = 0, half = 0;
  for (const x of xs) {
    if (chief(x.before) !== chief(x.after)) chiefMoved += 1;
    const sb = new Set(x.before.map((r) => r.source)); const sa = new Set(x.after.map((r) => r.source));
    if ([...sa].some((s) => !sb.has(s))) gain += 1; if ([...sb].some((s) => !sa.has(s))) lose += 1;
    const cb = x.before.find((r) => r.isCriminal)?.percentage; const ca = x.after.find((r) => r.isCriminal)?.percentage;
    if (cb === ca) crimEqual += 1; if (x.after.reduce((s, r) => s + r.percentage, 0) === 100) sum100 += 1;
    if ((chief(x.before) === 'Church Tithes & Rents') !== (chief(x.after) === 'Church Tithes & Rents')) tithesTop += 1;
    if (x.before.some((r) => r.percentage >= 20) !== x.after.some((r) => r.percentage >= 20)) lead20 += 1;
    if (x.before.some((r) => r.percentage >= 50) !== x.after.some((r) => r.percentage >= 50)) half += 1;
  }
  return [xs.length, chiefMoved, gain, lose, crimEqual, sum100, tithesTop, lead20, half];
};
L.push('Per size: towns; the largest line changes; a line gained; a line lost; the criminal share equal; the rows make 100; the tithes-and-rents line\'s first place flips (its sentence, reader 1); a line at 20 or more appears or goes (the complexity label, reader 2); a line at half or more appears or goes (reader 2).', '');
table(['Size', 'Towns', 'Largest changes', 'Gains', 'Loses', 'Criminal equal', 'Make 100', 'Tithes first flips', '20+ flips', '50+ flips'], SIZES.map((z) => [z, ...summary(baseRuns.filter((x) => x.t.tier === z))]));
L.push('The same-seed pairs: each forced town against its base town (the share of each trade line, middle, before and after), and the summary.', '');
const pairRows = [];
for (const k of ['siege', 'plague', 'occupied', 'isolated']) {
  const xs = runs.filter((x) => x.t.forced === k);
  const trade = (rows) => rows.filter((r) => R.TRADE_LINES.includes(r.source)).reduce((s, r) => s + r.percentage, 0);
  const tb = xs.map((x) => trade(x.before)); const ta = xs.map((x) => trade(x.after));
  const bb = xs.map((x) => { const b0 = baseRuns.find((y) => y.t.seed === x.t.seed); return b0 ? trade(b0.before) : 0; });
  pairRows.push([k, ...summary(xs).slice(0, 4), q(bb)[1], q(tb)[1], q(ta)[1]]);
}
table(['Forced', 'Towns', 'Largest changes', 'Gains', 'Loses', 'Trade lines, base town today (middle)', 'Forced town today', 'Forced town, prototype'], pairRows);

// (h) the rule of weight's income part today: stored shares against the shares of the stored weights
let hMoved = 0, hMax = 0; const hBy = {};
for (const t of base) {
  const rows = t.economicState.incomeSources; if (rows.some((r) => r.institution)) { hMoved += 1; hBy.own = (hBy.own || 0) + 1; continue; }
  const crim = rows.find((r) => r.isCriminal);
  const copy = rows.map((r) => ({ source: r.source, weight: r.isCriminal ? 0 : Number(r.weight) || 0, percentage: 0, isCriminal: !!r.isCriminal }));
  shareIncomeRows(copy, crim ? crim.percentage : 0);
  let m = 0; for (const r of rows) m = Math.max(m, Math.abs(r.percentage - copy.find((c) => c.source === r.source).percentage));
  if (m > 1) { hMoved += 1; hMax = Math.max(hMax, m); hBy[t.tier] = (hBy[t.tier] || 0) + 1; }
}
L.push('## (h) The rule of weight\'s income part today', '', `Towns where the stored shares stand more than one point from the shares of the stored weights (the rule of weight moved a line), or carry a line of an institution's own: ${hMoved} of ${base.length} (${JSON.stringify(hBy)}); the largest move: ${hMax} points.`, '');
writeFileSync(outPath, L.join('\n') + '\n');
console.log(`written ${outPath}; BY MESSAGE ONLY: towns with a hidden power ${hiddenTowns}; lines whose backed power is not open (no lean) ${hiddenLean}`);
