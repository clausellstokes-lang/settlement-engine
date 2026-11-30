#!/usr/bin/env node
/**
 * SAMENESS-MEASURE's analyser (2026-11-30). Reads the harness's jsonl births (harness.jsx: every tab of the owner's page,
 * each line [text, heading path, data-testids, components]) for ONE corpus and measures:
 *   1 WITHIN A TOWN   the share of towns where a masked sentence prints twice or more across the town's tabs;
 *   2 THE WINDOW      1,000 windows of 10 towns (seeded, recorded), mixed sizes, within the corpus: the signature
 *                     templates printed by two or more of the window's towns, bucketed 0 / 1 / 2 / 3+;
 *   3 THE HOT LIST    the 50 signature templates by the share of towns printing them (per size), and the share of all
 *                     window repeats the top 10 / 20 / 50 explain;
 *   4 READS AS ONE?   for the top 20, the share of window printings (town pairs) whose own-fact slots differ.
 * Usage: node analyze.mjs <label> <out.json> <births.jsonl...>     (WINDOW_SEED, WINDOWS, WINDOW_SIZE from the env)
 *
 * THE MASK (typed; longest first; whole words, Unicode-aware): the born record's own facts (harness.jsx :: factsOf):
 *   ⟨T⟩ the town's name, ⟨N⟩ a person's name or a word of it longer than three letters (the product mask's rule),
 *   ⟨I⟩ an institution or power, ⟨P⟩ a quarter or landmark, ⟨G⟩ a good or resource (case-insensitive);
 *   then ⟨S⟩ a size word (thorp hamlet village town city metropolis) and 0 for every run of digits (not own facts).
 * THE SENTENCE: a printed line split as the product's sameness census splits (scripts/sameness-census.mjs :: SPLIT, on the
 *   raw text, digits allowed to open a sentence), kept when at least 25 characters with a space (the census's floor) and
 *   when its masked form holds at least three words outside the slots (a bare name or a label is not a sentence).
 * THE CLASS (rule in RULES below, first match wins, keyed on tab | component chain | last data-testid | text):
 *   S signature, X structural, B unclear (counted in BOTH). Then two overrides on every class:
 *   a sentence with no sentence end and under 60 characters is X (the product door's own LABEL? rule, classOf);
 *   a key no rule names is B (reported under "unruled").
 */
import { readFileSync, writeFileSync } from 'node:fs';

