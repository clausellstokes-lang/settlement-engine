#!/usr/bin/env node
/**
 * census.mjs: THE CENSUS OF THE SITE'S LOOK AND WORDS (CENSUS 1, the twenty-third chair; the consistency pass of Z-11
 * point 4 starts from it). A MEASURE: it reads the built site as a browser can and changes no file of the product, no
 * stored copy, no golden, no picture of the product's tests and no ceiling. It runs again on any later tip unchanged.
 *
 *   C=docs/chair/2026-12-18/twenty-third/census/census.mjs
 *   node $C build  --tree <checkout> --work <dir>          two production builds in mode e2e (about 4 minutes):
 *                                                          'e2e' (local data, the mock sign-in) and 'configured'
 *                                                          (the same build believing its backend is mock.supabase.co,
 *                                                          every request answered here: the Gallery and readers' pages)
 *   node $C take   --tree <checkout> --work <dir> --out <run dir> [--only id,id] [--part P1|P2|P3] [--widths 1440,390]
 *   node docs/chair/2026-12-18/twenty-third/census/report.mjs --run <run dir> --out <dir>   CENSUS.md and the JSON
 *
 * THE STATES (pages.mjs): signed out; signed in (Wanderer; the Cartographer where a page differs); a saved settlement as
 * its maker, each of its tabs and sub tabs; Edit mode, its marks and the editing page; the Community tab and the
 * Sharing form; the preview as a reader; the readers' pages the local build serves; at 1440 and at 390; each dialog,
 * sheet and menu a page's own control opens that a script can reach. What it cannot reach is written, with the reason.
 *
 * THE SOURCE OF A STRING on a settlement's page (and everywhere, by one rule): the settlement's record (the saved
 * settlement this tool lays down, the landing's sample) gives the town's words; the string literals of the app's own
 * source (components, copy, config, lib, store, hooks) give the app's; the literals of the catalogue and the engine
 * (src/data, src/domain, src/engine, src/generators, src/kernel) give the catalogue's. A town's words and the
 * catalogue's are COUNTED and never written into the output word by word. Where a string is in neither or in both, it
 * is "unsure" (never a guess); an unsure string that holds any string of the record is counted, never written.
 *
 * Every time label in the output comes from the machine's clock in UTC.
 */
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { cpSync, createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { collectElements } from './collect.js';
import { PAGES, UNREACHED, WIDTHS } from './pages.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const args = Object.fromEntries(process.argv.slice(3).reduce((acc, a, i, arr) => { if (a.startsWith('--')) acc.push([a.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]); return acc; }, []));
const MOCK_HOST = 'mock.supabase.co';
const CONFIGURED_ENV = Object.freeze({ VITE_SUPABASE_URL: `https://${MOCK_HOST}`, VITE_SUPABASE_ANON_KEY: 'mock-anon-key-for-e2e', VITE_E2E_LOCAL_DATA: 'false' });

// ───────────────────────────── build ─────────────────────────────

function git(tree, ...a) { return (spawnSync('git', ['-C', tree, ...a], { encoding: 'utf8' }).stdout || '').trim(); }

function build({ tree, work }) {
  tree = resolve(tree); work = resolve(work);
  mkdirSync(work, { recursive: true });
  const before = git(tree, 'status', '--porcelain');
  const info = { tree, head: git(tree, 'rev-parse', 'HEAD'), builds: {} };
  for (const [name, env] of [['configured', CONFIGURED_ENV], ['e2e', {}]]) {
    log(`build ${name}`);
    const t0 = Date.now();
    const r = spawnSync('npm', ['run', 'build', '--', '--mode', 'e2e'], { cwd: tree, env: { ...process.env, ...env }, encoding: 'utf8', maxBuffer: 1 << 28 });
    if (r.status !== 0) { console.log((r.stdout || '').slice(-3000), (r.stderr || '').slice(-3000)); throw new Error(`build ${name} failed (${r.status})`); }
    rmSync(join(work, name), { recursive: true, force: true });
    cpSync(join(tree, 'dist'), join(work, name), { recursive: true });
    info.builds[name] = { ms: Date.now() - t0 };
  }
  info.treeChangedByBuild = git(tree, 'status', '--porcelain') !== before;
  writeFileSync(join(work, 'build.json'), JSON.stringify(info, null, 2) + '\n');
  log(`built ${info.head}`);
}

// ───────────────────────────── serve ─────────────────────────────

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml', '.mp4': 'video/mp4', '.webm': 'video/webm', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json' };

function serve(dist) {
  const server = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = null;
    for (const t of [p, `${p}.html`, join(p, 'index.html')]) {
      const abs = join(dist, t);
      if (abs.startsWith(dist) && existsSync(abs) && statSync(abs).isFile()) { file = abs; break; }
    }
    if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(dist, 'index.html'); }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((c) => server.close(() => c())) })));
}

// ───────────────────────────── the sources of strings ─────────────────────────────

const UI_DIRS = ['App.jsx', 'AppViews.jsx', 'main.jsx', 'components', 'config', 'copy', 'design', 'hooks', 'lib', 'store', 'utils', 'pdf', 'application'];
const CAT_DIRS = ['data', 'domain', 'engine', 'generators', 'kernel', 'foundry', 'workers'];
const norm = (s) => String(s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  const st = statSync(dir);
  if (st.isFile()) { if (/\.(jsx?|mjs|json)$/.test(dir) && !/\.test\./.test(dir)) out.push(dir); return out; }
  for (const n of readdirSync(dir)) walk(join(dir, n), out);
  return out;
}

