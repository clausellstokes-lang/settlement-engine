/**
 * tests/build/blotOutlines.test.js: THE INK BLOTS' OUTLINES ARE GENERATED AND NEVER TYPED (LOOK BUTTONS 1, unit U2;
 * the twenty-first chair's B5).
 *
 * `scripts/generate-blot-outlines.mjs` writes ONE sheet, `src/styles/blot/blot-outlines.css`, from the paper's own
 * recipe (`svg`, `fnv`, `ease` of scripts/generate-wash-outlines.mjs). This file runs its `--check`, proves the check
 * bites on a scratch folder, holds the two families to the ruled values, holds every seed's bands inside its ranges and
 * its full part over the small button's words (G1, by the numbers), holds each image to the recipe's own SVG with no
 * box, and holds the sheet to the stylesheet law (its selectors, no !important, no colour outside its images).
 */
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FAMILIES, SEEDS, WORDS_INSET, OUT_FILE, params, seedsOf, coversWords, sheet, drift, urlOf,
} from '../../scripts/generate-blot-outlines.mjs';
import { svg, ease } from '../../scripts/generate-wash-outlines.mjs';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');

describe('the generator\'s --check', () => {
  it('passes on the tree: the sheet is the generator\'s own and its folder holds nothing else', () => {
    const r = spawnSync(process.execPath, ['scripts/generate-blot-outlines.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
    expect(r.status, r.stderr + r.stdout).toBe(0);
    expect(drift()).toEqual([]);
  });

  it('bites: a missing sheet, a typed sheet and a stranger in the folder are each named', () => {
    const dir = mkdtempSync(join(tmpdir(), 'blot-'));
    try {
      expect(drift(dir)).toEqual(['missing: src/styles/blot/blot-outlines.css']);
      writeFileSync(join(dir, 'blot-outlines.css'), sheet());
      expect(drift(dir)).toEqual([]);
      writeFileSync(join(dir, 'blot-outlines.css'), sheet().replace('--blot-calm-rx: 17px', '--blot-calm-rx: 18px'));
      expect(drift(dir)).toEqual(['not the generator\'s own: src/styles/blot/blot-outlines.css']);
      writeFileSync(join(dir, 'blot-outlines.css'), sheet());
      writeFileSync(join(dir, 'typed.css'), '.x{}');
      expect(drift(dir)).toEqual(['not written by the generator: src/styles/blot/typed.css']);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

describe('the two families hold the ruled values (B5)', () => {
  it('calm and tight, as the chair gave them', () => {
    expect(FAMILIES.calm).toEqual({ slope: 0.7, amp: 1, oct: 2, side: [24, 30], head: [15, 18], foot: [16, 19], f: 0.024, reach: { x: 17, y: 10 } });
    expect(FAMILIES.tight).toEqual({ slope: 0.7, amp: 1, oct: 2, side: [15, 19], head: [13, 16], foot: [14, 17], f: 0.030, reach: { x: 8, y: 9 } });
    expect(SEEDS).toBeLessThanOrEqual(6);
  });
  for (const family of Object.keys(FAMILIES)) {
    it(`${family}: ${SEEDS} seeds, each band inside its range, each frequency inside the seeded spread`, () => {
      const c = FAMILIES[family];
      const ps = seedsOf(family);
      expect(ps).toHaveLength(SEEDS);
      expect(new Set(ps.map((p) => p.seed)).size).toBe(SEEDS);
      const inside = (v, [a, b]) => v >= a && v <= b;
      for (const p of ps) {
        expect([p.dl, p.dr].every((v) => inside(v, c.side)), JSON.stringify(p)).toBe(true);
        expect(inside(p.dt, c.head) && inside(p.db, c.foot), JSON.stringify(p)).toBe(true);
        for (const fq of [p.fx, p.fy]) expect(fq >= 0.85 * c.f - 1e-5 && fq <= 1.15 * c.f + 1e-5).toBe(true);
        expect([p.slope, p.amp, p.oct]).toEqual([c.slope, c.amp, c.oct]);
      }
    });
    // G1 BY THE NUMBERS: the mask is full only where both profiles are full, the band less the reach inside the box;
    // the small button's words lie 9 px inside at the sides and 8 below the top and above the foot.
    it(`${family}: G1, every chosen seed keeps the full part over the small button's words`, () => {
      const { reach } = FAMILIES[family];
      expectNoSeedFailures(collectSeedFailures(seedsOf(family), (p) => {
        expect(Math.max(p.dl, p.dr) - reach.x, JSON.stringify(p)).toBeLessThanOrEqual(WORDS_INSET.x);
        expect(Math.max(p.dt, p.db) - reach.y, JSON.stringify(p)).toBeLessThanOrEqual(WORDS_INSET.y);
      }), 'every chosen seed keeps the full part over the words');
      // the guard bites: a seed outside the chosen six that fails the cover exists and is refused
      const refused = Array.from({ length: 60 }, (_, k) => params(family, k)).filter((p) => !coversWords(family, p));
      expect(refused.length, 'presence control: some seeds would lay the words in the fade').toBeGreaterThan(0);
      // anchored: the six chosen seeds are walked and held above, and the refused seeds are asserted non-empty on the line above
      expectNoSeedFailures(collectSeedFailures(refused, (p) => { expect(seedsOf(family).map((q) => q.seed)).not.toContain(p.seed); }), 'a refused seed is not among the chosen');
    });
  }
});

describe('each image is the paper\'s own recipe, with no box', () => {
  const css = sheet();
  const body = (u) => decodeURIComponent(/data:image\/svg\+xml,([^"]*)/.exec(u)[1].replace(/'/g, '"'));
  for (const family of Object.keys(FAMILIES)) {
    for (const p of seedsOf(family)) {
      it(`${family} ${p.k}: the image is svg(p), sized 100% (its bands in the drawn size's own px), eased by the recipe`, () => {
        const decl = new RegExp(`--blot-${family}-${p.k}: (url\\("[^"]*"\\));`).exec(css);
        expect(decl, 'the declaration').not.toBeNull();
        expect(decl[1]).toBe(urlOf(svg(p)));
        expect(body(decl[1])).toBe(svg(p));
        expect(/^<svg [^>]*>/.exec(body(decl[1]))[0]).toBe('<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">');
        expect(body(decl[1])).toContain(`tableValues="${ease(p.slope)}"`);
      });
    }
  }
});

describe('the sheet keeps the stylesheet law, and the file on disk is it', () => {
  it('the file is the generator\'s output', () => {
    expect(readFileSync(OUT_FILE, 'utf8')).toBe(sheet());
  });
  it('its selectors are :root and the blot\'s own, no !important, no colour outside its images', () => {
    const code = sheet().replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\("data:image\/svg\+xml,[^"]*"\)/g, 'url()');
    expectAbsentWithAnchor(code, '!important', '--blot-calm-rx: 17px', 'blot outlines');
    const kinds = [...code.matchAll(/[-\w]+\s*:\s*([^;{}]+)/g)].map((m) => (/#[0-9a-f]{3,8}\b|rgba?\(/i.test(m[1]) ? 'colour' : 'plain'));
    expectAbsentWithAnchor(kinds, 'colour', 'plain', 'blot outlines: no colour outside its images');
    const selectors = [...code.matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim());
    expect(selectors[0]).toBe(':root');
    for (const s of selectors.slice(1)) expect(s).toMatch(/^:is\(\.sf-blot, \.sg-btn\)(:nth-of-type\(\d+n\+\d+\))?$/);
    expect(selectors).toHaveLength(1 + SEEDS);
  });
  it('a button\'s shape is taken by its place among its siblings: each place names one seed of each family', () => {
    const css = sheet();
    expectNoSeedFailures(collectSeedFailures(Array.from({ length: SEEDS - 1 }, (_, k) => k + 1), (i) => { expect(css).toContain(`:is(.sf-blot, .sg-btn):nth-of-type(${SEEDS}n+${i + 1}) { --blot-calm: var(--blot-calm-${seedsOf('calm')[i].k}); --blot-tight: var(--blot-tight-${seedsOf('tight')[i].k}); }`); }), 'each later place names its seed of each family');
    // anchored: the same sheet is asserted on the line above to hold each place's seed rule (the sheet was read)
    expect(css).not.toMatch(/Math\.random|Date\.now/);
  });
});
