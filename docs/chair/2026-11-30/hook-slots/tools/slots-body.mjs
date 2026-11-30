
// ════════ HOOK-SLOTS DESIGN (2026-11-30): the body. Above this line: SAMENESS-MEASURE's analyze.mjs lines 1-166, verbatim
// (the class rules, the page's captions, the sentence cut, the mask). Below: measure 5 (verbatim S repeats in the same
// 1,000 windows, seed 20261130) re-run under each VARIANT of the slot transform, plus the census of every printed hook,
// voice and secret line by its pool. Usage: TREE=<checkout> node slots.mjs <label> <out.json> <pools.json> <births.jsonl...>
import { SPEC, EVENT_SPEC, SECRET_SPEC, fill } from './slotSpec.mjs';
const secretSpecOf = new Map(SECRET_SPEC.map((r) => [r.text, r]));
const ALLROWS = [...SPEC, ...EVENT_SPEC, ...SECRET_SPEC];
const POOLS = JSON.parse(readFileSync(FILES.shift(), 'utf8'));
const poolOfText = new Map();
for (const [k, v] of Object.entries(POOLS)) for (const x of v) if (x && !poolOfText.has(x)) poolOfText.set(x, k);
const specOf = new Map(SPEC.map((r) => [r.text, r]));

const towns = []; const bySeed = new Set(); let errors = 0;
for (const f of FILES) for (const s of readFileSync(f, 'utf8').split('\n')) {
  if (!s.trim()) continue; const r = JSON.parse(s);
  if (r.error) { errors++; continue; }
  if (bySeed.has(r.seed)) continue; bySeed.add(r.seed);
  towns.push(r);
}
towns.sort((a, b) => SIZES.indexOf(a.size) - SIZES.indexOf(b.size) || Number(a.seed.split('-').pop()) - Number(b.seed.split('-').pop()));
const N = towns.length;

// THE VARIANTS: which tiers the transform applies. REF-NAME is the cosmetic reference (not a design): the holder's own
// name for the opening "They"/"Their" of EVERY person hook, to show what a slot that makes no hook this town's would "win".
const VARIANTS = { base: new Set(), A: new Set(['A']), AB: new Set(['A', 'B']), hooksA: new Set(['A', 'NOSEC']), hooksAB: new Set(['A', 'B', 'NOSEC']), refName: new Set(['NAME']) };

const coverage = new Map(); // spec text -> { printed, holderFound, filled:{A,B} }
const cov = (k) => { let o = coverage.get(k); if (!o) { o = { printed: 0, holder: 0, filled: 0, townsPrinting: new Set(), townsFilled: new Set() }; coverage.set(k, o); } return o; };
const hookLineStats = { printed: 0, holderFound: 0, personPool: 0, eventPool: 0, otherSource: 0 };

/** the transform of one printed line in one town under one variant */
function transform(text, ctx, tiers, count) {
  const t = text.trim();
  if (t.startsWith('Secret: ')) {
    if (tiers.has('NOSEC')) return text;
    const body = t.slice(8).replace(/\.$/, '');
    const row = secretSpecOf.get(body);
    const holder = ctx.secretHolder.get(body);
    if (row && holder && tiers.has(row.tier)) {
      const out = fill(row, body, { ...ctx, npc: holder });
      if (count) { const c = cov(row.text); if (out) { c.filled++; c.townsFilled.add(ctx.seed); } }
      return out ? `Secret: ${out}${t.endsWith('.') ? '.' : ''}` : text;
    }
    return text;
  }
  const holder = ctx.hookHolder.get(t);
  if (holder) {
    if (tiers.has('NAME')) { const n = holder.name; return t.replace(/^They\b/, n).replace(/^Their\b/, `${n}'s`); }
    const row = specOf.get(t);
    if (row && tiers.has(row.tier)) {
      const out = fill(row, t, { ...ctx, npc: holder });
      if (count) { const c = cov(row.text); c.filled += out ? 1 : 0; if (out) c.townsFilled.add(ctx.seed); }
      return out || text;
    }
    return text;
  }
  if (tiers.has('A')) for (const row of EVENT_SPEC) {
    const body = row.text.slice(1);
    if (t.includes(body)) { const out = fill(row, t, ctx); if (count && out) { const c = cov(row.text); c.filled++; c.townsFilled.add(ctx.seed); } return out || text; }
  }
  return text;
}

