#!/usr/bin/env node
// q1-sites.mjs (STAPLE MEASURE 1, a reader's tool): census of src/ lines that presume bread grain as THE staple.
// Usage: node q1-sites.mjs <repoRoot> <outDir>
// Read-only over the repo; writes <outDir>/sites.tsv (file,line,term,kind,text),
// <outDir>/sites-full.tsv (adds ctx = code|string|regex|comment, and cluster id),
// <outDir>/rice.tsv (every \brice\b line), and prints a summary.
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(process.argv[2] || process.cwd());
const outDir = path.resolve(process.argv[3] || '.');
fs.mkdirSync(outDir, { recursive: true });
const srcRoot = path.join(repoRoot, 'src');
const EXT = new Set(['.js', '.jsx', '.mjs', '.ts', '.tsx', '.json']);

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (EXT.has(path.extname(e.name))) acc.push(p);
  }
  return acc;
}

// ---- lexer: per-character context (c=code, s=string, r=regex, m=comment) ----
function contexts(src) {
  const ctx = new Uint8Array(src.length); // 0 code 1 string 2 regex 3 comment
  let i = 0; let prevSig = '';
  const tplStack = []; // brace depth for template-literal ${ }
  let braceDepth = 0;
  while (i < src.length) {
    const ch = src[i], nx = src[i + 1];
    if (ch === '/' && nx === '/') { while (i < src.length && src[i] !== '\n') ctx[i++] = 3; continue; }
    if (ch === '/' && nx === '*') { const j = src.indexOf('*/', i + 2); const end = j < 0 ? src.length : j + 2; while (i < end) ctx[i++] = 3; continue; }
    if (ch === '"' || ch === "'") {
      ctx[i++] = 1;
      while (i < src.length && src[i] !== ch && src[i] !== '\n') { if (src[i] === '\\') ctx[i++] = 1; ctx[i++] = 1; }
      ctx[i++] = 1; prevSig = 'a'; continue;
    }
    if (ch === '`' || (ch === '}' && tplStack.length && tplStack[tplStack.length - 1] === braceDepth)) {
      if (ch === '}') { tplStack.pop(); }
      ctx[i++] = 1;
      while (i < src.length && src[i] !== '`') {
        if (src[i] === '\\') { ctx[i++] = 1; ctx[i++] = 1; continue; }
        if (src[i] === '$' && src[i + 1] === '{') { ctx[i++] = 1; ctx[i++] = 1; tplStack.push(braceDepth); break; }
        ctx[i++] = 1;
      }
      if (src[i] === '`') { ctx[i++] = 1; }
      prevSig = 'a'; continue;
    }
    if (ch === '/' && (prevSig === '' || '(,=:[!&|?{};+-*%<>~^'.includes(prevSig) || prevSig === 'K')) {
      // regex literal
      let j = i + 1, inClass = false, ok = false;
      while (j < src.length && src[j] !== '\n') {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === '[') inClass = true; else if (src[j] === ']') inClass = false;
        else if (src[j] === '/' && !inClass) { ok = true; break; }
        j++;
      }
      if (ok) { j++; while (/[a-z]/.test(src[j] || '')) j++; while (i < j) ctx[i++] = 2; prevSig = 'a'; continue; }
    }
    if (ch === '{') braceDepth++;
    if (ch === '}') braceDepth--;
    if (!/\s/.test(ch)) {
      if (/[A-Za-z0-9_$]/.test(ch)) {
        let j = i; while (j < src.length && /[A-Za-z0-9_$]/.test(src[j])) j++;
        const w = src.slice(i, j);
        prevSig = /^(return|typeof|case|in|of|void|yield|await|delete|throw|new)$/.test(w) ? 'K' : 'a';
        i = j; continue;
      }
      prevSig = ch === ')' || ch === ']' ? 'a' : ch;
    }
    i++;
  }
  return ctx;
}

// ---- terms: tokens split on non-word, snake and camel boundaries ----
const TERM_OF = new Map(Object.entries({
  grain: 'grain', grains: 'grain', granary: 'granary', granaries: 'granary', granar: 'granary', granari: 'granary', granaried: 'granary',
  bread: 'bread', breads: 'bread', flatbreads: 'bread', breadsupply: 'bread', breadprice: 'bread',
  baker: 'baker', bakers: 'baker', bakery: 'baker', bakeries: 'baker', bakehouse: 'baker', bakehouses: 'baker', baking: 'baker',
  flour: 'flour', mill: 'mill', mills: 'mill', miller: 'mill', millers: 'mill', milled: 'mill', milling: 'mill', windmill: 'mill', windmills: 'mill', watermill: 'mill', gristmill: 'mill',
  staple: 'staple', staples: 'staple', harvest: 'harvest', harvests: 'harvest', harvested: 'harvest',
  porridge: 'porridge', rye: 'rye', wheat: 'wheat', barley: 'barley', oats: 'oats', millet: 'millet', hardtack: 'bread',
}));
const COMPOUND = /\b(river_mills|grain_fields|fertile_floodplain)\b/gi;

