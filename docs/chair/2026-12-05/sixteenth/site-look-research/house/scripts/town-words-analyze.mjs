// town-words-analyze.mjs (2026-12-06): reads the rendered dossiers that town-words-run.mjs wrote and computes the
// tables of TOWN-WORDS.md. Writes nothing inside the product checkout.
//   node /home/user/wt/site-look/house/scripts/town-words-analyze.mjs
// In:  /tmp/claude-0/s/272501939186/scratchpad/townwords/rows/<seed>.json
// Out: /home/user/wt/site-look/house/town-words.tsv (the rows), and
//      /tmp/claude-0/s/272501939186/scratchpad/townwords/analysis.json (every table, for the report).
// Source lookup: rg -F over /home/user/wt/third-join/src (read only), the longest plain-word run of a sentence.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const SCR = '/tmp/claude-0/s/272501939186/scratchpad/townwords';
const SRC = '/home/user/wt/third-join/src';
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const WORD = /[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu;
const wc = (t) => (t.match(WORD) || []).length;
const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : 0);
/** Sentences of a line: pieces split after . ! ? (and a closing quote), five words or more. */
const sentencesOf = (line) => line.split(/(?<=[.!?]["”’)]?)\s+/).map((x) => x.trim()).filter((x) => wc(x) >= 5);

const files = readdirSync(SCR + '/rows').filter((f) => f.endsWith('.json'));
const towns = files.map((f) => JSON.parse(readFileSync(SCR + '/rows/' + f, 'utf8')))
  .sort((a, b) => SIZES.indexOf(a.size) - SIZES.indexOf(b.size) || Number(a.seed.split('-').pop()) - Number(b.seed.split('-').pop()));
const TABS = []; for (const t of towns) for (const k of Object.keys(t.views)) if (!TABS.includes(k)) TABS.push(k);

// ---- per town, per tab ----
const sentTowns = new Map(); // sentence -> Set(seed)
const sentAll = new Map();   // sentence -> { copies, words, tabs:Set }
const T = [];                 // per town record
const ariaHidden = { lines: 0, words: 0 };
for (const town of towns) {
  const rec = { seed: town.seed, size: town.size, name: town.name, population: town.population, tabs: {}, notes: town.notes, hidden: town.hidden, frameWords: 0 };
  rec.frameWords = (town.frame || []).reduce((a, l) => a + wc(l.t), 0);
  const occ = new Map(); // sentence -> Map(tab -> count)
  const occ0 = new Map(); // the same, lines read with every fold open at once (p 0) only
  for (const tab of TABS) {
    const lines = town.views[tab];
    if (!lines) { rec.tabs[tab] = null; continue; }
    let words = 0; const sents = []; const secs = {};
    for (const l of lines) {
      const w = wc(l.t); words += w; secs[l.sec || ''] = (secs[l.sec || ''] || 0) + w;
      if (l.ah) { ariaHidden.lines++; ariaHidden.words += w; }
      for (const s of sentencesOf(l.t)) {
        sents.push(s);
        if (!l.p) occ0.set(s, (occ0.get(s) || 0) + 1);
        const m = occ.get(s) || new Map(); m.set(tab, (m.get(tab) || 0) + 1); occ.set(s, m);
        (sentTowns.get(s) || sentTowns.set(s, new Set()).get(s)).add(town.seed);
        const a = sentAll.get(s) || { copies: 0, words: wc(s), tabs: new Set() }; a.copies++; a.tabs.add(tab); sentAll.set(s, a);
      }
    }
    rec.tabs[tab] = { words, sentences: sents.length, sents, secs, inTabExtra: 0, acrossExtra: 0, extraWords: 0, commonWords: 0, lines: lines.map((l) => l.t) };
  }
  // within-town repeats
  rec.repeats = [];
  let inTabSent = 0, acrossSent = 0, inTabExtra = 0, acrossExtra = 0, extraWords = 0, inTabWords = 0, acrossWords = 0;
  for (const [s, m] of occ) {
    const total = [...m.values()].reduce((a, b) => a + b, 0);
    if (total < 2) continue;
    const w = wc(s); const tabsN = m.size;
    const inTab = [...m.values()].reduce((a, c) => a + (c - 1), 0); const across = tabsN - 1;
    if (inTab) inTabSent++; if (across) acrossSent++;
    inTabExtra += inTab; acrossExtra += across; extraWords += (total - 1) * w; inTabWords += inTab * w; acrossWords += across * w;
    for (const [tab, c] of m) { rec.tabs[tab].inTabExtra += c - 1; rec.tabs[tab].extraWords += (c - 1) * w; }
    rec.repeats.push({ s, total, extra: total - 1, words: w, tabs: Object.fromEntries(m) });
  }
  rec.extraWords0 = [...occ0].reduce((a, [s, c]) => a + (c - 1) * wc(s), 0);
  const words = Object.values(rec.tabs).filter(Boolean).reduce((a, t) => a + t.words, 0);
  Object.assign(rec, { words, inTabSent, acrossSent, inTabExtra, acrossExtra, extraWords, inTabWords, acrossWords, sentences: Object.values(rec.tabs).filter(Boolean).reduce((a, t) => a + t.sentences, 0) });
  T.push(rec);
}
// common sentences (printed word for word in thirty towns or more)
const COMMON = new Set([...sentTowns].filter(([, v]) => v.size >= 30).map(([k]) => k));
for (const rec of T) { rec.commonWords = 0; for (const tab of TABS) { const t = rec.tabs[tab]; if (!t) continue; t.commonWords = t.sents.filter((s) => COMMON.has(s)).reduce((a, s) => a + wc(s), 0); rec.commonWords += t.commonWords; } }

// ---- A. words by tab and size ----
const A = { bySize: {}, tabShare: {}, frame: {}, sections: [] };
for (const size of SIZES) {
  const ts = T.filter((r) => r.size === size);
  A.bySize[size] = { n: ts.length, total: median(ts.map((r) => r.words)), tabs: {}, frame: median(ts.map((r) => r.frameWords)) };
  for (const tab of TABS) { const v = ts.map((r) => r.tabs[tab]).filter(Boolean).map((t) => t.words); A.bySize[size].tabs[tab] = { median: median(v), rendered: v.length }; }
}
const allWords = T.reduce((a, r) => a + r.words, 0);
for (const tab of TABS) { const w = T.reduce((a, r) => a + (r.tabs[tab] ? r.tabs[tab].words : 0), 0); A.tabShare[tab] = { words: w, share: pct(w, allWords) }; }
A.allWords = allWords;
const secAgg = new Map();
for (const r of T) for (const tab of TABS) { const t = r.tabs[tab]; if (!t) continue; for (const [sec, w] of Object.entries(t.secs)) { if (!sec) continue; const key = tab + ' :: ' + sec.replace(/\s*\([^)]*\d[^)]*\)\s*/g, ' ').replace(/[▲▼]/g, '').replace(/\d+\s+\w+/g, '').trim(); const a = secAgg.get(key) || { words: 0, towns: new Set() }; a.words += w; a.towns.add(r.seed); secAgg.set(key, a); } }
A.sections = [...secAgg].filter(([, v]) => v.towns.size >= 10).sort((a, b) => b[1].words - a[1].words).slice(0, 12).map(([k, v]) => ({ section: k, words: v.words, towns: v.towns.size }));
A.untitledShare = {}; for (const tab of TABS) { let u = 0, w = 0; for (const r of T) { const t = r.tabs[tab]; if (!t) continue; w += t.words; u += t.secs[''] || 0; } A.untitledShare[tab] = pct(u, w); }

// ---- B. repeats inside one town ----
const B = { bySize: {}, top: [] };
for (const size of SIZES) {
  const ts = T.filter((r) => r.size === size);
  B.bySize[size] = { inTabSent: median(ts.map((r) => r.inTabSent)), acrossSent: median(ts.map((r) => r.acrossSent)), inTabExtra: median(ts.map((r) => r.inTabExtra)), acrossExtra: median(ts.map((r) => r.acrossExtra)), extraWords: median(ts.map((r) => r.extraWords)), share: median(ts.map((r) => pct(r.extraWords, r.words))), share0: median(ts.map((r) => pct(r.extraWords0, r.words))), extraWords0: median(ts.map((r) => r.extraWords0)), words: median(ts.map((r) => r.words)) };
}
B.all = { extraWords0: T.reduce((a, r) => a + r.extraWords0, 0), extraWords: T.reduce((a, r) => a + r.extraWords, 0), words: allWords, inTabWords: T.reduce((a, r) => a + r.inTabWords, 0), acrossWords: T.reduce((a, r) => a + r.acrossWords, 0), medianShare: median(T.map((r) => pct(r.extraWords, r.words))) };
const bestBySent = new Map();
for (const r of T) for (const x of r.repeats) {
  const cur = bestBySent.get(x.s) || { s: x.s, words: x.words, best: null, townsRepeating: 0, totalExtra: 0 };
  cur.townsRepeating++; cur.totalExtra += x.extra;
  if (!cur.best || x.extra > cur.best.extra) cur.best = { seed: r.seed, name: r.name, extra: x.extra, total: x.total, tabs: x.tabs };
  bestBySent.set(x.s, cur);
}
B.top = [...bestBySent.values()].sort((a, b) => b.best.extra - a.best.extra || b.words - a.words).slice(0, 30);
// by tab: where the extra copies sit
B.byTab = Object.fromEntries(TABS.map((tab) => [tab, { inTabExtra: T.reduce((a, r) => a + (r.tabs[tab] ? r.tabs[tab].inTabExtra : 0), 0), extraWords: T.reduce((a, r) => a + (r.tabs[tab] ? r.tabs[tab].extraWords : 0), 0) }]));
// across-tab pairs of sentences
const pairAgg = new Map();
for (const r of T) for (const x of r.repeats) { const tabs = Object.keys(x.tabs).sort(); if (tabs.length < 2) continue; for (let i = 0; i < tabs.length; i++) for (let j = i + 1; j < tabs.length; j++) { const k = tabs[i] + ' | ' + tabs[j]; const a = pairAgg.get(k) || { towns: new Set(), sentences: 0, words: 0, ex: x.s }; a.towns.add(r.seed); a.sentences++; a.words += x.words; pairAgg.set(k, a); } }
B.tabPairs = [...pairAgg].sort((a, b) => b[1].towns.size - a[1].towns.size || b[1].sentences - a[1].sentences).slice(0, 15).map(([k, v]) => ({ pair: k, towns: v.towns.size, sentences: v.sentences, ex: v.ex }));

// ---- C. the same figure with the same label on two tabs ----
const NUM = /\d[\d,]*(?:\.\d+)?%?/g;
const figAgg = new Map();
for (const town of towns) {
  const keys = new Map(); // key -> Set(tab)
  const views = { ...town.views, 'Frame (above the tabs)': town.frame };
  for (const [tab, lines] of Object.entries(views)) {
    if (!lines) continue;
    for (const l of lines) {
      const t = l.t; let m; NUM.lastIndex = 0;
      while ((m = NUM.exec(t))) {
        const num = m[0].replace(/[.,]$/, '');
        if (!/\d/.test(num)) continue;
        const bw = (t.slice(0, m.index).match(/[\p{L}][\p{L}'’-]*/gu) || []); const aw = (t.slice(m.index + m[0].length).match(/[\p{L}][\p{L}'’-]*/gu) || []);
        const labels = [bw.slice(-1), bw.slice(-2), aw.slice(0, 1), aw.slice(0, 2)].map((x, i) => (x.length === (i % 2) + 1 ? (i < 2 ? x.join(' ').toLowerCase() + ' [N]' : '[N] ' + x.join(' ').toLowerCase()) : null));
        for (const key of [...new Set(labels.filter(Boolean))]) {
          const k = key + '\u0000' + num; const s = keys.get(k) || new Set(); s.add(tab); keys.set(k, s);
        }
      }
    }
  }
  const townPairs = new Set();
  for (const [k, tabs] of keys) {
    if (tabs.size < 2) continue;
    const [label, num] = k.split('\u0000'); const ts = [...tabs].sort();
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
      const pk = ts[i] + ' | ' + ts[j] + ' | ' + label; if (townPairs.has(pk)) continue; townPairs.add(pk);
      const a = figAgg.get(pk) || { towns: new Set(), ex: null }; a.towns.add(town.seed); if (!a.ex) a.ex = `${town.name} (${town.seed}): ${label.replace('[N]', num)}`; figAgg.set(pk, a);
    }
  }
}
const Cnear = [...figAgg].filter(([, v]) => v.towns.size >= 15 && v.towns.size <= 30).sort((a, b) => b[1].towns.size - a[1].towns.size).slice(0, 15).map(([k, v]) => ({ key: k, towns: v.towns.size, ex: v.ex }));
const C = [...figAgg].filter(([, v]) => v.towns.size > 30).sort((a, b) => b[1].towns.size - a[1].towns.size).map(([k, v]) => ({ key: k, towns: v.towns.size, ex: v.ex }));