const [LABEL, OUT, ...FILES] = process.argv.slice(2);
const SEED = Number(process.env.WINDOW_SEED || 20261130);
const NWIN = Number(process.env.WINDOWS || 1000);
const WSIZE = Number(process.env.WINDOW_SIZE || 10);
const SPLIT = /(?<=[.!?…])\s+(?=[A-Z"“'‘0-9])/u;
function sentencesOfRaw(line) { return String(line).split(SPLIT).map((s) => s.trim()).filter((s) => s.length >= 25 && s.includes(' ')); }
const sentencesOf = sentencesOfRaw;
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];

// ── the class rules: [class, family, test(tab, comps, tid, text)] ──
const R = (cls, fam, tab, comps, tid, text) => ({ cls, fam, tab, comps, tid, text });
export const RULES = [
  // the townspeople's quotes: any sentence opening on a quotation mark, on any tab
  R('S', 'quote', null, null, null, /^["“‘]/),
  // NPC cards: the prefixed fields
  R('S', 'npc-voice', /NPCs/, /NPCInlineCard/, /^$/, /^How they deal /),
  R('S', 'npc-goal', /NPCs/, /NPCInlineCard/, /^$/, /^Wants /),
  R('S', 'npc-secret', /NPCs/, /NPCInlineCard/, /^$/, /^Secret: /),
  R('B', 'npc-constraint', /NPCs/, /NPCInlineCard/, /^$/, /^Constraint: /),
  R('X', 'npc-field', /NPCs/, /NPCInlineCard/, /^$/, /^(Flaw|Temperament|Disposition|Standing)\b/),
  R('X', 'npc-label', /NPCs/, /NPCInlineCard/, /^npc-(card-line|role|card-ties|house-mark|institution-door)$/, null),
  R('S', 'npc-situation', /NPCs/, /NPCInlineCard$/, /^$/, null),
  R('X', 'npc-group', /NPCs/, null, null, null),
  // hooks
  R('X', 'hook-title', /Plot Hooks/, /PlotHook/, null, / vs /),
  R('S', 'hook', /Plot Hooks/, /PlotHookCard|PlotHookSourceCard/, /^(plot-hook-card|plot-hook-line)$/, null),
  R('S', 'hook', /Crisis/, null, /^crisis-hook$/, null),
  // daily life
  R('X', 'daily-caption', /Daily Life/, null, /^daily-life-owner-only$/, null),
  R('S', 'daily-moment', /Daily Life/, /DailyLifeTab/, /^daily-life-engine$/, null),
  R('S', 'desk-prose', null, /ProseBlock$/, null, null),
  // the overview's description and headline lines
  R('S', 'overview-desc', /Overview/, /^OverviewTab$/, /^(overview-identity-line|overview-place-arrival|overview-crisis-pressure|)$/, null),
  R('S', 'overview-desc', /Overview/, /^OverviewTab>Section2$/, /^$/, null),
  R('X', 'overview-label', /Overview/, null, null, null),
  // crisis
  R('S', 'crisis-desc', /Crisis/, /^CrisisTab>CrisisSection$/, /^(crisis-section|crisis-if-nothing)$/, null),
  R('X', 'crisis-row', /Crisis/, null, null, null),
  // the tabs' own headlines (tagged); their untagged state prose is unclear (B); rows are structural
  R('S', 'headline', /Economics/, null, /^economics-header-prose$/, null),
  R('B', 'econ-state', /Economics/, /^EconomicsTab$/, /^(|economics-food-security-line|economics-shadow-economy-line|economics-output-in-words|economics-foodways)$/, null),
  R('B', 'econ-state', /Economics/, /EconomicsGlance$/, /^(economics-output-in-words)$/, null),
  R('B', 'econ-state', /Economics/, /^EconomicsTab>Section2$/, /^economics-foodways$/, null),
  R('X', 'econ-row', /Economics/, null, null, null),
  R('S', 'headline', /Power/, null, /^power-governance-account$/, null),
  R('B', 'power-desc', /Power/, /ThePowers>Section2$|TheWeb>Section2$/, /^$/, null),
  R('B', 'power-state', /Power/, null, /^dm-hall$/, null),
  R('X', 'power-row', /Power/, null, null, null),
  R('B', 'defense-desc', /Defense/, /^DefenseTab$|^DefenseTab>Section2$/, /^$/, null),
  R('B', 'defense-force', /Defense/, /ForceCard/, null, null),
  R('B', 'defense-state', /Defense/, null, /^defense-food-endurance$/, null),
  R('X', 'defense-row', /Defense/, null, null, null),
  R('B', 'outlook-desc', /Outlook/, /^ViabilityTab$/, /^(|viability-isolation-support)$/, null),
  R('X', 'outlook-row', /Outlook/, null, null, null),
  R('B', 'services-desc', /Services/, null, /^services-impaired-house-line$/, null),
  R('X', 'service-row', /Services/, null, null, null),
  R('B', 'institution-desc', /Institutions/, /InstitutionCard2/, /^institution-desc$/, null),
  R('X', 'institution-row', /Institutions/, null, null, null),
  R('X', 'resource-row', /Resources/, null, null, null),
  R('X', 'magic-row', /Magic/, null, null, null),
  R('X', 'foundations-row', /Foundations/, null, null, null),
  // history, ties, traditions, faith: stories of the place that are also its record
  R('B', 'history-event', /History/, /HistoryEventCard/, null, null),
  R('B', 'history-founding', /History/, /^HistoryTab>Collapsible$/, null, null),
  R('B', 'history-tension', /History/, /TensionRow/, null, null),
  R('X', 'history-row', /History/, null, null, null),
  R('B', 'relationship', /Relationships/, /NPCRelCard2|ConflictCard/, null, null),
  R('X', 'relationship-row', /Relationships/, null, null, null),
  R('B', 'tradition-desc', /Traditions/, null, /^tradition-description$/, null),
  R('X', 'tradition-row', /Traditions/, null, null, null),
  R('B', 'faith-line', /Faith/, null, /^faith-line$/, null),
  R('X', 'faith-row', /Faith/, null, null, null),
  // the page's furniture
  R('X', 'teaser', /Rumors|War|Notes/, null, null, null),
];
const LABELISH = (s) => !/[.!?…]["”’)]?$/.test(s) && (s.length < 60 || /\p{Ll}\p{Lu}\p{Ll}/u.test(s)); // short, or cells run together
/** Families a caption override never takes: their text is drawn from data pools, not the page's code. */
const DRAWN = new Set(['quote', 'npc-voice', 'npc-goal', 'npc-secret', 'npc-constraint', 'npc-situation', 'hook', 'daily-moment', 'desk-prose']);
export function classify(tab, comps, tid, text) {
  if (LABELISH(text)) return { cls: 'X', fam: 'label' };
  const r0 = classifyByRule(tab, comps, tid, text);
  if (!DRAWN.has(r0.fam) && CAPTIONS.has(text.replace(/\d+/g, '0'))) return { cls: 'X', fam: `caption(${r0.cls} ${r0.fam})` };
  return r0;
}
function classifyByRule(tab, comps, tid, text) {
  for (const r of RULES) {
    if (r.tab && !r.tab.test(tab)) continue;
    if (r.comps && !r.comps.test(comps)) continue;
    if (r.tid && !r.tid.test(tid)) continue;
    if (r.text && !r.text.test(text)) continue;
    return { cls: r.cls, fam: r.fam };
  }
  return { cls: 'B', fam: 'unruled' };
}

// ── THE PAGE'S OWN WORDS: every sentence written in the page's code (src/components/**, src/copy/**), quoted literals
// and JSX text runs, digits to 0, cut by the same sentence cut; plus the product door's role titles and fixed captions
// (scripts/sameness-census.mjs :: notDrawnSentences). A sentence printed that IS one of these is a caption (X), unless
// its family is a drawn one (DRAWN).
import { readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = process.env.TREE || join(dirname(fileURLToPath(import.meta.url)), '../../../../..');
const CAPTIONS = new Set();
{
  const files = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const q = join(d, e.name); if (e.isDirectory()) walk(q); else if (/\.(js|jsx)$/.test(e.name) && !/\.test\./.test(e.name)) files.push(q); } };
  walk(join(ROOT, 'src/components')); walk(join(ROOT, 'src/copy'));
  const LIT = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`|>([^<>{}]+)</g;
  for (const f of files) for (const m of readFileSync(f, 'utf8').matchAll(LIT)) {
    const body = (m[1] ?? m[2] ?? m[3] ?? m[4] ?? '').replace(/\\(['"`\\])/g, '$1');
    for (const part of (m[3] != null ? body.split(/\$\{[^}]*\}/) : [body])) {
      const p = part.replace(/\s+/g, ' ').replace(/\d+/g, '0').trim();
      for (const x of sentencesOfRaw(p)) CAPTIONS.add(x);
    }
  }
  const door = await import(join(ROOT, 'scripts/sameness-census.mjs'));
  for (const x of door.notDrawnSentences()) CAPTIONS.add(x);
}

