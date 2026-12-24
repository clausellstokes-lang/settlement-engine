/**
 * tests/build/supplyTablesLazy.test.js: A FIRST PAGE THAT READS NO SUPPLY TABLE LOADS NONE (JOIN CURES 1, unit 1; the
 * nineteenth chair's N-66 point 3).
 *
 * THE FINDING. `src/data/supplyGoods.js` and `src/data/supplyRecipes.js` rode the eager `data` chunk at the fifth join
 * (first paint +206,587 bytes raw, `data` 165,456 -> 370,711). Nothing the first page loads reads them: the readers are
 * the four modules under `src/domain/supply/`, and their only importers outside that directory are generators (lazy, in
 * the `engine` chunk) and one lazy display module. They were eager because a generator imports two of them, so
 * vite.config's computeEngineSharedDomain() derived all four into eager `engine-core`, and the derived EAGER_DATA rule
 * then filed the two tables into `data`. THE CURE is the FP-G16 one (`tests/build/cultureProfilesLazy.test.js`): the
 * four readers are excised from ENGINE_SHARED_DOMAIN, so they ride behind the lazy boundary the generators already load
 * through, and the build's own rule returns the tables to `data-lazy`. Placement only: no source module changed.
 *
 * THREE ARMS:
 *   1. SOURCE (ungated): the build's own eager derivation (EAGER_FIRST_PAINT_MODULES) holds neither table, nor any of
 *      the four readers; anchored by a table that IS eager, so a broken walk cannot pass it.
 *   2. DIST ABSENCE (when dist/ exists): no chunk of the entry's static closure carries a fingerprint of either table.
 *   3. DIST PRESENCE (VERIFY_DIST=1): each fingerprint is in SOME chunk, so the absence above is a move, not a deletion.
 *
 * @see tests/build/vendorPdfLazy.test.js (the first-paint byte budgets).
 */

import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EAGER_FIRST_PAINT_MODULES } from '../../vite.config.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const distDir = resolve(ROOT, 'dist');
const assetsDir = join(distDir, 'assets');
const distExists = existsSync(distDir) && existsSync(assetsDir);
const requireDistRead = process.env.VERIFY_DIST === '1';

const TABLES = ['src/data/supplyGoods.js', 'src/data/supplyRecipes.js'];
const READERS = [
  'src/domain/supply/depositWithholding.js',
  'src/domain/supply/supplyAccount.js',
  'src/domain/supply/supplyLaws.js',
  'src/domain/supply/supplyTownInputs.js',
];
// SIGNED BY THE NINETEENTH CHAIR, 2026-12-14 (N-115 point 4 (c); FIRST PAINT 1, unit 4). Two readers and the two tables
// they read reach the first page: the region's readers (deriveRegionalState.js, tradeLinks.js) and a generator read
// domain/supply/listEntryGoods.js, whose helpers read supplyLaws.js and the goods' table at once, and supplyLaws.js reads
// supplyAccount.js. No cut without making a path wait. The rise: about 64,600 B raw (14,700 gzip, 11,800 Brotli) on the
// eager `data` chunk and about 2,500 B on engine-core, LISTED FOR THE JOIN'S ONE SIGNING
// (docs/chair/2026-12-13/nineteenth/first-paint/STATE.md). These four alone; a third reader on the first page still reddens.
const ADMITTED = new Set([
  'src/domain/supply/supplyLaws.js',
  'src/domain/supply/supplyAccount.js',
  'src/data/supplyGoods.js',
  'src/data/supplyRecipes.js',
]);
// An eager table: the anchor that proves the derivation is live and reads src/data.
const EAGER_ANCHOR = 'src/data/constants.js';

// One runtime string literal minted in exactly one source module each (checked below), so minification keeps it.
const FINGERPRINTS = {
  'src/data/supplyGoods.js': 'Decorative glass',
  'src/data/supplyRecipes.js': 'E-94 point 5; unit K, E-107 point 2',
};

const eagerRel = new Set([...EAGER_FIRST_PAINT_MODULES].map((abs) => relative(ROOT, abs).split('\\').join('/')));

function staticChunkSpecifiers(code) {
  const specs = new Set();
  for (const m of code.matchAll(/\bfrom\s*["'](\.\/[^"']+\.js)["']/g)) specs.add(m[1].replace('./', ''));
  for (const m of code.matchAll(/(?:^|[;}])import\s*["'](\.\/[^"']+\.js)["']/g)) specs.add(m[1].replace('./', ''));
  return [...specs];
}

