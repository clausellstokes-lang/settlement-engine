#!/usr/bin/env node
/**
 * proofPages.mjs: THE PROOF THAT A PAGE CHANGED ONLY AS INTENDED (REBUILD-GUARD 1, part 1;
 * COMMON-REBUILD point 9; the site roadmap's 9.1).
 *
 * For every page of the list (pages.mjs beside this file), at 1440 x 900 and 390 x 844, on a
 * local production build of a tree: a full-page picture; the page's printed text (what a reader
 * sees, the shell's words marked apart from the page's own); the count of words of each. Then a
 * compare mode: two runs' folders in, per page and width out: pixels changed (count and share),
 * text changed (a line diff), words before and after.
 *
 * RUN (from any directory; one heavy run at a time; nothing is written inside the tree but its
 * own gitignored dist/, which the build rewrites):
 *
 *   T=docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs
 *   node $T build   --tree <repo checkout> --work <dir>          # about 2 minutes: two builds
 *   node $T take    --work <dir> --out <run dir> --chromium /opt/pw-browsers/chromium
 *   node $T compare <run dir A> <run dir B> [--md report.md] [--diffs <dir>]
 *   node $T words-table <run dir>... [--init] # e2e/page-words.table.json from runs; never raises a row
 *
 *   A seat's proof, base beside tip (two checkouts, or one checkout at two commits):
 *     node $T build --tree ../base --work /tmp/pb   && node $T take --work /tmp/pb --out /tmp/run-base
 *     node $T build --tree .       --work /tmp/pt   && node $T take --work /tmp/pt --out /tmp/run-tip
 *     node $T compare /tmp/run-base /tmp/run-tip --md /tmp/proof.md
 *
 * Options of take: --only id,id (pages by id) | --fixed (the fixed set alone) | --widths 1440,390
 *   | --entries all (every Compendium entry the build prerendered, beside the list)
 *   | --chromium <path> (the browser; the repository's pinned Playwright finds none in these
 *   containers, so pass /opt/pw-browsers/chromium there).
 * Exit codes: build and take 0 when every page was taken, 1 when one failed (named);
 *   compare 0 when nothing differs, 1 when something does (the report says what), 2 on a fault.
 *
 * WHAT MAKES IT STILL (two runs on one tree differ in no pixel and no character; see STATE.md):
 *   - the clock is fixed (Date only: 2026-12-01 12:00 UTC; timers run);
 *   - Math.random is seeded, per page, before any script of the page runs;
 *   - motion is reduced (prefers-reduced-motion) and the picture is taken with animations
 *     finished or cancelled (Playwright's `animations: 'disabled'`) and the caret hidden;
 *   - fonts are awaited (document.fonts.ready and every face loaded or failed);
 *   - the page is scrolled through once so every lazy picture loads, every <img> is awaited
 *     and decoded, every <video> is paused at its first frame;
 *   - the page is taken only when its height has held for ten frames and no request is open;
 *   - then it is brought to rest (pageProof.js :: bringToRest): with every face loaded the
 *     viewport is nudged one pixel and back, so code that measured with the fallback face
 *     measures again, and the pointer is parked outside the page (no hover left behind);
 *   - every request that leaves the machine is refused (nothing is fetched from outside), and
 *     the configured build's backend is answered by the tool from fixed data.
 *
 * THE TEXT AND ITS WORDS are read after the picture by the one counter the words ceiling also
 * uses, e2e/support/pageWords.js (its header says what is counted and what is set aside).
 *
 * THE PICTURE lays the footer in its own place at the end of the page (its links row floats over
 * the page's foot while a reader scrolls), so nothing hides under it; everything else is as the
 * page paints it at the top, the floating scroll buttons included.
 */
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import {
  cpSync, createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { deflateSync, inflateSync } from 'node:zlib';
import { CEILING_EXCLUDED, FIXED_ENTRY, COMPENDIUM_SECTIONS, PAGES, UNTAKEN } from './pages.mjs';
import {
  ACTIONS, FIXED_TIME, MOCK_HOST, bringToRest, countWords, loadEverything, makeSettlement, prepare, readPrintedText, settle,
} from '../../../../../../e2e/support/pageProof.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../../../..');
export const WIDTHS = Object.freeze([1440, 390]);

/** @param {string[]} argv */
function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const k = argv[i];
    if (k.startsWith('--')) out[k.slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    else out._.push(k);
  }
  return out;
}

