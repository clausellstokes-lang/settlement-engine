/**
 * tests/build/accountGalleryLazy.test.js — OPENING THE ACCOUNT PAGE LOADS NONE OF THE
 * GALLERY'S READING CLOSURE (the chair's ruling T-4 (a), 2026-12-08).
 *
 * The take-down (`src/components/account/AccountShareTakeDown.jsx`) ends a person's
 * gallery listing with `unshareMap`, which lives in `src/lib/gallery.js`. A static import
 * of that module put six chunks of the gallery's reading code (`gallery`, `galleryVeil`,
 * `coherence-lazy`, `fortune-law`, `fortune-merits`, `ageBands`) on every opening of the
 * Account page (+428,062 raw bytes beyond first paint, measured by DOORS 11 at 5a376f3c1).
 * The take-down now loads that module when the person first confirms a removal.
 *
 * GUARANTEED:
 *   1. SOURCE: no chain of static imports (comments stripped; dynamic `import()` is not
 *      an edge) leads from the Account page's module to `src/lib/gallery.js`.
 *   2. BUILD (VERIFY_DIST=1 after `npm run build`, the size gate's stale-dist policy): the
 *      Account page's chunk's static closure holds none of the six (each found by its chunk's name, or,
 *      where the build shares its module into another chunk, by a literal that is the module's own).
 */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const ACCOUNT_PAGE = 'src/components/AccountPage.jsx';
const GALLERY = 'src/lib/gallery.js';
const SIX = ['gallery', 'galleryVeil', 'coherence-lazy', 'fortune-law', 'fortune-merits', 'ageBands'];
// A MODULE FOUND BY WHAT ITS CHUNK HOLDS (L25, the chair's ruling Y-17 point 2 (e)). The build placed
// `src/domain/display/galleryVeil.js` in a shared chunk that only the gallery loads, so no chunk is named for it.
// Such a module is found by a string literal that is its own (in its source and in no other src file): a chunk
// that holds the literal holds the module. The others are still found by their chunk's name as well.
const HELD_BY = Object.freeze({
  galleryVeil: { module: 'src/domain/display/galleryVeil.js', fingerprint: 'block:housekeeping.coherenceNotes' },
});

