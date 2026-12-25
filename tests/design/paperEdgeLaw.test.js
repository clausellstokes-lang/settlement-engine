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
    expect(num).toMatch(/export /);
    expect(num).not.toMatch(/<\s*fe[A-Z]|<svg|data:image/); // anchored: the same source is found to hold an export on the line above
    expect(imports(num)).toBe(false);
  });
});

/* P5 (PAPER 2; the chair's order of 06:44 UTC on 2026-12-19): EVERY NARROW READING PAGE TAKES THE LONG FADE. At the desk the
   reading sheet's sides are drawn over a band at least 200 px wider than its outline's own (about 90 to 100 px), so its
   four strips of edge fade over that band, outward of where the words stand (the sheet's inner side does not move). The
   browser's own floor on what is painted: e2e/paper-edge-straightness.spec.js. */
describe('the long fade on the reading pages', () => {
  const wash = readFileSync(join(ROOT, 'src', 'styles', 'siteWash.css'), 'utf8');
  const rule = /@media \(min-width: 601px\) \{\s*\.page-wash\[data-paper\]\[data-sheet="reading"\] main#main-content \.sg:not\(\.sg \.sg\)::before \{([^}]*)\}/.exec(wash);
  it('the reading sheet at the desk widens both side bands by at least 200 px', () => {
    expect(rule, 'the reading sheet\'s rule at the desk').not.toBeNull();
    for (const side of ['l', 'r']) {
      const m = new RegExp(`--paper-d${side}: calc\\(var\\(--wash-d${side}\\) \\+ (\\d+)px\\)`).exec(rule[1]);
      expect(m, `--paper-d${side}`).not.toBeNull();
      expect(Number(m[1])).toBeGreaterThanOrEqual(200);
    }
  });
  it('the sheet, its inner side fixed, and the strips are all drawn on the wider bands', () => {
    expect(rule[1]).toContain('left: calc(50% - var(--core-half) - var(--paper-dl));');
    expect(rule[1]).toContain('width: calc(2 * var(--core-half) + var(--paper-dl) + var(--paper-dr));');
    expect(rule[1]).toMatch(/mask-size: 100% 100%, var\(--paper-dl\) var\(--paper-strip-len\), var\(--paper-dr\) var\(--paper-strip-len\)/);
    expect(rule[1]).toMatch(/mask-position: 0 0, left 0 top calc\(0px - var\(--paper-ol\)\), right 0 top calc\(0px - var\(--paper-or\)\)/);
  });
});