const log = (...a) => process.stderr.write(a.join(' ') + '\n');

// ───────────────────────────── build ─────────────────────────────

const CONFIGURED_ENV = Object.freeze({
  VITE_SUPABASE_URL: `https://${MOCK_HOST}`,
  VITE_SUPABASE_ANON_KEY: 'mock-anon-key-for-e2e',
  VITE_E2E_LOCAL_DATA: 'false',
});

function git(tree, ...args) {
  const r = spawnSync('git', ['-C', tree, ...args], { encoding: 'utf8' });
  return (r.stdout || '').trim();
}

/** Build the tree twice (configured, then e2e, so its own dist/ ends as the e2e build). */
function build({ tree, work }) {
  if (!tree || !work) throw new Error('build needs --tree and --work');
  tree = resolve(tree); work = resolve(work);
  mkdirSync(work, { recursive: true });
  const before = git(tree, 'status', '--porcelain');
  const info = { tree, head: git(tree, 'rev-parse', 'HEAD'), dirtyBefore: before ? before.split('\n').length : 0, builds: {} };
  for (const [name, env] of [['configured', CONFIGURED_ENV], ['e2e', {}]]) {
    log(`build ${name} in ${tree}`);
    const t0 = Date.now();
    const r = spawnSync('npm', ['run', 'build', '--', '--mode', 'e2e'], { cwd: tree, env: { ...process.env, ...env }, encoding: 'utf8', maxBuffer: 1 << 28 });
    if (r.status !== 0) { log((r.stdout || '').slice(-3000), (r.stderr || '').slice(-3000)); throw new Error(`build ${name} failed (${r.status})`); }
    const dest = join(work, name);
    rmSync(dest, { recursive: true, force: true });
    cpSync(join(tree, 'dist'), dest, { recursive: true });
    info.builds[name] = { ms: Date.now() - t0 };
  }
  const after = git(tree, 'status', '--porcelain');
  info.treeChangedByBuild = after !== before;
  if (info.treeChangedByBuild) log('WARNING: the build changed tracked or untracked files in the tree:\n' + after);
  writeFileSync(join(work, 'build.json'), JSON.stringify(info, null, 2) + '\n');
  log(`built ${info.head} into ${work}`);
  return info;
}

// ───────────────────────────── serve ─────────────────────────────

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml', '.mp4': 'video/mp4', '.webm': 'video/webm', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json' };

/**
 * Serve a dist folder as the host does (vercel.json): a file that exists is served (the
 * prerendered dist/<path>/index.html included), every other address without an extension gets
 * index.html, and an address with an extension that is not there is a 404.
 * @param {string} dist
 * @returns {Promise<{ url: string, close: () => Promise<void> }>}
 */
function serve(dist) {
  const server = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = null;
    for (const t of [p, `${p}.html`, join(p, 'index.html')]) {
      const abs = join(dist, t);
      if (abs.startsWith(dist) && existsSync(abs) && statSync(abs).isFile()) { file = abs; break; }
    }
    if (!file) {
      if (extname(p)) { res.writeHead(404); res.end(); return; }
      file = join(dist, 'index.html');
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({
    url: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((c) => server.close(() => c())),
  })));
}

// ───────────────────────────── take ─────────────────────────────