/** one town's S printings (sentence -> { fams }) under a variant, plus its census rows */
function sOf(r, tiers, census, countCov) {
  const mask = maskerFor(r.facts || {});
  const byId = new Map(r.rec.npcs.map((n) => [n.id, n]));
  const hookHolder = new Map(); for (const n of r.rec.npcs) for (const h of n.hooks) if (h) hookHolder.set(h.trim(), n);
  const secretHolder = new Map(); for (const n of r.rec.npcs) if (n.secret) secretHolder.set(n.secret.trim().replace(/\.$/, ''), n);
  const ctx = { town: r.name, rec: r.rec, byId, hookHolder, secretHolder, seed: r.seed };
  const rawS = new Map(); rawS.moved = false;
  const seenLine = new Set();
  for (const [tab0, lines] of Object.entries(r.views)) {
    const tab = tab0.replace(/^web:/, '');
    for (const [text0, head, q, c] of lines) {
      const comps = c.split(' > ').map((x) => x.split('.')[0]).filter(Boolean).join('>');
      const tid = (q || '').split(' > ').pop();
      const first = !seenLine.has(text0.trim()); const text = transform(text0, ctx, tiers, countCov && first); if (text !== text0) rawS.moved = true;
      for (const sent of sentencesOf(text)) {
        const { tpl } = mask(sent);
        if (wordsOutsideSlots(tpl) < 3) continue;
        const { cls, fam } = classify(tab, comps, tid, sent);
        if (cls !== 'S') continue;
        let o = rawS.get(sent); if (!o) { o = { fams: new Set(), line: text0.trim() }; rawS.set(sent, o); } o.fams.add(fam);
      }
      if (first) seenLine.add(text0.trim());
      if (census && first) {
        const t = text0.trim();
        const fam0 = (() => { for (const s of sentencesOf(t)) { const { cls, fam } = classify(tab, comps, tid, s); if (cls === 'S') return fam; } return null; })();
        if (fam0 === 'hook' || fam0 === 'npc-voice' || fam0 === 'npc-secret') census(t, fam0, { ...ctx, head: `${tab} › ${head}` });
      }
    }
  }
  return rawS;
}

// ── the census: every printed hook / voice / secret LINE (the template), its pool, the towns printing it ──
const CENSUS = new Map(); // fam|line -> { fam, line, pool, towns:Set, sizes:{}, holders, slot }
const SIZE_N = Object.fromEntries(SIZES.map((s) => [s, towns.filter((t) => t.size === s).length]));
const stripPrefix = (s) => s.replace(/^(How they deal:?|Secret:)\s*/, '').trim();
function censusRow(line, fam, ctx) {
  const key = `${fam}|${line}`;
  let o = CENSUS.get(key);
  if (!o) {
    const bare = stripPrefix(line);
    let pool = poolOfText.get(bare) || poolOfText.get(bare.replace(/\.$/, ''));
    if (!pool && fam === 'hook') { for (const [k, v] of Object.entries(POOLS)) if (k.startsWith('event:') && v.some((x) => x && bare.includes(x.slice(1)))) { pool = k; break; } }
    o = { fam, line, heads: new Map(), pool: pool || (fam === 'hook' ? (ctx.hookHolder.has(line) ? 'person:unpooled' : 'place-source') : 'unpooled'), towns: new Set(), sizes: {} };
    CENSUS.set(key, o);
  }
  o.heads.set(ctx.head, (o.heads.get(ctx.head) || 0) + 1);
  if (!o.towns.has(ctx.seed)) { o.towns.add(ctx.seed); o.sizes[ctx.size] = (o.sizes[ctx.size] || 0) + 1; }
  if (fam === 'hook') {
    hookLineStats.printed++;
    if (ctx.hookHolder.has(line)) hookLineStats.holderFound++;
    if (/^(loyalty|title|sibling):/.test(o.pool)) hookLineStats.personPool++; else if (/^event:/.test(o.pool)) hookLineStats.eventPool++; else hookLineStats.otherSource++;
  }
  {
    const row = fam === 'hook' ? (specOf.get(line) || EVENT_SPEC.find((r) => line.includes(r.text.slice(1)))) : fam === 'npc-secret' ? secretSpecOf.get(stripPrefix(line).replace(/\.$/, '')) : null;
    if (row) { const c = cov(row.text); c.printed++; c.townsPrinting.add(ctx.seed); if (ctx.hookHolder.has(line) || ctx.secretHolder.has(stripPrefix(line).replace(/\.$/, ''))) c.holder++; }
  }
}