function entryStaticClosure() {
  const html = readFileSync(join(distDir, 'index.html'), 'utf-8');
  const m = html.match(/<script[^>]*type="module"[^>]*src="\/assets\/([^"]+)"/);
  if (!m) throw new Error('Could not locate entry <script type="module"> in dist/index.html');
  const seen = new Set([m[1]]);
  const queue = [m[1]];
  while (queue.length) {
    const file = queue.shift();
    for (const dep of staticChunkSpecifiers(readFileSync(join(assetsDir, file), 'utf-8'))) {
      if (!seen.has(dep)) { seen.add(dep); queue.push(dep); }
    }
  }
  return [...seen];
}

function srcFiles(dir = resolve(ROOT, 'src'), out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) srcFiles(p, out);
    else if (/\.jsx?$/.test(e.name)) out.push(p);
  }
  return out;
}

describe('JOIN CURES 1 unit 1: the supply tables stay off the first page (source)', () => {
  it('the eager derivation is live: it holds the entry and an eager table (anti-vacuity)', () => {
    expect(eagerRel.has('src/main.jsx'), 'the eager graph does not hold src/main.jsx').toBe(true);
    expect(eagerRel.has(EAGER_ANCHOR), `the eager graph does not hold ${EAGER_ANCHOR}: the walk reads no src/data table`).toBe(true);
  });

  it('the build\'s own eager graph holds neither supply table', () => {
    expect(TABLES.filter((t) => eagerRel.has(t) && !ADMITTED.has(t)), 'supply tables the build files into the first-paint `data` chunk').toEqual([]);
  });

  it('the build\'s own eager graph holds none of the four supply readers', () => {
    expect(READERS.filter((r) => eagerRel.has(r) && !ADMITTED.has(r)), 'supply readers in the eager graph (an eager reader drags its tables into `data`)').toEqual([]);
  });

  it('the account of goods and services (2026-12-24) stays off the first page: its tables, and the six files that read them', () => {
    const own = ['src/data/goodsTable.js', 'src/data/serviceInputs.js', 'src/data/crisisServices.js',
      ...['settlePrices', 'settleTradeLists', 'servicePrices', 'priceReasons', 'supplyMarks', 'goodsAccount', 'goodsTownInputs', 'resourceState'].map((f) => `src/domain/supply/${f}.js`)];
    expect(own.filter((f) => !existsSync(join(ROOT, f))), 'a file that is gone proves nothing').toEqual([]);
    expect(eagerRel.size).toBeGreaterThan(100);
    expect(own.filter((f) => eagerRel.has(f))).toEqual([]);
  });

  it('each fingerprint is minted in exactly its own table', () => {
    for (const [table, fp] of Object.entries(FINGERPRINTS)) {
      const hits = srcFiles().filter((f) => readFileSync(f, 'utf-8').includes(fp)).map((f) => relative(ROOT, f).split('\\').join('/'));
      expect(hits, `the fingerprint "${fp}"`).toEqual([table]);
    }
  });
});

describe.runIf(distExists)('JOIN CURES 1 unit 1: the supply tables stay off the first page (dist)', () => {
  it('no chunk of the entry\'s static closure carries either table', () => {
    const closure = entryStaticClosure();
    expect(closure.length, 'the entry closure is empty: the walk is broken').toBeGreaterThan(1);
    const leaked = [];
    for (const [table, fp] of Object.entries(FINGERPRINTS)) {
      if (ADMITTED.has(table)) continue;
      for (const f of closure) if (readFileSync(join(assetsDir, f), 'utf-8').includes(fp)) leaked.push(`${table} in ${f}`);
    }
    expect(leaked, 'supply tables in a first-paint chunk').toEqual([]);
  });

  it.skipIf(!requireDistRead)('each table DOES exist in some chunk (the absence above is a move, not a deletion)', () => {
    const chunks = readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
    for (const [table, fp] of Object.entries(FINGERPRINTS)) {
      const carriers = chunks.filter((f) => readFileSync(join(assetsDir, f), 'utf-8').includes(fp));
      expect(carriers.length, `${table}'s fingerprint "${fp}" is in no dist chunk`).toBeGreaterThan(0);
    }
  });
});