/** every string literal and JSX text of a file, whitespace folded; template literals with their ${} as a hole */
function literalsOf(src) {
  const out = []; const holes = [];
  const re = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`|>([^<>{}]*[A-Za-z][^<>{}]*)</g;
  let m;
  while ((m = re.exec(src))) {
    const s = m[1] ?? m[2] ?? m[4];
    if (s !== undefined) { const t = norm(s.replace(/\\(['"`])/g, '$1').replace(/\\n/g, ' ')); if (t && /[A-Za-z]/.test(t)) out.push(t); continue; }
    const tpl = m[3];
    if (tpl !== undefined) {
      if (!/\$\{/.test(tpl)) { const t = norm(tpl); if (t && /[A-Za-z]/.test(t)) out.push(t); continue; }
      const parts = tpl.split(/\$\{(?:[^{}]|\{[^{}]*\})*\}/).map(norm);
      if (parts.join('').replace(/[^A-Za-z]/g, '').length >= 4) holes.push(parts.map((x, i) => (i === 0 ? x.replace(/^\s+/, '') : x)));
      for (const p of parts) if (p.length >= 3 && /[A-Za-z]{3}/.test(p)) out.push(p);
    }
  }
  return { out, holes };
}

function sourcesOf(tree) {
  const ui = new Set(); const cat = new Set(); const tplUi = []; const town = new Set();
  for (const d of UI_DIRS) for (const f of walk(join(tree, 'src', d))) {
    const src = readFileSync(f, 'utf8');
    const { out, holes } = literalsOf(src);
    const into = /fixture|[\\/]samples?[\\/]/i.test(f) ? town : ui;
    for (const s of out) into.add(s);
    if (into === ui) for (const h of holes) tplUi.push(h);
  }
  for (const d of CAT_DIRS) for (const f of walk(join(tree, 'src', d))) {
    const src = readFileSync(f, 'utf8');
    for (const s of literalsOf(src).out) cat.add(s);
  }
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tplRe = tplUi.filter((p) => p.join('').replace(/[^A-Za-z]/g, '').length >= 4).slice(0, 20000).map((p) => new RegExp('^' + p.map(esc).join('.{1,80}?') + '$'));
  return { ui, cat, tplRe, fixtureTown: town };
}

/** every string of a settlement's record, whitespace folded */
function recordStrings(obj, into = new Set()) {
  if (obj == null) return into;
  if (typeof obj === 'string') { const t = norm(obj); if (t.length >= 3 && /[A-Za-z]/.test(t)) into.add(t); return into; }
  if (Array.isArray(obj)) { for (const v of obj) recordStrings(v, into); return into; }
  if (typeof obj === 'object') for (const v of Object.values(obj)) recordStrings(v, into);
  return into;
}

function makeClassifier(src, record) {
  // a record string that is also an app literal tells nothing by itself (a kind's name, a size's word)
  const townOnly = new Set([...record].filter((s) => !src.ui.has(s)));
  const longTown = [...townOnly].filter((s) => s.split(' ').length > 3).join('\n');
  const townNames = new Set([...townOnly].filter((s) => s.split(' ').length <= 12 && s.length >= 4 && /[A-Z]/.test(s[0] || '')));
  const holdsTown = (t) => {
    if (townOnly.has(t)) return true;
    if (t.split(' ').length >= 4 && longTown.includes(t)) return true;
    const w = t.split(' ');
    for (let i = 0; i < w.length; i += 1) for (let j = i + 1; j <= Math.min(w.length, i + 8); j += 1) {
      const g = w.slice(i, j).join(' ').replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '');
      if (g.length >= 4 && townNames.has(g)) return true;
    }
    return false;
  };
  const uiLower = new Set([...src.ui].map((x) => x.toLowerCase()));
  const isUi = (t) => {
    const forms = new Set([t, t.replace(/[.:,;!?]+$/, ''), t.replace(/\s*\(\s*\d[\d,]*\s*(active)?\s*\)\s*$/, ''), t.replace(/\s+\d[\d,]*$/, ''), t.replace(/^\d[\d,]*\s+/, '')].map((x) => x.trim()).filter(Boolean));
    for (const f of forms) if (src.ui.has(f) || uiLower.has(f.toLowerCase())) return true;
    if (t.length <= 160) for (const re of src.tplRe) if (re.test(t)) return true;
    return false;
  };
  // every name of the record (a name, a kind's own name in two words or more): a row that holds one is the town's
  // and is never written, even where the app's own line frames it ("Rumors in {town}")
  // a one-word string of the record is a name unless the app's own source writes it in lower case somewhere (a size, a kind)
  const lowerWords = new Set(); for (const x of src.ui) if (/^[A-Za-z][^/_=<>{}]* [^/_=<>{}]*[a-z]$/.test(x)) for (const w of x.match(/\b[a-z]+\b/g) || []) lowerWords.add(w);
  const recNames = new Set([...record].filter((r) => r.length >= 4 && r.split(' ').length <= 12 && /^[A-Z]/.test(r) && (r.includes(' ') || !lowerWords.has(r.toLowerCase()))));
  const holdsName = (t) => {
    const w = t.split(' ');
    for (let i = 0; i < w.length; i += 1) for (let j = i + 1; j <= Math.min(w.length, i + 8); j += 1) {
      const g = w.slice(i, j).join(' ').replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '');
      if (g.length >= 4 && recNames.has(g)) return true;
    }
    return false;
  };
  const vocab = new Set(); for (const x of src.ui) for (const w of x.toLowerCase().match(/[a-z]+/g) || []) vocab.add(w);
  const exact = (t) => { const b = t.replace(/[.:,;!?]+$/, '').trim(); return src.ui.has(t) || src.ui.has(b) || uiLower.has(b.toLowerCase()); };
  // every word of a line, a glued pair ("NameRole") split at its capital, is a word the app's own source writes
  const allInVocab = (t) => (t.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2').toLowerCase().match(/\p{L}+/gu) || []).every((w) => vocab.has(w));
  const fn = (t) => {
    const ui = isUi(t); const town = holdsTown(t); const cat = src.cat.has(t);
    if (town && !ui) return 'town';
    if (town || holdsName(t)) return 'unsureHeld';
    if (ui) return 'app';
    if (cat) return 'catalogue';
    return /[A-Za-z]/.test(t) ? 'unsure' : 'app';
  };
  fn.exact = exact; fn.allInVocab = allInVocab; fn.inRecord = (t) => recNames.has(t) || recNames.has(t.replace(/[.:,;!?]+$/, ''));
  return fn;
}