// THE WINDOWS: SAMENESS-MEASURE's draw, byte for byte (mulberry32(seed), 10 distinct towns, a one-size window redrawn)
function mulberry32(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rnd = mulberry32(SEED);
const windows = []; let rejected = 0;
while (windows.length < NWIN) {
  const pick = new Set(); while (pick.size < WSIZE) pick.add(Math.floor(rnd() * N));
  const w = [...pick];
  if (new Set(w.map((i) => towns[i].size)).size < 2) { rejected++; continue; }
  windows.push(w);
}

const result = { label: LABEL, towns: N, errors, sizes: SIZE_N, windows: NWIN, seed: SEED, rejectedOneSize: rejected, firstWindows: windows.slice(0, 3).map((w) => w.map((i) => towns[i].seed)), variants: {} };
const pct = (a, b) => +(100 * a / (b || 1)).toFixed(1);
for (const [vname, tiers] of Object.entries(VARIANTS)) {
  const S = towns.map((r) => sOf(r, tiers, vname === 'base' ? (line, fam, ctx) => censusRow(line, fam, { ...ctx, size: r.size }) : null, vname === 'AB'));
  let total = 0; const byFam = new Map(); const perWin = []; let hookTotal = 0;
  const repCount = new Map();
  for (const w of windows) {
    const c = new Map();
    for (const i of w) for (const [sent, o] of S[i]) { let x = c.get(sent); if (!x) { x = { k: 0, fams: o.fams, line: o.line }; c.set(sent, x); } x.k++; }
    let n = 0;
    for (const [sent, x] of c) if (x.k >= 2) { n++; for (const f of x.fams) byFam.set(f, (byFam.get(f) || 0) + 1); if (x.fams.has('hook')) hookTotal++; repCount.set(sent, (repCount.get(sent) || 0) + 1); }
    perWin.push(n); total += n;
  }
  perWin.sort((a, b) => a - b);
  const q = (p) => perWin[Math.min(perWin.length - 1, Math.floor(p * perWin.length))];
  result.variants[vname] = {
    meanRepeatsPerWindow: +(total / NWIN).toFixed(2), median: q(0.5), p10: q(0.1), p90: q(0.9), total,
    hookRepeatsPerWindow: +(hookTotal / NWIN).toFixed(2),
    townsWhosePageMoves: S.filter((x) => x.moved).length, townsWhosePageMovesShare: +(S.filter((x) => x.moved).length / N).toFixed(3),
    townsWhosePageMovesBySize: Object.fromEntries(SIZES.map((sz) => [sz, +(S.filter((x, i) => x.moved && towns[i].size === sz).length / (SIZE_N[sz] || 1)).toFixed(3)])),
    byFamilyPerWindow: Object.fromEntries([...byFam.entries()].sort((a, b) => b[1] - a[1]).map(([f, n]) => [f, +(n / NWIN).toFixed(2)])),
    top20: [...repCount.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 20).map(([sent, n]) => ({ sent, windows: n })),
    repCount,
  };
}
// per-template verbatim contribution (base): sum of window repeats of the template line's sentences
const base = result.variants.base;
const lineRep = new Map();
{
  const S0 = new Map(); // sentence -> line
  for (const r of towns) for (const [tab0, lines] of Object.entries(r.views)) for (const [t] of lines) for (const s of sentencesOf(t)) if (!S0.has(s)) S0.set(s, t.trim());
  for (const [sent, n] of base.repCount) { const l = S0.get(sent); if (l) lineRep.set(l, (lineRep.get(l) || 0) + n); }
}
for (const v of Object.values(result.variants)) delete v.repCount;
result.hookLineStats = hookLineStats;
result.census = [...CENSUS.values()].map((o) => ({
  fam: o.fam, pool: o.pool, line: o.line, head: [...o.heads.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null, townShare: +(o.towns.size / N).toFixed(4),
  bySize: Object.fromEntries(SIZES.map((s) => [s, +((o.sizes[s] || 0) / (SIZE_N[s] || 1)).toFixed(3)])),
  windowRepeats: lineRep.get(o.line) || 0,
  slot: (() => { const r = o.fam === 'hook' ? (specOf.get(o.line) || EVENT_SPEC.find((x) => o.line.includes(x.text.slice(1)))) : o.fam === 'npc-secret' ? secretSpecOf.get(stripPrefix(o.line).replace(/\.$/, '')) : null; return r ? `${r.tier}:${r.kind}` : null; })(),
})).sort((a, b) => b.windowRepeats - a.windowRepeats || b.townShare - a.townShare);
const rowOf = (text) => ALLROWS.find((r) => r.text === text);
result.coverage = ALLROWS.map((r) => [r.text, coverage.get(r.text) || { printed: 0, holder: 0, filled: 0, townsPrinting: new Set(), townsFilled: new Set() }]).map(([text, c]) => ({ text, pool: rowOf(text).pool, cond: rowOf(text).cond, tier: rowOf(text).tier, kind: rowOf(text).kind, printed: c.printed, towns: c.townsPrinting.size, holderFound: c.holder, filled: c.filled, townsFilled: c.townsFilled.size, fillShare: +([...c.townsPrinting].filter((x) => c.townsFilled.has(x)).length / (c.townsPrinting.size || 1)).toFixed(3) }));
writeFileSync(OUT, JSON.stringify(result, null, 1));
console.log(LABEL, 'towns', N, 'errors', errors, Object.fromEntries(Object.entries(result.variants).map(([k, v]) => [k, [v.meanRepeatsPerWindow, v.hookRepeatsPerWindow]])));
