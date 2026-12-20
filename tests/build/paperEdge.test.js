/** @vitest-environment jsdom */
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
import { paperOffsets, STRIP_LENGTH } from '../../src/design/paperNumber.js';
import { paperStripSvg } from '../../src/design/paperEdge.js';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { ConfirmDialog } from '../../src/components/primitives/Dialog.jsx';
import { IconsContext } from '../../src/components/primitives/IconsContext.js';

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
  it('P6: no trial is left: every paper takes the parchment, the pages by their number and the landing\'s four sheets', () => {
    const app = readFileSync(join(OUT_DIR, '..', '..', 'App.jsx'), 'utf8');
    expect(app).not.toMatch(/PARCHMENT_TRIAL|data-parchment/);
    const wash = readFileSync(join(OUT_DIR, '..', 'siteWash.css'), 'utf8');
    expect(wash).toContain('.page-wash[data-paper]:not([data-sheet="dossier"]) main#main-content .sg:not(.sg .sg)::before {\n  background:');
    const late = readFileSync(join(OUT_DIR, '..', 'siteLate.css'), 'utf8');
    expect(late).toContain('.page-wash[data-wash="home"] .sf-home-sheet::before {\n  --parch-reach-l');
  });
  it('P6: no two papers carry the same clouds (each paper\'s tiles placed by its own number)', async () => {
    const { ROUTES } = await import('../../src/lib/routes.js').catch(() => ({}));
    const paths = (ROUTES || []).map((r) => r.path).filter((p) => typeof p === 'string' && !p.includes(':'));
    expect(paths.length, 'presence control: the routes are read').toBeGreaterThan(20);
    const T = 768, key = (o) => `${((o.b % T) + T) % T}:${((o.r % T) + T) % T}:${((o.l % T) + T) % T}`;
    const pages = paths.map((p) => key(paperOffsets(p)));
    expect(new Set(pages).size, 'every address its own clouds').toBe(pages.length);
    const late = readFileSync(join(OUT_DIR, '..', 'siteLate.css'), 'utf8');
    const sheets = SCENES.map((scene) => {
      const m = new RegExp(`#${scene} \\{ --sheet-pl: (\\d+)px; --sheet-pr: (\\d+)px; --sheet-pt: (\\d+)px; --sheet-pb: (\\d+)px; \\}`).exec(late);
      expect(m, `${scene}: its own placing`).not.toBeNull();
      const o = paperOffsets(`/home#${scene}`);
      expect([m[1], m[2], m[3], m[4]].map(Number), `${scene}: dealt from its own number`).toEqual([o.l, o.r, o.t, o.b]);
      return key(o);
    });
    expect(new Set([...sheets, ...pages]).size).toBe(sheets.length + pages.length);
  });
  it('the sheets lay the tiles only under the mark, and run no filter', () => {
    for (const f of ['siteWash.css', 'siteLate.css']) {
      const css = readFileSync(join(OUT_DIR, '..', f), 'utf8');
      const rules = [...css.matchAll(/([^{}]+)\{[^{}]*parchment-(?:clouds|hair|margin-[lr])\.png[^{}]*\}/g)].map((m) => m[1].trim().split('\n').pop());
      expect(rules.length, f).toBeGreaterThan(0);
      for (const r of rules) expect(r).toMatch(/\[data-paper\]|\[data-wash="home"\] \.sf-home-sheet::before/);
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
  /* P3c (PAPER 2; the chair's order of 06:33 UTC): the stains at about half their strength, no patch with a hard edge,
     thinning with the paper; a real fine grain under the words, the words' contrast held at the site's floor (4.5). */
  const pixels = async (file) => {
    const sharp = (await import('sharp')).default;
    const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    return { W: info.width, H: info.height, alpha: (x, y) => data[(y * info.width + x) * 4 + 3], data };
  };
  it('the margins\' stains: two tiles under the ceiling, half strength, soft, thin at the paper\'s edge, nothing before the words, their end wandering', async () => {
    for (const side of ['l', 'r']) {
      const file = join(TEX, `parchment-margin-${side}.png`);
      expect(statSync(file).size).toBeLessThanOrEqual(4200);
      const { W, H, alpha } = await pixels(file);
      const across = (x) => (side === 'l' ? x : W - 1 - x);
      let peak = 0, edgePeak = 0, innerPeak = 0, jump = 0; const ends = [];
      for (let y = 0; y < H; y++) {
        let end = 0;
        for (let x = 0; x < W; x++) {
          const a = alpha(x, y), t = across(x) / (W - 1);
          peak = Math.max(peak, a);
          if (t <= 0.04) edgePeak = Math.max(edgePeak, a);
          if (t >= 0.9) innerPeak = Math.max(innerPeak, a);
          if (a >= 8) end = Math.max(end, across(x));
          if (x + 1 < W) jump = Math.max(jump, Math.abs(a - alpha(x + 1, y)));
          jump = Math.max(jump, Math.abs(a - alpha(x, (y + 1) % H)));
        }
        ends.push(end);
      }
      expect(peak, `${side}: seen, at about half the second try's 60`).toBeGreaterThanOrEqual(24);
      expect(peak, `${side}: seen, at about half the second try's 60`).toBeLessThanOrEqual(36);
      expect(jump, `${side}: no patch has a hard edge (neighbours differ by at most 3 of 255)`).toBeLessThanOrEqual(3);
      expect(edgePeak, `${side}: thin where the paper thins`).toBeLessThanOrEqual(4);
      expect(innerPeak, `${side}: nothing at the words' side`).toBe(0);
      expect(Math.max(...ends) - Math.min(...ends), `${side}: the stains' end wanders`).toBeGreaterThanOrEqual(W * 0.15);
    }
  });
  it('a fine grain under the words: the grain tile carries grain, faint, and the words keep the site\'s floor', async () => {
    const file = join(TEX, 'parchment-hair.png');
    expect(statSync(file).size).toBeLessThanOrEqual(4200);
    const g = await pixels(file), c = await pixels(join(TEX, 'parchment-clouds.png'));
    let lit = 0, gmax = 0, cmax = 0, gRgb = null, cRgb = null;
    for (let i = 0; i < g.W * g.H; i++) { const a = g.data[i * 4 + 3]; if (a > 0) lit++; if (a > gmax) { gmax = a; gRgb = [...g.data.slice(i * 4, i * 4 + 3)]; } }
    for (let i = 0; i < c.W * c.H; i++) { const a = c.data[i * 4 + 3]; if (a > cmax) { cmax = a; cRgb = [...c.data.slice(i * 4, i * 4 + 3)]; } }
    expect(lit / (g.W * g.H), 'grain covers the tile').toBeGreaterThanOrEqual(0.2);
    const over = (bg, ink, a) => bg.map((v, i) => v + (ink[i] - v) * (a / 255));
    const lin = (v) => { const u = v / 255; return u <= 0.03928 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4; };
    const lum = ([r, gg, b]) => 0.2126 * lin(r) + 0.7152 * lin(gg) + 0.0722 * lin(b);
    const ratio = (x, y) => { const [hi, lo] = [lum(x), lum(y)].sort((m, n) => n - m); return (hi + 0.05) / (lo + 0.05); };
    const worst = over(over([251, 245, 230], cRgb, cmax), gRgb, gmax); // the paper (--sem-page-bg), the darkest cloud, the darkest grain
    expect(ratio([0x6b, 0x53, 0x40], worst), 'the faintest text token (--oc-ink-secondary) on the worst pixel').toBeGreaterThanOrEqual(4.5);
  });
  it('the margins are laid on the trial\'s sheets, one strip at each side, sized short of the words', () => {
    for (const f of ['siteWash.css', 'siteLate.css']) {
      const bodies = parchmentRules(f).map((m) => m[2]).join('\n');
      expect(bodies, f).toMatch(/parchment-hair\.png'\).*?\/ 128px 128px repeat/);
      expect(bodies, f).toMatch(/parchment-margin-l\.png'\) left 0 top .*?\/ var\(--parch-reach-l\) 768px repeat-y/);
      expect(bodies, f).toMatch(/parchment-margin-r\.png'\) right 0 top .*?\/ var\(--parch-reach-r\) 768px repeat-y/);
    }
  });
});

// PAPER 3, unit (4): THE PAPERS INSIDE PAGES (the twenty-third chair's word of 09:12 UTC on 2026-12-19). The Gallery's gone
// page and the pop-ups that showed a straight run (the census in STATE) each take an edge of their own: the strips of P2,
// placed by each paper's own number, so no two alike; the pop-ups' strips come in a file of their own (they stand outside
// every page's wash), written by the generator and checked with its files.
// the sign-in dialog joined by the chair's word of 09:56 UTC (unit (4b)), drawing only; MOVED BY FIXES 5, unit (SG) (the
// owner's word of about 18:16 UTC on 2026-12-19, "Also revert the sign in back to its boxes and regular buttons. That is the
// only place it's allowed to be geometric"): the sign-in dialog left again, it wears no paper (held below), and the three
// pop-ups keep their own edges
const POPS = ['feedback', 'go-to', 'how-it-was-made'];
describe('the papers inside pages, each its own edge', () => {
  const readPop = () => readFileSync(join(OUT_DIR, '..', 'paperPop.css'), 'utf8');
  it('each pop-up is placed by its own number, and no two papers share a placing', () => {
    const pop = readPop();
    const keys = POPS.map((name) => {
      const m = new RegExp(`\\[data-paper-pop="${name}"\\] \\{[^}]*--paper-ol: (\\d+)px; --paper-or: (\\d+)px; --paper-ot: (\\d+)px; --paper-ob: (\\d+)px;`).exec(pop);
      expect(m, `${name}: its own placing`).not.toBeNull();
      const o = paperOffsets(`pop:${name}`);
      expect([m[1], m[2], m[3], m[4]].map(Number), `${name}: dealt from its own number`).toEqual([o.l, o.r, o.t, o.b]);
      return [o.l, o.r, o.t, o.b].join(':');
    });
    const gone = readFileSync(join(OUT_DIR, '..', '..', 'components', 'gallery', 'galleryVisit.css'), 'utf8');
    const g = /\.gv-gone__wash \{[^}]*--paper-ol: (\d+)px; --paper-or: (\d+)px; --paper-ot: (\d+)px; --paper-ob: (\d+)px;/.exec(gone);
    expect(g, 'the gone page: its own placing').not.toBeNull();
    const o = paperOffsets('/gallery#gone');
    expect([g[1], g[2], g[3], g[4]].map(Number)).toEqual([o.l, o.r, o.t, o.b]);
    expect(new Set([...keys, [o.l, o.r, o.t, o.b].join(':')]).size).toBe(POPS.length + 1);
  });
  it('each pop-up\'s paper past its box is cut by the four strips, the box\'s own ground inherited, and runs no filter', () => {
    const pop = readPop();
    expect(pop).toMatch(/@import '\.\/paperPopStrips\.css';/);
    const body = /\.paper-pop::before \{([^}]*)\}/.exec(pop)?.[1] || '';
    expect(body).toMatch(/background: inherit;/);
    expect(body).toMatch(/mask-image: linear-gradient\(var\(--sem-page-bg\), var\(--sem-page-bg\)\), var\(--paper-strip-l\), var\(--paper-strip-r\), var\(--paper-strip-t\), var\(--paper-strip-b\);/);
    expect(body).toMatch(/mask-composite: subtract, add, add, add;?/);
    expect(pop).not.toMatch(/filter\s*:/);
    const strips = readFileSync(join(OUT_DIR, '..', 'paperPopStrips.css'), 'utf8');
    const page = readFileSync(join(OUT_DIR, 'wash-terms.css'), 'utf8');
    for (const side of ['l', 'r', 't', 'b']) {
      const re = new RegExp(`--paper-strip-${side}: (url\\([^)]*\\));`);
      expect(re.exec(strips)?.[1], `${side}: the pages' own strip`).toBe(re.exec(page)?.[1]);
    }
  });
  it('each pop-up wears the mark, its line laid aside, and loads the sheet in its own module', () => {
    const files = { feedback: 'FeedbackWidget.jsx', 'go-to': 'CommandPalette.jsx', 'how-it-was-made': 'dossier/SimulationDrawer.jsx' };
    for (const [name, f] of Object.entries(files)) {
      const src = readFileSync(join(OUT_DIR, '..', '..', 'components', f), 'utf8');
      expect(src, f).toMatch(new RegExp(`className="paper-pop" data-paper-pop="${name}"`));
      expect(src, f).toMatch(/import '(\.\.\/)+styles\/paperPop\.css';/);
    }
  });
  // MOVED BY FIXES 5, unit (SG): the sign-in dialog, once the fourth pop-up above, wears no mark, loads no paper sheet and draws
  // its own hairline frame again
  it('the sign-in dialog wears no paper: no mark, no paper sheet, its own hairline frame', () => {
    const src = readFileSync(join(OUT_DIR, '..', '..', 'components', 'AuthModal.jsx'), 'utf8');
    expect(src).not.toMatch(/className="paper-pop"|data-paper-pop=/);
    expect(src).not.toMatch(/import '(\.\.\/)+styles\/paperPop\.css';/);
    expect(src).toMatch(/aria-labelledby="auth-modal-title"[\s\S]*?border: `1px solid \$\{BORDER\}`/);
  });
  it('the gone page draws its sides over the long fade and cuts its paper by the four strips', () => {
    const gone = readFileSync(join(OUT_DIR, '..', '..', 'components', 'gallery', 'galleryVisit.css'), 'utf8');
    expect(gone).toMatch(/\.gv-gone__wash::before \{[^}]*mask-image: linear-gradient\(var\(--sem-page-bg\), var\(--sem-page-bg\)\), var\(--paper-strip-l\), var\(--paper-strip-r\), var\(--paper-strip-t\), var\(--paper-strip-b\);/);
    expect(gone).toMatch(/--gone-dl: calc\(var\(--wash-dl\) \+ 240px\);/);
  });
});

// PAPER 4, (4c): THE SIGN-IN DIALOG'S DARK HEAD BAND (the twenty-third chair's word of 10:24 UTC on 2026-12-19): its sides and
// its top torn by drawing alone, by a number of its own; the dialog's first child is the band (so the rule takes the band
// and nothing else), and no line of the sign-in family's file changes for it.
// MOVED BY FIXES 5, unit (SG) (the owner's word of about 18:16 UTC on 2026-12-19, "Also revert the sign in back to its boxes
// and regular buttons. That is the only place it's allowed to be geometric"): the band is flat again; no rule of the pop-ups'
// sheet names the sign-in dialog or its band, and the band is still the dialog's first element, its ground and words where
// they stood.
describe('the sign-in dialog\'s head band, flat again (FIXES 5)', () => {
  const pop = () => readFileSync(join(OUT_DIR, '..', 'paperPop.css'), 'utf8');
  it('no rule of the pop-ups\' sheet names the sign-in dialog or its band: no number, no torn layer', () => {
    expect(pop()).not.toMatch(/data-paper-pop="sign-in"/);
    expect(pop()).not.toMatch(/--head-(d|ds|len|ol|or|ot):/);
    expect(pop()).not.toMatch(/filter\s*:/);
  });
  it('the dialog\'s first child is the dark head band, its ground and words where they stood', () => {
    const src = readFileSync(join(OUT_DIR, '..', '..', 'components', 'AuthModal.jsx'), 'utf8');
    const m = /aria-labelledby="auth-modal-title"[\s\S]*?>\s*\{\/\* Header \*\/\}\s*<div style=\{\{([\s\S]*?)\}\}>\s*<h2 id="auth-modal-title"/.exec(src);
    expect(m, 'the band is the dialog\'s first element').not.toBeNull();
    expect(m[1]).toMatch(/background: `linear-gradient\(to right, \$\{INK\}, \$\{INK_DEEP\}\)`/);
  });
});


// PAPER 4, unit (5): A SETTLEMENT'S PAGE ITS OWN EDGE AND THE BOOKMARK'S BOX ITS OWN (the twenty-third chair's word of 11:26 UTC
// on 2026-12-19). The card's ring is laid aside under the page's number and a layer of its own lies in the card's place, cut by
// the four strips by the page's number; placed by its place's box, never by an anchor (an anchored layer was re-laid on every
// scroll: measured); the saved card's parent takes the card's place; the box's ring laid aside for a layer cut by strips
// shifted from the page's own placing.
describe('a settlement\'s page and its bookmark\'s box, each its own edge', () => {
  const wash = () => readFileSync(join(OUT_DIR, '..', 'siteWash.css'), 'utf8');
  const unit = () => wash().slice(wash().indexOf('PAPER 4, unit (5)'));
  it('the card\'s ring is laid aside and a layer of its own in the card\'s place is cut by the page\'s four strips', () => {
    const u = unit();
    expect(u).toMatch(/\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.dossier-ground \{ border-image: none; \}/);
    // RE-AIMED BY PAPER 5 (cure 2): the layer is the card's own pseudo, placed by the card's place (its nearest placed
    // ancestor), no longer the place's; every property read below is kept letter for letter
    const body = /\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.dossier-ground::after \{([^}]*)\}/.exec(u)?.[1] || '';
    expect(u).toMatch(/\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.lk-sheet-place,\n\.page-wash\[data-sheet="dossier"\]\[data-paper\] :has\(> \.dossier-ground\):not\(\.lk-sheet-place \*\) \{ position: relative; isolation: isolate; \}/);
    expect(body).toMatch(/z-index: -1;/);
    expect(body).toMatch(/mask-image: linear-gradient\(var\(--sem-page-bg\), var\(--sem-page-bg\)\), var\(--paper-strip-l\), var\(--paper-strip-r\), var\(--paper-strip-t\), var\(--paper-strip-b\);/);
    expect(body).toMatch(/left 0 top calc\(0px - var\(--paper-ol\)\), right 0 top calc\(0px - var\(--paper-or\)\)/);
    expect(body).toMatch(/left: calc\(0px - var\(--wash-dl\)\);[^}]*right: calc\(0px - var\(--wash-dr\)\);/s);
    expect(u, 'no anchor: an anchored layer is re-laid on scroll').not.toMatch(/anchor-name|position-anchor|anchor\(/);
    expect(u).toMatch(/@media \(max-width: 600px\) \{\n {2}\.page-wash\[data-sheet="dossier"\]\[data-paper\] main#main-content \{ overflow-x: clip; \}/);
    expect(u).not.toMatch(/filter\s*:/);
  });
  // PAPER 5, cure 2: the layer is drawn by the card, so it is shown and hidden with the card (red in
  // e2e/dossier-sheet-head.spec.js, which reads the sheet alone: the card and the bar shown, everything else hidden); at a phone
  // its sides are flat paper past the window's edge, as the ring's were (on a shared page, whose card stands in from the
  // window, the torn sides showed beside the dark bar, wider than the dark: red there at 390).
  it('the layer is the card\'s own, and at a phone its sides are flat paper past the window, its head and foot torn', () => {
    const u = unit();
    expect(u).not.toMatch(/\.lk-sheet-place::after|:has\(> \.dossier-ground\)(:not\(\.lk-sheet-place \*\))?::after/);
    expect(u).toMatch(/\n\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.dossier-ground::after \{\n {2}content: '';/);
    const phone = /@media \(max-width: 600px\) \{([\s\S]*?)\n\}/.exec(u)?.[1] || '';
    const side = /\.dossier-ground::after \{([^}]*)\}/.exec(phone)?.[1] || '';
    expect(side).toMatch(/mask-image: linear-gradient\(var\(--sem-page-bg\), var\(--sem-page-bg\)\), var\(--paper-strip-t\), var\(--paper-strip-b\);/);
    expect(side).not.toMatch(/--paper-strip-[lr]\)/);
    expect(side).toMatch(/mask-composite: subtract, add;/);
    expect(u).toMatch(/@media print \{\n {2}\.page-wash\[data-sheet="dossier"\] \.dossier-ground::after,\n/);
  });
  it('a saved card\'s parent takes the card\'s place and width, the card filling it', () => {
    const rail = readFileSync(join(OUT_DIR, '..', '..', 'components', 'organic', 'dossierRail.css'), 'utf8');
    expect(rail).toMatch(/\n:has\(> \.lk-dossier-card\):not\(\.lk-sheet-place \*\) \{ --lk-bm-box: 12rem; --lk-bm-room: calc\(var\(--lk-bm-box\) \+ 2rem\); \}/);
    expect(rail).toMatch(/ {2}:has\(> \.lk-dossier-card\):not\(\.lk-sheet-place \*\) \{\n {4}--_lk-w: min\(100%, var\(--lk-sheet-cap, 100%\)\);\n {4}box-sizing: border-box; width: var\(--_lk-w\);\n {4}margin-left: calc\(\(100% - var\(--_lk-w\)\) \/ 2\);/);
    expect(rail).toMatch(/:has\(> \.lk-dossier-card \.lk-dr-frame--box\):not\(\.lk-sheet-place \*\) \{\n {4}--_lk-w: min\(100%, var\(--lk-sheet-cap, 100%\), 100vw - 2 \* var\(--lk-bm-room\)\);/);
  });
  it('the box\'s ring is laid aside and its layer is cut by strips placed apart from its page\'s', () => {
    const u = unit();
    expect(u).toMatch(/\.page-wash\[data-paper\] \.lk-dr \{ border-image: none; isolation: isolate; --box-len: 768px; \}/);
    const left = /\.page-wash\[data-paper\] \.lk-dr::before \{([^}]*)\}/.exec(u)?.[1] || '';
    const right = /\.page-wash\[data-paper\] \.lk-dr-frame--right \.lk-dr::before \{([^}]*)\}/.exec(u)?.[1] || '';
    expect(left).toMatch(/var\(--paper-strip-l\), var\(--paper-strip-t\), var\(--paper-strip-b\);/);
    expect(right).toMatch(/var\(--paper-strip-r\), var\(--paper-strip-t\), var\(--paper-strip-b\);/);
    for (const b of [left, right]) {
      const shifts = [...b.matchAll(/calc\((\d+)px - var\(--paper-o[lrtb]\)\)/g)].map((m) => Number(m[1]));
      expect(shifts, 'three strips placed').toHaveLength(3);
      for (const s of shifts) expect(s % STRIP_LENGTH, 'placed apart from the page\'s own').toBeGreaterThan(0);
    }
  });
  // PAPER 5: a layer reaching past the box's foot made the box overflow itself (a second scroll inside it; red in
  // e2e/bookmarks-one-spot.spec.js, the Power tab with a long list). The layer ends at the box's foot; its own border image
  // paints the foot's band, which adds no scroll (a shadow would break the sheet's law); the mask reaches past the box over it.
  it('the box\'s layer ends at the box\'s foot, its foot\'s band its own border image, the mask reaching past the box', () => {
    const u = unit();
    const left = /\.page-wash\[data-paper\] \.lk-dr::before \{([^}]*)\}/.exec(u)?.[1] || '';
    const right = /\.page-wash\[data-paper\] \.lk-dr-frame--right \.lk-dr::before \{([^}]*)\}/.exec(u)?.[1] || '';
    expect(left).toMatch(/\n {4}bottom: 0;\n/);
    expect(right, 'the right side keeps the left\'s foot').not.toMatch(/bottom:/);
    expect(left).toMatch(/border-image: linear-gradient\(var\(--sem-page-bg\), var\(--sem-page-bg\)\) 0 fill \/ 0 \/ 0 0 var\(--wash-box-db\) 0;/);
    expect(left).not.toMatch(/box-shadow/);
    expect(left).toMatch(/mask-clip: no-clip;/);
    for (const b of [left, right]) {
      expect(b).toMatch(/mask-size: 100% calc\(100% \+ var\(--wash-box-db\)\),/);
      expect(b).toMatch(/left calc\(1024px - var\(--paper-ob\)\) bottom calc\(0px - var\(--wash-box-db\)\);/);
    }
  });  // PAPER 6: THE JOINT OF THE BAR AND THE BOX (red in e2e/dossier-bar-box-joint.spec.js (v), a straight row beyond the sheet:
  // at the bar's top, the end of the page layer's 12 px head fade drawn by the head strip 2,048 px long; on the box's side at
  // the bar's foot, the end of the box's top fade, varying with the page's number). The head strip is drawn 128 px long, at
  // the desk and at a phone; the box's top strip 128 px long (PAPER 6, after: 256 left (iv) red on two saved numbers), its top band 20 px higher.
  it('the head strip is drawn short, and the box\'s top strip short with its band raised, so no fade ends on one row', () => {
    const u = unit();
    const desk = /\n\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.dossier-ground::after \{([^}]*)\}/.exec(u)?.[1] || '';
    const phone = /@media \(max-width: 600px\) \{([\s\S]*?)\n\}/.exec(u)?.[1] || '';
    const side = /\.dossier-ground::after \{([^}]*)\}/.exec(phone)?.[1] || '';
    expect(desk).toMatch(/var\(--wash-dr\) var\(--paper-strip-len\),\n {4}128px 12px, var\(--paper-strip-len\) var\(--wash-db\);/);
    expect(side).toMatch(/mask-size: 100% 100%, 128px 12px, var\(--paper-strip-len\) var\(--wash-db\);/);
    const left = /\.page-wash\[data-paper\] \.lk-dr::before \{([^}]*)\}/.exec(u)?.[1] || '';
    const right = /\.page-wash\[data-paper\] \.lk-dr-frame--right \.lk-dr::before \{([^}]*)\}/.exec(u)?.[1] || '';
    expect(left).toMatch(/\n {4}top: calc\(0px - var\(--wash-box-dt\) - 20px\);\n/);
    expect(right, 'the right side keeps the left\'s top').not.toMatch(/\btop:/);
    expect(left).toMatch(/var\(--wash-box-dl\) var\(--box-len\), 128px var\(--wash-box-dt\), var\(--box-len\) var\(--wash-box-db\);/);
    expect(right).toMatch(/var\(--wash-box-dr\) var\(--box-len\), 128px var\(--wash-box-dt\), var\(--box-len\) var\(--wash-box-db\);/);
  });
  // PAPER 6, unit (3): THE GRAIN under a settlement's page and the box, by the parchment's own tiles placed by the page's number
  // (the box's apart), the page's layer its own (the scroll measured); the card's two inline grounds give way by one property the
  // sheet hands, and the tab page's and the section list's surface grounds give way, on a page with its number alone.
  it('the page\'s layer and the box\'s carry the parchment\'s grain, and the grounds over the page\'s layer give way', () => {
    const u = unit();
    const g = u.slice(u.indexOf('PAPER 6, unit (3)'));
    expect(g).toMatch(/\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.dossier-ground \{ --dossier-ground-paint: transparent; \}/);
    expect(g).toMatch(/\.dossier-ground \.oc-surface\.lk-sl,\n\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.dossier-ground \.oc-surface\.lk-page \{ background-color: transparent; \}/);
    const page = /\n\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.dossier-ground::after \{([^}]*)\}/.exec(g)?.[1] || '';
    const box = /\.page-wash\[data-paper\] \.lk-dr \{\n( {4}background:[^}]*)\}/.exec(g)?.[1] || '';
    for (const b of [page, box]) {
      expect(b).toMatch(/url\('\/textures\/parchment-hair\.png'\)/);
      expect(b).toMatch(/url\('\/textures\/parchment-clouds\.png'\)/);
    }
    expect(page, 'the page\'s layer its own, so a scroll does not repaint the grain').toMatch(/will-change: transform;/);
    expect(box, 'the box not a layer of its own (a seam at its side)').not.toMatch(/will-change/);
    expect(g).not.toMatch(/\.lk-dr(::before)? \{[^}]*will-change/);
    expect(page).toMatch(/var\(--paper-ot, 0px\) var\(--paper-ol, 0px\)/);
    expect(box).toMatch(/calc\(1024px - var\(--paper-ot, 0px\)\) calc\(1024px - var\(--paper-ol, 0px\)\)/);
    expect(g, 'the box\'s own ground stays painted').not.toMatch(/\.lk-dr \{[^}]*transparent/);
    expect(g, 'the foot band by the border image\'s bottom edge, no fill over the grain').toMatch(/--box-foot-tone: color-mix\(in srgb, var\(--sem-page-bg\) 99%, var\(--oc-ink-body\)\);\n {4}background-color: var\(--box-foot-tone\);\n {4}border-image: linear-gradient\(var\(--box-foot-tone\), var\(--box-foot-tone\)\) 0 0 1 0 \/ 0 0 var\(--wash-box-db\) 0 \/ 0 0 var\(--wash-box-db\) 0;/);
    expect(g).not.toMatch(/filter\s*:/);
    const oc = readFileSync(join(OUT_DIR, '..', '..', 'components', 'OutputContainer.jsx'), 'utf8');
    expect(oc.match(/background: 'var\(--dossier-ground-paint, var\(--sem-page-bg\)\)'/g), 'the card\'s and the tab area\'s grounds').toHaveLength(2);
    expect(oc).not.toMatch(/background: 'var\(--sem-page-bg\)'/);
  });

  // PAPER 7, (3c) (the twenty-third chair's order of 17:54 UTC on 2026-12-19): the "Jump to" row, where it stands (a phone, a desk
  // under 80rem), sat on a flat band of the page tone with straight edges and a hairline under it. Its own ground and its hairline
  // give way (the hairline's width kept: no box moves); a layer of its own carries the page's paper with its grain, placed apart
  // from the page's, cut by the strips on all four sides: the sides inward over bands narrower than the row's padding, the top over
  // 12 px, half past the row and half inside it (shallower reads straight; wholly past it pales the sub tabs' blot; wholly inside
  // it lets the column's words show through under the header when docked), the foot past it.
  it('the "Jump to" row takes the page\'s own paper, cut by the strips on every side, its flat ground and hairline gone', () => {
    const u = unit();
    const j = u.slice(u.indexOf('PAPER 7, (3c)'));
    expect(u.indexOf('PAPER 7, (3c)'), 'presence control: the row\'s block').toBeGreaterThan(0);
    const row = /\n\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.lk-sl-jump \{([^}]*)\}/.exec(j)?.[1] || '';
    expect(row).toMatch(/background-color: transparent;/);
    expect(row).toMatch(/border-bottom-color: transparent;/);
    expect(row, 'the hairline\'s width kept').not.toMatch(/border-bottom(-width)?:\s*0/);
    const ds = Number(/--jump-ds: (\d+)px;/.exec(row)?.[1]), dt = Number(/--jump-dt: (\d+)px;/.exec(row)?.[1]);
    const db = Number(/--jump-db: (\d+)px;/.exec(row)?.[1]);
    expect([ds > 0 && ds < 16, dt >= 12 && dt / 2 < 8, db >= 12], 'the side bands narrower than the row\'s least padding (1rem); the top deep enough to tear, half of it past the row; the foot deep enough to tear').toEqual([true, true, true]);
    // the layer's rules, read together (its grain in a rule of its own, by the parchment's law: no parchment rule lays a gradient)
    const layer = [...j.matchAll(/\n\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.lk-sl-jump::before \{([^}]*)\}/g)].map((m) => m[1]).join('');
    expect(layer).toMatch(/position: absolute;/);
    expect(layer).toMatch(/z-index: -1;/);
    expect(layer).toMatch(/top: calc\(0px - var\(--jump-dt\) \/ 2\);/);
    expect(layer).toMatch(/bottom: calc\(0px - var\(--jump-db\)\);/);
    expect(layer).toMatch(/url\('\/textures\/parchment-hair\.png'\) calc\(2048px - var\(--paper-ot, 0px\)\) calc\(2048px - var\(--paper-ol, 0px\)\)/);
    expect(layer).toMatch(/url\('\/textures\/parchment-clouds\.png'\)/);
    expect(layer).toMatch(/var\(--sem-page-bg\);/);
    expect(layer).toMatch(/mask-image: linear-gradient\(var\(--sem-page-bg\), var\(--sem-page-bg\)\), var\(--paper-strip-l\), var\(--paper-strip-r\), var\(--paper-strip-t\), var\(--paper-strip-b\);/);
    expect(layer).toMatch(/mask-size: 100% 100%, var\(--jump-ds\) 128px, var\(--jump-ds\) 128px, 128px var\(--jump-dt\), 128px var\(--jump-db\);/);
    expect(layer).toMatch(/calc\(2048px - var\(--paper-ol\)\)/);
    expect(layer).toMatch(/mask-composite: subtract, add, add, add, add;/);
    expect(j).not.toMatch(/filter\s*:/);
  });

  // PAPER 7, (3d) (the twenty-third chair's word of 18:59 UTC on 2026-12-19): docked, the column's words showed through the inner half
  // of the row's top fade (measured: up to 196 levels at 1024 against none on the tip before (3c)). Under that half, between the side
  // bands, a backing of the row's own paper (the same tiles, laid in step with its layer's) covers them; its top meets the fade at the
  // row's top, its sides and foot lie where the layer is whole. The layer's own bands are unchanged, so the sub tabs' blot is too.
  it('the row\'s top fade is backed inside the row by its own paper, in step with its layer, so no word shows through it docked', () => {
    const u = unit();
    const j = u.slice(u.indexOf('PAPER 7, (3d)'));
    expect(u.indexOf('PAPER 7, (3d)'), 'presence control: the backing\'s block').toBeGreaterThan(0);
    const back = [...j.matchAll(/\n\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.lk-sl-jump::after \{([^}]*)\}/g)].map((m) => m[1]).join('');
    expect(back).toMatch(/position: absolute;/);
    expect(back).toMatch(/z-index: -1;/);
    expect(back).toMatch(/top: 0;/);
    expect(back).toMatch(/left: var\(--jump-ds\);/);
    expect(back).toMatch(/right: var\(--jump-ds\);/);
    expect(back, 'over the inner half of the top band').toMatch(/height: calc\(var\(--jump-dt\) \/ 2\);/);
    expect(back).toMatch(/url\('\/textures\/parchment-hair\.png'\) calc\(2048px - var\(--paper-ot, 0px\) - var\(--jump-ds\)\) calc\(2048px - var\(--paper-ol, 0px\) - var\(--jump-dt\) \/ 2\)/);
    expect(back).toMatch(/url\('\/textures\/parchment-clouds\.png'\) calc\(2048px - var\(--paper-ob, 0px\) - var\(--jump-ds\)\) calc\(2048px - var\(--paper-or, 0px\) - var\(--jump-dt\) \/ 2\)/);
    expect(back).toMatch(/var\(--sem-page-bg\);/);
    expect(back).not.toMatch(/mask|gradient\(|filter/);
  });

  // PAPER 9, (7) (the twenty-fourth chair's word of 03:03 UTC on 2026-12-20; the owner's: "Bring the lines back underneath the action
  // bar for the phone"): at a phone's width alone (max-width 600px) the row's hairline is drawn again, in the colour its own rule gives
  // it (`organic/sectionList.css`, not changed), at rest and docked; the row's layer ends at the row's foot (--jump-db none), so no
  // word fades below the line. Above 600 px the declarations of (3c) and (3d) stand letter for letter.
  it('at a phone\'s width the row\'s hairline is drawn again and its layer ends at its foot; above it (3c) and (3d) stand as built', () => {
    const u = unit();
    const k = u.indexOf('PAPER 9, (7)');
    expect(k, 'presence control: the phone\'s block').toBeGreaterThan(0);
    const m = /@media \(max-width: 600px\) \{([\s\S]*?)\n\}/.exec(u.slice(k));
    expect(m, 'presence control: the phone\'s media block').toBeTruthy();
    const phone = m[1];
    const row = /\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.lk-sl-jump \{([^}]*)\}/.exec(phone)?.[1] || '';
    expect(row, 'the hairline in the row\'s own colour, not transparent').toMatch(/border-bottom-color: var\(--_hairline\);/);
    expect(row).not.toMatch(/border-bottom-color: transparent/);
    expect(row, 'the band past the row\'s foot is none').toMatch(/--jump-db: 0px;/);
    expect(phone).not.toMatch(/border-bottom(-width)?:\s*0|background-color|filter\s*:/);
    // above the phone's width: (3c) and (3d) as built, letter for letter
    const base = u.slice(u.indexOf('PAPER 7, (3c)'), k);
    expect(base).toContain('.page-wash[data-sheet="dossier"][data-paper] .lk-sl-jump { background-color: transparent; border-bottom-color: transparent; --jump-dt: 12px; --jump-ds: 12px; --jump-db: 16px; }');
    expect(base).toContain('bottom: calc(0px - var(--jump-db));');
    expect(base).toContain('mask-size: 100% 100%, var(--jump-ds) 128px, var(--jump-ds) 128px, 128px var(--jump-dt), 128px var(--jump-db);');
    expect(base).toContain('height: calc(var(--jump-dt) / 2);');
    // the row's own rule (the fixes lane's file) gives the hairline its colour and width
    const own = readFileSync(join(OUT_DIR, '..', '..', 'components', 'organic', 'sectionList.css'), 'utf8');
    expect(own).toMatch(/\.lk-sl-jump \{[^}]*border-bottom: 1px solid var\(--_hairline\);/);
  });

  // PAPER 9, (8) (the twenty-fourth chair's word of 04:02 UTC on 2026-12-20; item (R3) of the list to fix afterwards): docked under the
  // site's header, the column's words showed in the last 4 to 8 px above the row's top, where the header's thinned edge and the row's
  // top tear leave the page bare (measured on the built tip: up to 205 levels at 390, 208 at 768, 189 at 1024). A backing of the row's own
  // paper, in step with its layer's, is drawn over that strip WHILE THE ROW IS STUCK AT ITS DOCK alone (a scroll-state query on the row
  // itself: at rest the strip is the sub tabs' chosen blot's foot, which any backing there would pale). Written in this sheet alone.
  it('the strip above the docked row is backed by the row\'s own paper, only while it is stuck at its dock', () => {
    const u = unit();
    const k = u.indexOf('PAPER 9, (8)');
    expect(k, 'presence control: the strip\'s block').toBeGreaterThan(0);
    const blk = u.slice(k, u.indexOf('@media print', k));
    const row = /\n\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.lk-sl-jump \{([^}]*)\}/.exec(blk)?.[1] || '';
    expect(row, 'the row is its own scroll-state container').toMatch(/container-type: scroll-state;/);
    const st = Number(/--jump-st: (\d+)px;/.exec(row)?.[1]);
    expect(st >= 8 && st <= 12, 'deep enough to meet the header\'s opaque part (8 px read at 768), no deeper than the layer\'s own reach').toBe(true);
    const q = /\n@container scroll-state\(stuck: top\) \{([\s\S]*?)\n\}/.exec(blk)?.[1] || '';
    expect(q, 'presence control: the docked query').not.toBe('');
    const back = /\.lk-sl-jump::after \{([^}]*)\}/.exec(q)?.[1] || '';
    expect(back).toMatch(/top: calc\(0px - var\(--jump-st\)\);/);
    expect(back, 'the same half-band inside the row, and the strip above it').toMatch(/height: calc\(var\(--jump-st\) \+ var\(--jump-dt\) \/ 2\);/);
    expect(back, 'the tiles in step with the layer\'s: shifted by the same depth').toMatch(/url\('\/textures\/parchment-hair\.png'\) calc\(2048px - var\(--paper-ot, 0px\) - var\(--jump-ds\)\) calc\(2048px - var\(--paper-ol, 0px\) - var\(--jump-dt\) \/ 2 \+ var\(--jump-st\)\)/);
    expect(back).toMatch(/url\('\/textures\/parchment-clouds\.png'\) calc\(2048px - var\(--paper-ob, 0px\) - var\(--jump-ds\)\) calc\(2048px - var\(--paper-or, 0px\) - var\(--jump-dt\) \/ 2 \+ var\(--jump-st\)\)/);
    expect(back).toMatch(/var\(--sem-page-bg\);/);
    expect(back, 'no gradient, no mask, no filter in a parchment rule').not.toMatch(/mask|gradient\(|filter/);
    // at rest nothing moves: the (3d) backing's own rule above is the one at rest, and nothing but the query changes the row's pseudo-elements
    expect(blk.replace(q, '')).not.toMatch(/::before|::after/);
    // not in another lane's file
    const own = readFileSync(join(OUT_DIR, '..', '..', 'components', 'organic', 'sectionList.css'), 'utf8');
    expect(own).not.toMatch(/scroll-state|--jump-st/);
  });

  // PAPER 9, (11) (a) (the twenty-fourth chair's word of 10:31 UTC on 2026-12-20): every question the shared dialog asks, outside the map,
  // wears the pop-up's paper by a number of its own, worked at run time by the paper's own function from the question's title; the map's
  // old form (inside the icons' gate) draws as it did (held by tests/components/lookPanelsDialog.test.jsx, untouched there).
  it('the shared dialog wears the pop-up mark outside the map, each title its own number, the sheet its own; the map\'s form keeps none', () => {
    const src = readFileSync(join(OUT_DIR, '..', '..', 'components', 'primitives', 'Dialog.jsx'), 'utf8');
    expect(src).toMatch(/import '\.\.\/\.\.\/styles\/paperPop\.css';/);
    expect(src).toMatch(/paperOffsets\(`pop:\$\{name\}`\)/);
    const TITLES = ['Mark settlement as canon?', 'Leave this draft?', 'Reset?', 'Revert to raw?', 'Reset to draft?', 'Regenerate this section?', 'Leave without saving?'];
    // rendered in the DOM: outside the map the question is drawn through a portal to <body>, which static markup does not draw
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const mark = (title, inMap) => {
      const host = document.createElement('div'); document.body.appendChild(host);
      const root = createRoot(host);
      const el = React.createElement(ConfirmDialog, { open: true, title, body: 'x', onConfirm() {}, onCancel() {} });
      act(() => { root.render(inMap ? React.createElement(IconsContext.Provider, { value: true }, el) : el); });
      const html = (inMap ? host.innerHTML : document.body.innerHTML);
      const ground = document.querySelector('[data-dialog-portal]');
      const r = { html, portalChild: !!ground && ground.parentElement === document.body, inHost: host.innerHTML !== '' };
      act(() => { root.unmount(); }); host.remove();
      return r;
    };
    const numbers = new Set();
    for (const t of TITLES) {
      const { html, portalChild, inHost } = mark(t, false);
      expect(portalChild, `${t}: the ground is a child of <body>`).toBe(true);
      expect(inHost, `${t}: nothing is drawn in the host`).toBe(false);
      expect(html, t).toMatch(/class="paper-pop" data-paper-pop="[a-z0-9-]+"/);
      const nums = ['ol', 'or', 'ot', 'ob'].map((k) => new RegExp(`--paper-${k}: ?(\\d+)px`).exec(html)?.[1]);
      expect(nums.every(Boolean), `${t}: the four numbers are set`).toBe(true);
      const name = /data-paper-pop="([^"]+)"/.exec(html)[1];
      const want = paperOffsets(`pop:${name}`);
      expect(nums.map(Number), t).toEqual([want.l, want.r, want.t, want.b]);
      numbers.add(nums.join(','));
      // the line laid aside, its width kept; the scrolling plate inside it wears no line, no mark
      expect(html).toMatch(/border: ?1px solid transparent/);
      expect(html).toMatch(/<section[^>]*role="dialog"/);
    }
    // no two questions alike, and none like the three typed in paperPop.css
    for (const typed of ['feedback', 'go-to', 'how-it-was-made']) { const o = paperOffsets(`pop:${typed}`); numbers.add([o.l, o.r, o.t, o.b].join(',')); }
    expect(numbers.size, 'no two pop-ups alike').toBe(TITLES.length + 3);
    // inside the map's gate: the old form, no mark, no wrapper
    const old = mark('Mark settlement as canon?', true);
    expect(old.html).not.toMatch(/paper-pop|--paper-|data-dialog-portal/);
    expect(old.inHost, 'the map\'s form is drawn in place').toBe(true);
  });
});