async function classifierFor(tree, st) {
  const src = sourcesOf(tree);
  const landing = await import(pathToFileURL(join(tree, 'src/components/home/landingFixture.js')).href).catch(() => ({}));
  const record = recordStrings(st, recordStrings(landing.fixture || {}, new Set(src.fixtureTown)));
  // the names the Gallery's answered backend gives its listings (pageProof.stubGalleryBackend) are towns' names too
  for (const m of readFileSync(join(tree, 'e2e/support/pageProof.js'), 'utf8').matchAll(/const names = \[([^\]]*)\]/g)) for (const n of m[1].matchAll(/'([^']+)'/g)) record.add(n[1]);
  return makeClassifier(src, record);
}

/** Apply the source rules again to a run's states (a rule can only hold more: a row already held has no words left). */
async function refinish() {
  const tree = resolve(args.tree || process.cwd());
  const runDir = resolve(args.run);
  const proof = await import(pathToFileURL(join(tree, 'e2e/support/pageProof.js')).href);
  const classify = await classifierFor(tree, await proof.makeSettlement(tree));
  const byId = new Map(PAGES.map((p) => [p.id, p]));
  let n = 0;
  for (const f of readdirSync(join(runDir, 'states'))) {
    const old = JSON.parse(readFileSync(join(runDir, 'states', f), 'utf8'));
    const p = byId.get(old.page) || { id: old.page, surface: old.surface, moves: old.moves };
    const rows = old.rows.map((r) => (r.text === undefined ? { ...r, text: undefined } : r));
    const keep = rows.filter((r) => r.text === undefined);
    const again = finish({ state: old.state, name: old.name, title: old.title, data: { rows: rows.filter((r) => r.text !== undefined), shutFolds: old.shutFolds, dialogs: old.dialogs, papers: old.papers, layout: old.layout } }, p, old.width, classify);
    for (const k of Object.keys(again.counted)) { again.counted[k].rows += old.counted[k].rows; again.counted[k].words += old.counted[k].words; }
    again.rows = [...again.rows, ...keep.map((r) => { const x = { ...r }; delete x.text; scrubComp(x, classify); return x; })];
    for (const pp of again.papers || []) scrubComp({ get comp() { return pp.id; }, set comp(v) { pp.id = v; } }, classify);
    writeFileSync(join(runDir, 'states', f), JSON.stringify(again) + '\n'); n += 1;
  }
  log(`refinished ${n} states`);
}

// ───────────────────────────── take ─────────────────────────────

