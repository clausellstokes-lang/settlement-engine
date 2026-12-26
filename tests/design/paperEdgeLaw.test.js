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
    // EDGES 1: the entry takes the number through the document's turn, which writes no image and no filter either
    expect(app).toMatch(/from '\.\/lib\/edgeTurn\.js'/);
    const turn = readFileSync(join(ROOT, 'src', 'lib', 'edgeTurn.js'), 'utf8');
    expect(turn).toMatch(/from '\.\.\/design\/paperNumber\.js'/);
    expect(turn).not.toMatch(/<\s*fe[A-Z]|<svg|data:image/); // anchored: the same source is found to import the number on the line above
    const num = readFileSync(join(ROOT, 'src', 'design', 'paperNumber.js'), 'utf8');
    expect(num).toMatch(/export /);
    expect(num).not.toMatch(/<\s*fe[A-Z]|<svg|data:image/); // anchored: the same source is found to hold an export on the line above
    expect(imports(num)).toBe(false);
  });
});

/* P5 (PAPER 2; the owner's order of 2026-12-19, "every paper ... seamlessly, not rushed"; every page since 2026-12-25): THE
   LONG FADE. At the desk a page's sheet has its sides drawn over a band wider than its outline's own (about 90 to 100 px), by
   the room the window leaves beside the paper and by 160 px at most, outward of where the words stand (the sheet's inner
   side does not move). The browser's own floor on what is painted: e2e/paper-edge-straightness.spec.js. */
describe('the long fade on every paper', () => {
  const wash = readFileSync(join(ROOT, 'src', 'styles', 'siteWash.css'), 'utf8');
  const PAPER = String.raw`\.page-wash\[data-paper\]:not\(\[data-sheet="dossier"\]\) main#main-content \.sg:not\(\.sg \.sg\)::before`;
  // main draws the paper while a notice stands at a page's head (POP-UPS 6), so it takes the same bands (2026-12-25: there the short ones came back)
  const UNDER_A_NOTICE = String.raw`\.page-wash\[data-paper\]:not\(\[data-sheet="dossier"\]\) main#main-content::before`;
  const rule = new RegExp(`@media \\(min-width: 601px\\) \\{\\s*${UNDER_A_NOTICE},\\s*${PAPER} \\{([^}]*--paper-dl:[^}]*)\\}`).exec(wash);
  it('at the desk both side bands take the room beside the paper, by 160 px at most', () => {
    expect(rule, 'the paper\'s rule at the desk').not.toBeNull();
    for (const side of ['l', 'r']) {
      expect(rule[1]).toContain(`--paper-d${side}: calc(var(--wash-d${side}) + clamp(0px, (100vw - var(--frame-max)) / 2 - var(--wash-d${side}) - 24px, 160px));`);
    }
    expect(/--paper-d[lr]:[^;]*%/.test(rule[1]), 'a percentage would read one length in the box and another in its mask').toBe(false);
  });
  it('the sheet, its inner side fixed, and the strips are all drawn on the wider bands', () => {
    expect(rule[1]).toContain('left: calc(50% - var(--core-half) - var(--paper-dl));');
    expect(rule[1]).toContain('width: calc(2 * var(--core-half) + var(--paper-dl) + var(--paper-dr));');
    expect(rule[1]).toMatch(/mask-size: 100% 100%, var\(--paper-dl\) var\(--paper-strip-len\), var\(--paper-dr\) var\(--paper-strip-len\)/);
    expect(rule[1]).toMatch(/mask-position: 0 0, left 0 top calc\(0px - var\(--paper-ol\)\), right 0 top calc\(0px - var\(--paper-or\)\)/);
  });
  it('no other rule of a page\'s sheet at the desk draws its sides over the short bands again', () => {
    const later = wash.slice(wash.indexOf(rule[0]) + rule[0].length);
    const sheets = [...later.matchAll(/([^{}]*main#main-content \.sg:not\(\.sg \.sg\)::before[^{}]*)\{([^}]*)\}/g)].filter((m) => /mask-size/.test(m[2]));
    expect(sheets.length, 'presence control: the Forge\'s head is found').toBeGreaterThan(0);
    for (const m of sheets) expect(m[2], m[1].trim()).not.toMatch(/mask-size:[^;]*var\(--wash-d[lr]\)/);
  });
});