function tokensWithPos(line) {
  const out = [];
  const re = /[A-Za-z0-9_]+/g; let m;
  while ((m = re.exec(line))) {
    const raw = m[0];
    // split snake and camel, keep offsets
    const parts = raw.replace(/([a-z0-9])([A-Z])/g, '$1\u0000$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1\u0000$2').split(/[_\u0000]/);
    let off = 0;
    for (const p of parts) { const at = raw.indexOf(p, off); out.push({ w: p.toLowerCase(), pos: m.index + at, raw }); off = at + p.length; }
  }
  return out;
}

// false positives, by line text
const FP = [
  /wood[- ]?grain|grain of (the )?(wood|timber|stone|leather|paper)|against the grain|fine[- ]grain|coarse[- ]grain|paper[- ]grain|grain(ed)? leather|grain direction|film grain|noise grain|grain texture|snapToGrain|grain size/i,
];
const ORE_TIMBER_MILL = /\b(saw|saws|sawing|sawn|planks?|beams?|fulled|fuller|sawmill|ore|stamp|timber|lumber|smelt|fulling|cloth|paper[- ]?mill|powder|gunpowder|oil[- ]?mill|ink|crush|stone)\b|sawmill|lumber/i;
const BAKE_GFX = /\b(ao|texture|lighting|shader|float32|cpu|gpu|mesh|kiln|brick|pottery|clay|tile|ceramic)\b|bakeAO|aoBake|pre-?bak|re-?bak/i;
const HARVEST_NONFOOD = /timber_harvest|harvest(ing)? (timber|wood|lumber|ice|souls|data|secrets|organs)|date_palm_harvest|harvest_pressure|harvestPressure|harvest-pressure/i;

const GRAIN_NOT_FOOD = /TERRAIN_GRAIN|regionalGrain|regional-grain|::grain::|grainAxes|grain\.(axis|normal|dx|dy)|grainAmp|ARTERIAL_GRAIN|MEETING_MARK_GRAINS|mark: grain|paper tooth|GRAIN_TILES|word-grained|grain of (truth|sand|salt)/i;

// ---- kind rules ----
const GOODS_FILES = /src\/(data\/supplyGoods\.js|domain\/region\/goodsCatalog\.js|data\/commodit|domain\/display\/commoditiesShown\.js)/;
const LAND_FILES = /src\/(generators\/(foodLand|foodGenerator)\.js|generators\/economy\/foodBalance\.js|.*isolationSupport\.js|domain\/worldPulse\/foodStockpile\.js|domain\/foodways\.js)/;
const CHAIN_FILES = /src\/(generators\/(computeActiveChains|resourceGenerator)\.js|data\/(resourceChains|supplyChainData|supplyRecipes|institutionalCatalog|institutionServices|resourceData|economicData|catalog[^/]*|institutions?[^/]*Catalog[^/]*)\.js)/;
const READER_FILES = /src\/domain\/(coherence|projection|facts)\/|tradeList|primaryTradeLists|tradeDependenc|crisisDependence/;
const DISPLAY_PATH = /\.jsx$|\/display\/|\/prose\/|Prose|prose|\/copy\/|\/voices\/|\/people\/|dailyLife|narrative|Desc|Colour|news|said|arrival|history|\.generated\.js$/i;