async function take() {
  const tree = resolve(args.tree || process.cwd());
  const work = args.work ? resolve(args.work) : null;
  const out = resolve(args.out);
  mkdirSync(join(out, 'states'), { recursive: true });
  const proof = await import(pathToFileURL(join(tree, 'e2e/support/pageProof.js')).href);
  const { chromium } = await import('playwright');
  const st = await proof.makeSettlement(tree);
  const classify = await classifierFor(tree, st);
  const widths = args.widths ? String(args.widths).split(',').map(Number) : WIDTHS;
  const only = args.only ? new Set(String(args.only).split(',')) : null;
  const part = args.part || null;
  const pages = PAGES.filter((p) => (!only || only.has(p.id)) && (!part || p.part === part));
  // LOOK 1: where the base's build does not boot (its chunk cycle), the two servers are dev servers of the tree, given by
  // --url-e2e and --url-configured (vite --mode e2e; the second with the configured build's env, CONFIGURED_ENV)
  const devServer = (u) => ({ url: String(u).replace(/\/$/, ''), close: async () => {} });
  const servers = args['url-e2e']
    ? { e2e: devServer(args['url-e2e']), configured: devServer(args['url-configured']) }
    : { e2e: await serve(join(work, 'e2e')), configured: await serve(join(work, 'configured')) };
  const browser = await chromium.launch(existsSync('/opt/pw-browsers/chromium') && !process.env.CENSUS_PINNED_BROWSER ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  const build = work && existsSync(join(work, 'build.json')) ? JSON.parse(readFileSync(join(work, 'build.json'), 'utf8')) : {};
  const index = { startedUtc: new Date().toISOString(), head: build.head || git(tree, 'rev-parse', 'HEAD'), states: [], unreached: [...UNREACHED] };
  const ctxHelpers = { proof, classify, servers, st };
  for (const p of pages) {
    for (const w of (p.widths || widths)) {
      const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-US', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
      const page = await ctx.newPage();
      const t0 = Date.now();
      try {
        await proof.prepare(page, p, st, p.id);
        await page.goto(servers[p.server].url + p.path, { waitUntil: 'load', timeout: 45000 });
        await proof.settle(page);
        const states = await WALKS[p.walk || 'single'](page, p, ctxHelpers);
        for (const s of states) {
          const rec = finish(s, p, w, classify);
          writeFileSync(join(out, 'states', `${rec.state}@${w}.json`), JSON.stringify(rec) + '\n');
          index.states.push({ state: rec.state, page: p.id, width: w, rows: rec.rows.length, counted: rec.counted, ms: Date.now() - t0 });
          if (s.unreached) for (const u of s.unreached) index.unreached.push({ ...u, page: p.id, width: w });
        }
        log(`${p.id}@${w}: ${states.length} state(s), ${states.reduce((a, s) => a + s.data.rows.length, 0)} rows`);
      } catch (e) {
        index.unreached.push({ page: p.id, width: w, name: p.name, reason: `the script failed: ${String(e.message || e).split('\n')[0].slice(0, 200)}` });
        log(`${p.id}@${w}: FAILED ${String(e.message || e).split('\n')[0]}`);
      }
      await ctx.close();
    }
  }
  await browser.close();
  await servers.e2e.close(); await servers.configured.close();
  index.endedUtc = new Date().toISOString();
  const prior = existsSync(join(out, 'index.json')) ? JSON.parse(readFileSync(join(out, 'index.json'), 'utf8')) : null;
  if (prior && (only || part)) {
    const done = new Set(index.states.map((s) => `${s.state}@${s.width}`));
    const pagesDone = new Set(pages.map((p) => p.id));
    index.states = [...prior.states.filter((s) => !done.has(`${s.state}@${s.width}`) && !pagesDone.has(s.page)), ...index.states];
    index.unreached = [...prior.unreached.filter((u) => u.page && !pagesDone.has(u.page)), ...index.unreached.filter((u) => u.page)];
    index.unreached = [...UNREACHED, ...index.unreached];
    index.startedUtc = prior.startedUtc;
  }
  writeFileSync(join(out, 'index.json'), JSON.stringify(index, null, 1) + '\n');
  log(`done: ${index.states.length} states, ${index.unreached.length} unreached`);
}

/** A data attribute's value in a component's name can carry a town's name (data-realm-pin=<town>): it is not written. */
function scrubComp(r, classify) {
  if (!r.comp) return;
  r.comp = r.comp.replace(/=([^\]]+)\]/g, (m, v) => {
    const cap = v.charAt(0).toUpperCase() + v.slice(1);
    const parts = v.split(/[-_ ]/).map((x) => x.charAt(0).toUpperCase() + x.slice(1));
    return classify.inRecord(v) || classify.inRecord(cap) || classify.inRecord(parts.join(' ')) || /^[A-Z]/.test(v) ? '=(value not written)]' : m;
  });
}

