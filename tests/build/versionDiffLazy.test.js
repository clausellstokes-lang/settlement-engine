/**
 * tests/build/versionDiffLazy.test.js: THE HEAVY HALVES OF THE PAGE "Versions" STAY LAZY (RE-AIMED WHOLE, VERSIONS, 2026-12-24: the comparison of two
 * snapshots, which this file held apart from the page, is gone; the preview and the restore stand in its place).
 *
 *   1. NOT ON FIRST PAINT: neither the preview, which draws the whole dossier once more, nor the write that lays a state back.
 *   2. NOT IN THE PAGE'S OWN CHUNK: a reader who opens "Versions" to look at the list downloads neither. "Preview" fetches the one, "Restore" the other.
 *
 * Letters written in exactly one module survive the minifier, so their presence in a chunk is that module's presence there. Runs only where dist/ stands;
 * the VERIFY_DIST=1 run after a build holds it against the fresh one. The import lines themselves are held always, from the source.
 */

import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

const distDir = resolve(process.cwd(), 'dist');
const assetsDir = join(distDir, 'assets');
const distExists = existsSync(distDir) && existsSync(assetsDir);

const PREVIEW = 'data-version-preview'; // src/components/settlement/VersionPreview.jsx
const LAYING = /timestamp\W{3,4}savedAt\W{3,4}settlement\W{3,4}aiData\W{3,4}campaignState/; // src/lib/saveRestoreState.js, the list of what a state changes: a build without the server's settings keeps it, in whichever marks
const PAGE = 'lk-versions-head'; // src/components/settlement/VersionsTab.jsx
const HEAVY = [['the preview', PREVIEW], ['the write of a restored state', LAYING]];

function staticImportSpecifiers(code) {
  const specs = new Set();
  const fromRe = /\bfrom\s*["'](\.\/[^"']+\.js)["']/g;
  const bareRe = /(?:^|[;}])import\s*["'](\.\/[^"']+\.js)["']/g;
  let m;
  while ((m = fromRe.exec(code)) !== null) specs.add(m[1].replace('./', ''));
  while ((m = bareRe.exec(code)) !== null) specs.add(m[1].replace('./', ''));
  return [...specs];
}

function findEntryChunk() {
  const html = readFileSync(join(distDir, 'index.html'), 'utf-8');
  const m = html.match(/<script[^>]*type="module"[^>]*src="\/assets\/([^"]+)"/);
  if (!m) throw new Error('Could not locate entry <script type="module"> in dist/index.html');
  return m[1];
}

function entryStaticClosure() {
  const entry = findEntryChunk();
  const seen = new Set([entry]);
  const queue = [entry];
  while (queue.length) {
    const file = queue.shift();
    const code = readFileSync(join(assetsDir, file), 'utf-8');
    for (const dep of staticImportSpecifiers(code)) {
      if (!seen.has(dep)) { seen.add(dep); queue.push(dep); }
    }
  }
  return { entry, files: [...seen] };
}

/** @param {string} code @param {string | RegExp} print */
const holds = (code, print) => (typeof print === 'string' ? code.includes(print) : print.test(code));
const jsChunks = () => (distExists ? readdirSync(assetsDir).filter((f) => f.endsWith('.js')) : []);
const chunksContaining = (/** @type {string | RegExp} */ print) => jsChunks().filter((f) => holds(readFileSync(join(assetsDir, f), 'utf-8'), print));

describe.runIf(distExists)('the preview and the restore are lazy leaves', () => {
  it.each(HEAVY)('%s is ABSENT from the entry\'s transitive static closure', (_what, print) => {
    const { files } = entryStaticClosure();
    expect(files.length, 'the control: the closure was walked').toBeGreaterThan(0);
    expect(files.filter((f) => holds(readFileSync(join(assetsDir, f), 'utf-8'), print)), `Closure:\n  ${files.join('\n  ')}`).toEqual([]);
  });

  it.skipIf(!process.env.VERIFY_DIST).each(HEAVY)('%s stands in a chunk of its own road, and not in the page\'s', (_what, print) => {
    const page = chunksContaining(PAGE);
    expect(page.length, `the page was not found by "${PAGE}"`).toBeGreaterThan(0);
    const heavy = chunksContaining(print);
    expect(heavy.length, `"${print}" is in no chunk`).toBeGreaterThan(0);
    expect(page.filter((f) => heavy.includes(f))).toEqual([]);
  });
});

describe('the seams in the source', () => {
  const read = (/** @type {string} */ f) => readFileSync(resolve(process.cwd(), f), 'utf-8');
  const fixed = (/** @type {string} */ f) => [...read(f).matchAll(/^import\s(?:[^;]*?\sfrom\s)?['"]([^'"]+)['"]/gm)].map((m) => m[1]);
  it('each fingerprint is minted in its one module', () => {
    expect(read('src/components/settlement/VersionPreview.jsx')).toContain(PREVIEW);
    expect(read('src/lib/saveRestoreState.js')).toMatch(LAYING);
    expect(read('src/components/settlement/VersionsTab.jsx')).toContain(PAGE);
  });
  it('the page, the settlement\'s own file, the line "Undo" and the saves fetch them by a dynamic import alone', () => {
    const heavy = /(VersionPreview\.jsx|PastDossier\.jsx|layVersion\.js|wholeStateWrite\.js|saveRestoreState\.js)$/;
    for (const f of ['src/components/settlement/VersionsTab.jsx', 'src/components/SettlementDetail.jsx', 'src/components/lastChange/takeBack.js', 'src/lib/saves.js']) {
      expect(fixed(f).length, `the control: ${f}`).toBeGreaterThan(0);
      expect(fixed(f).filter((from) => heavy.test(from)), f).toEqual([]);
    }
    expect(fixed('src/components/settlement/VersionPreview.jsx'), 'the control: a fixed import is seen').toContain('../dossier/PastDossier.jsx');
  });
});