/** Static (never dynamic) relative import / re-export specifiers, comments stripped. */
function staticSpecs(code) {
  const stripped = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const specs = [];
  for (const m of stripped.matchAll(/(?:^|[^.\w])import\s+(?:[^'"()]*?\sfrom\s+)?['"]([^'"]+)['"]/g)) specs.push(m[1]);
  for (const m of stripped.matchAll(/(?:^|[^.\w])export\s+[^'"]*?\sfrom\s+['"]([^'"]+)['"]/g)) specs.push(m[1]);
  return specs.filter((s) => s.startsWith('.'));
}

function resolveSpec(fromRel, spec) {
  const base = resolve(dirname(resolve(ROOT, fromRel)), spec);
  for (const c of [base, `${base}.js`, `${base}.jsx`, join(base, 'index.js'), join(base, 'index.jsx')]) {
    if (existsSync(c) && statSync(c).isFile()) return relative(ROOT, c).split('\\').join('/');
  }
  return null;
}

/** The static path from `from` to `to` (breadth first), or null when none exists. */
function staticPath(from, to) {
  const parent = new Map([[from, null]]);
  const queue = [from];
  while (queue.length) {
    const file = queue.shift();
    if (file === to) {
      const path = [];
      for (let at = file; at; at = parent.get(at)) path.unshift(at);
      return path;
    }
    if (!/\.(?:js|jsx|mjs)$/.test(file)) continue;
    for (const spec of staticSpecs(readFileSync(resolve(ROOT, file), 'utf8'))) {
      const dep = resolveSpec(file, spec);
      if (dep && !parent.has(dep)) { parent.set(dep, file); queue.push(dep); }
    }
  }
  return null;
}

describe('the Account page loads none of the gallery\'s reading closure', () => {
  it('source: no static path from the Account page to src/lib/gallery.js', () => {
    // The walk is live: the Account page does reach the take-down and its call module.
    expect(staticPath(ACCOUNT_PAGE, 'src/components/account/AccountShareTakeDown.jsx')).not.toBeNull();
    expect(staticPath(ACCOUNT_PAGE, 'src/lib/galleryUnlisted.js')).not.toBeNull();
    const path = staticPath(ACCOUNT_PAGE, GALLERY);
    expect(path, `a static path reaches the gallery: ${path && path.join(' -> ')}`).toBeNull();
  });

  it('source: each module found by what its chunk holds has a literal that is its own', () => {
    const srcFiles = [];
    const walk = (dir) => {
      for (const e of readdirSync(resolve(ROOT, dir))) {
        const rel = `${dir}/${e}`;
        if (statSync(resolve(ROOT, rel)).isDirectory()) walk(rel);
        else if (/\.(?:js|jsx|mjs)$/.test(e)) srcFiles.push(rel);
      }
    };
    walk('src');
    expect(srcFiles.length, 'the src walk is live').toBeGreaterThan(200);
    for (const [name, { module, fingerprint }] of Object.entries(HELD_BY)) {
      expect(SIX, `${name} is one of the six`).toContain(name);
      const carriers = srcFiles.filter((f) => readFileSync(resolve(ROOT, f), 'utf8').includes(fingerprint));
      expect(carriers, `${name}'s literal is its module's own`).toEqual([module]);
    }
  });

  // ── The build (the size gate's stale-dist policy: read only after a fresh build). ──
  const requireDistRead = process.env.VERIFY_DIST === '1';
  const assetsDir = resolve(ROOT, 'dist', 'assets');

  function chunkSpecs(code) {
    const specs = new Set();
    for (const m of code.matchAll(/\bfrom\s*["'](\.\/[^"']+\.js)["']/g)) specs.add(m[1].slice(2));
    for (const m of code.matchAll(/(?:^|[;}])import\s*["'](\.\/[^"']+\.js)["']/g)) specs.add(m[1].slice(2));
    return [...specs];
  }

  function closureOf(file) {
    const seen = new Set([file]);
    const queue = [file];
    while (queue.length) {
      const at = queue.shift();
      for (const dep of chunkSpecs(readFileSync(join(assetsDir, at), 'utf8'))) {
        if (!seen.has(dep)) { seen.add(dep); queue.push(dep); }
      }
    }
    return [...seen];
  }

  it.skipIf(!requireDistRead)('build: the Account page\'s static closure names none of the six chunks', () => {
    const files = readdirSync(assetsDir);
    const account = files.filter((f) => /^AccountPage-[A-Za-z0-9_-]+\.js$/.test(f));
    expect(account, 'exactly one Account page chunk in the build').toHaveLength(1);
    const closure = closureOf(account[0]);
    // The walk is live: the Account page's closure is more than its own chunk.
    expect(closure.length).toBeGreaterThan(1);
    const holds = (f, name) => f.startsWith(`${name}-`)
      || (HELD_BY[name] != null && readFileSync(join(assetsDir, f), 'utf8').includes(HELD_BY[name].fingerprint));
    const named = closure.filter((f) => SIX.some((name) => holds(f, name)));
    expect(named, 'the gallery\'s reading chunks ride the Account page\'s load').toEqual([]);
    // The chunk that holds gallery.js, read from the build itself: the Account page's lazy
    // import whose module namespace carries `unshareMap`. It exists, the Account page takes it
    // lazily, and its static closure does not reach it.
    const accountCode = readFileSync(join(assetsDir, account[0]), 'utf8');
    const lazy = [...new Set([...accountCode.matchAll(/import\(\s*["']\.\/([^"']+\.js)["']\s*\)/g)].map((m) => m[1]))];
    const holders = lazy.filter((f) => /\bunshareMap:/.test(readFileSync(join(assetsDir, f), 'utf8')));
    expect(holders, 'exactly one lazy chunk of the Account page holds gallery.js').toHaveLength(1);
    expect(holders[0]).toMatch(/^gallery-[A-Za-z0-9_-]+\.js$/);
    // anchored: the closure was read live above (more than its own chunk) and the holder was found in the build two lines up
    expect(closure).not.toContain(holders[0]);
    // And the six are still in the build (the gallery itself still loads them).
    for (const name of SIX) {
      expect(files.some((f) => f.endsWith('.js') && holds(f, name)), `${name} is in the build`).toBe(true);
    }
  });
});
