/**
 * tests/build/paperEdge.test.js: THE PAPER'S EDGE (PAPER 1, unit P1; the owner's orders of 2026-12-19, the twenty-third
 * chair's Z-14 point 3). The one recipe (src/design/paperEdge.js) is fed each paper's own key; the landing's four sheets
 * each wear an outline of their own, written into Home's file by the generator; the same key gives the same outline;
 * every outline eases to exactly nothing and exactly full; and the sheets' bands reach no further past the box than Home's
 * own outline (no box moves) while ending outside the sheet's padding.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { paperParams, paperSvg, PAPER_EASE } from '../../src/design/paperEdge.js';
import { outline, OUT_DIR, SETTINGS } from '../../scripts/generate-wash-outlines.mjs';
import { WASH_NAMES } from '../../src/config/pageBackgrounds.js';
import { paperOffsets, STRIP_LENGTH, PARCHMENT_TRIAL } from '../../src/design/paperNumber.js';
import { paperStripSvg } from '../../src/design/paperEdge.js';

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

/* P2: EVERY PAGE'S SHEET ITS OWN EDGE. Every page's file carries the four strips; a page's address gives its strips'
   offsets, the same each time and another for another address; App.jsx hands them to the wash's wrapper; siteWash.css
   cuts the sheet by the solid paper less the four strips. */

describe('every page\'s sheet, its own edge', () => {
  it('every page\'s file carries the four strips, the same four, each fixed in size and stitched to tile', () => {
    const strips = WASH_NAMES.map((n) => readFileSync(join(OUT_DIR, `wash-${n}.css`), 'utf8'))
      .map((c) => ['l', 'r', 't', 'b'].map((s) => new RegExp(`--paper-strip-${s}: url\\("data:image/svg\\+xml,([^"]*)"\\);`).exec(c)?.[1]));
    expect(strips.flat().every(Boolean), 'presence control').toBe(true);
    for (const s of strips) expect(s).toEqual(strips[0]);
    expect(new Set(strips[0]).size).toBe(4);
    for (const side of ['l', 't']) {
      const svg = paperStripSvg(`page:strip:${side}`, side);
      expect(svg).not.toContain('100%');
      expect(svg.match(/stitchTiles="stitch"/g).length).toBe(4);
    }
  });

  it('an address gives the same offsets every time, and another address others', () => {
    const a = ['/compendium/economy', '/compendium/powers', '/compendium/tiers', '/terms', '/library', '/settlements/abc'].map(paperOffsets);
    expect(paperOffsets('/compendium/economy')).toEqual(a[0]);
    expect(new Set(a.map((o) => JSON.stringify(o))).size).toBe(a.length);
    for (const o of a) for (const v of Object.values(o)) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(STRIP_LENGTH); }
  });

  it('App.jsx hands the wash\'s wrapper its number, and the wash cuts the sheet by the four strips', () => {
    const app = readFileSync(join(OUT_DIR, '..', '..', 'App.jsx'), 'utf8');
    expect(app).toContain("paperOffsets(window.location.pathname)");
    expect(app).toContain("data-paper={paper ? '' : undefined}");
    const wash = readFileSync(join(OUT_DIR, '..', 'siteWash.css'), 'utf8');
    expect(wash).toContain('mask-composite: subtract, add, add, add, add;');
    expect(wash).toMatch(/\.page-wash\[data-paper\]:not\(\[data-sheet="dossier"\]\) main#main-content::before,/);
  });
});

/* P3: THE PARCHMENT, ON TRIAL. Two tiles made ahead of time under the material law's own ceiling; one list, the one name the
   owner strikes; the wrapper of a page it names carries `data-parchment`; no filter in the browser. */

