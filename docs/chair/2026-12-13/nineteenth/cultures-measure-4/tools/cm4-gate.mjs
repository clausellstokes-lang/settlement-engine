#!/usr/bin/env node
/**
 * cm4-gate.mjs (CULTURES MEASURE 4; a measure, it changes nothing under src or tests, and writes nothing but stdout).
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-4/tools/cm4-gate.mjs <renderDir> <render-plan.json> <saTipWorktree>
 *        --culture=<latin|greek|slavic> [--as=mixed] [--json=<out.json>]
 *
 * THE GATE'S MEASURE (N-12 point 4 (c)). For every rendered town of the culture, every printed line on every surface that
 * carries a word of the church's or of the druid's family is sorted:
 *   - by FAMILY (the word it carries: the house of worship and its priest; the tithe and income rows; the parish; the
 *     cathedral and the bishop; the monastery, its abbot and its abbess; the rites and the holy days; the village's
 *     layout lines; the governing chip; the powers' descriptions; the druid; the inquisition and heresy);
 *   - by WRITER (the source line whose literal text the printed line carries, found by searching src for the longest
 *     window of the line around the word; a short line names no writer);
 *   - by READER: which reader of the gate holds a twin for it, by execution. The town is born again through the pipeline
 *     exactly as the render births it (`sab-render.census.jsx`: the census dials, the row's size, crisis and `over`); its
 *     public prose is not composed (that composer imports a page component node cannot load, and the facts the twins read
 *     are the record's houses, which the prose does not move); then A COPY IN MEMORY is made, `{ ...town, config: { ...town.config, culture: AS } }`, with
 *     the culture alone changed to one the gate does not hold (AS, default `mixed`, the blend's key, which the gate reads
 *     as not held). Nothing is written to the town or anywhere. The copy is handed, with the printed line, to the
 *     readers of the gate as they stand at the South Asian lane's tip, imported from a read-only worktree of that tip
 *     OUTSIDE this tree: the leaf's `churchLineShown` (its phrase table) and `titleShownIn`; the description reader's
 *     identity-keyed twin sets (`institutionDescChurchTwins.js :: twinIdentityOf`, resolved as `institutionDescShown.js ::
 *     cultureWordsOf` resolves them, on the owner's page); and `chainNeedShown.js :: chainServiceShown`. A line no reader
 *     changes is NO READER (of U1c's kind, N-12 point 5 (a)).
 * Towns and printed lines per family, writer and reader, with the stored line and the twin each prints.
 */
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { resolve, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const [renderDir, planPath, wt, ...flags] = process.argv.slice(2);
const flag = (k, d) => (flags.find((f) => f.startsWith(`--${k}=`)) || `--${k}=${d}`).split('=').slice(1).join('=');
const CULTURE = flag('culture', 'latin'); const AS = flag('as', 'mixed'); const JSON_OUT = flag('json', '');

// THE WORDS. The church's family (ASIAN MEASURE 1's am-church-left.mjs regex, widened to the clergy, the monastery, the
// sacraments and the holy days) and the druid's, apart.
const CHURCH = /\b(church(es|yard)?|parish(es|ioners?)?|chapels?|cathedrals?|abbe(y|ys)|priory|priories|abbots?|abbess(es)?|friars?|friar(y|ies)|vicars?|vicarage|curates?|deacons?|bishops?|archbishops?|popes?|papal|parsons?|chaplains?|Sundays?|sabbath|baptis(m|ms|e|ed|ing|t|try)|christen(ing|ed)?|saints?|saint's|St\. [A-Z]|crucifix|vespers|matins|tithes?|(?<!\bthe )Mass\b(?! [Mm]igration)|(hear|heard|say|said|sing|sung|attend|attended|after|before|at) mass\b|steeple|belfr(y|ies)|church bells?|parochial|godparents?|holy water|confession(al)?|clergy(man|men)?|ecclesiastical|sacrament(s|al)?|pulpit|indulgences?|dispensations?|canon law|monks?|nuns?|monaster(y|ies)|monastic|convents?|cloisters?|novices?|prelates?|diocese|synod|psalms?|gospels?|inquisit(ion|ors?)|heres(y|ies)|heretics?)\b/i;
// The holy days, matched with their capital (the verb "lent" and "the advent of" are not the church's); "cleric" is the
// game's own word for a priest of any god, and is not counted.
const HOLY = /\b(Easter|Christmas|Advent|Pentecost|Candlemas|Michaelmas|Whitsun)\b/;
const DRUID = /\b(druids?|druidic|archdruid|Druid Circle)\b/i;
const FAMILIES = [
  ['the governing chip', /\bchurch (sway|guidance)\b/i],
  ["the village's layout lines", /church,? (and )?green|Church and green|church hill|below the church|its church\b|around the church|church square/i],
  ["the powers' descriptions", /Church institutions|Church holds|Church authority|church holds little|Major church institutions|from the pulpit|Clergy operate|clergy's opinion/i],
  ['the druid', DRUID],
  ['the tithe and the income rows', /\btithes?\b|Indulgences|dispensations|poor box/i],
  ['the monastery, its abbot and its abbess', /\b(abbots?|abbess(es)?|abbe(y|ys)|priory|priories|monks?|nuns?|monaster(y|ies)|monastic|friars?|friar(y|ies)|convents?|cloisters?|novices?)\b/i],
  ['the cathedral and the bishop', /\b(cathedrals?|bishops?|archbishops?|diocese|prelates?|synod)\b/i],
  ['the parish', /\b(parish(es|ioners?)?|parochial)\b/i],
  ['the rites and the holy days', /\b(Mass|mass|Sundays?|sabbath|baptis\w*|christen\w*|godparents?|confession(al)?|holy water|saints?|saint's|St\. [A-Z]|crucifix|vespers|matins|sacrament\w*|Easter|Christmas|Advent|Pentecost|canon law|psalms?|gospels?|popes?|papal)\b/],
  ['the inquisition and heresy', /\b(inquisit\w*|heres(y|ies)|heretics?)\b/i],
  ['the house of worship and its priest', /./],
];
const familyOf = (l) => FAMILIES.find(([, re]) => re.test(l))[0];

// THE WRITERS: every source file under src, searched for a window of the printed line around the word.
const SKIP = /churchLinesElsewhere\.js$|institutionDescChurchTwins\.js$|\.test\.|\/__tests__\//;
const files = [];
(function walk(d) { for (const n of readdirSync(d)) { const p = join(d, n); const st = statSync(p); if (st.isDirectory()) walk(p); else if (/\.(js|jsx|mjs)$/.test(n) && !SKIP.test(p)) files.push({ path: relative(ROOT, p), text: readFileSync(p, 'utf8') }); } })(join(ROOT, 'src'));
const writerCache = new Map();
function writerOf(line, re) {
  const m = line.match(re); if (!m) return '(no word)';
  const at = m.index, end = at + m[0].length; const key = line.slice(Math.max(0, at - 60), end + 60);
  if (writerCache.has(key)) return writerCache.get(key);
  let found = null;
  outer: for (const [l, r] of [[60, 60], [40, 40], [60, 0], [0, 60], [30, 30], [40, 0], [0, 40], [20, 20], [25, 0], [0, 25], [12, 12]]) {
    const win = line.slice(Math.max(0, at - l), Math.min(line.length, end + r));
    if (win.length < 20 || /\d/.test(win)) continue;
    for (const f of files) { const i = f.text.indexOf(win); if (i >= 0) { found = `${f.path}:${f.text.slice(0, i).split('\n').length}`; break outer; } }
  }
  const out = found || (line.length < 24 ? '(short line: many writers)' : '(no literal window found: a composed line)');
  writerCache.set(key, out); return out;
}

// THE READERS, at the South Asian lane's tip (the read-only worktree), and the birth, at this base.
const W = (p) => resolve(wt, p);
const L = await import(W('src/domain/display/churchLinesElsewhere.js'));
const T = await import(W('src/domain/display/institutionDescChurchTwins.js'));
const C = await import(W('src/domain/display/chainNeedShown.js'));
const { resolveSibling } = await import(W('src/domain/facts/drawDeclared.js'));
const { factsOf } = await import(W('src/domain/facts/factsOf.js'));
const descTwin = (line, copy) => {
  const id = T.twinIdentityOf(line); if (id === null) return null;
  const shown = resolveSibling(id, T.DESC_CHURCH_TWIN_SETS, { facts: () => factsOf(copy), poolId: 'institutionDescChurchTwins:DESC_CHURCH_TWIN_SETS', surface: 'institutions', drawKind: 'H' });
  return typeof shown === 'string' && shown !== id ? shown : null;
};
const { generateSettlementPipeline } = await import(resolve(ROOT, 'src/generators/generateSettlementPipeline.js'));
const { birthConfig, loadGenerationLawPayloads } = await import(resolve(ROOT, 'src/domain/density/densityCreateBoundary.js'));
const { DEFAULT_CONFIG } = await import(resolve(ROOT, 'src/store/configSlice.js'));
const { DIALS } = await import(resolve(ROOT, 'tests/components/pageCensusWalk.shared.mjs'));
await loadGenerationLawPayloads();

const plan = new Map(JSON.parse(readFileSync(planPath, 'utf8')).map((r) => [r.seed, r]));
const towns = readdirSync(join(renderDir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(renderDir, 'rows', f), 'utf8'))).filter((t) => t.culture === CULTURE);
const per = new Map(); const druidBy = new Map(); const fam = new Map(); const reader = new Map(); let lineN = 0; const townsWith = new Set();
const add = (m, k, seed) => { const e = m.get(k) || { towns: new Set(), lines: 0 }; e.towns.add(seed); e.lines += 1; m.set(k, e); return e; };
for (const t of towns) {
  const row = plan.get(t.seed); if (!row) { console.error(`no plan row for ${t.seed}`); continue; }
  const cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: row.size, ...(row.crisis ? { selectedStresses: [row.crisis], selectedStressesRandom: false } : {}), ...(row.over || {}) });
  const town = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} });
  const copy = { ...town, config: { ...town.config, culture: AS } };
  for (const [surface, ls] of Object.entries(t.views)) for (const l of ls) {
    if (typeof l !== 'string') continue;
    const isC = CHURCH.test(l) || HOLY.test(l), isD = DRUID.test(l); if (!isC && !isD) continue;
    lineN += 1; townsWith.add(t.seed);
    const family = familyOf(l); const w = writerOf(l, isD && family === 'the druid' ? DRUID : CHURCH.test(l) ? CHURCH : HOLY);
    let by = 'NO READER', shown = l;
    const a = L.churchLineShown(l, copy); if (a !== l) { by = 'the leaf (churchLineShown)'; shown = a; }
    else { const b = descTwin(l, copy); if (b) { by = 'the description twins (institutionDescShown)'; shown = b; }
      else { const c = L.titleShownIn(l, copy); if (c !== l) { by = 'the leaf (titleShownIn)'; shown = c; }
        else { const d = C.chainServiceShown(l, copy); if (d !== l) { by = 'chainNeedShown (chainServiceShown)'; shown = d; }
          else if (l.trim().toLowerCase() === 'church' && L.churchTagsShown(['church'], copy).length === 0) { by = 'the leaf (churchTagsShown)'; shown = '(not printed)'; }
          // A fragment the product prints as its own element, which the render reads inside a composed line: the governing
          // chip (its own pill) and a chain card's service phrase (chainNeedLine reads chainServiceShown on the service).
          else { const chip = l.match(/church (sway|guidance)/); const svc = l.match(/Cathedral repairs/i);
            if (chip) { by = 'the leaf (churchLineShown, on the chip)'; shown = l.replace(chip[0], L.churchLineShown(chip[0], copy)); }
            else if (svc) { const w2 = C.chainServiceShown(svc[0], copy); if (w2 !== svc[0]) { by = 'chainNeedShown (chainServiceShown, on the service)'; shown = l.replace(svc[0], w2.charAt(0).toUpperCase() + w2.slice(1)); } } } } } }
    const still = shown !== '(not printed)' && (CHURCH.test(shown) || HOLY.test(shown) || DRUID.test(shown));
    if (family === 'the druid') add(druidBy, (t.institutions || []).includes('Druid Circle') ? 'in a town that holds the Druid Circle' : 'in a town without it', t.seed);
    const e = add(per, `${family}\t${w}\t${by}${by !== 'NO READER' && still ? ' (a church or druid word remains)' : ''}`, t.seed);
    e.sample ||= { surface, old: l.slice(0, 220), shown: shown.slice(0, 220) };
    add(fam, family, t.seed); add(reader, by, t.seed);
  }
}
const out = [];
out.push(`## cm4-gate over ${towns.length} ${CULTURE} dossiers (${renderDir}), the copy's culture: ${AS}`);
out.push(`\ntowns with a church or druid word: ${townsWith.size}; printed lines: ${lineN}\n`);
out.push('| family | towns | printed lines |'); out.push('|---|---|---|');
for (const [k, e] of [...fam].sort((a, b) => b[1].lines - a[1].lines)) out.push(`| ${k} | ${e.towns.size} | ${e.lines} |`);
out.push('\n| the druid\'s lines | towns | printed lines |'); out.push('|---|---|---|');
for (const [k, e] of druidBy) out.push(`| ${k} | ${e.towns.size} | ${e.lines} |`);
out.push(`| towns that hold the Druid Circle | ${towns.filter((t) => (t.institutions || []).includes('Druid Circle')).length} | |`);
out.push('\n| reader | towns | printed lines |'); out.push('|---|---|---|');
for (const [k, e] of [...reader].sort((a, b) => b[1].lines - a[1].lines)) out.push(`| ${k} | ${e.towns.size} | ${e.lines} |`);
out.push('\n| family | writer | reader | towns | lines | surface | stored | as the copy prints it |'); out.push('|---|---|---|---|---|---|---|---|');
const esc = (s) => String(s).replace(/\|/g, '/').replace(/\n/g, ' ');
for (const [k, e] of [...per].sort((a, b) => a[0].localeCompare(b[0]) || b[1].towns.size - a[1].towns.size)) {
  const [f, w, r] = k.split('\t'); out.push(`| ${f} | ${w} | ${r} | ${e.towns.size} | ${e.lines} | ${e.sample.surface} | ${esc(e.sample.old)} | ${e.sample.old === e.sample.shown ? '(as stored)' : esc(e.sample.shown)} |`);
}
console.log(out.join('\n'));
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify([...per].map(([k, e]) => ({ key: k, towns: [...e.towns], lines: e.lines, sample: e.sample }))));