/** @param {object} o */
async function take(o) {
  const work = resolve(o.work); const out = resolve(o.out);
  const info = JSON.parse(readFileSync(join(work, 'build.json'), 'utf8'));
  const require = createRequire(join(info.tree, 'package.json'));
  const { chromium } = require('playwright');
  const widths = o.widths ? String(o.widths).split(',').map(Number) : WIDTHS;
  let pages = PAGES;
  if (o.fixed) pages = pages.filter((p) => p.fixed);
  if (o.only) { const want = new Set(String(o.only).split(',')); pages = pages.filter((p) => want.has(p.id)); }
  if (o.entries === 'all') {
    const dirs = readdirSync(join(work, 'e2e', 'compendium')).filter((d) => !d.includes('.') && !COMPENDIUM_SECTIONS.includes(d) && d !== FIXED_ENTRY);
    pages = [...pages, ...dirs.map((d) => ({ id: `entry-${d}`, inv: [21], name: `Compendium entry ${d}`, path: `/compendium/${d}`, who: 'anon', server: 'e2e' }))];
  }
  mkdirSync(out, { recursive: true });
  const st = await makeSettlement(info.tree);
  const servers = { e2e: await serve(join(work, 'e2e')), configured: await serve(join(work, 'configured')) };
  const browser = await chromium.launch(o.chromium ? { executablePath: o.chromium } : {});
  const manifest = { tool: 'proofPages.mjs', tree: info.tree, head: info.head, taken: new Date().toISOString(), fixedTime: FIXED_TIME, pages: [], untaken: UNTAKEN };
  let failed = 0;
  for (const p of pages) {
    for (const w of widths) {
      const key = `${p.id}@${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
      const refused = await prepare(page, p, st, key);
      const row = { id: p.id, width: w, inv: p.inv, name: p.name, path: p.path, who: p.who, server: p.server, fixed: !!p.fixed, door: p.door || null };
      try {
        await page.goto(servers[p.server].url + p.path, { waitUntil: 'load', timeout: 45000 });
        await settle(page);
        const held = { loading: !!p.holdsLoading };
        if (p.action) { await ACTIONS[p.action](page); await settle(page, held); }
        await loadEverything(page);
        await settle(page, held);
        await bringToRest(page);
        await settle(page, held);
        if (!p.holdsLoading) await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
        // The footer floats its links row over the page's foot (sticky); for the picture it is laid
        // in its own place at the end, where a reader sees it at the bottom, so nothing hides under it.
        await page.addStyleTag({ content: 'footer{position:relative!important;bottom:auto!important}' });
        await settle(page, held);
        await page.screenshot({ path: join(out, `${key}.png`), fullPage: true, animations: 'disabled', caret: 'hide', timeout: 60000 });
        // THE ONE PART NOT STILL (measured: STATE.md): a signed-in name's slip in the header fits
        // its type on `fonts.ready`, which can resolve before its face is asked for, so it reads
        // the name whole or cut ("Wande...") by timing. Its control's box is recorded and masked
        // by compare; the pixels inside are counted apart.
        const masks = p.who === 'anon' ? [] : await page.evaluate((why) => {
          const el = Array.from(document.querySelectorAll('header button[aria-haspopup], button[aria-haspopup="menu"]')).find((e) => e.getClientRects().length);
          if (!el) return [];
          const r = el.getBoundingClientRect();
          return [{ why, x: Math.floor(r.left + scrollX), y: Math.floor(r.top + scrollY), width: Math.ceil(r.width) + 1, height: Math.ceil(r.height) + 1 }];
        }, 'the signed-in name slip (src/components/AccountMenu.jsx fits on fonts.ready)');
        const t = await page.evaluate(readPrintedText);
        const text = `# ${key} ${p.path} -> ${t.url}\n# title: ${t.title}\n== SHELL ==\n${t.shell}\n== PAGE ==\n${t.page}\n`;
        writeFileSync(join(out, `${key}.txt`), text);
        Object.assign(row, { ok: true, masks, url: t.url, title: t.title, height: t.height, words: { page: countWords(t.page), shell: countWords(t.shell) }, setAside: t.hidden, spaced: t.spaced, errors, refused: [...refused] });
        log(`${key.padEnd(34)} ${String(row.words.page).padStart(5)} page words ${String(row.words.shell).padStart(4)} shell  h ${t.height}`);
      } catch (e) {
        failed += 1;
        await page.screenshot({ path: join(out, `${key}.fail.png`) }).catch(() => {});
        Object.assign(row, { ok: false, error: String(e).slice(0, 400), errors });
        log(`${key} FAILED ${String(e).slice(0, 200)}`);
      }
      manifest.pages.push(row);
      await ctx.close();
    }
  }
  await browser.close();
  await servers.e2e.close(); await servers.configured.close();
  writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  log(`${manifest.pages.length - failed} of ${manifest.pages.length} taken into ${out}${failed ? `; ${failed} FAILED` : ''}`);
  return failed ? 1 : 0;
}

// ───────────────────────────── PNG ─────────────────────────────