describe('the parchment, on trial', () => {
  const TEX = join(OUT_DIR, '..', '..', '..', 'public', 'textures');
  it('both tiles exist and clear the material law\'s tile ceiling (4,200 bytes)', () => {
    for (const f of ['parchment-clouds.png', 'parchment-hair.png']) {
      const size = statSync(join(TEX, f)).size;
      expect(size).toBeGreaterThan(0);
      expect(size).toBeLessThanOrEqual(4200);
    }
  });
  it('the trial is one list of two pages, and the wrapper takes its mark from it', () => {
    expect(PARCHMENT_TRIAL).toEqual(['/home', '/compendium/economy']);
    const app = readFileSync(join(OUT_DIR, '..', '..', 'App.jsx'), 'utf8');
    expect(app).toContain('PARCHMENT_TRIAL.includes(window.location.pathname)');
    expect(app).toContain("data-parchment={parchment ? '' : undefined}");
  });
  it('the sheets lay the tiles only under the mark, and run no filter', () => {
    for (const f of ['siteWash.css', 'siteLate.css']) {
      const css = readFileSync(join(OUT_DIR, '..', f), 'utf8');
      const rules = [...css.matchAll(/([^{}]+)\{[^{}]*parchment-(?:clouds|hair|margin-[lr])\.png[^{}]*\}/g)].map((m) => m[1].trim().split('\n').pop());
      expect(rules.length, f).toBeGreaterThan(0);
      for (const r of rules) expect(r).toContain('[data-parchment]');
      expect(css).not.toMatch(/filter\s*:/);
    }
  });
  /* P3b (PAPER 2; the chair's ruling of 05:45 UTC on 2026-12-19). */
  const parchmentRules = (f) => [...readFileSync(join(OUT_DIR, '..', f), 'utf8').matchAll(/([^{}]+)\{([^{}]*parchment-[a-z-]+\.png[^{}]*)\}/g)];
  it('no toning parallel to a side: no parchment rule lays a gradient', () => {
    for (const f of ['siteWash.css', 'siteLate.css']) {
      const rules = parchmentRules(f);
      expect(rules.length, f).toBeGreaterThan(0);
      for (const [, sel, body] of rules) expect(body, `${f}: ${sel.trim()}`).not.toMatch(/gradient\(/);
    }
  });
  it('the margins\' clouds: two tiles under the ceiling, seen at their outer side, nothing before the words, their end wandering', async () => {
    const sharp = (await import('sharp')).default;
    for (const side of ['l', 'r']) {
      const file = join(TEX, `parchment-margin-${side}.png`);
      expect(statSync(file).size).toBeLessThanOrEqual(4200);
      const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const W = info.width, H = info.height, alpha = (x, y) => data[(y * W + x) * 4 + 3];
      const across = (x) => (side === 'l' ? x : W - 1 - x);
      let outerPeak = 0, innerPeak = 0; const ends = [];
      for (let y = 0; y < H; y++) {
        let end = 0;
        for (let x = 0; x < W; x++) {
          const a = alpha(x, y), t = across(x) / (W - 1);
          if (t < 0.2) outerPeak = Math.max(outerPeak, a);
          if (t >= 0.9) innerPeak = Math.max(innerPeak, a);
          if (a >= 16) end = Math.max(end, across(x));
        }
        ends.push(end);
      }
      expect(outerPeak, `${side}: the clouds are strong at the paper's side`).toBeGreaterThanOrEqual(60);
      expect(innerPeak, `${side}: nothing at the words' side`).toBe(0);
      expect(Math.max(...ends) - Math.min(...ends), `${side}: the clouds' end wanders`).toBeGreaterThanOrEqual(W * 0.15);
    }
  });
  it('the margins are laid on the trial\'s sheets, one strip at each side, sized short of the words', () => {
    for (const f of ['siteWash.css', 'siteLate.css']) {
      const bodies = parchmentRules(f).map((m) => m[2]).join('\n');
      expect(bodies, f).toMatch(/parchment-margin-l\.png'\) left 0 top .*?\/ var\(--parch-reach-l\) 768px repeat-y/);
      expect(bodies, f).toMatch(/parchment-margin-r\.png'\) right 0 top .*?\/ var\(--parch-reach-r\) 768px repeat-y/);
    }
  });
});
