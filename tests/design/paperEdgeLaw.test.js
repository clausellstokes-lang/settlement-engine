/**
 * tests/design/paperEdgeLaw.test.js: THE MATERIAL LAW HOLDS WHERE THE PAPER'S RECIPE LIVES (PAPER 1; the twenty-third
 * chair's ruling of 05:04 UTC on 2026-12-19). The recipe (src/design/paperEdge.js) writes a turbulence inside a mask image
 * and lives outside the folder tests/design/organicMaterial.test.js scans; its meaning holds all the same: NO LIVE FILTER
 * ON ANY ELEMENT. (a) the recipe is read only by the generator (scripts/generate-wash-outlines.mjs), which rasters nothing
 * in the browser: its images are written ahead of time into the generated sheets; (b) no sheet and no component applies
 * it as a filter: no source under src/ imports it, and no sheet names a paper's image in a `filter`; (c) nothing of it
 * rasters while the pointer moves or the page scrolls: the entry carries only the page's number (src/design/paperNumber.js),
 * which writes no image and no filter.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..', '..');
const walk = (dir, out = []) => {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out); else if (/\.(js|jsx|mjs|css)$/.test(n)) out.push(p);
  }
  return out;
};
const imports = (src) => /from\s+['"][^'"]*paperEdge(\.js)?['"]|import\(\s*['"][^'"]*paperEdge/.test(src);

describe('the paper\'s recipe and the material law', () => {
  it('(a) the recipe is read by the generator alone', () => {
    const readers = [...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'scripts'))]
      .filter((f) => imports(readFileSync(f, 'utf8'))).map((f) => relative(ROOT, f));
    expect(readers).toEqual(['scripts/generate-wash-outlines.mjs']);
  });

  it('(b) no sheet applies a paper\'s image as a filter', () => {
    const offenders = walk(join(ROOT, 'src')).filter((f) => f.endsWith('.css'))
      .filter((f) => /filter\s*:[^;]*var\(--(?:paper|wash)-/.test(readFileSync(f, 'utf8'))).map((f) => relative(ROOT, f));
    expect(offenders).toEqual([]);
  });

  it('(c) the entry carries only the number, which writes no image and no filter', () => {
    const app = readFileSync(join(ROOT, 'src', 'App.jsx'), 'utf8');
    expect(app).toMatch(/from '\.\/design\/paperNumber\.js'/);
    const num = readFileSync(join(ROOT, 'src', 'design', 'paperNumber.js'), 'utf8');
    expect(num).not.toMatch(/<\s*fe[A-Z]|<svg|data:image/);
    expect(imports(num)).toBe(false);
  });
});
