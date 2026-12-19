/**
 * tests/build/paperEdge.test.js: THE PAPER'S EDGE (PAPER 1, unit P1; the owner's orders of 2026-12-19, the twenty-third
 * chair's Z-14 point 3). The one recipe (src/design/paperEdge.js) is fed each paper's own key; the landing's four sheets
 * each wear an outline of their own, written into Home's file by the generator; the same key gives the same outline;
 * every outline eases to exactly nothing and exactly full; and the sheets' bands reach no further past the box than Home's
 * own outline (no box moves) while ending outside the sheet's padding.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { paperParams, paperSvg, PAPER_EASE } from '../../src/design/paperEdge.js';
import { outline, OUT_DIR, SETTINGS } from '../../scripts/generate-wash-outlines.mjs';

const SCENES = ['forge', 'voice', 'realm', 'commons'];
const css = readFileSync(join(OUT_DIR, 'wash-home.css'), 'utf8');
const image = (scene) => new RegExp(`--paper-${scene}: url\\("data:image/svg\\+xml,([^"]*)"\\);`).exec(css)?.[1];

describe('the landing\'s four sheets, each its own edge', () => {
  it('Home\'s file carries one outline per scene, and no two are alike', () => {
    const imgs = SCENES.map(image);
    expect(imgs.every(Boolean), 'presence control: each scene has its outline').toBe(true);
    expect(new Set(imgs).size).toBe(SCENES.length);
    expect(SETTINGS['home-paper'].sheets).toEqual(SCENES);
  });

  it('the late sheet hands each scene its own outline, Home\'s one outline the fallback alone', () => {
    const late = readFileSync(join(OUT_DIR, '..', 'siteLate.css'), 'utf8');
    for (const s of SCENES) expect(late).toContain(`.page-wash[data-wash="home"] #${s} { --sheet-mask: var(--paper-${s}); }`);
    expect(late).toContain('var(--sheet-mask, var(--wash-mask)) 0 0');
  });

  it('the same key gives the same outline; another key another', () => {
    const b = { l: 120, r: 120, t: 90, b: 120 };
    expect(paperSvg(paperParams('home:sheet:forge', b))).toBe(paperSvg(paperParams('home:sheet:forge', b)));
    expect(paperSvg(paperParams('home:sheet:forge', b))).not.toBe(paperSvg(paperParams('home:sheet:voice', b)));
  });

  it('every sheet\'s outline eases to exactly nothing and exactly full, the ease first', () => {
    const t = PAPER_EASE.split(' ').map(Number);
    expect([t[0], t[t.length - 1]]).toEqual([0, 1]);
    for (const s of SCENES) {
      const svg = decodeURIComponent(image(s));
      expect(/<feFuncA type="table" tableValues="([^"]+)"\/>/.exec(svg)[1]).toBe(PAPER_EASE);
      // no live filter beyond the image: the outline is a mask image, drawn once for a size
      expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">')).toBe(true);
    }
  });

  it('the bands reach past the box exactly as far as Home\'s own outline, and end outside the sheet\'s padding', () => {
    const p = outline('home').params;
    const { side, head, foot } = SETTINGS['home-paper'].inward;
    for (const s of SCENES) {
      const svg = decodeURIComponent(image(s));
      const x2 = (id) => +new RegExp(`<linearGradient id="${id}"[^>]* x2="(-?[\\d.]+)" y2="(-?[\\d.]+)"`).exec(svg).slice(1).find((v) => +v !== 0);
      const [l, r, t, b] = [x2('l'), -x2('r'), x2('t'), -x2('b')];
      // inward reach: within the row's own ranges, which lie inside the sheet's padding (36 px at the sides, 32 at head and foot)
      for (const [v, base, [lo, hi], pad] of [[l, p.dl, side, 36], [r, p.dr, side, 36], [t, p.dt, head, 32], [b, p.db, foot, 32]]) {
        expect(v - base).toBeGreaterThanOrEqual(lo);
        expect(v - base).toBeLessThanOrEqual(hi);
        expect(hi).toBeLessThan(pad);
      }
    }
  });
});