// EVERY POP-UP WITH A PLATE OF ITS OWN WEARS THE MARK (PAPER 10, unit (11); the twenty-fourth chair's order of 10:31 UTC on 2026-12-20).
// Each file below names its pop-up, imports the sheet in its own module, works its number at run time from that name (paperOffsets) and sets
// the four variables; no two numbers alike, none like the typed three or the shared dialog's. The list grows with each commit of the unit.
const OWN_PLATES = [
  { file: 'dossier/CascadePreviewPanel.jsx', name: 'cascade-preview', portal: true },
  // the form the shared helper `primitives/paperPlate.js` draws (wrapper with the mark, the plate inside it)
  { file: 'guidance/SurveyorGlossary.jsx', name: 'glossary', helper: true },
  { file: 'primitives/InstitutionCard.jsx', name: 'institution-card', helper: true },
  { file: 'settlement/SuccessorPrompt.jsx', name: 'successor-prompt', helper: true },
  { file: 'settlements/CampaignImportPanel.jsx', name: 'import-notes', helper: true },
  { file: 'ChroniclePanel.jsx', name: 'chronicle-entry', helper: true },
  { file: 'founders/ChairDrawer.jsx', name: 'founders-drawer', helper: true },
  { file: 'PurchaseModal.jsx', name: 'purchase', helper: true },
  { file: 'primitives/AvailableAtLaunchDialog.jsx', name: 'available-at-launch', helper: true },
];
describe('the pop-ups with a plate of their own, each its own edge (PAPER 10, unit (11))', () => {
  const comps = join(OUT_DIR, '..', '..', 'components');
  it('the shared helper carries the mark, the sheet and the number worked from the name', () => {
    const src = readFileSync(join(comps, 'primitives', 'paperPlate.js'), 'utf8');
    expect(src).toMatch(/import '\.\.\/\.\.\/styles\/paperPop\.css';/);
    expect(src).toMatch(/className: 'paper-pop'/);
    expect(src).toMatch(/'data-paper-pop': name/);
    expect(src).toMatch(/paperOffsets\(`pop:\$\{name\}`\)/);
    expect(src).toMatch(/border: '1px solid transparent'/);
    for (const v of ['ol', 'or', 'ot', 'ob']) expect(src).toContain(`'--paper-${v}'`);
  });
  for (const { file, name, portal, helper } of OWN_PLATES) {
    it(`${file} wears the mark "${name}", loads the sheet in its own module and is placed by its own number`, () => {
      const src = readFileSync(join(comps, file), 'utf8');
      if (helper) {
        expect(src, 'the helper').toMatch(/import \{ paperPlate \} from '[./]+\/(primitives\/)?paperPlate\.js';|import \{ paperPlate \} from '\.\/paperPlate\.js';/);
        expect(src, 'its name').toMatch(new RegExp(`paperPlate\\('${name}'`));
        expect(src, 'the wrapper').toMatch(/\{\.\.\.PAPER\.wrap\}|PAPER\.wrap\./);
        return;
      }
      expect(src, 'the sheet').toMatch(/import '(\.\.\/)+styles\/paperPop\.css';/);
      expect(src, 'the mark').toMatch(/className="paper-pop"/);
      expect(src, 'its name').toContain(`'${name}'`);
      expect(src, 'its number is worked, not typed').toMatch(/paperOffsets\(`pop:\$\{[A-Za-z_]+\}`\)/);
      expect(src, 'the four variables').toMatch(/'--paper-ol'[\s\S]*'--paper-or'[\s\S]*'--paper-ot'[\s\S]*'--paper-ob'/);
      if (portal) expect(src, 'drawn at the body').toMatch(/createPortal\([a-z]+, document\.body\)/);
    });
  }
  it('no two of them, and none of the typed three, share a placing', () => {
    const keys = [...OWN_PLATES.map((p) => p.name), 'feedback', 'go-to', 'how-it-was-made'].map((n) => { const o = paperOffsets(`pop:${n}`); return [o.l, o.r, o.t, o.b].join(':'); });
    expect(new Set(keys).size).toBe(keys.length);
  });
});