/** Decode an 8-bit, non-interlaced PNG (RGB or RGBA, as Chromium writes them) to RGBA. */
export function decodePng(buf) {
  let pos = 8; let width = 0; let height = 0; let ct = 0; const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos); const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0); height = data.readUInt32BE(4); ct = data[9];
      if (data[8] !== 8 || data[12] !== 0 || (ct !== 2 && ct !== 6)) throw new Error(`unsupported PNG (depth ${data[8]}, colour ${ct}, interlace ${data[12]})`);
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    pos += 12 + len;
  }
  const bpp = ct === 6 ? 4 : 3; const stride = width * bpp;
  const raw = inflateSync(Buffer.concat(idat));
  const px = Buffer.alloc(width * height * 4);
  let prev = Buffer.alloc(stride); const cur = Buffer.alloc(stride);
  for (let y = 0; y < height; y += 1) {
    const f = raw[y * (stride + 1)]; const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x += 1) {
      const a = x >= bpp ? cur[x - bpp] : 0; const b = prev[x]; const c = x >= bpp ? prev[x - bpp] : 0;
      let v = line[x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c; const pa = Math.abs(p - a); const pb = Math.abs(p - b); const pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      cur[x] = v & 255;
    }
    for (let x = 0; x < width; x += 1) {
      const o = (y * width + x) * 4;
      px[o] = cur[x * bpp]; px[o + 1] = cur[x * bpp + 1]; px[o + 2] = cur[x * bpp + 2]; px[o + 3] = bpp === 4 ? cur[x * bpp + 3] : 255;
    }
    prev = Buffer.from(cur);
  }
  return { width, height, px };
}

const CRC_TABLE = (() => { const t = new Int32Array(256); for (let n = 0; n < 256; n += 1) { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return t; })();
function crc32(b) { let c = -1; for (const x of b) c = CRC_TABLE[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
function chunk(type, data) { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, 'ascii'), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, c]); }
/** Encode RGBA pixels as a PNG. */
export function encodePng(width, height, px) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) px.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  const ih = Buffer.alloc(13); ih.writeUInt32BE(width, 0); ih.writeUInt32BE(height, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

/**
 * Pixels changed between two pictures. Where the heights differ, every pixel of the taller
 * one's extra rows counts as changed; the share is over the larger picture.
 */
export function pixelDiff(a, b, diffOut, masks = []) {
  const w = Math.max(a.width, b.width); const h = Math.max(a.height, b.height);
  let changed = 0; let masked = 0; let minY = Infinity; let maxY = -1;
  const inMask = (x, y) => masks.some((m) => x >= m.x && x < m.x + m.width && y >= m.y && y < m.y + m.height);
  const mask = diffOut ? Buffer.alloc(w * h * 4) : null;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const inA = x < a.width && y < a.height; const inB = x < b.width && y < b.height;
      let diff = inA !== inB;
      if (!diff && inA) {
        const oa = (y * a.width + x) * 4; const ob = (y * b.width + x) * 4;
        diff = a.px[oa] !== b.px[ob] || a.px[oa + 1] !== b.px[ob + 1] || a.px[oa + 2] !== b.px[ob + 2] || a.px[oa + 3] !== b.px[ob + 3];
      }
      if (diff && masks.length && inMask(x, y)) { masked += 1; diff = false; }
      if (diff) { changed += 1; if (y < minY) minY = y; maxY = y; }
      if (mask) {
        const o = (y * w + x) * 4;
        if (diff) { mask[o] = 220; mask[o + 1] = 0; mask[o + 2] = 0; mask[o + 3] = 255; } else if (inA) {
          const oa = (y * a.width + x) * 4; const g = (a.px[oa] + a.px[oa + 1] + a.px[oa + 2]) / 3;
          mask[o] = mask[o + 1] = mask[o + 2] = Math.round(160 + g / 4); mask[o + 3] = 255;
        }
      }
    }
  }
  if (mask && changed) writeFileSync(diffOut, encodePng(w, h, mask));
  return { changed, masked, total: w * h, share: changed / (w * h), heights: [a.height, b.height], rows: changed ? [minY, maxY] : null };
}

// ───────────────────────────── text diff ─────────────────────────────

/** A line diff (longest common subsequence): the lines removed and added, in order. */
export function lineDiff(aText, bText) {
  const a = aText.split('\n'); const b = bText.split('\n');
  let s = 0; while (s < a.length && s < b.length && a[s] === b[s]) s += 1;
  let ea = a.length; let eb = b.length; while (ea > s && eb > s && a[ea - 1] === b[eb - 1]) { ea -= 1; eb -= 1; }
  const A = a.slice(s, ea); const B = b.slice(s, eb);
  const n = A.length; const m = B.length;
  if (n * m > 25e6) return { out: [`@@ too large to align (${n} x ${m} lines); ${n} lines out, ${m} in`], removed: n, added: m };
  const L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i -= 1) for (let j = m - 1; j >= 0; j -= 1) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0; let j = 0; let removed = 0; let added = 0;
  while (i < n || j < m) {
    if (i < n && j < m && A[i] === B[j]) { i += 1; j += 1; } else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) { out.push(`+ ${B[j]}`); added += 1; j += 1; } else { out.push(`- ${A[i]}`); removed += 1; i += 1; }
  }
  return { out, removed, added, at: s + 1 };
}