// ── the mask ──
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SIZE_RE = /(?<![\p{L}\p{N}])(thorp|hamlet|village|town|city|metropolis)(?![\p{L}\p{N}])/giu;
const B0 = '(?<![\\p{L}\\p{N}])('; const B1 = ')(?![\\p{L}\\p{N}])';
/** Two passes, longest first in each: the names (T, N, I) case-sensitive, then the places and goods (P, G) ignoring case. */
function maskerFor(facts) {
  const cs = new Map(); const ci = new Map();
  for (const k of ['T', 'N', 'I']) for (const s of facts[k] || []) if (!cs.has(s)) cs.set(s, k);
  for (const k of ['P', 'G']) for (const s of facts[k] || []) if (!cs.has(s) && !ci.has(s.toLowerCase())) ci.set(s.toLowerCase(), k);
  const reOf = (keys, flags) => (keys.length ? new RegExp(B0 + keys.sort((a, b) => b.length - a.length).map(esc).join('|') + B1, flags) : null);
  const reCS = reOf([...cs.keys()], 'gu'); const reCI = reOf([...ci.keys()], 'giu');
  return (s) => {
    const fills = [];
    let tpl = String(s);
    if (reCS) tpl = tpl.replace(reCS, (m) => { const k = cs.get(m); fills.push([k, m.toLowerCase()]); return `⟨${k}⟩`; });
    if (reCI) tpl = tpl.replace(reCI, (m) => { const k = ci.get(m.toLowerCase()); fills.push([k, m.toLowerCase()]); return `⟨${k}⟩`; });
    return { tpl: tpl.replace(SIZE_RE, '⟨S⟩').replace(/\d+/g, '0'), fills };
  };
}
const wordsOutsideSlots = (tpl) => tpl.replace(/⟨[A-Z]⟩/g, ' ').split(/\s+/).filter((w) => /\p{L}{2,}/u.test(w)).length;