// THE FOUNDERS' HALL DRAWER, FORCED (PAPER 10, unit (11) (c)): no page reaches a chair without a real account's data, so the drawer is rendered
// here with a chair forced. The wrapper is the drawer's box and carries the mark; its gold 2 px left edge is laid aside (transparent, the width
// kept); the dialog, its name and its consent line sit inside it, the line's words unchanged.
describe('the Founders\' Hall drawer, forced', () => {
  it('wears the mark on a wrapper that holds the dialog; its gold edge is laid aside; the consent line stands', async () => {
    const { default: ChairDrawer } = await import('../../src/components/founders/ChairDrawer.jsx');
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    act(() => { root.render(React.createElement(ChairDrawer, { chair: { chair: 1, displayName: 'A Founder', bio: 'A line.', seatedAt: '2026-01-01T00:00:00Z' }, onClose() {} })); });
    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    const wrap = dialog.parentElement;
    expect(wrap.className).toBe('paper-pop');
    expect(wrap.getAttribute('data-paper-pop')).toBe('founders-drawer');
    expect(wrap.style.borderLeft).toMatch(/2px solid transparent/);
    expect(wrap.style.position).toBe('fixed');
    const o = paperOffsets('pop:founders-drawer');
    expect(wrap.style.getPropertyValue('--paper-ol')).toBe(`${o.l}px`);
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(host.textContent).toContain('Nothing on this plate is shown without its holder\u2019s consent.');
    act(() => { root.unmount(); }); host.remove();
  });
});