/** Classify each row's source and take the town's and the catalogue's words out before anything is written. */
function finish(s, p, w, classify) {
  const counted = { town: { rows: 0, words: 0 }, catalogue: { rows: 0, words: 0 }, unsureHeld: { rows: 0, words: 0 } };
  const words = (t) => (String(t).match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
  const rows = [];
  for (const r of s.data.rows) {
    scrubComp(r, classify);
    let source = /^\((empty alt|no printed words)\)$/.test(r.text) ? 'app' : classify(r.text);
    // ON A SETTLEMENT'S PAGE an unsure string is written only where it is a short piece of the frame (a control, a
    // label, a name a device reads) of six words or fewer; any other unsure string there is held: counted, never written
    const frameKinds = /^(action|section link|link|field|field placeholder|hover note|spoken name|page title|label|heading|hint|state line|error|empty state)$/;
    if (source === 'unsure' && (p.surface === 'dossier' || p.surface === 'landing' || /data-wash=home/.test(r.comp || '')) && (!frameKinds.test(r.kind) || words(r.text) > 6)) source = 'unsureHeld';
    // ON A SETTLEMENT'S PAGE AND THE LANDING a line that is not an app literal word for word is written only when every
    // word of it is a word the app's own source writes: a town's name glued into a frame, or a draft whose record the
    // script does not hold, is held
    if ((p.surface === 'dossier' || p.surface === 'landing' || /data-wash=home|data-wash=forging|pr-forge/.test(r.comp || '')) && (source === 'app' || source === 'unsure') && r.text && !r.text.startsWith('(') && ((!classify.exact(r.text) && (r.kind === 'prose' || !classify.allInVocab(r.text))) || classify.inRecord(r.text))) source = 'unsureHeld';
    r.source = source;
    if (source === 'town' || source === 'catalogue' || source === 'unsureHeld') {
      counted[source].rows += 1; counted[source].words += words(r.text);
      r.words = words(r.text); delete r.text; delete r.of; delete r.fieldLabel; delete r.fieldHint; delete r.placeholder; delete r.href;
    }
    if (r.of && (p.surface === 'dossier' || p.surface === 'landing' || /data-wash=home/.test(r.comp || '')) && !r.of.startsWith('(') && !classify.exact(r.of) && !classify.allInVocab(r.of)) r.of = '(not written: not the app\'s own words)';
    if (r.of && classify(r.of) !== 'app' && (p.surface === 'dossier' || p.surface === 'landing' || classify(r.of) === 'town')) r.of = '(not written: not the app\'s own words)';
    for (const k of ['fieldLabel', 'fieldHint', 'placeholder', 'alt']) if (r[k] && typeof r[k] === 'string' && !r[k].startsWith('(') && ((classify(r[k]) !== 'app' && p.surface === 'dossier') || ['town', 'unsureHeld'].includes(classify(r[k])))) r[k] = '(not written)';
    rows.push(r);
  }
  const titleSource = s.title ? classify(s.title) : 'app';
  const title = titleSource === 'app' || titleSource === 'unsure' ? (classify.inRecord && (classify.inRecord(s.title) || !classify.allInVocab(s.title.replace(/SettlementForge/g, '')) && (p.surface === 'dossier')) ? '(not written)' : s.title) : '(not written)';
  for (const pp of s.data.papers || []) { const o = { comp: pp.id }; scrubComp(o, classify); pp.id = o.comp; }
  return { state: s.state, page: p.id, name: s.name || p.name, path: p.path, who: p.who, server: p.server, width: w, part: p.part, surface: p.surface, title, rows, counted, shutFolds: s.data.shutFolds, dialogs: s.data.dialogs, papers: s.data.papers, layout: s.data.layout, moves: p.moves || [] };
}

// ───────────────────────────── walks ─────────────────────────────

async function read(page, state, name) {
  await page.mouse.move(-10, -10).catch(() => {});
  const data = await page.evaluate(collectElements, {});
  const title = await page.title();
  data.rows.unshift({ kind: 'page title', text: title, comp: 'document.title', region: 'tab' });
  return { state, name, data, title };
}

const SEL = {
  mainTabs: '#main-content [role="tablist"]',
};

export const WALKS = {
  async single(page, p) {
    const out = [];
    if (p.action) await ACTIONS[p.action](page);
    await page.waitForTimeout(300);
    out.push(await read(page, p.id, p.name));
    return out;
  },
  /** the page, then every shut fold opened, then each control in main that says it opens a dialog or a menu */
  async withOpeners(page, p) {
    const root = p.openersRoot || '#main-content';
    const maxOpen = p.openersMax || 12;
    const OPEN = `${root} [aria-haspopup]:visible, ${root} button[aria-expanded="false"]:visible`;
    const out = [await read(page, p.id, p.name)];
    const opened = await page.evaluate((r) => {
      let n = 0;
      for (const d of document.querySelectorAll(`${r} details:not([open])`)) { d.open = true; n += 1; }
      return n;
    }, root);
    if (opened) { await page.waitForTimeout(300); out.push(await read(page, `${p.id}~folds-open`, `${p.name}, every fold opened (${opened})`)); }
    const openers = await page.locator(OPEN).count();
    const unreached = [];
    for (let i = 0; i < Math.min(openers, maxOpen); i += 1) {
      const el = page.locator(OPEN).nth(i);
      const label = norm(await el.innerText().catch(() => '') || await el.getAttribute('aria-label').catch(() => '') || '');
      try {
        await el.click({ timeout: 4000 });
        await page.waitForTimeout(500);
        out.push(await read(page, `${p.id}~open-${i + 1}`, `${p.name}, after "${label.slice(0, 40)}" is pressed`));
        await page.keyboard.press('Escape');
        await page.waitForTimeout(250);
        if (!page.url().endsWith(p.path) && !page.url().includes(p.path)) { await page.goBack().catch(() => {}); await page.waitForTimeout(500); }
      } catch (e) { unreached.push({ name: `${p.name}: the control "${label.slice(0, 40)}"`, reason: `not pressed: ${String(e.message).split('\n')[0].slice(0, 120)}` }); }
    }
    out[out.length - 1].unreached = unreached;
    return out;
  },
  /** the sign-in dialog: as it opens, then each of its two tabs (buttons, not ARIA tabs), then its forgotten-password step (CENSUS 2, step 1 (d)) */
  async authTabs(page, p) {
    await ACTIONS.signInModal(page);
    const out = [await read(page, p.id, `${p.name}, as it opens (the Sign in tab)`)];
    const unreached = [];
    const dlg = page.getByRole('dialog').first();
    const step = async (id, label, locator) => {
      try { await locator.click({ timeout: 4000 }); await page.waitForTimeout(600); out.push(await read(page, `${p.id}~${id}`, `${p.name}, ${label}`)); }
      catch (e) { unreached.push({ name: `${p.name}: ${label}`, reason: `not pressed: ${String(e.message).split('\n')[0].slice(0, 120)}` }); }
    };
    await step('create-account', 'the "Create account" tab', dlg.getByRole('button', { name: 'Create account', exact: true }).first());
    await dlg.getByRole('button', { name: 'Sign in', exact: true }).first().click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(300);
    await step('forgot', 'the forgotten-password step', dlg.getByRole('button', { name: /forgot|reset password/i }).or(dlg.getByRole('link', { name: /forgot|reset password/i })).first());
    out[out.length - 1].unreached = unreached;
    return out;
  },
  /** the forging screen: "Forge a settlement" pressed, read while the button still says "Forging" (CENSUS 2, step 1 (e)) */
  async forging(page, p) {
    const out = []; const unreached = [];
    await page.getByRole('button', { name: /^(Forge|Generate) a / }).first().click({ timeout: 8000 });
    const seen = await page.locator('[data-wash="forging"]').first().waitFor({ timeout: 8000 }).then(() => true, () => false);
    if (seen) {
      await page.waitForTimeout(200);
      const s = await read(page, p.id, `${p.name}, the forging screen`);
      out.push(s);
    } else unreached.push({ name: `${p.name}: the forging screen`, reason: 'the forging screen ([data-wash="forging"]) did not stand within the wait after the forge was pressed' });
    await page.locator('[role="tabpanel"]').first().waitFor({ timeout: 60000 }).catch(() => {});
    if (!out.length) out.push(await read(page, p.id, `${p.name}, the made town`));
    out[out.length - 1].unreached = unreached;
    return out;
  },
  /** a settlement's page: each group of tabs, each tab of the group, and each tab inside a tab's panel */
  async dossierTabs(page, p) {
    const out = []; const unreached = [];
    if (p.action) await ACTIONS[p.action](page);
    await page.locator('[role="tabpanel"]').first().waitFor({ timeout: 30000 });
    await page.waitForTimeout(500);
    out.push(await read(page, `${p.id}`, `${p.name}, as it opens`));
    const slug = (t, d) => (t || '').replace(/\s+/g, '-').toLowerCase().replace(/[^a-z0-9-]/g, '') || d;
    const GROUPS = '#main-content [role="tablist"][aria-label="Dossier sections"]';
    const SUBS = '#main-content [role="tablist"][aria-label="Dossier tabs"]';
    const namesIn = (sel) => page.evaluate((q) => { const l = Array.from(document.querySelectorAll(q)).find((x) => x.offsetParent); return l ? Array.from(l.querySelectorAll('[role="tab"]')).map((t) => (t.textContent || t.getAttribute('aria-label') || '').trim()) : []; }, sel);
    const press = async (sel, k) => { const t = page.locator(`${sel} >> visible=true`).first().locator('[role="tab"]').nth(k); await t.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {}); await t.click({ timeout: 5000 }); await page.waitForTimeout(400); };
    let groups = await namesIn(GROUPS);
    const subsOnly = !groups.length;
    if (subsOnly) groups = [''];
    for (let i = 0; i < groups.length; i += 1) {
      const gn = slug(groups[i], `group${i + 1}`);
      try { if (!subsOnly) await press(GROUPS, i); } catch (e) { unreached.push({ name: `${p.name}: group "${groups[i]}"`, reason: `not pressed: ${String(e.message).split('\n')[0].slice(0, 120)}` }); continue; }
      const subs = await namesIn(SUBS);
      for (let j = 0; j < Math.max(1, subs.length); j += 1) {
        const sn = subs.length ? slug(subs[j], `tab${j + 1}`) : 'tab';
        try { if (subs.length) await press(SUBS, j); } catch (e) { unreached.push({ name: `${p.name}: tab "${subs[j]}"`, reason: `not pressed: ${String(e.message).split('\n')[0].slice(0, 120)}` }); continue; }
        const id = `${p.id}~${gn}~${sn}`;
        out.push(await read(page, id, `${p.name}, ${groups[i] ? `group "${groups[i]}", ` : ''}tab "${subs[j] || ''}"`));
        const INNER = '#main-content [role="tabpanel"] [role="tablist"]';
        const inner = await namesIn(INNER);
        for (let k = 1; k < inner.length; k += 1) {
          try { await press(INNER, k); out.push(await read(page, `${id}~${slug(inner[k], `in${k + 1}`)}`, `${p.name}, tab "${subs[j]}", inner tab "${inner[k]}"`)); }
          catch (e) { unreached.push({ name: `${p.name}: tab "${subs[j]}", inner tab "${inner[k]}"`, reason: `not pressed: ${String(e.message).split('\n')[0].slice(0, 120)}` }); }
        }
        if (inner.length > 1) await press(INNER, 0).catch(() => {});
      }
    }
    out[out.length - 1].unreached = unreached;
    return out;
  },
  /** Edit mode: the bookmark's "Edit", every tab with its marks, then the first mark's editing page */
  async editMode(page, p, h) {
    await page.locator('[role="tabpanel"]').first().waitFor({ timeout: 30000 });
    const opened = await ACTIONS.enterEdit(page);
    // from merge 17 (EDIT TABS 6 unit (b)) Edit mode is always on for the maker on the own saved page: its marks are the sign
    if (!opened && await page.locator('.ek-marks--edit').first().isVisible().catch(() => false)) { /* already in Edit mode */ }
    else if (!opened) return [{ ...(await read(page, p.id, `${p.name} (Edit mode NOT entered)`)), unreached: [{ name: `${p.name}`, reason: 'no control named "Edit" found in the bookmark or its menu' }] }];
    await page.waitForTimeout(600);
    const out = await WALKS.dossierTabs(page, { ...p, action: null }, h);
    const unreached = out[out.length - 1].unreached || [];
    // the editing page: back to the first tab, the first mark's first control
    try {
      await page.locator('#main-content [role="tablist"] >> visible=true').first().locator('[role="tab"]').first().click({ timeout: 5000 });
      await page.waitForTimeout(400);
      const mark = page.locator('.ek-marks--edit:not(.ek-marks--secret) button:visible, .ek-marks--edit:not(.ek-marks--secret) a:visible').first();
      await mark.click({ timeout: 5000 });
      await page.locator('[data-edit-kit-page]').first().waitFor({ timeout: 8000 });
      await page.waitForTimeout(400);
      out.push(await read(page, `${p.id}~editing-page`, `${p.name}, the editing page of the first part with a mark`));
    } catch (e) { unreached.push({ name: `${p.name}: the editing page`, reason: `not opened: ${String(e.message).split('\n')[0].slice(0, 120)}` }); }
    out[out.length - 1].unreached = unreached;
    return out;
  },
  /** the town editor's adding pages and a person's page (CENSUS 2): a saved town of the maker's, Edit mode on, each adding action of the bookmark pressed, then a person's quill */
  async townPages(page, p, h) {
    const out = []; const unreached = [];
    const url = page.url();
    const ready = async () => { await page.locator('[role="tabpanel"]').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(500); };
    await ready();
    await ACTIONS.enterEdit(page).catch(() => {});
    const slug = (t) => (t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const openTab = async (name) => {
      const groups = page.locator('#main-content [role="tablist"][aria-label="Dossier sections"] >> visible=true').first().locator('[role="tab"]');
      const gn = await groups.count().catch(() => 0);
      for (let g = 0; g < Math.max(gn, 1); g += 1) {
        if (gn) { await groups.nth(g).scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {}); await groups.nth(g).click({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(300); }
        const sub = page.locator('#main-content [role="tablist"][aria-label="Dossier tabs"] [role="tab"]').filter({ hasText: new RegExp(`^${name}$`, 'i') }).first();
        if (await sub.isVisible().catch(() => false)) { await sub.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {}); await sub.click({ timeout: 4000 }); await page.waitForTimeout(500); return true; }
      }
      return false;
    };
    for (const name of ['Institutions', 'NPCs', 'Crisis', 'Economics']) {
      try {
        if (!(await openTab(name))) { unreached.push({ name: `${p.name}: the tab "${name}"`, reason: 'no tab of that name found in the dossier\'s two rows' }); continue; }
        const add = page.locator('[data-town-add]').first();
        if (!(await add.isVisible().catch(() => false))) { unreached.push({ name: `${p.name}: the adding action on "${name}"`, reason: 'no adding action is drawn here (a phone draws none: addingActions.css; or the page has none)' }); continue; }
        const kind = await add.getAttribute('data-town-add');
        await add.click({ timeout: 4000 });
        await page.locator('[data-town-page]').first().waitFor({ timeout: 8000 });
        await page.waitForTimeout(500);
        out.push(await read(page, `${p.id}~add-${slug(kind)}`, `${p.name}, the adding page "${kind}"`));
        const choice = page.locator('[data-town-choice] button, [data-town-choice]').first();
        if (await choice.isVisible().catch(() => false)) { await choice.click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(500); out.push(await read(page, `${p.id}~add-${slug(kind)}~picked`, `${p.name}, the adding page "${kind}" with a choice picked`)); }
      } catch (e) { unreached.push({ name: `${p.name}: the adding page of "${name}"`, reason: `not opened: ${String(e.message).split('\n')[0].slice(0, 120)}` }); }
      await page.goto(url, { waitUntil: 'load' }).catch(() => {}); await h.proof.settle(page).catch(() => {}); await ready().catch(() => {});
      await ACTIONS.enterEdit(page).catch(() => {});
    }
    // a person's page: the quill of the first person's card
    try {
      if (await openTab('NPCs')) {
        const marks = page.locator('#main-content [role="tabpanel"] .ek-marks--edit:not(.ek-marks--secret) button:visible, #main-content [role="tabpanel"] .ek-marks--edit:not(.ek-marks--secret) a:visible');
        const n = Math.min(await marks.count(), 8); let done = false;
        for (let i = 0; i < n && !done; i += 1) {
          await marks.nth(i).click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(500);
          if (await page.locator('[data-town-page]').first().isVisible().catch(() => false)) { out.push(await read(page, `${p.id}~person`, `${p.name}, a person's page`)); done = true; }
          else { await page.goto(url, { waitUntil: 'load' }).catch(() => {}); await h.proof.settle(page).catch(() => {}); await ready().catch(() => {}); await ACTIONS.enterEdit(page).catch(() => {}); await openTab('NPCs'); }
        }
        if (!done) unreached.push({ name: `${p.name}: a person's page`, reason: `none of the first ${n} marks of the People page opened a town page` });
      } else unreached.push({ name: `${p.name}: a person's page`, reason: 'the People tab was not found' });
    } catch (e) { unreached.push({ name: `${p.name}: a person's page`, reason: `not opened: ${String(e.message).split('\n')[0].slice(0, 120)}` }); }
    if (!out.length) out.push(await read(page, p.id, `${p.name}, no town page opened`));
    out[out.length - 1].unreached = unreached;
    return out;
  },
  /** the Community tab's Sharing form, then "Preview as reader", then the preview's own tabs, then "Exit preview" */
  async sharing(page, p, h) {
    const out = []; const unreached = [];
    await page.locator('[role="tabpanel"]').first().waitFor({ timeout: 30000 });
    await page.waitForTimeout(400);
    const form = page.locator('[data-sharing-form]').first();
    if (!(await form.isVisible().catch(() => false))) {
      await page.getByRole('tab', { name: 'Community', exact: true }).first().click({ timeout: 5000 }).catch(() => {});
      await page.getByRole('tab', { name: 'Sharing', exact: true }).first().click({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(400);
    }
    out.push(await read(page, `${p.id}`, `${p.name}, the Community tab's Sharing form`));
    const opened = await page.evaluate(() => { let n = 0; for (const d of document.querySelectorAll('[data-sharing-form] details:not([open])')) { d.open = true; n += 1; } return n; });
    if (opened) { await page.waitForTimeout(300); out.push(await read(page, `${p.id}~folds-open`, `${p.name}, the Sharing form with every fold opened`)); }
    try {
      // from merge 17 the Sharing form's presses stand in the bookmark (EDIT TABS 6 unit (a)); at a phone, in its menu
      const pv0 = page.getByRole('button', { name: 'Preview as reader', exact: true }).first();
      if (!(await pv0.isVisible().catch(() => false))) await ACTIONS.openBookmarkMenu(page);
      await page.getByRole('button', { name: 'Preview as reader', exact: true }).filter({ visible: true }).first().click({ timeout: 5000 });
      await page.waitForTimeout(1500);
      if (!(await page.locator('[data-reader-preview]').first().isVisible().catch(() => false))) {
        out.push(await read(page, `${p.id}~preview-pressed`, `${p.name}, after "Preview as reader" is pressed (the preview did not open)`));
        unreached.push({ name: `${p.name}: the preview as a reader, its tabs and "Exit preview"`, reason: 'the preview asks the server for the reader\'s copy; the local build has none, and the form shows its error line instead (taken as the state ~preview-pressed)' });
        out[out.length - 1].unreached = unreached;
        return out;
      }
      const pv = await WALKS.dossierTabs(page, { ...p, id: `${p.id}~preview`, name: `${p.name}, the preview as a reader`, action: null }, h);
      for (const s of pv) { if (s.unreached) unreached.push(...s.unreached); delete s.unreached; out.push(s); }
      const exit = page.getByRole('button', { name: 'Exit preview', exact: true }).first();
      if (await exit.isVisible().catch(() => false)) {
        out.push(await read(page, `${p.id}~preview-exit-visible`, `${p.name}, the preview, "Exit preview" in view`));
      } else {
        const opened2 = await ACTIONS.openBookmarkMenu(page);
        if (opened2 && await exit.isVisible().catch(() => false)) out.push(await read(page, `${p.id}~preview-menu`, `${p.name}, the preview, the bookmark's menu opened`));
        else unreached.push({ name: `${p.name}: "Exit preview"`, reason: 'not found in view or in the bookmark\'s menu' });
      }
    } catch (e) { unreached.push({ name: `${p.name}: "Preview as reader"`, reason: `not pressed: ${String(e.message).split('\n')[0].slice(0, 120)}` }); }
    out[out.length - 1].unreached = [...(out[out.length - 1].unreached || []), ...unreached];
    return out;
  },
};

export const ACTIONS = {
  async searchFinds(page) {
    await page.locator('[role="tabpanel"]').first().waitFor({ timeout: 30000 });
    const box = page.getByRole('searchbox', { name: 'Search this dossier' }).first();
    for (const q of ['church', 'caravan', 'priest', 'trade', 'market', 'guild', 'house', 'temple', 'tax', 'town', 'road']) {
      await box.fill(q); await page.waitForTimeout(800);
      if (await page.locator('[role="region"][aria-label^="Search results for"] [data-search-object]').first().isVisible().catch(() => false)) return;
    }
  },
  async forgeThenSearch(page) { await ACTIONS.forgeTown(page); await ACTIONS.searchFinds(page); },
  async searchNone(page) {
    await page.locator('[role="tabpanel"]').first().waitFor({ timeout: 30000 });
    await page.getByRole('searchbox', { name: 'Search this dossier' }).first().fill('zzqxjv'); await page.waitForTimeout(800);
  },
  async dockedJump(page) {
    await page.locator('[role="tabpanel"]').first().waitFor({ timeout: 30000 });
    await page.mouse.move(200, 400); await page.mouse.wheel(0, 1400); await page.waitForTimeout(900);
  },
  async modeBasic(page) { await page.getByRole('button', { name: /^Designer mode$/ }).first().click({ timeout: 8000 }); },
  async modeAdvanced(page) {
    await ACTIONS.modeBasic(page);
    await page.getByRole('group', { name: 'Designer mode' }).getByRole('button', { name: /^Advanced$/ }).click({ timeout: 8000 });
  },
  async forgeTown(page) {
    await page.getByRole('button', { name: /^(Forge|Generate) a / }).first().click({ timeout: 8000 });
    await page.locator('[role="tabpanel"]').first().waitFor({ timeout: 60000 });
  },
  async signInModal(page) { await page.getByRole('button', { name: /^Sign[\s-]?In$/i }).first().click({ timeout: 8000 }); await page.waitForTimeout(600); },
  async accountMenu(page) { await page.locator('header button[aria-haspopup], button[aria-haspopup="menu"]').first().click({ timeout: 8000 }); await page.waitForTimeout(400); },
  async palette(page) { await page.keyboard.press('Control+k'); await page.getByRole('dialog').first().waitFor({ timeout: 8000 }); },
  async feedback(page) { await page.getByRole('button', { name: /Feedback/ }).first().click({ timeout: 8000 }); await page.waitForTimeout(400); },
  async report(page) { await page.getByRole('button', { name: /^Report/ }).first().click({ timeout: 8000 }); await page.waitForTimeout(400); },
  async openBookmarkMenu(page) {
    const more = page.locator('.lk-dr-row__more');
    if (await more.isVisible().catch(() => false)) { if (!(await more.evaluate((d) => d.open))) await more.locator('summary').click(); await page.waitForTimeout(300); return true; }
    return false;
  },
  async bookmarkMenu(page) { await page.locator('[role="tabpanel"]').first().waitFor({ timeout: 30000 }); await ACTIONS.openBookmarkMenu(page); await page.waitForTimeout(300); },
  async enterEdit(page) {
    await ACTIONS.openBookmarkMenu(page);
    const box = page.locator('aside.lk-dr, .lk-dr-row__menu');
    const edit = box.getByRole('button', { name: 'Edit', exact: true }).first();
    if (await edit.isVisible().catch(() => false)) { await edit.click({ timeout: 5000 }); return true; }
    const any = page.getByRole('button', { name: 'Edit', exact: true }).first();
    if (await any.isVisible().catch(() => false)) { await any.click({ timeout: 5000 }); return true; }
    return false;
  },
};

// ───────────────────────────── main ─────────────────────────────

const cmd = process.argv[2];
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (cmd === 'build') build({ tree: args.tree || process.cwd(), work: args.work });
  else if (cmd === 'refinish') refinish().catch((e) => { console.error(e); process.exit(2); });
  else if (cmd === 'take') take().catch((e) => { console.error(e); process.exit(2); });
  else { console.log('usage: census.mjs build|take (see the head of this file)'); process.exit(2); }
}
export { relative };