// ── read the corpus ──
const towns = []; const bySeed = new Set(); let errors = 0;
for (const f of FILES) for (const s of readFileSync(f, 'utf8').split('\n')) {
  if (!s.trim()) continue; const r = JSON.parse(s);
  if (r.error) { errors++; continue; }
  if (bySeed.has(r.seed)) continue; bySeed.add(r.seed);
  towns.push(r);
}
towns.sort((a, b) => SIZES.indexOf(a.size) - SIZES.indexOf(b.size) || Number(a.seed.split('-').pop()) - Number(b.seed.split('-').pop()));

// per town: template -> { cls:Set, fams:Set, tabs:Map(tab->count), n, fills: string[] (own-fact tuples), ex }
const famStats = new Map(); // fam/cls -> printed sentences
const unruled = new Map();
const T = towns.map((r) => {
  const mask = maskerFor(r.facts || {});
  const tpls = new Map();
  const rawS = new Map(); // (5) every S printing, word for word: sentence -> { tpl, fams }
  for (const [tab0, lines] of Object.entries(r.views)) {
    const tab = tab0.replace(/^web:/, '');
    for (const [text, , q, c] of lines) {
      const comps = c.split(' > ').map((x) => x.split('.')[0]).filter(Boolean).join('>');
      const tid = (q || '').split(' > ').pop();
      for (const sent of sentencesOf(text)) {
        const { tpl, fills } = mask(sent);
        if (wordsOutsideSlots(tpl) < 3) continue;
        const { cls, fam } = classify(tab, comps, tid, sent);
        const fk = `${cls} ${fam}`; famStats.set(fk, (famStats.get(fk) || 0) + 1);
        if (fam === 'unruled') { const k = `${tab} | ${comps} | ${tid}`; const u = unruled.get(k) || { n: 0, ex: sent }; u.n++; unruled.set(k, u); }
        let o = tpls.get(tpl); if (!o) { o = { cls: new Set(), fams: new Set(), tabs: new Map(), n: 0, fills: new Set(), raw: new Set(), ex: sent }; tpls.set(tpl, o); }
        o.cls.add(cls); o.fams.add(fam); o.tabs.set(tab, (o.tabs.get(tab) || 0) + 1); o.n++; o.raw.add(sent);
        if (cls === 'S') {
          (o.sfams || (o.sfams = new Set())).add(fam); o.sN = (o.sN || 0) + 1;
          let q = rawS.get(sent); if (!q) { q = { tpl, fams: new Set() }; rawS.set(sent, q); } q.fams.add(fam);
        }
        o.fills.add(JSON.stringify(fills.map(([k, v]) => `${k}:${v}`)));
      }
    }
  }
  return { seed: r.seed, size: r.size, name: r.name, tpls, rawS };
});
const N = T.length;
const isSig = (o) => o.cls.has('S') || o.cls.has('B');
const isSigStrict = (o) => o.cls.has('S');
const isStr = (o) => o.cls.has('X') || o.cls.has('B');

// the three readings: ALL sentences; PROSE = signature or unclear (S or B: every class but structural); STRICT = S only
const READ = { all: () => true, prose: isSig, strict: isSigStrict };