const LAND_TEXT = /food ?source|foodSource|isGrainFoodSource|acre|agricultur|yield|land(Of|Share)?\b|grownShare|hinterland|stockpile|stock\b|months|need\b|capacity|cropVariance|foodLand|foodSecurity|NO_SOURCE/i;
const CHAIN_TEXT = /grain_fields|fertile_floodplain|river_mills|chain|institution|inst[A-Z_]|has(Mill|Bakery|Granary|Farm)|\b(mill|bakery|bakers?|granary|granaries|farmland|farm|miller)['"]?\s*[:,\]]|recipe|produces|consumes|inputs?|outputs?|workers?|staff|house\b|guild|roster|category|resource/i;
const READER_TEXT = /import|necessit|tradeDepend|dependenc|\.test\(|\.match\(|includes\(|RegExp|\/[^/\n]*grain[^/\n]*\/|GRAIN_[A-Z]|grainLeg|treaty|tribute|relief|primaryExports|exports?\b|imports?\b|coherence|projection|hookTruth/i;
const FAMINE_TEXT = /famine|shortage|starv|hunger|hungry|scarc|dearth|ration|price of (grain|bread)|months of grain|harvest (fail|failed|failure|blight)|failed harvest|bad harvest|poor harvest|\blean\b|bread[_ -]riot|\briots?\b|empty granar|\bsiege|run(s)? (out|dry|low)|spoil|blight|drought/i;

function classify(rel, text, ctxKind0, term) {
  const ctxKind = ctxKind0 === 'key' ? 'code' : ctxKind0;
  if (GOODS_FILES.test(rel)) return 'f-goods-table';
  const t = text;
  const code = ctxKind !== 'string' || /^\s*['"]?[a-z_]+['"]?\s*:/.test(t);
  if (/grain_fields|fertile_floodplain|river_mills/i.test(t) && !DISPLAY_PATH.test(rel)) return 'b-chain-house';
  if (LAND_FILES.test(rel)) {
    if (READER_TEXT.test(t) && /import|GRAIN_|hasImportProcessor|necessit/i.test(t)) return 'c-import-reader';
    if (FAMINE_TEXT.test(t) && ctxKind === 'string') return 'd-famine-shortage-words';
    if (ctxKind === 'string' && !LAND_TEXT.test(t) && /\s\w+\s\w+\s/.test(t)) return 'e-display-words';
    return 'a-food-source-land';
  }
  if (CHAIN_FILES.test(rel)) {
    if (ctxKind === 'string' && /\s\w+\s\w+\s\w+\s/.test(t) && !CHAIN_TEXT.test(t)) return FAMINE_TEXT.test(t) ? 'd-famine-shortage-words' : 'e-display-words';
    if (READER_TEXT.test(t) && /import|necessit|tradeDepend|dependenc/i.test(t)) return 'c-import-reader';
    return 'b-chain-house';
  }
  if (ctxKind === 'regex' || (code && READER_FILES.test(rel) && READER_TEXT.test(t))) return 'c-import-reader';
  if (code && ctxKind !== 'string' && READER_TEXT.test(t) && /import|necessit|tradeDepend|dependenc|test\(|match\(|includes\(/.test(t)) return 'c-import-reader';
  if (ctxKind === 'code' && !DISPLAY_PATH.test(rel)) {
    if (/stockpile|foodSource|foodLand|grownShare|acre|yield/i.test(t)) return 'a-food-source-land';
    if (CHAIN_TEXT.test(t) || /granary|mill|baker|bakery/i.test(term)) return 'b-chain-house';
    if (READER_TEXT.test(t)) return 'c-import-reader';
  }
  const words = t.replace(/(needs|excludes|requires|when|tags)\s*:\s*\[[^\]]*\]/g, '');
  if (FAMINE_TEXT.test(words)) return 'd-famine-shortage-words';
  return 'e-display-words';
}

const files = walk(srcRoot).sort().filter(f => !/[\\/]samples[\\/].*\.json$/.test(f));
const rows = []; const riceRows = [];
for (const f of files) {
  const rel = path.relative(repoRoot, f).split(path.sep).join('/');
  const src = fs.readFileSync(f, 'utf8');
  const ctx = path.extname(f) === '.json' ? new Uint8Array(src.length).fill(1) : contexts(src);
  const lines = src.split('\n');
  let base = 0;
  lines.forEach((line, idx) => {
    if (/\brice\b/i.test(line)) riceRows.push([rel, idx + 1, line.trim().slice(0, 160)]);
    const hits = [];
    let m; COMPOUND.lastIndex = 0;
    while ((m = COMPOUND.exec(line))) hits.push({ term: m[1].toLowerCase(), pos: m.index });
    for (const tk of tokensWithPos(line)) {
      const term = TERM_OF.get(tk.w);
      if (!term) continue;
      if (/^(river_mills|grain_fields|fertile_floodplain)$/i.test(tk.raw)) continue; // counted as compound
      if (term === 'mill' && ORE_TIMBER_MILL.test(line) && !/grain|flour|bread|baker|river_mills/i.test(line)) continue;
      if (term === 'grain' && (/design\/organic\/material|townCartography\/|townMap\/arch\/|townMap\/townLayoutV2|envoyChanceMeeting/.test(rel) || GRAIN_NOT_FOOD.test(line))) continue;
      if (term === 'staple' && /REAGENT_STAPLE|reagentStaple|staple export/i.test(line)) continue;
      if (term === 'flour' && /flourish|FLOUR_(PROSPERITY|LEGITIMACY|MIN_DWELL|DURATION|COOLDOWN)|flourCond/i.test(tk.raw)) continue;
      if (term === 'baker' && tk.w === 'baking' && BAKE_GFX.test(line)) continue;
      if (term === 'harvest' && HARVEST_NONFOOD.test(line) && !/grain|food/i.test(line)) continue;
      hits.push({ term, pos: tk.pos });
    }
    if (!hits.length) { base += line.length + 1; return; }
    if (FP.some(re => re.test(line)) && !hits.some(h => !['grain'].includes(h.term))) { base += line.length + 1; return; }
    // context of the first hit; a line is 'comment' only if every hit is in a comment
    const kinds = hits.map(h => {
      const at = base + h.pos; const k = ['code', 'string', 'regex', 'comment'][ctx[at] ?? 0];
      if (k !== 'string' || path.extname(f) === '.json') return k;
      let a = at, b = at; while (a > 0 && ctx[a - 1] === 1 && src[a - 1] !== '\n') a--; while (b < src.length && ctx[b] === 1 && src[b] !== '\n') b++;
      const lit = src.slice(a, b).replace(/^['"`]|['"`]$/g, '');
      return lit.trim().split(/\s+/).length <= 3 ? 'key' : 'string';
    });
    const ctxKind = kinds.includes('regex') ? 'regex' : kinds.includes('code') ? 'code' : kinds.includes('key') ? 'key' : kinds.includes('string') ? 'string' : 'comment';
    const terms = [...new Set(hits.map(h => h.term))].join(',');
    const text = line.trim().replace(/\t/g, ' ').slice(0, 160);
    const kind = classify(rel, line, ctxKind, terms);
    rows.push({ rel, line: idx + 1, terms, kind, text, ctxKind });
    base += line.length + 1;
  });
}

// clusters: consecutive non-comment lines (gap <= 1) in one file with the same kind
let cid = 0; let prev = null;
for (const r of rows) {
  if (r.ctxKind === 'comment') { r.cluster = ''; continue; }
  if (prev && prev.rel === r.rel && prev.kind === r.kind && r.line - prev.line <= 1) r.cluster = prev.cluster;
  else r.cluster = String(++cid);
  prev = r;
}

const tsv = v => String(v).replace(/[\t\n]/g, ' ');
fs.writeFileSync(path.join(outDir, 'sites.tsv'), ['file\tline\tterm\tkind\ttext', ...rows.filter(r => r.ctxKind !== 'comment').map(r => [r.rel, r.line, r.terms, r.kind, r.text].map(tsv).join('\t'))].join('\n') + '\n');
fs.writeFileSync(path.join(outDir, 'sites-full.tsv'), ['file\tline\tterm\tkind\tctx\tcluster\ttext', ...rows.map(r => [r.rel, r.line, r.terms, r.kind, r.ctxKind, r.cluster, r.text].map(tsv).join('\t'))].join('\n') + '\n');
fs.writeFileSync(path.join(outDir, 'rice.tsv'), ['file\tline\ttext', ...riceRows.map(r => r.map(tsv).join('\t'))].join('\n') + '\n');

const live = rows.filter(r => r.ctxKind !== 'comment');
const count = (arr, key) => arr.reduce((o, r) => ((o[key(r)] = (o[key(r)] || 0) + 1), o), {});
const byKind = count(live, r => r.kind);
const clustersByKind = {};
for (const r of live) (clustersByKind[r.kind] ||= new Set()).add(r.cluster);
const byDir = count(live, r => path.posix.dirname(r.rel).split('/').slice(0, 3).join('/'));
console.log(`files scanned: ${files.length}; candidate lines (non-comment): ${live.length}; comment-only lines dropped: ${rows.length - live.length}; files with hits: ${new Set(live.map(r => r.rel)).size}`);
console.log('\nby kind: lines / clusters');
for (const k of Object.keys(byKind).sort()) console.log(`  ${k.padEnd(26)} ${String(byKind[k]).padStart(5)} / ${clustersByKind[k].size}`);
console.log('\nby top directory (lines)');
for (const [d, n] of Object.entries(byDir).sort((a, b) => b[1] - a[1])) console.log(`  ${d.padEnd(32)} ${n}`);
console.log(`\nrice lines: ${riceRows.length}`);
