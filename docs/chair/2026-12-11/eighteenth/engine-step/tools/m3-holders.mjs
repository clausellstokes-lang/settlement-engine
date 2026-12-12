#!/usr/bin/env node
// m3-holders.mjs: row M3 of the engine-step measure, "what holds it".
//
// Walks tests/ and docs/ (and every stored JSON fixture, baseline, golden, register or snapshot
// outside src/) for the files that HOLD values of the supply fields a town record carries
// (economicState.primaryImports / primaryExports / necessityImports / localProduction / transit /
// activeChains / foodSecurity.foodRecord / tradeDependencies / incomeSources, and resourceAnalysis),
// counts what each holds, and writes docs/chair/2026-12-11/eighteenth/engine-step/data/m3-holders.md.
//
// Read-only over the tree. Node built-ins only; it imports src/data/supplyGoods.js (a pure data
// module with no imports) for the vocabulary of today's label strings. Rerunnable:
//   node docs/chair/2026-12-11/eighteenth/engine-step/tools/m3-holders.mjs
//
// Hand-judged columns (kind, what moves it, the governing sentence) come from the HAND table below,
// filled after reading each holder's header; the governing sentence is located by phrase at run
// time, so its file:line follows the tree. Every other row is classified by rule (marked "auto").

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../../../..');
const OUT_REL = 'docs/chair/2026-12-11/eighteenth/engine-step/data/m3-holders.md';
const SELF = new Set([OUT_REL, relative(ROOT, fileURLToPath(import.meta.url))]);
const MAX_BYTES = 40 * 1024 * 1024;

const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();

// ── vocabulary ─────────────────────────────────────────────────────────────────────────────────
const goods = await import(pathToFileURL(join(ROOT, 'src/data/supplyGoods.js')).href);
const vocab = new Set();
for (const g of Object.values(goods.SUPPLY_GOODS)) for (const n of g.names) vocab.add(n);
for (const k of Object.keys(goods.SUPPLY_COMPOUND_NAMES)) vocab.add(k);
// Only names that read as a printed label (a capital first letter, and a space or four letters).
// Lower-case one-word names ('fish', 'grain') are also keys and identifiers: counting them is noise.
const LABELS = [...vocab].filter((n) => /^[A-Z]/.test(n) && (n.includes(' ') || n.length >= 4));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ALT = LABELS.slice().sort((a, b) => b.length - a.length).map(esc).join('|');
const QUOTED = new RegExp(`(["'\`])(${ALT})\\1`, 'g');
const MULTI = LABELS.filter((n) => n.includes(' '));
const BARE = new RegExp(`(?<![A-Za-z])(${MULTI.slice().sort((a, b) => b.length - a.length).map(esc).join('|')})(?![A-Za-z])`, 'g');