// ── 1 WITHIN A TOWN ──
function withinOf(pred, noOverviewEcho = false) {
  let any = 0; let exact = 0; let cross = 0;
  const worst = new Map();
  for (const t of T) {
    let a = false; let e = false; let x = false;
    for (const [tpl, o] of t.tpls) {
      const n = noOverviewEcho ? o.n - (o.tabs.get('Summary/Overview') || 0) : o.n;
      if (n < 2 || !pred(o)) continue;
      a = true; if (o.tabs.size >= 2) x = true; if (o.raw.size < o.n) e = true; // e: the same unmasked sentence twice
      let w = worst.get(tpl); if (!w) { w = { towns: 0, maxN: 0, sumN: 0, ex: o.ex, fams: new Set(), tabs: new Set(), cls: new Set() }; worst.set(tpl, w); }
      w.towns++; w.maxN = Math.max(w.maxN, o.n); w.sumN += o.n; o.fams.forEach((f) => w.fams.add(f)); o.cls.forEach((f) => w.cls.add(f)); for (const k of o.tabs.keys()) w.tabs.add(k);
    }
    if (a) any++; if (e) exact++; if (x) cross++;
  }
  const worst10 = [...worst.entries()].sort((a, b) => b[1].towns - a[1].towns || b[1].sumN - a[1].sumN).slice(0, 10)
    .map(([tpl, w]) => ({ tpl, towns: w.towns, share: +(w.towns / N).toFixed(3), meanTimes: +(w.sumN / w.towns).toFixed(2), maxTimes: w.maxN, cls: [...w.cls].sort().join(''), fams: [...w.fams].join(','), tabs: [...w.tabs].join(' + '), ex: w.ex }));
  return { share: +(any / N).toFixed(3), exactSentenceShare: +(exact / N).toFixed(3), acrossTwoTabsShare: +(cross / N).toFixed(3), worst10 };
}
const within = Object.fromEntries(Object.entries(READ).map(([k, p]) => [k, withinOf(p)]));
// the same with the Overview's echoes set aside (a sentence the Overview prints and one other tab prints is not counted;
// two printings off the Overview are): the Overview is the page's digest of the other tabs
const withinNoOverviewEcho = Object.fromEntries(Object.entries(READ).map(([k, p]) => [k, withinOf(p, true)]));