// ───────────────────────────── compare ─────────────────────────────

function compare(dirA, dirB, o = {}) {
  dirA = resolve(dirA); dirB = resolve(dirB);
  const mA = JSON.parse(readFileSync(join(dirA, 'manifest.json'), 'utf8'));
  const mB = JSON.parse(readFileSync(join(dirB, 'manifest.json'), 'utf8'));
  const rowsB = new Map(mB.pages.map((r) => [`${r.id}@${r.width}`, r]));
  const keys = [...new Set([...mA.pages.map((r) => `${r.id}@${r.width}`), ...rowsB.keys()])];
  if (o.diffs) mkdirSync(resolve(o.diffs), { recursive: true });
  const results = [];
  for (const key of keys) {
    const ra = mA.pages.find((r) => `${r.id}@${r.width}` === key); const rb = rowsB.get(key);
    const res = { key, fixed: !!(ra || rb).fixed };
    if (!ra || !rb || !ra.ok || !rb.ok) { res.fault = !ra ? 'only in B' : !rb ? 'only in A' : 'not taken in ' + (!ra.ok ? 'A' : 'B'); results.push(res); continue; }
    const pa = decodePng(readFileSync(join(dirA, `${key}.png`))); const pb = decodePng(readFileSync(join(dirB, `${key}.png`)));
    res.pixels = pixelDiff(pa, pb, o.diffs ? join(resolve(o.diffs), `${key}.diff.png`) : null, [...(ra.masks || []), ...(rb.masks || [])]);
    const ta = readFileSync(join(dirA, `${key}.txt`), 'utf8').split('\n').slice(2).join('\n');
    const tb = readFileSync(join(dirB, `${key}.txt`), 'utf8').split('\n').slice(2).join('\n');
    res.text = ta === tb ? null : lineDiff(ta, tb);
    res.words = { page: [ra.words.page, rb.words.page], shell: [ra.words.shell, rb.words.shell] };
    res.url = [ra.url, rb.url];
    results.push(res);
  }
  const moved = results.filter((r) => r.fault || r.pixels.changed || r.text);
  const lines = [];
  lines.push(`# Proof: ${mA.head.slice(0, 10)} (A) beside ${mB.head.slice(0, 10)} (B)`, '');
  lines.push(`A: ${dirA}  B: ${dirB}`, '', `${results.length} page-widths compared; ${moved.length} differ.`, '');
  lines.push('| Page @ width | Fixed | Pixels changed | Share | Text | Page words A → B | Shell words A → B | Masked, moved |', '|---|---|---|---|---|---|---|---|');
  for (const r of results) {
    if (r.fault) { lines.push(`| ${r.key} | ${r.fixed ? 'yes' : ''} | ${r.fault} | | | | | |`); continue; }
    const px = r.pixels.changed ? `${r.pixels.changed}${r.pixels.heights[0] !== r.pixels.heights[1] ? ` (height ${r.pixels.heights[0]} → ${r.pixels.heights[1]})` : ''}` : '0';
    lines.push(`| ${r.key} | ${r.fixed ? 'yes' : ''} | ${px} | ${(r.pixels.share * 100).toFixed(3)}% | ${r.text ? `−${r.text.removed} +${r.text.added} lines` : 'equal'} | ${r.words.page[0]} → ${r.words.page[1]} | ${r.words.shell[0]} → ${r.words.shell[1]} | ${r.pixels.masked || ''} |`);
  }
  for (const r of results.filter((x) => x.text)) {
    lines.push('', `## ${r.key}: text (line ${r.text.at || 1} on)`, '', '```diff', ...r.text.out.slice(0, 200), r.text.out.length > 200 ? `… ${r.text.out.length - 200} more lines` : '', '```');
  }
  const md = lines.join('\n') + '\n';
  if (o.md) writeFileSync(resolve(o.md), md);
  if (o.json) writeFileSync(resolve(o.json), JSON.stringify(results, null, 2) + '\n');
  process.stdout.write(o.quiet ? `${results.length} compared; ${moved.length} differ: ${moved.map((r) => r.key).join(', ') || 'none'}\n` : md);
  return moved.length ? 1 : 0;
}