const FIELDS = ['primaryImports', 'primaryExports', 'necessityImports', 'localProduction', 'transit', 'activeChains', 'foodRecord', 'tradeDependencies', 'incomeSources', 'resourceAnalysis'];
const LIST_FIELDS = new Set(['primaryImports', 'primaryExports', 'necessityImports', 'localProduction']);
const FIELD_RE = /\b(primaryImports|primaryExports|necessityImports|localProduction|activeChains|foodRecord|tradeDependencies|incomeSources|resourceAnalysis)\b|economicState\.transit\b/g;
const PIN_RE = /\.(toEqual|toStrictEqual)\(\s*[[\]'"`{]|\.toHaveLength\(\s*\d|\.toBe\(\s*(\d|['"`])|\.toContain\(\s*['"`]|\.toMatchObject\(|\.toMatchInlineSnapshot\(/;
const GEN_RE = /generateSettlement|goldenCorpus|goldenMasterCorpus|readerCorpus|composeReaderRegion|birthConfig|soak-review\/corpus|dossierCorpus|generateFromConfig|runPipeline\(|censusPlan/;
const HEX64 = /['"`][0-9a-f]{64}['"`]/g;
const KEY_RE = /trade|export|import|chain|goods|income|food|resource|supply|P12|F4/i;

// ── the HAND table: holders read by hand, most consequential first ─────────────────────────────
// rule: [file, phrase] pairs; the phrase is found in the file at run time and quoted as a clause.
const DOOR = ['tests/helpers/goldenRecordDoor.js', 'REFUSES unless a signed shift record on disk authorizes exactly the move'];
const DOOR_OWNER = ['tests/helpers/goldenRecordDoor.js', "'re-record': 'owner'"];
const HAND = [
  { path: 'tests/fixtures/generator-golden-master.json', kind: 'golden (hash manifest)', moves: 'CONTENT', fields: 'whole record (every field)', rule: [DOOR, DOOR_OWNER, ['tests/property/generatorGoldenMaster.test.js', 'Re-recording without adding a row is a deleted alarm.']], note: 'sha256 of the whole town per row; the last close moved 222 rows incl. resourceAnalysis.imports 36' },
  { path: 'tests/lint/generatorVersionRelease.test.js', kind: 'pin (golden digest per release)', moves: 'CONTENT', fields: 'via the golden manifest', rule: [['tests/lint/generatorVersionRelease.test.js', "A release's own signing step appends its row."]], note: 'a moved golden forces a new GENERATOR_VERSION' },
  { path: 'tests/domain/worldFactRederive.test.js', kind: 'pin (sha256 of both golden files + corpus re-derive)', moves: 'CONTENT', fields: 'whole record via the goldens', rule: [['tests/domain/worldFactRederive.test.js', 'A7 \u2014 THE GOLDENS CANNOT SEE ANY OF IT']], note: 'each close appends a comment line and the new sha beside the pin' },
  { path: 'tests/fixtures/dossier-prose-manifest-golden.json', kind: 'golden (prose hash manifest)', moves: 'CONTENT', fields: 'composed dossier prose (the economy desk reads the lists)', rule: [['tests/property/dossierProseManifest.test.js', 'The fixture moves only through the signed door']], note: '525 towns x dm/player' },
  { path: 'tests/fixtures/herald-knowledge-desk-golden.json', kind: 'golden (realm Herald)', moves: 'CONTENT', fields: 'primaryImports (proven: BIRTH-1 moved one beat)', rule: [['tests/property/heraldKnowledgeDeskGolden.test.js', 'the door refuses without a signed record naming this surface']], note: 'tierResourceDynamics.resourceEconomicRole reads the import list by name' },
  { path: 'tests/generators/generationForkCensus.test.js', kind: 'pin (GOLDEN_CONTROL_HASH, 1 town)', moves: 'CONTENT', fields: 'whole record of the control row', rule: [['tests/generators/generationForkCensus.test.js', 'file and takes no update flag']], note: 'the control row equals a golden row; moved at every close' },
  { path: 'tests/domain/editWorldFactResources.test.js', kind: 'pin (3 towns x derived/replay sha256)', moves: 'CONTENT', fields: 'whole record', rule: [['tests/domain/editWorldFactResources.test.js', 'CAPTURED BY COPY AND NEVER RE-RECORDED']], note: 'row 21 derived equals the golden control hash' },
  { path: 'tests/pdf/__snapshots__/goldenViewModel.test.js.snap', kind: 'snapshot (1 seed)', moves: 'CONTENT + WORDS', fields: 'topExport.label', rule: [['tests/pdf/goldenViewModel.test.js', 'surfaced for review (not auto-updated)'], DOOR], note: 'registered golden surface' },
  { path: 'scripts/census/sameness-census.register.json', kind: 'register (corpus census, 150 a size)', moves: 'CONTENT + WORDS', fields: 'printed slots keyed by primaryExports[] / activeChains[].outputs[] / localProduction[]', rule: [['scripts/census/sameness-census.register.json', 'A CEILING ONLY TIGHTENS']], note: 'moved by scripts/sameness-census.mjs --write' },
  { path: 'tests/lint/presumedThings.register.json', kind: 'register (corpus lines, shrink-only)', moves: 'CONTENT + WORDS', fields: 'printed lines by record path', rule: [['tests/lint/presumedThings.register.json', 'A row is never added to absorb a new line.']], note: 'arm2 = 360 births' },
  { path: 'scripts/census/pool-dominance.register.json', kind: 'register (pool ceilings on one corpus)', moves: 'CONTENT', fields: 'drawn pools incl. trade lines', rule: [['scripts/census/pool-dominance.register.json', "through --rebase, on a chair's ruling"]], note: 'ceilings only lowered (--tighten)' },
  { path: 'scripts/census/page-census.register.json', kind: 'register (rendered-dossier census)', moves: 'CONTENT', fields: 'gap/resource rows (F4 joins P12ore/coal/quarry/saw)', rule: [['scripts/census/page-census.register.json', 'it ONLY FALLS, through scripts/census/page-census.mjs --shrink']], note: '720 births' },
  { path: 'tests/fixtures/readerValidationOnPage.births.json', kind: 'fixture (4 captured births, hand-trimmed)', moves: 'WORDS', fields: 'resourceAnalysis gaps, economicState lists', rule: [['tests/components/readerValidationOnPage.test.js', 'hand-trimmed to the fields the three tabs and the PDF view model read']], note: 'stored input; no re-record rule' },
  { path: 'tests/fixtures/goods-matcher-identity-corpus.json', kind: 'fixture (label corpus)', moves: 'WORDS', fields: 'label strings', rule: [['tests/fixtures/goods-matcher-identity-corpus.json', 'Regenerating it from the cured tree is a STOP']], note: 'pre-feature golden of the goods matcher' },
  { path: 'tests/joins/supplyGoods.test.js', kind: 'pin (walks today\'s tables)', moves: 'WORDS', fields: 'label strings of every supply table', rule: [['tests/joins/supplyGoods.test.js', "THIS FILE WALKS TODAY'S TABLES THEMSELVES"]], note: 'reds on a new label with no entry in supplyGoods.js' },
  { path: 'tests/lint/presumedThings.widened.register.json', kind: 'register (source literals, shrink-only)', moves: 'WORDS', fields: 'src literals naming things', rule: [['tests/lint/presumedThings.widened.register.json', 'Written only through its door, scripts/presumed-things-door.mjs']], note: '' },
  { path: 'tests/lint/presumptionClasses.register.json', kind: 'register (source lines, shrink-only)', moves: 'WORDS', fields: 'src lines with class words', rule: [['tests/lint/presumptionClasses.register.json', 'Written ONLY by scripts/presumption-classes-door.mjs']], note: '' },
  { path: 'tests/fixtures/legacy-saves/april-2026-v1.json', kind: 'stored town (save museum, real)', moves: 'NEITHER (must load forever)', fields: 'old-shape economicState', rule: [['tests/fixtures/save-museum/manifest.js', 'must accept EVERY exhibit forever']], note: 'old labels the loader and display must keep reading' },
  { path: 'tests/fixtures/save-museum/02-v2-draft-2026-06.json', kind: 'stored town (save museum)', moves: 'NEITHER (must load forever)', fields: 'old-shape economicState', rule: [['tests/fixtures/save-museum/manifest.js', 'must accept EVERY exhibit forever']], note: '' },
  { path: 'tests/fixtures/save-museum/03-campaign-canon-2026-07.json', kind: 'stored town (save museum)', moves: 'NEITHER (must load forever)', fields: 'old-shape economicState', rule: [['tests/fixtures/save-museum/manifest.js', 'must accept EVERY exhibit forever']], note: '' },
  { path: 'tests/fixtures/legacy-saves/page-truth-128-occupied-line-born.json.gz', kind: 'stored town (born by a line, gz)', moves: 'NEITHER (stored input)', fields: 'whole records', rule: [], note: '' },
  { path: 'tests/fixtures/cartography-calibration-corpus.json', kind: 'golden (generated map counts)', moves: 'POSSIBLE (unsettled)', fields: 'building/institution counts, not the lists', rule: [DOOR], note: 'moves only if the map reads the lists' },
  { path: 'tests/fixtures/x46-npc-band-dark-digests.json', kind: 'golden (npc digests)', moves: 'POSSIBLE (unsettled)', fields: 'npc projection', rule: [], note: 'moves only if a card reads the lists' },
  { path: 'tests/fixtures/goal-hashes-d3937c3f8.json', kind: 'fixture (goal hashes)', moves: 'POSSIBLE (unsettled)', fields: 'npc goals', rule: [['tests/generators/people/goalSentencesOnceInTown.test.js', "fixture's own sha256: it is never re-recorded"]], note: '' },
  { path: 'tests/fixtures/preset-lighting-witness-golden.json', kind: 'golden (new-campaign witness)', moves: 'POSSIBLE (unsettled)', fields: 'world a fresh campaign is born into', rule: [DOOR], note: '' },
  { path: 'tests/fixtures/.golden-freeze-register.json', kind: 'register (golden estate)', moves: 'CONTENT (with each golden)', fields: 'sha256 + rows per surface', rule: [['tests/fixtures/.golden-freeze-register.json', 'NEVER HAND-EDIT A MEASURED FIELD']], note: 'written by the door in the same act as a fixture' },
  { path: 'src/components/organic/samples/towns/city.town.json', kind: 'frozen sample town (in src; noted)', moves: 'CONTENT (if re-written)', fields: 'economicState lists', rule: [['src/components/organic/samples/towns/city.town.json', 'FROZEN sample town: written by tests/design/organicSampleTowns.test.jsx']], note: '' },
  { path: 'src/components/organic/samples/towns/thorp.town.json', kind: 'frozen sample town (in src; noted)', moves: 'CONTENT (if re-written)', fields: 'economicState lists', rule: [['src/components/organic/samples/towns/thorp.town.json', 'FROZEN sample town: written by tests/design/organicSampleTowns.test.jsx']], note: '' },
  { path: 'src/components/organic/samples/towns/city.ledger.json', kind: 'frozen sample ledger (in src; noted)', moves: 'CONTENT (if re-written)', fields: 'trimmed record', rule: [], note: '' },
  { path: 'src/components/organic/samples/towns/thorp.ledger.json', kind: 'frozen sample ledger (in src; noted)', moves: 'CONTENT (if re-written)', fields: 'trimmed record', rule: [], note: '' },
];
const HAND_BY_PATH = new Map(HAND.map((h, i) => [h.path, { ...h, rank: i }]));

// Code-shape registers: they hold the field NAMES as reader/writer sites of src, not values.
const CODE_REGISTERS = new Set([
  'scripts/.observed-shape-readers-baseline.json', 'scripts/.writer-reach-baseline.json', 'tests/lint/factLayers.register.json',
  'scripts/mutation-coverage-manifest.json', 'scripts/hazard-registry.json', 'docs/content/wiring-census.json', 'docs/implementation/PACKET_MANIFEST.json',
]);

// ── helpers ────────────────────────────────────────────────────────────────────────────────────
const clean = (s) => String(s).replace(/[\u2014\u2013]/g, '-').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
const lineCache = new Map();
function linesOf(rel) {
  if (!lineCache.has(rel)) {
    const p = join(ROOT, rel);
    lineCache.set(rel, existsSync(p) ? readFileSync(p, 'utf8').split('\n') : []);
  }
  return lineCache.get(rel);
}
function locate(rel, phrase) {
  const ls = linesOf(rel);
  for (let i = 0; i < ls.length; i++) if (ls[i].includes(phrase)) return `${rel}:${i + 1}`;
  return `${rel}:? (phrase not found)`;
}
function ruleText(rule) {
  if (!rule || rule.length === 0) return 'none stated in the file or its test';
  return rule.map(([f, p]) => `${locate(f, p)} "${clean(p)}"`).join('; ');
}
function countMatches(text, re) { re.lastIndex = 0; return (text.match(re) || []).length; }
function fieldCounts(text) {
  const out = {};
  FIELD_RE.lastIndex = 0;
  for (const m of text.matchAll(FIELD_RE)) { const k = m[1] || 'transit'; out[k] = (out[k] || 0) + 1; }
  return out;
}
const fieldList = (fc) => Object.keys(fc).sort((a, b) => fc[b] - fc[a]).join(', ');

/** Walk a parsed JSON value and count what it holds of the supply fields. */
function jsonHoldings(root) {
  const h = { towns: 0, listLabels: 0, chains: 0, foodRecords: 0, income: 0, raRows: 0, keys: {} };
  const seen = new Set();
  (function walk(v) {
    if (!v || typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    if (Array.isArray(v)) { for (const x of v) walk(x); return; }
    if ('economicState' in v || ('resourceAnalysis' in v && ('tier' in v || 'name' in v || 'config' in v))) h.towns++;
    for (const [k, x] of Object.entries(v)) {
      if (FIELDS.includes(k)) h.keys[k] = (h.keys[k] || 0) + 1;
      if (LIST_FIELDS.has(k) && Array.isArray(x)) h.listLabels += x.filter((e) => typeof e === 'string' || (e && typeof e === 'object')).length;
      if (k === 'activeChains' && Array.isArray(x)) h.chains += x.length;
      if (k === 'foodRecord' && x && typeof x === 'object') h.foodRecords++;
      if (k === 'incomeSources' && Array.isArray(x)) h.income += x.length;
      if (k === 'resourceAnalysis' && x && typeof x === 'object') for (const r of ['imports', 'gaps', 'exports']) if (Array.isArray(x[r])) h.raRows += x[r].length;
      walk(x);
    }
  })(root);
  return h;
}
/** Rows of the largest collection (root or a direct child) that mention a field or a label. */
function relevantRows(root) {
  const cands = [];
  if (root && typeof root === 'object') {
    cands.push(root);
    for (const x of Object.values(root)) if (x && typeof x === 'object' && Object.keys(x).length >= 5) cands.push(x);
  }
  let best = 0;
  for (const c of cands) {
    let n = 0;
    for (const [k, x] of Object.entries(c)) {
      const s = typeof x === 'string' ? x : JSON.stringify(x) || '';
      FIELD_RE.lastIndex = 0; QUOTED.lastIndex = 0;
      if (FIELD_RE.test(s) || QUOTED.test(s) || (!Array.isArray(c) && KEY_RE.test(k))) n++;
    }
    best = Math.max(best, n);
  }
  return best;
}

// ── walk ───────────────────────────────────────────────────────────────────────────────────────
const CODE_EXT = /\.(m?js|cjs|jsx|ts|tsx)$/;
const DATA_EXT = /\.(json|snap|jsonl|ndjson)$|\.json\.gz$/;
const DOC_EXT = /\.(md|txt)$/;
const files = [];
function walk(dir, accept) {
  let ents;
  try { ents = readdirSync(join(ROOT, dir), { withFileTypes: true }); } catch { return; }
  for (const e of ents) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const rel = dir ? `${dir}/${e.name}` : e.name;
    if (e.isDirectory()) walk(rel, accept);
    else if (accept(rel) && !SELF.has(rel)) files.push(rel);
  }
}
walk('tests', (p) => CODE_EXT.test(p) || DATA_EXT.test(p) || DOC_EXT.test(p));
walk('docs', (p) => CODE_EXT.test(p) || DATA_EXT.test(p) || DOC_EXT.test(p));
for (const d of ['scripts', 'e2e', 'mcp-server', 'foundry-module', 'api', 'schema', 'tools', 'public', 'supabase']) walk(d, (p) => DATA_EXT.test(p));
for (const p of HAND.map((h) => h.path)) if (p.startsWith('src/') && existsSync(join(ROOT, p))) files.push(p);

// Golden estate: which registered surfaces are driven by the generator.
const register = JSON.parse(readFileSync(join(ROOT, 'tests/fixtures/.golden-freeze-register.json'), 'utf8'));
const surfaceByPath = new Map();
for (const s of register.surfaces) {
  let src = '';
  try { src = readFileSync(join(ROOT, s.suite), 'utf8'); } catch { /* absent suite */ }
  surfaceByPath.set(s.path, { ...s, gen: GEN_RE.test(src) });
}

const rows = [];
let mentionOnly = 0;
for (const rel of files) {
  const abs = join(ROOT, rel);
  let size;
  try { size = statSync(abs).size; } catch { continue; }
  if (size > MAX_BYTES) continue;
  let text;
  try { text = rel.endsWith('.gz') ? gunzipSync(readFileSync(abs)).toString('utf8') : readFileSync(abs, 'utf8'); } catch { continue; }
  const fc = fieldCounts(text);
  const nField = Object.values(fc).reduce((a, b) => a + b, 0);
  const isData = DATA_EXT.test(rel);
  const isDoc = DOC_EXT.test(rel);
  const isCode = CODE_EXT.test(rel);
  const labelLits = isDoc ? 0 : countMatches(text, QUOTED);
  const surface = surfaceByPath.get(rel);
  const hand = HAND_BY_PATH.get(rel);
  const r = { rel, fc, nField, labelLits, hand, surface, area: rel.split('/')[0] };

  if (isData) {
    let parsed = null;
    if (/\.(json|json\.gz)$/.test(rel)) { try { parsed = JSON.parse(text); } catch { parsed = null; } }
    r.h = parsed ? jsonHoldings(parsed) : null;
    const isHashManifest = /^golden/.test(hand?.kind || '') || Boolean(surface);
    r.rrows = parsed && !r.h?.towns && !isHashManifest ? relevantRows(parsed) : 0;
    const coll = parsed && typeof parsed === 'object' ? (parsed.rows && typeof parsed.rows === 'object' ? parsed.rows : parsed.surfaces && typeof parsed.surfaces === 'object' ? parsed.surfaces : parsed) : null;
    r.keysN = coll ? Object.keys(coll).filter((k) => !k.startsWith('_')).length : 0;
    r.showKeys = isHashManifest || Boolean(parsed && typeof parsed === 'object' && (parsed.rows || parsed.surfaces) && coll !== parsed);
    const holds = (r.h && (r.h.towns || Object.keys(r.h.keys).length)) || labelLits > 0 || hand || (surface && surface.gen) || CODE_REGISTERS.has(rel);
    if (!holds) { if (nField) mentionOnly++; continue; }
  } else if (isCode) {
    const lines = text.split('\n');
    let pinLines = 0;
    for (const ln of lines) {
      FIELD_RE.lastIndex = 0; QUOTED.lastIndex = 0;
      const hasField = FIELD_RE.test(ln);
      if ((hasField || QUOTED.test(ln)) && PIN_RE.test(ln)) pinLines++;
    }
    r.pinLines = pinLines;
    r.hashPins = countMatches(text, HEX64);
    r.gen = GEN_RE.test(text);
    const holds = hand || labelLits > 0 || (pinLines > 0 && nField > 0) || (r.hashPins > 0 && r.gen && nField + labelLits > 0);
    if (!holds) { if (nField) mentionOnly++; continue; }
  } else if (isDoc) {
    let tableRows = 0; let tableLabels = 0;
    for (const ln of text.split('\n')) {
      if (!ln.trimStart().startsWith('|')) continue;
      BARE.lastIndex = 0; FIELD_RE.lastIndex = 0;
      const nl = (ln.match(BARE) || []).length;
      if (nl || FIELD_RE.test(ln)) { tableRows++; tableLabels += nl; }
    }
    r.tableRows = tableRows; r.tableLabels = tableLabels;
    if (!tableRows) { if (nField) mentionOnly++; continue; }
  }
  rows.push(r);
}

// ── classify ───────────────────────────────────────────────────────────────────────────────────
function classify(r) {
  if (r.hand) return { kind: r.hand.kind, moves: r.hand.moves, fields: r.hand.fields, rule: ruleText(r.hand.rule), note: r.hand.note, auto: false };
  const fl = fieldList(r.fc);
  if (r.surface) {
    return { kind: 'golden (registered surface)', moves: r.surface.gen ? 'CONTENT (auto: suite drives the generator)' : 'NEITHER (auto: hand-built world)', fields: fl || 'hash of a projection', rule: ruleText([DOOR]), note: '', auto: true };
  }
  if (CODE_REGISTERS.has(r.rel)) {
    return { kind: 'code register (field names as src sites)', moves: 'CODE (a reader/writer site added or removed), not values', fields: fl, rule: 'its own door script; see its _doc', note: '', auto: true };
  }
  if (r.rel.startsWith('docs/shift-records/')) return { kind: 'signed shift record', moves: 'NEITHER (history; a new close writes a new record)', fields: fl, rule: ruleText([DOOR]), note: 'field-diff counts of past closes', auto: true };
  if (r.rel.startsWith('docs/census/')) return { kind: 'census (source-table declarations)', moves: 'WORDS (a src table row re-worded)', fields: fl, rule: 'checked by scripts/census/census4-validate-ledger.mjs', note: '', auto: true };
  if (r.rel.startsWith('docs/')) {
    if (DOC_EXT.test(r.rel)) return { kind: 'doc table', moves: 'NEITHER (dated record; goes stale)', fields: fl, rule: 'none (dated)', note: '', auto: true };
    if (CODE_EXT.test(r.rel)) return { kind: 'doc tool (label literals)', moves: 'NEITHER (not a gate)', fields: fl, rule: 'none (dated)', note: '', auto: true };
    return { kind: r.h?.towns ? 'captured record (towns)' : 'captured record', moves: 'NEITHER (dated capture; goes stale)', fields: fl, rule: 'none (dated)', note: '', auto: true };
  }
  if (/\.register\.json$|baseline/.test(r.rel)) return { kind: 'register/baseline', moves: 'CONTENT or WORDS (auto)', fields: fl, rule: 'see its _doc', note: '', auto: true };
  if (/__snapshots__|\.snap$/.test(r.rel)) return { kind: 'snapshot', moves: 'CONTENT + WORDS (auto)', fields: fl, rule: 'vitest -u', note: '', auto: true };
  if (DATA_EXT.test(r.rel)) return { kind: r.h?.towns ? 'fixture (towns)' : 'fixture', moves: 'WORDS (auto: stored input)', fields: fl, rule: 'none stated', note: '', auto: true };
  // test code
  const kinds = [];
  if (r.hashPins && r.gen) kinds.push('hash pin');
  if (r.labelLits) kinds.push('label pin');
  if (r.pinLines) kinds.push('count/list pin');
  const moves = r.gen ? 'CONTENT + WORDS (auto: reads a generated town)' : (r.labelLits ? 'WORDS (auto: hand-built record or table)' : 'LOGIC only (auto: hand-built record)');
  return { kind: `pin (${kinds.join(', ') || 'test'})`, moves, fields: fl, rule: 'edited by hand in the changing commit (no rule in file)', note: '', auto: true };
}

function holdsText(r) {
  const p = [];
  if (r.h) {
    const kp = r.keysN && r.showKeys ? `${r.keysN} rows` : '';
    if (kp) p.push(kp);
    if (r.h.towns) p.push(`${r.h.towns} towns`);
    if (r.h.listLabels) p.push(`${r.h.listLabels} list labels`);
    if (r.h.chains) p.push(`${r.h.chains} chains`);
    if (r.h.foodRecords) p.push(`${r.h.foodRecords} foodRecords`);
    if (r.h.income) p.push(`${r.h.income} income rows`);
    if (r.h.raRows) p.push(`${r.h.raRows} resourceAnalysis rows`);
    if (!r.h.towns && r.rrows) p.push(`${r.rrows} rows mention the fields`);
  }
  if (r.hashPins && (r.gen || r.hand)) p.push(`${r.hashPins} sha256 pins`);
  if (r.pinLines) p.push(`${r.pinLines} pin lines`);
  if (r.labelLits) p.push(`${r.labelLits} label literals`);
  if (r.tableRows) p.push(`${r.tableRows} table rows (${r.tableLabels} labels)`);
  if (!p.length && r.nField) p.push(`${r.nField} field mentions`);
  return p.join(', ') || '-';
}

const AREA_ORDER = (r, c) => {
  if (r.hand) return 0;
  if (r.surface && r.surface.gen) return 1;
  if (r.area === 'scripts' || r.area === 'tests' && /register|baseline|\.snap$/.test(r.rel)) return 2;
  if (r.area === 'tests' && c.moves.startsWith('CONTENT')) return 3;
  if (r.area === 'tests' && c.moves.startsWith('WORDS')) return 4;
  if (r.area === 'tests') return 5;
  if (r.area === 'docs' && /shift-records|census/.test(r.rel)) return 6;
  return 7;
};
const weight = (r) => (r.h ? r.h.towns * 10 + r.h.listLabels + r.h.chains + r.rrows : 0) + (r.hashPins || 0) * 5 + (r.labelLits || 0) + (r.pinLines || 0) * 2 + (r.tableLabels || 0) + (r.tableRows || 0);

const table = rows.map((r) => ({ r, c: classify(r) }));
table.sort((a, b) => {
  const oa = AREA_ORDER(a.r, a.c); const ob = AREA_ORDER(b.r, b.c);
  if (oa !== ob) return oa - ob;
  if (oa === 0) return a.r.hand.rank - b.r.hand.rank;
  return weight(b.r) - weight(a.r) || a.r.rel.localeCompare(b.r.rel);
});

// ── totals ─────────────────────────────────────────────────────────────────────────────────────
const gating = table.filter((t) => !t.r.rel.startsWith('docs/') && !t.r.rel.startsWith('src/'));
const dated = table.filter((t) => t.r.rel.startsWith('docs/'));
const insrc = table.filter((t) => t.r.rel.startsWith('src/'));
const sum = (arr, f) => arr.reduce((a, t) => a + (f(t) || 0), 0);
const contentMovers = gating.filter((t) => t.c.moves.startsWith('CONTENT'));
const wordsMovers = gating.filter((t) => t.c.moves.startsWith('WORDS'));
const goldenRows = sum(gating.filter((t) => /^golden/.test(t.c.kind) && t.c.moves.startsWith('CONTENT')), (t) => t.r.keysN);
const kindCount = {};
for (const t of gating) { const k = t.c.kind.replace(/ \(.*$/, ''); kindCount[k] = (kindCount[k] || 0) + 1; }

// ── stored-town answer (located at run time) ───────────────────────────────────────────────────
const L = (f, p) => locate(f, p);
const migFile = readFileSync(join(ROOT, 'src/domain/settlementMigrations.js'), 'utf8');
const migHits = fieldCounts(migFile);
const normHits = fieldCounts(readFileSync(join(ROOT, 'src/domain/normalizeSettlement.js'), 'utf8'));
const stored = [
  `- **Persisted as-is.** The save writes the whole generated record; every one of these fields rides in it untouched. The version stamps are ${L('src/domain/settlement.schema.js', 'export const SCHEMA_VERSION')} (3) and ${L('src/domain/settlement.schema.js', 'export const GENERATOR_VERSION')} ('0.10.0'). The migration chain (v1 to v2 people, v2 to v3 allegiance) names none of the supply fields (${Object.keys(migHits).length} hits in src/domain/settlementMigrations.js); normalizeSettlement names only resourceAnalysis.terrain as a deferred note (${Object.keys(normHits).length ? fieldList(normHits) : 'no hits'}; ${L('src/domain/normalizeSettlement.js', 'resourceAnalysis.terrain')}). No store module writes or strips them (only economicState.safetyProfile.* are editable paths, ${L('src/store/settlementPendingEdits.js', "'economicState.safetyProfile.safetyDesc'")}).`,
  `- **Re-derived on load: none.** Old aliases are resolved at READ time, not rewritten: ${L('src/domain/settlement.schema.js', 'primaryExports/primaryImports (legacy: exports/imports) are resolved at read')}; ${L('src/domain/canonicalAccessors.js', 'if (Array.isArray(ec.primaryExports)) return ec.primaryExports;')}. A whole re-derivation happens only on an applied edit, and only for a place born by this engine: ${L('src/store/editSlice.js', 'A STORED PLACE IS RE-DERIVED ONLY BY THE ENGINE')}; ${L('src/store/editSlice.js', 'const bornHere =')}. So a stored town keeps its old lists and old label words until it is edited under a matching GENERATOR_VERSION, and the change must bump GENERATOR_VERSION (${L('tests/lint/generatorVersionRelease.test.js', 'must differ from the last released version')}).`,
  `- **Constraints on content: none.** The typedef is loose: ${L('src/domain/settlement.schema.js', 'primaryExports?: any[],')} and ${L('src/domain/settlement.schema.js', 'activeChains?: SimSupplyChain[],')}; status is documented as a free string band (${L('src/domain/settlement.schema.js', "`status` is a string band ('running' | 'operational' | 'vulnerable' | 'impaired'")}). The only stored-side check is a size bound in SQL, ${L('supabase/migrations/215_party_link_live_stamp.sql', "jsonb_array_length(j #> '{economicState,activeChains}') > 100")} (at most 100 chains, for the party live stamp); the public projection passes economicState whole by allow-list (${L('supabase/migrations/217_hidden_power_any_case.sql', "'defenseProfile','economicState'")}). A server reader of stored words: ${L('supabase/functions/generate-narrative/prompts.ts', 's.economicState?.primaryExports')}.`,
];

// ── write ──────────────────────────────────────────────────────────────────────────────────────
const head = ['#', 'holder', 'kind', 'holds (counted)', 'fields', 'moves on', 'governing rule (file:line, clause)'];
const fmt = (t, i) => `| ${i + 1} | \`${t.r.rel}\` | ${clean(t.c.kind)}${t.c.auto ? ' (auto)' : ''} | ${clean(holdsText(t.r))}${t.c.note ? `; ${clean(t.c.note)}` : ''} | ${clean(t.c.fields || '-')} | ${clean(t.c.moves)} | ${clean(t.c.rule)} |`;
const md = [];
md.push('# M3: what holds the supply fields');
md.push('');
md.push(`Tree \`${sha}\` (branch \`${branch}\`). Written by \`docs/chair/2026-12-11/eighteenth/engine-step/tools/m3-holders.mjs\`; rerun with \`node\` on it. Read-only over the tree.`);
md.push('');
md.push(`Method: walked tests/ and docs/ (code, data, markdown) and every stored JSON/snapshot outside src/ (${files.length} files). A file is a HOLDER when it carries values, not merely names: a JSON with the fields as keys or with today's label strings, a registered golden whose suite drives the generator, a test with label literals or with a field on an equality/length/hash pin line, or a markdown table row naming a field or a label. Label vocabulary: the ${LABELS.length} printed-looking names of src/data/supplyGoods.js (${vocab.size} names in all; lower-case one-word keys left out as noise). "CONTENT" = moves if the lists' goods change (regeneration-derived); "WORDS" = moves only if the label strings change; "auto" rows are classified by rule, the rest by hand from their headers.`);
md.push('');
md.push(`**Totals.** ${gating.length} gating holders outside docs/ (${Object.entries(kindCount).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')}): ${contentMovers.length} move on CONTENT (hash/golden rows among them: ${goldenRows}), ${wordsMovers.length} on WORDS only. ${dated.length} dated holders under docs/ (records, tables, captures; they do not gate). ${insrc.length} frozen samples in src/ noted. Label literals in tests: ${sum(gating.filter((t) => t.r.area === 'tests' && CODE_EXT.test(t.r.rel)), (t) => t.r.labelLits)}; stored towns in fixtures outside docs: ${sum(gating, (t) => t.r.h?.towns)}; towns in docs captures: ${sum(dated, (t) => t.r.h?.towns)}. ${mentionOnly} further files name a field without holding a value (not counted).`);
md.push('');
md.push('## Gating holders (tests, fixtures, registers, snapshots, scripts), most consequential first');
md.push('');
md.push(`| ${head.join(' | ')} |`);
md.push(`|${head.map(() => '---').join('|')}|`);
gating.forEach((t, i) => md.push(fmt(t, i)));
md.push('');
md.push('## Frozen samples in src/ (outside the brief\'s scope; noted)');
md.push('');
md.push(`| ${head.join(' | ')} |`);
md.push(`|${head.map(() => '---').join('|')}|`);
insrc.forEach((t, i) => md.push(fmt(t, i)));
md.push('');
md.push('## Dated holders under docs/ (records, captures, tables; not gates)');
md.push('');
md.push(`| ${head.join(' | ')} |`);
md.push(`|${head.map(() => '---').join('|')}|`);
dated.forEach((t, i) => md.push(fmt(t, i)));
md.push('');
md.push('## Where the fields stand in a stored town');
md.push('');
md.push(...stored);
md.push('');
md.push('## Not settled here');
md.push('');
md.push('- Rows marked POSSIBLE: whether the map counts, npc digests, goal hashes and the lighting witness read the trade lists was not traced; only a run would settle it, and no run was made.');
md.push('- "auto" rows are classified by rule; a test that reads a generated town is called CONTENT, which over-counts tests that assert only a property of the lists.');
md.push('- Label literals are matched against today\'s names only; a pin spelled through a constant or a table import is not counted.');
md.push('');
const outAbs = join(ROOT, OUT_REL);
mkdirSync(dirname(outAbs), { recursive: true });
writeFileSync(outAbs, md.join('\n').replace(/[\u2014]/g, '-'));
console.log(`wrote ${OUT_REL}: ${gating.length} gating, ${dated.length} dated, ${insrc.length} in src; files walked ${files.length}`);