// ── 2 THE WINDOW ──
function mulberry32(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rnd = mulberry32(SEED);
const windows = []; let rejected = 0;
while (windows.length < NWIN) {
  const pick = new Set(); while (pick.size < WSIZE) pick.add(Math.floor(rnd() * N));
  const w = [...pick];
  if (new Set(w.map((i) => T[i].size)).size < 2) { rejected++; continue; } // mixed sizes: a one-size window is redrawn
  windows.push(w);
}
const OWN = new Set(['T', 'N', 'I', 'P', 'G']);
const ownTuple = (fillsJson, withTown) => JSON.stringify(JSON.parse(fillsJson).filter((x) => OWN.has(x[0]) && (withTown || x[0] !== 'T')));
const hasOwnSlot = (tpl, withTown) => (withTown ? /⟨[TNIPG]⟩/ : /⟨[NIPG]⟩/).test(tpl);
/** Does the pair of printings read differently: the template has an own-fact slot and no printing of A carries the same
 * own-fact fills as a printing of B (so no line of A reads the same as one of B)? */
function pairDiffers(tpl, A, B, withTown) {
  if (!hasOwnSlot(tpl, withTown)) return false;
  const sa = new Set([...A.fills].map((f) => ownTuple(f, withTown)));
  return ![...B.fills].some((f) => sa.has(ownTuple(f, withTown)));
}
/** per window: the templates the predicate admits that print in 2+ of its towns, with whether some pair reads the same */
function windowRepeats(w, pred) {
  const c = new Map();
  for (const i of w) for (const [tpl, o] of T[i].tpls) if (pred(o)) { let a = c.get(tpl); if (!a) { a = []; c.set(tpl, a); } a.push(i); }
  const out = [];
  for (const [tpl, holders] of c) {
    if (holders.length < 2) continue;
    let same = false;
    for (let a = 0; a < holders.length && !same; a++) for (let b = a + 1; b < holders.length && !same; b++) if (!pairDiffers(tpl, T[holders[a]].tpls.get(tpl), T[holders[b]].tpls.get(tpl), true)) same = true;
    out.push({ tpl, k: holders.length, same });
  }
  return out;
}
const bucket = (xs) => { const b = { zero: 0, one: 0, two: 0, threePlus: 0 }; for (const x of xs) { if (x === 0) b.zero++; else if (x === 1) b.one++; else if (x === 2) b.two++; else b.threePlus++; } for (const k of Object.keys(b)) b[k] = +(b[k] / xs.length).toFixed(3); return b; };
const meanOf = (xs) => +(xs.reduce((a, x) => a + x, 0) / xs.length).toFixed(2);
const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const dist = (xs) => ({ buckets: bucket(xs), mean: meanOf(xs), p10: pct(xs, 0.1), median: pct(xs, 0.5), p90: pct(xs, 0.9), max: Math.max(...xs) });
const isStrOnly = (o) => isStr(o);
const REP = { signature: windows.map((w) => windowRepeats(w, isSig)), signatureStrict: windows.map((w) => windowRepeats(w, isSigStrict)), structural: windows.map((w) => windowRepeats(w, isStrOnly)) };
const window = {
  seed: SEED, prng: 'mulberry32', windows: NWIN, size: WSIZE, rejectedOneSize: rejected, meanSizesPerWindow: meanOf(windows.map((w) => new Set(w.map((i) => T[i].size)).size)),
  firstWindows: windows.slice(0, 3).map((w) => w.map((i) => T[i].seed)),
};
for (const [k, reps] of Object.entries(REP)) {
  window[k] = { repeated: dist(reps.map((x) => x.length)), readsTheSame: dist(reps.map((x) => x.filter((r) => r.same).length)), inThreePlusTowns: dist(reps.map((x) => x.filter((r) => r.k >= 3).length)) };
}

// ── 3 THE HOT LIST (strict signature; the S-or-B list beside it) ──
const sizeN = Object.fromEntries(SIZES.map((s) => [s, T.filter((t) => t.size === s).length]));
function hotOf(pred, reps) {
  const hot = new Map();
  for (const t of T) for (const [tpl, o] of t.tpls) {
    if (!pred(o)) continue;
    let h = hot.get(tpl); if (!h) { h = { towns: 0, bySize: Object.fromEntries(SIZES.map((s) => [s, 0])), ex: o.ex, cls: new Set(), fams: new Set() }; hot.set(tpl, h); }
    h.towns++; h.bySize[t.size]++; o.cls.forEach((c) => h.cls.add(c)); o.fams.forEach((f) => h.fams.add(f));
  }
  const list = [...hot.entries()].sort((a, b) => b[1].towns - a[1].towns || (a[0] < b[0] ? -1 : 1)).slice(0, 50).map(([tpl, h], k) => ({
    rank: k + 1, tpl, share: +(h.towns / N).toFixed(3), bySize: Object.fromEntries(SIZES.map((s) => [s, +(h.bySize[s] / (sizeN[s] || 1)).toFixed(2)])),
    cls: [...h.cls].sort().join(''), fams: [...h.fams].join(','), ex: h.ex,
  }));
  const total = reps.reduce((a, x) => a + x.length, 0);
  const explained = {}; for (const k of [10, 20, 50]) { const top = new Set(list.slice(0, k).map((h) => h.tpl)); explained[`top${k}`] = +(reps.reduce((a, x) => a + x.filter((r) => top.has(r.tpl)).length, 0) / (total || 1)).toFixed(3); }
  const repCount = new Map(); for (const x of reps) for (const r of x) repCount.set(r.tpl, (repCount.get(r.tpl) || 0) + 1);
  const byRep = [...repCount.entries()].sort((a, b) => b[1] - a[1]);
  const explainedBestK = {}; for (const k of [10, 20, 50]) explainedBestK[`top${k}`] = +(byRep.slice(0, k).reduce((a, [, c]) => a + c, 0) / (total || 1)).toFixed(3);
  return { list, repeatsTotal: total, distinctRepeatedTemplates: repCount.size, explained, explainedBestK };
}
const hot = { strict: hotOf(isSigStrict, REP.signatureStrict), signature: hotOf(isSig, REP.signature) };

// ── 4 A REPEAT THAT DOES NOT READ AS ONE (the strict list's top 20; the S-or-B list's beside it) ──
function readsAsOf(list, pred) {
  const rows = list.slice(0, 20).map(({ tpl }) => {
    let pairs = 0; let dAny = 0; let dNT = 0;
    for (const w of windows) {
      const holders = w.filter((i) => T[i].tpls.has(tpl) && pred(T[i].tpls.get(tpl)));
      for (let a = 0; a < holders.length; a++) for (let b = a + 1; b < holders.length; b++) {
        pairs++; const A = T[holders[a]].tpls.get(tpl); const B = T[holders[b]].tpls.get(tpl);
        if (pairDiffers(tpl, A, B, true)) dAny++;
        if (pairDiffers(tpl, A, B, false)) dNT++;
      }
    }
    return { tpl, pairs, ownSlot: hasOwnSlot(tpl, true), ownSlotNotTown: hasOwnSlot(tpl, false), diffAny: +(dAny / (pairs || 1)).toFixed(3), diffNotTown: +(dNT / (pairs || 1)).toFixed(3) };
  });
  const P = rows.reduce((a, r) => ({ pairs: a.pairs + r.pairs, any: a.any + r.diffAny * r.pairs, nt: a.nt + r.diffNotTown * r.pairs }), { pairs: 0, any: 0, nt: 0 });
  return { top20: rows, pooled: { pairs: P.pairs, diffAny: +(P.any / (P.pairs || 1)).toFixed(3), diffNotTown: +(P.nt / (P.pairs || 1)).toFixed(3) }, withOwnSlot: rows.filter((r) => r.ownSlot).length, withOwnSlotNotTown: rows.filter((r) => r.ownSlotNotTown).length };
}
const readsAs = { strict: readsAsOf(hot.strict.list, isSigStrict), signature: readsAsOf(hot.signature.list, isSig) };

// ── 5 READS THE SAME: measure 2 UNMASKED, S only (the chair's follow-up, 2026-11-30). A repeat is an S sentence printed
// word for word (names and numbers included) by two or more towns of the window; the same 1,000 windows. ──
const SLOTLESS = (tpl) => !/⟨[TNIPG]⟩/.test(tpl); // (7) no own-fact slot (⟨S⟩ and 0 are not own facts)
const verb = windows.map((w) => {
  const c = new Map();
  for (const i of w) for (const [sent] of T[i].rawS) c.set(sent, (c.get(sent) || 0) + 1);
  return [...c.entries()].filter(([, k]) => k >= 2).map(([sent, k]) => ({ sent, k }));
});
const verbCount = new Map(); const famOfSent = new Map(); const tplOfSent = new Map();
for (const t of T) for (const [sent, q] of t.rawS) { let f = famOfSent.get(sent); if (!f) { f = new Set(); famOfSent.set(sent, f); } q.fams.forEach((x) => f.add(x)); tplOfSent.set(sent, q.tpl); }
const townsOfSent = new Map(); for (const t of T) for (const [sent] of t.rawS) townsOfSent.set(sent, (townsOfSent.get(sent) || 0) + 1);
for (const x of verb) for (const r of x) verbCount.set(r.sent, (verbCount.get(r.sent) || 0) + 1);
const verbTotal = verb.reduce((a, x) => a + x.length, 0);
const verbatim = {
  repeated: dist(verb.map((x) => x.length)),
  inThreePlusTowns: dist(verb.map((x) => x.filter((r) => r.k >= 3).length)),
  repeatsTotal: verbTotal, distinctRepeatedSentences: verbCount.size,
  top20: [...verbCount.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 20).map(([sent, n], k) => ({
    rank: k + 1, sent, windows: n, windowShare: +(n / NWIN).toFixed(3), townShare: +((townsOfSent.get(sent) || 0) / N).toFixed(3), fams: [...famOfSent.get(sent)].join(','), slotless: SLOTLESS(tplOfSent.get(sent)),
  })),
  byFamily: (() => { const m = new Map(); for (const x of verb) for (const r of x) for (const f of famOfSent.get(r.sent)) m.set(f, (m.get(f) || 0) + 1); return Object.fromEntries([...m.entries()].sort((a, b) => b[1] - a[1]).map(([f, n]) => [f, +(n / (verbTotal || 1)).toFixed(3)])); })(),
};

// ── 6 WITHIN A TOWN, S only, the Overview's echoes set aside: which families the repeats come from ──
const w6 = { towns: 0, instances: 0, byFamilyTowns: new Map(), byFamilyInstances: new Map(), exactTowns: 0, exactByFamilyTowns: new Map() };
for (const t of T) {
  const famsHit = new Set(); const famsExact = new Set(); let hit = false; let exact = false;
  for (const [, o] of t.tpls) {
    if (!o.sN) continue;
    const n = o.n - (o.tabs.get('Summary/Overview') || 0);
    if (n < 2) continue;
    hit = true; w6.instances++;
    for (const f of o.sfams) { famsHit.add(f); w6.byFamilyInstances.set(f, (w6.byFamilyInstances.get(f) || 0) + 1); }
    if (o.raw.size < o.n) { exact = true; for (const f of o.sfams) famsExact.add(f); }
  }
  if (hit) w6.towns++; if (exact) w6.exactTowns++;
  for (const f of famsHit) w6.byFamilyTowns.set(f, (w6.byFamilyTowns.get(f) || 0) + 1);
  for (const f of famsExact) w6.exactByFamilyTowns.set(f, (w6.exactByFamilyTowns.get(f) || 0) + 1);
}
const fam6 = (m, of) => Object.fromEntries([...m.entries()].sort((a, b) => b[1] - a[1]).map(([f, n]) => [f, { towns: n, ofAllTowns: +(n / N).toFixed(3), ofRepeatingTowns: +(n / (of || 1)).toFixed(3) }]));
const withinFamilies = {
  townsWithRepeat: w6.towns, share: +(w6.towns / N).toFixed(3), repeatedTemplates: w6.instances,
  byFamilyTowns: fam6(w6.byFamilyTowns, w6.towns),
  byFamilyInstances: Object.fromEntries([...w6.byFamilyInstances.entries()].sort((a, b) => b[1] - a[1]).map(([f, n]) => [f, +(n / (w6.instances || 1)).toFixed(3)])),
  exactSameWords: { towns: w6.exactTowns, share: +(w6.exactTowns / N).toFixed(3), byFamilyTowns: fam6(w6.exactByFamilyTowns, w6.exactTowns) },
};

// ── 7 SLOTLESS SIGNATURE TEMPLATES ──
const sTpls = new Map(); let sPrint = 0; let sPrintSlotless = 0;
for (const t of T) for (const [tpl, o] of t.tpls) { if (!o.sN) continue; sTpls.set(tpl, SLOTLESS(tpl)); sPrint += o.sN; if (SLOTLESS(tpl)) sPrintSlotless += o.sN; }
const slotlessFam = new Map(); for (const t of T) for (const [tpl, o] of t.tpls) if (o.sN && SLOTLESS(tpl)) for (const f of o.sfams) slotlessFam.set(f, (slotlessFam.get(f) || 0) + o.sN);
const verbSlotless = verb.reduce((a, x) => a + x.filter((r) => SLOTLESS(tplOfSent.get(r.sent))).length, 0);
const slotless = {
  sTemplates: sTpls.size, slotlessTemplates: [...sTpls.values()].filter(Boolean).length,
  slotlessTemplateShare: +([...sTpls.values()].filter(Boolean).length / (sTpls.size || 1)).toFixed(3),
  sPrintings: sPrint, slotlessPrintings: sPrintSlotless, slotlessPrintingShare: +(sPrintSlotless / (sPrint || 1)).toFixed(3),
  verbatimRepeats: verbTotal, verbatimRepeatsSlotless: verbSlotless, slotlessShareOfVerbatimRepeats: +(verbSlotless / (verbTotal || 1)).toFixed(3),
  slotlessPrintingsByFamily: Object.fromEntries([...slotlessFam.entries()].sort((a, b) => b[1] - a[1]).map(([f, n]) => [f, +(n / (sPrintSlotless || 1)).toFixed(3)])),
};

const out = {
  label: LABEL, files: FILES.map((f) => f.split('/').pop()), towns: N, errors, sizes: sizeN,
  within, withinNoOverviewEcho, window, hot, readsAs, verbatim, withinFamilies, slotless,
  classes: Object.fromEntries([...famStats.entries()].sort((a, b) => b[1] - a[1])),
  unruled: Object.fromEntries([...unruled.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 40).map(([k, u]) => [k, `${u.n} :: ${u.ex.slice(0, 120)}`])),
  captions: CAPTIONS.size,
};
writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ label: LABEL, towns: N, errors, within: Object.fromEntries(Object.entries(within).map(([k, v]) => [k, v.share])), sigBuckets: window.signature.repeated.buckets, strictBuckets: window.signatureStrict.repeated.buckets, explained: hot.strict.explained, pooled: readsAs.strict.pooled }));