// ---- D. across towns on the printed page ----
const D = { bySize: {}, byTab: {}, top: [], distinct: sentTowns.size, inTwo: [...sentTowns.values()].filter((v) => v.size >= 2).length, inThirty: COMMON.size };
for (const size of SIZES) { const ts = T.filter((r) => r.size === size); D.bySize[size] = { medianShare: median(ts.map((r) => pct(r.commonWords, r.words))), pooled: pct(ts.reduce((a, r) => a + r.commonWords, 0), ts.reduce((a, r) => a + r.words, 0)) }; }
for (const tab of TABS) { let c = 0, w = 0; for (const r of T) { const t = r.tabs[tab]; if (!t) continue; c += t.commonWords; w += t.words; } D.byTab[tab] = { pooled: pct(c, w), commonWords: c }; }
D.all = pct(T.reduce((a, r) => a + r.commonWords, 0), allWords);
D.top = [...COMMON].map((s) => { const a = sentAll.get(s); return { s, towns: sentTowns.get(s).size, copies: a.copies, words: a.words, cost: a.copies * a.words, tabs: [...a.tabs] }; }).sort((a, b) => b.cost - a.cost).slice(0, 30);

// ---- E. length ----
const E = { byTab: {}, longest: [] };
for (const tab of TABS) { const lens = []; for (const r of T) { const t = r.tabs[tab]; if (t) for (const s of t.sents) lens.push(wc(s)); } E.byTab[tab] = { sentences: lens.length, median: median(lens), over30: pct(lens.filter((x) => x > 30).length, lens.length), max: lens.length ? Math.max(...lens) : null }; }
const allLens = [...sentAll.entries()];
E.longest = allLens.sort((a, b) => b[1].words - a[1].words).slice(0, 10).map(([s, a]) => ({ s, words: a.words, tabs: [...a.tabs], towns: sentTowns.get(s).size, seed: [...sentTowns.get(s)][0] }));
E.allMedian = median(allLens.flatMap(([, a]) => Array(a.copies).fill(a.words)));
E.allOver30 = pct(allLens.reduce((a, [, x]) => a + (x.words > 30 ? x.copies : 0), 0), allLens.reduce((a, [, x]) => a + x.copies, 0));