// ───────────────────────────── the words ceiling's table ─────────────────────────────

const TABLE_FILE = join(ROOT, 'e2e', 'page-words.table.json');
const ROW_KEYS = ['id', 'path', 'who', 'seed', 'server', 'action', 'holdsLoading', 'part'];

/**
 * Write e2e/page-words.table.json from a run's counts at 1440: one row a page (CEILING_EXCLUDED
 * apart) and one row for the shell (taken on Create's first screen). A row already in the table
 * is NEVER RAISED: where the run counts more, the row keeps its figure and the page is named
 * (a rise is the owner's to sign). --init writes a table where there is none.
 */
function wordsTable(runDirs, o = {}) {
  // Several runs may be named: a page is read from the LAST run that took it.
  const runs = runDirs.map((d) => JSON.parse(readFileSync(join(resolve(d), 'manifest.json'), 'utf8')));
  const m = { head: runs[runs.length - 1].head, pages: runs.flatMap((r) => r.pages).reverse() };
  const runDir = runDirs.join(' + ');
  const old = existsSync(TABLE_FILE) ? JSON.parse(readFileSync(TABLE_FILE, 'utf8')) : null;
  if (!old && !o.init) throw new Error(`no table at ${TABLE_FILE}; pass --init to write the first one`);
  const oldRows = new Map((old ? old.rows : []).map((r) => [r.id, r]));
  const rows = []; const rises = []; const falls = [];
  const put = (row, n) => {
    const was = oldRows.get(row.id);
    if (was && n > was.words) { rises.push(`${row.id}: ${was.words} -> ${n}`); rows.push({ ...row, words: was.words }); return; }
    if (was && n < was.words) falls.push(`${row.id}: ${was.words} -> ${n}`);
    rows.push({ ...row, words: n });
  };
  for (const p of PAGES) {
    if (CEILING_EXCLUDED[p.id]) continue;
    const r = m.pages.find((x) => x.id === p.id && x.width === 1440);
    if (!r || !r.ok) throw new Error(`${p.id}@1440 was not taken in ${runDir}`);
    const row = {};
    for (const k of ROW_KEYS) if (p[k] !== undefined && !(k === 'who' && p[k] === 'anon') && !(k === 'server' && p[k] === 'e2e')) row[k] = p[k];
    put(row, r.words.page);
  }
  const c = m.pages.find((x) => x.id === 'create' && x.width === 1440);
  put({ id: 'shell', path: '/create', part: 'shell' }, c.words.shell);
  const table = {
    note: 'The count of each page\'s own printed words at 1440 x 900 (the shell row: the header\'s and footer\'s). It may only fall: e2e/page-words.spec.js. Written by proofPages.mjs words-table, which never raises a row.',
    takenAt: old ? old.takenAt : m.head,
    lastRun: m.head,
    rows,
  };
  writeFileSync(TABLE_FILE, JSON.stringify(table, null, 2) + '\n');
  log(`${rows.length} rows written to ${TABLE_FILE}`);
  if (falls.length) log(`lowered: ${falls.join('; ')}`);
  if (rises.length) { log(`NOT RAISED (the owner's to sign): ${rises.join('; ')}`); return 1; }
  return 0;
}

// ───────────────────────────── main ─────────────────────────────

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const a = parseArgs(process.argv.slice(2));
  const cmd = a._[0];
  try {
    if (cmd === 'build') { build(a); process.exitCode = 0; } else if (cmd === 'take') process.exitCode = await take(a);
    else if (cmd === 'compare') process.exitCode = compare(a._[1], a._[2], a);
    else if (cmd === 'words-table') process.exitCode = wordsTable(a._.slice(1), a);
    else if (cmd === 'list') {
      for (const p of PAGES) process.stdout.write(`${p.fixed ? '*' : ' '} ${p.id.padEnd(26)} ${p.who.padEnd(5)} ${p.server.padEnd(10)} ${p.path}${p.action ? `  [${p.action}]` : ''}${p.door ? `  (door: ${p.door})` : ''}\n`);
      for (const u of UNTAKEN) process.stdout.write(`- INV ${u.inv.join(',')} ${u.name}: ${u.reason}\n`);
    } else { process.stderr.write('usage: proofPages.mjs build|take|compare|list (see the header)\n'); process.exitCode = 2; }
  } catch (e) { process.stderr.write(`${e.stack || e}\n`); process.exitCode = 2; }
}
export { build, take, compare, ROOT, serve, CONFIGURED_ENV };