// ---- source lookup (read only) ----
const srcCache = new Map();
// Composed lines the fragment search cannot reach, found by hand with rg (file and line read; symbol computed).
const OVERRIDES = [
  [/^Contributes to .* - \d+% of income$/, 'src/components/new/tabs/EconomicsTab.jsx', 246],
  [/ here depend on .* brought in/, 'src/domain/display/chainNeedShown.js', 128],
  [/^Access to a house of worship$/, 'src/domain/display/institutionDisplayName.js', 90],
  [/^The Patron No One Names$/, 'src/data/people/handlerTieLines.js', 70],
  [/^[\p{Lu}][\p{L}'’-]+(?: [\p{Lu}][\p{L}'’-]+)+ \(the [a-z' -]+\)$/u, null, 0], // a person's name with a role, composed at render: not traced
];
function sourceOf(sentence) {
  if (srcCache.has(sentence)) return srcCache.get(sentence);
  for (const [rx, file, line] of OVERRIDES) if (rx.test(sentence) && !file) { srcCache.set(sentence, null); return null; }
  for (const [rx, file, line] of OVERRIDES) if (rx.test(sentence)) { const hit = { file, line, frag: 'by hand', symbol: symbolAt('/home/user/wt/third-join/' + file, line), exact: false, hand: true }; srcCache.set(sentence, hit); return hit; }
  const names = new Set(towns.map((t) => t.name));
  // runs of plain words: cut at digits, at any town name, and at capitalised words not at the run's start
  const toks = sentence.split(/\s+/); const runs = []; let cur = [];
  toks.forEach((tok, i) => {
    const bare = tok.replace(/[^\p{L}'’-]/gu, '');
    const cut = /\d/.test(tok) || names.has(bare) || (i > 0 && /^\p{Lu}/u.test(bare) && !/^(I|A)$/.test(bare) && !/[.!?:;]$/.test(toks[i - 1]));
    if (cut) { if (cur.length) runs.push(cur); cur = []; } else cur.push(tok);
  });
  if (cur.length) runs.push(cur);
  const frags = runs.flatMap((r) => { const out = []; for (let n = Math.min(r.length, 9); n >= 4; n--) for (let i = 0; i + n <= r.length; i++) out.push(r.slice(i, i + n).join(' ').replace(/^["“(]+|[.,;:!?"”)]+$/g, '')); return out; }).sort((a, b) => b.length - a.length).slice(0, 25);
  let hit = null;
  const fr2 = runs.flatMap((r) => { const out = []; for (let n = Math.min(r.length, 3); n >= 2; n--) for (let i = 0; i + n <= r.length; i++) out.push(r.slice(i, i + n).join(' ').replace(/^["“(]+|[.,;:!?"”)]+$/g, '')); return out; }).filter((f) => f.length >= 12).sort((a, b) => b.length - a.length).slice(0, 6);
  for (const f of [...frags.filter((x) => x.split(' ').length >= 4), ...fr2]) {
    let out = '';
    try { out = execFileSync('rg', ['-F', '-n', '--no-heading', '-g', '!**/*.test.*', '-m', '3', f, SRC + '/components', SRC + '/domain', SRC + '/generators', SRC + '/data', SRC + '/lib', SRC + '/copy', SRC + '/pdf', SRC + '/foundry'], { encoding: 'utf8', maxBuffer: 1 << 24 }); } catch { out = ''; }
    let lines = out.split('\n').filter(Boolean).filter((x) => !/\/(generated\/compendium|certification)\//.test(x));
    const pref = lines.filter((x) => !/\/src\/(pdf|foundry)\//.test(x)); if (pref.length) lines = pref;
    if (lines.length) {
      const [file, lineNo] = lines[0].split(':');
      hit = { file: file.replace('/home/user/wt/third-join/', ''), line: Number(lineNo), frag: f, symbol: symbolAt(file, Number(lineNo)), exact: f === sentence.replace(/[.!?]$/, ''), more: lines.length };
      break;
    }
  }
  srcCache.set(sentence, hit); return hit;
}
function symbolAt(file, lineNo) {
  const L = readFileSync(file, 'utf8').split('\n');
  let key = null; let ind = (L[lineNo - 1].match(/^\s*/) || [''])[0].length;
  for (let i = lineNo - 1; i >= 0; i--) {
    const m = L[i].match(/^(?:\/\*\*.*?\*\/\s*)?(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function\s*\*?\s*([A-Za-z_$][\w$]*)|(?:const|let|var)\s+([A-Za-z_$][\w$]*))/);
    if (m) return (m[1] || m[2]) + (key ? '.' + key : '');
    const k = L[i].match(/^(\s+)['"]?([A-Za-z_$][\w$ -]*)['"]?\s*:\s*[\[{(]/);
    if (!key && k && k[1].length < ind && i < lineNo - 1) { key = k[2]; ind = k[1].length; }
  }
  return null;
}
for (const x of B.top) x.src = sourceOf(x.s);
for (const x of D.top) x.src = sourceOf(x.s);
for (const x of E.longest) x.src = sourceOf(x.s);

// ---- TSV ----
const rows = [['kind', 'seed', 'size', 'name', 'population', 'tab', 'words', 'sentences', 'extra_copies_on_tab', 'extra_words_on_tab', 'words_in_sentences_in_30plus_towns', 'note'].join('\t')];
for (const r of T) {
  for (const tab of TABS) { const t = r.tabs[tab]; rows.push(['tab', r.seed, r.size, r.name, r.population, tab, t ? t.words : 'not measured', t ? t.sentences : '', t ? t.inTabExtra : '', t ? t.extraWords : '', t ? t.commonWords : '', ''].join('\t')); }
  rows.push(['town', r.seed, r.size, r.name, r.population, 'ALL TABS', r.words, r.sentences, r.inTabExtra, r.inTabWords, r.commonWords, `across-tab extra copies ${r.acrossExtra} (${r.acrossWords} words); all extra words ${r.extraWords}; frame words ${r.frameWords}`].join('\t'));
}
const clean = (s) => s.replace(/\t/g, ' ');
for (const x of B.top) rows.push(['B_within_town', x.best.seed, '', x.best.name, '', Object.entries(x.best.tabs).map(([k, v]) => `${k}×${v}`).join('; '), x.words, x.best.total, x.best.extra, x.best.extra * x.words, '', clean(`${x.src ? x.src.file + ':' + x.src.line + ' ' + (x.src.symbol || '') : 'source not found'} || ${x.s}`)].join('\t'));
for (const x of D.top) rows.push(['D_across_towns', '', '', '', '', x.tabs.join('; '), x.words, x.copies, '', x.cost, x.towns, clean(`${x.src ? x.src.file + ':' + x.src.line + ' ' + (x.src.symbol || '') : 'source not found'} || ${x.s}`)].join('\t'));
for (const x of E.longest) rows.push(['E_longest', x.seed, '', '', '', x.tabs.join('; '), x.words, '', '', '', x.towns, clean(`${x.src ? x.src.file + ':' + x.src.line + ' ' + (x.src.symbol || '') : 'source not found'} || ${x.s}`)].join('\t'));
writeFileSync('/home/user/wt/site-look/house/town-words.tsv', rows.join('\n') + '\n');

const notes = T.flatMap((r) => (r.notes || []).map((n) => r.seed + ': ' + n));
const hiddenSamples = [...new Set(towns.flatMap((t) => t.hiddenSamples || []))].slice(0, 30);
const hidden = {}; for (const r of T) for (const [k, v] of Object.entries(r.hidden || {})) hidden[k] = (hidden[k] || 0) + v;
writeFileSync(SCR + '/analysis.json', JSON.stringify({ towns: T.length, tabs: TABS, per: T.map((r) => ({ seed: r.seed, size: r.size, name: r.name, population: r.population, words: r.words, sentences: r.sentences, extraWords: r.extraWords, inTabSent: r.inTabSent, acrossSent: r.acrossSent, commonWords: r.commonWords, frameWords: r.frameWords, missing: TABS.filter((t) => !r.tabs[t]) })), A, B, C, D, E, notes, hidden, hiddenSamples, ariaHidden, Cnear }, null, 1));
console.log(JSON.stringify({ towns: T.length, tabs: TABS.length, words: allWords, extraWords: B.all.extraWords, common: D.all, C: C.length, notes: notes.length }));
