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

  // LAST CHECKS 1: the noise lies from an outline's head, so a sheet's height (its words') picked the stretch its foot fell on; the
  // fourth sheet's foot is measured up from the paper's own foot (e2e/paper-edge-straightness.spec.js reads it at four heights).
  // The first and the second sheets' feet too, since the join at the one paper's widths (2026-12-25): they ran 207 and 261 px straight at 2560.
  it('the first, second and fourth sheets\' feet are drawn by themselves, from the paper\'s own foot; the third has none of its own', () => {
    expect(Object.keys(SETTINGS['home-paper'].footOf)).toEqual(['forge', 'voice', 'commons']);
    const own = SCENES.map((s) => { const svg = decodeURIComponent(image(s)); const b = /<linearGradient id="b"[^>]* y2="-([\d.]+)"/.exec(svg)[1]; return svg.includes(`<filter id="h" filterUnits="userSpaceOnUse" x="0" y="-${b}" width="100%" height="${b}"`) && svg.includes(`<svg y="100%" overflow="visible"><g filter="url(#h)">`); });
    expect(own).toEqual([true, true, false, true]);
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
      expect(svg).not.toContain('100%'); // anchored: the same strip is found to carry its stitched tiles on the line below
      expect(svg.match(/stitchTiles="stitch"/g).length).toBe(4);
    }
  });

  it('an address gives the same offsets every time, and another address others', () => {
    const a = ['/compendium/economy', '/compendium/powers', '/compendium/tiers', '/terms', '/library', '/settlements/abc'].map((p) => paperOffsets(p));
    expect(paperOffsets('/compendium/economy')).toEqual(a[0]);
    expect(new Set(a.map((o) => JSON.stringify(o))).size).toBe(a.length);
    for (const o of a) for (const v of Object.values(o)) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(STRIP_LENGTH); }
  });

  it('App.jsx hands the wash\'s wrapper its number, and the wash cuts the sheet by the four strips', () => {
    const app = readFileSync(join(OUT_DIR, '..', '..', 'App.jsx'), 'utf8');
    // EDGES 1: the number goes through the document's turn (src/lib/edgeTurn.js), which deals it by the same paperOffsets
    expect(app).toContain("edgeStyle(window.location, paper, pageBg.width === 'dossier')");
    expect(readFileSync(join(OUT_DIR, '..', '..', 'lib', 'edgeTurn.js'), 'utf8')).toContain('paperEdge(at.pathname)');
    expect(app).toContain("data-paper={paper ? '' : undefined}");
    const wash = readFileSync(join(OUT_DIR, '..', 'siteWash.css'), 'utf8');
    expect(wash).toContain('mask-composite: subtract, add, add, add, add;');
    expect(wash).toMatch(/\.page-wash\[data-paper\]:not\(\[data-sheet="dossier"\]\) main#main-content::before,/);
  });
});

/* THE SKIN UNDER EVERY PAPER (the owner's orders of 2026-12-26: "apply that ground and grain to every page", with "variation between pages", and "try full
   strenght on the site", "for the day. the night version is as we have it now"). It takes the place of the parchment trial's four tiles of 2026-12-19, whose law was
   that nobody sees them; every other demand made of those is made of these: made ahead of time by a script, seamless, soft, no filter in the browser, no gradient beside a
   tile, each paper placed by its own number, the sides' stains ending before the words, and the faintest text at the site's floor on the darkest spot. */
describe('the skin under every paper', () => {
  const ROOT = join(OUT_DIR, '..', '..', '..'), TEX = join(ROOT, 'public', 'textures');
  const sheet = (f) => readFileSync(join(OUT_DIR, '..', f), 'utf8'), source = (f) => readFileSync(join(ROOT, 'src', f), 'utf8');
  const SKINS = { '': { hair: '#F4E9CF', flesh: '#F7EED9', faintest: '#6B5340' }, '-night': { hair: '#2A2217', flesh: '#2A2217', faintest: '#C0AE8A' } };
  const DRAWN = { tone: 1152, hair: 704, flesh: 704, tooth: 256 };
  const file = (name, when = '') => join(TEX, `vellum-${name}${when}.png`), weight = (name, when) => statSync(file(name, when)).size;
  const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
  const lin = (v) => { const u = v / 255; return u <= 0.03928 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4; };
  const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const ratio = (x, y) => { const [hi, lo] = [lum(x), lum(y)].sort((m, n) => n - m); return (hi + 0.05) / (lo + 0.05); };
  /** A tile laid on a skin, at the size it is drawn: three numbers a spot, and the tile's own strength. */
  const laid = async (name, when, skin, size) => {
    const sharp = (await import('sharp')).default; let s = sharp(file(name, when)).ensureAlpha(); if (size) s = s.resize(size, size, { kernel: 'cubic' });
    const { data, info: { width: W, height: H } } = await s.raw().toBuffer({ resolveWithObject: true }); const on = new Float32Array(W * H * 3), own = new Uint8Array(W * H);
    for (let k = 0; k < W * H; k++) { own[k] = data[k * 4 + 3]; for (let c = 0; c < 3; c++) on[k * 3 + c] = skin[c] + (data[k * 4 + c] - skin[c]) * (own[k] / 255); }
    return { W, H, on, own };
  };

  it('its colours are the two the code names, by day and by night', async () => {
    const { SKIN } = await import('../../src/design/organic/material.js');
    const night = /:root\[data-night\] \{([\s\S]*?)\n {2}\}/.exec(sheet('night.css'))[1], vars = sheet('organicVars.css');
    for (const side of ['hair', 'flesh']) {
      expect(SKIN[side]).toBe(SKINS[''][side]);
      expect(vars).toContain(`--oc-skin-${side}: ${SKINS[''][side]};`);
      expect(night).toContain(`--oc-skin-${side}: ${SKINS['-night'][side]};`);
    }
  });
  it('a page loads at most 135,000 bytes of it, by day and by night', () => {
    const of = (side, when) => ['tone', side, 'tooth', 'edge-l', 'edge-r'].reduce((sum, name) => sum + weight(name, when), 0);
    for (const side of ['hair', 'flesh']) {
      for (const when of ['', '-night']) { expect(of(side, when), side + when).toBeGreaterThan(0); expect(of(side, when), side + when).toBeLessThanOrEqual(135_000); }
    }
  });
  it('every tile is seamless, and keeps the skin\'s own colour, so a flat patch of it beside the tiles shows no step', async () => {
    for (const when of ['', '-night']) for (const [name, side] of [['tone', 'hair'], ['hair', 'hair'], ['flesh', 'flesh'], ['tooth', 'hair']]) {
      const skin = hex(SKINS[when][side]), { W, H, on } = await laid(name, when, skin); const g = (x, y) => on[(y * W + x) * 3 + 1];
      let inside = 0, across = 0, down = 0; const sum = [0, 0, 0];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        for (let c = 0; c < 3; c++) sum[c] += on[(y * W + x) * 3 + c];
        if (x) inside = Math.max(inside, Math.abs(g(x, y) - g(x - 1, y))); if (y) inside = Math.max(inside, Math.abs(g(x, y) - g(x, y - 1)));
      }
      for (let y = 0; y < H; y++) across = Math.max(across, Math.abs(g(0, y) - g(W - 1, y)));
      for (let x = 0; x < W; x++) down = Math.max(down, Math.abs(g(x, 0) - g(x, H - 1)));
      expect(inside, `presence control: vellum-${name}${when} says something`).toBeGreaterThan(1);
      expect(Math.max(across, down), `vellum-${name}${when}: its ends meet as its middle does`).toBeLessThanOrEqual(inside);
      for (let c = 0; c < 3; c++) expect(Math.abs(sum[c] / (W * H) - skin[c]), `vellum-${name}${when}: its mean is the skin's`).toBeLessThan(1);
    }
  });
  it('the faintest text keeps the site\'s floor even where the darkest spot of every tile falls on one letter', async () => {
    for (const when of ['', '-night']) for (const side of ['hair', 'flesh']) {
      const skin = hex(SKINS[when][side]), text = hex(SKINS[when].faintest); let worst = [...skin];
      for (const name of ['tone', side, 'tooth']) {
        const { W, H, on } = await laid(name, when, skin, DRAWN[name]); let spot = skin, seen = lum(skin); // a spot is three pixels across, as wide as a letter's stroke and its ground
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const m = [0, 0, 0]; for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const at = (((y + j + H) % H) * W + (x + k + W) % W) * 3; for (let c = 0; c < 3; c++) m[c] += on[at + c] / 9; }
          const l = lum(m); if (when ? l > seen : l < seen) { seen = l; spot = m; }
        }
        worst = worst.map((v, c) => v + spot[c] - skin[c]);
      }
      expect(ratio(text, skin), `${side}${when}: and more on the plain skin`).toBeGreaterThan(ratio(text, worst));
      expect(ratio(text, worst), `${side}${when}: ${worst.map(Math.round)}`).toBeGreaterThanOrEqual(4.5);
    }
  }, 40_000);
  it('the stains down a sheet\'s two sides: soft, thin at the paper\'s edge, nothing before the words, their end wandering', async () => {
    for (const side of ['l', 'r']) for (const when of ['', '-night']) {
      const { W, H, own, on } = await laid(`edge-${side}`, when, hex(SKINS[when].hair)); const across = (x) => (side === 'l' ? x : W - 1 - x);
      let peak = 0, edge = 0, inner = 0, jump = 0; const ends = [];
      for (let y = 0; y < H; y++) {
        let end = 0;
        for (let x = 0; x < W; x++) {
          const a = own[y * W + x], g = on[(y * W + x) * 3 + 1], t = across(x) / (W - 1); peak = Math.max(peak, a); if (a >= peak / 6) end = Math.max(end, across(x));
          if (t <= 0.04) edge = Math.max(edge, a); if (t >= 0.92) inner = Math.max(inner, a);
          if (x) jump = Math.max(jump, Math.abs(g - on[(y * W + x - 1) * 3 + 1])); jump = Math.max(jump, Math.abs(g - on[(((y + 1) % H) * W + x) * 3 + 1]));
        }
        ends.push(end);
      }
      expect(peak, `${side}${when}: seen`).toBeGreaterThan(24);
      expect(edge, `${side}${when}: thin where the paper thins`).toBeLessThanOrEqual(peak / 8);
      expect(inner, `${side}${when}: nothing at the words' side`).toBe(0);
      expect(jump, `${side}${when}: no stain has a hard edge (neighbours differ by at most 3 of 255)`).toBeLessThanOrEqual(3);
      expect(Math.max(...ends) - Math.min(...ends), `${side}${when}: the stains' end wanders`).toBeGreaterThanOrEqual(W * 0.15);
    }
  });
  it('one sheet that is always there says what a paper is, and every paper of the site is such a sheet', () => {
    const night = sheet('night.css'), outside = night.slice(0, night.indexOf('@media screen')); // the sheet every page has (styles/index.css), the front page and the pop-ups too
    for (const name of ['tone', 'hair', 'flesh', 'tooth', 'edge-l', 'edge-r']) {
      expect(outside).toContain(`--vellum-${name}: url('/textures/vellum-${name}.png');`);
      expect(night).toContain(`--vellum-${name}: url('/textures/vellum-${name}-night.png');`);
    }
    expect(outside).toContain("[data-skin] { --skin-side: var(--vellum-hair); --skin: var(--oc-skin-hair); }");
    expect(outside).toContain("[data-skin=\"flesh\"] { --skin-side: var(--vellum-flesh); --skin: var(--oc-skin-flesh); }");
    expect(outside, 'the skin is the page\'s tone for what lies on it').toMatch(/--sem-page-bg: var\(--skin\); --sem-card-bg: var\(--skin\); --oc-page-ground: var\(--skin\); --parchment-step-page: var\(--skin\);/);
    // the paper of a page, the front page's four sheets, the page while it opens, the forging sheet, a shared settlement that is gone, and the pop-ups
    expect(source('App.jsx')).toMatch(/<main id="main-content"[^>]* data-skin=\{paper \? skinSide\(worn\) : undefined\}/);
    expect(source('components/home/LandingBelowFold.jsx')).toMatch(/data-wash="home" data-skin=\{skinSide\(worn\)\} style=\{\{[^}]*\.\.\.worn \}\}/);
    expect(source('AppViews.jsx')).toContain("background: 'var(--skin-paper, var(--sem-page-bg))'");
    expect(source('components/generate/PipelineReveal.jsx')).toContain("data-skin={skinSide(paperEdge('forging'))}");
    expect(source('components/gallery/GalleryDetail.jsx')).toContain("data-skin={skinSide(paperEdge('/gallery#gone'))}");
    for (const f of ['CommandPalette', 'AccountMenu', 'dossier/SimulationDrawer']) expect(source(`components/${f}.jsx`), f).toMatch(/className="paper-pop" data-paper-pop="[\w-]+" data-skin="(?:hair|flesh)"/);
    for (const f of ['components/generate/pipelineReveal.css', 'components/gallery/galleryVisit.css']) expect(source(f), f).toContain('  background: var(--skin-paper);\n');
  });
  it('which side of the skin a paper lies on, and which piece, goes by its own number, so no two pages carry the same', async () => {
    const { ROUTES } = await import('../../src/lib/routes.js').catch(() => ({})); const { skinSide } = await import('../../src/lib/edgeTurn.js');
    const paths = (ROUTES || []).map((r) => r.path).filter((p) => typeof p === 'string' && !p.includes(':'));
    expect(paths.length, 'presence control: the routes are read').toBeGreaterThan(20);
    const place = (o) => [o.t % 704, o.l % 704, o.b % 1152, o.r % 1152].join(':'); // what the marks and the slow tone are shifted by
    const pages = paths.map((p) => place(paperOffsets(p)));
    expect(new Set(pages).size, 'every address its own piece').toBe(pages.length);
    const sides = paths.map((p) => skinSide({ '--paper-ot': `${paperOffsets(p).t}px` }));
    expect(new Set(sides)).toEqual(new Set(['hair', 'flesh'])); expect(sides.filter((s) => s === 'hair').length).toBeGreaterThan(paths.length / 4);
    const late = sheet('siteLate.css'), scenes = SCENES.map((scene) => {
      const m = new RegExp(`#${scene} \\{ --sheet-pl: (\\d+)px; --sheet-pr: (\\d+)px; --sheet-pt: (\\d+)px; --sheet-pb: (\\d+)px; \\}`).exec(late);
      expect(m, `${scene}: its own placing`).not.toBeNull();
      const o = paperOffsets(`/home#${scene}`);
      expect([m[1], m[2], m[3], m[4]].map(Number), `${scene}: dealt from its own number`).toEqual([o.l, o.r, o.t, o.b]);
      return place(o);
    });
    expect(new Set([...scenes, ...pages]).size).toBe(scenes.length + pages.length);
    expect(late, 'and shifted at every load, as the pages are').toContain('calc(var(--sheet-pt) + var(--paper-ot, 0px)) calc(var(--sheet-pl) + var(--paper-ol, 0px)) / 704px 704px');
  });
  const lays = (f) => [...sheet(f).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*(?:var\(--vellum-|var\(--skin-(?:paper|slip|side)\))[^{}]*)\}/g)];
  it('the tiles are laid under the papers alone, with no gradient beside them and no filter', () => {
    for (const [f, on] of [['siteWash.css', /\[data-paper\]/], ['siteLate.css', /\[data-wash="home"\] \.sf-home-sheet::before/], ['paperPop.css', /\.paper-pop\[data-skin\]/], ['night.css', /\[data-skin(?:="flesh")?\]/]]) {
      const rules = lays(f); expect(rules.length, f).toBeGreaterThan(0);
      for (const [, sel, body] of rules) { expect(sel, f).toMatch(on); expect(body.replace(/mask[\w-]*:[^;]*;|border-image:[^;]*;/g, ''), `${f}: ${sel.trim()}`).not.toMatch(/gradient\(/); } // anchored: each body is a found rule's own, the list found non-empty above
      expect(sheet(f)).not.toMatch(/[^-]filter\s*:/); // anchored: the same sheet is found to lay tiles above
    }
  });
  it('the sides\' stains are laid down the desk\'s sheets, one at each side, sized short of the words', () => {
    for (const f of ['siteWash.css', 'siteLate.css']) {
      const bodies = lays(f).map((m) => m[2]).join('\n');
      expect(bodies, f).toMatch(/var\(--vellum-edge-l\) left 0 top [^,]*(?:, 0px\)[^,]*)?\/ var\(--parch-reach-l\) 1152px repeat-y/);
      expect(bodies, f).toMatch(/var\(--vellum-edge-r\) right 0 top [^,]*(?:, 0px\)[^,]*)?\/ var\(--parch-reach-r\) 1152px repeat-y/);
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
const POPS = ['account', 'feedback', 'go-to', 'how-it-was-made'];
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
    expect(pop).not.toMatch(/filter\s*:/); // anchored: the same sheet is found to import the strips above
    const strips = readFileSync(join(OUT_DIR, '..', 'paperPopStrips.css'), 'utf8');
    const page = readFileSync(join(OUT_DIR, 'wash-terms.css'), 'utf8');
    for (const side of ['l', 'r', 't', 'b']) {
      const re = new RegExp(`--paper-strip-${side}: (url\\([^)]*\\));`);
      expect(re.exec(strips)?.[1], `${side}: the pages' own strip`).toBe(re.exec(page)?.[1]);
    }
  });
  it('each pop-up wears the mark, its line laid aside, and loads the sheet in its own module', () => {
    // RE-AIMED (POP-UPS 7, K1): FeedbackWidget.jsx left this map; it is a page now and wears no mark and loads no sheet.
    const files = { account: 'AccountMenu.jsx', 'go-to': 'CommandPalette.jsx', 'how-it-was-made': 'dossier/SimulationDrawer.jsx' };
    for (const [name, f] of Object.entries(files)) {
      const src = readFileSync(join(OUT_DIR, '..', '..', 'components', f), 'utf8');
      expect(src, f).toMatch(new RegExp(`className="paper-pop" data-paper-pop="${name}"`));
      // the account menu is in the first paint: it asks for the sheet with its first opening (the second pass, row 1024)
      expect(src, f).toMatch(name === 'account' ? /import\('\.\.\/styles\/paperPop\.css'\)/ : /import '(\.\.\/)+styles\/paperPop\.css';/);
    }
    const page = readFileSync(join(OUT_DIR, '..', '..', 'components', 'FeedbackWidget.jsx'), 'utf8');
    expect(page).toMatch(/export /);
    expect(page).not.toMatch(/data-paper-pop=/); // anchored: the same source is found to hold an export on the line above
    expect(page).not.toMatch(/styles\/paperPop\.css/); // anchored: the same source is found to hold an export above
  });
  // MOVED BY FIXES 5, unit (SG): the sign-in dialog, once the fourth pop-up above, wears no mark, loads no paper sheet and draws
  // its own hairline frame again
  it('the sign-in dialog wears no paper: no mark, no paper sheet, its own hairline frame', () => {
    const src = readFileSync(join(OUT_DIR, '..', '..', 'components', 'AuthModal.jsx'), 'utf8');
    expect(src).not.toMatch(/className="paper-pop"|data-paper-pop=/); // anchored: the same source is found to hold the dialog's own frame below
    expect(src).not.toMatch(/import '(\.\.\/)+styles\/paperPop\.css';/); // anchored: the same source is found to hold the dialog's own frame below
    expect(src).toMatch(/aria-labelledby="auth-modal-title"[\s\S]*?border: `1px solid \$\{BORDER\}`/);
  });
  it('the gone page draws its sides over the long fade and cuts its paper by the four strips', () => {
    const gone = readFileSync(join(OUT_DIR, '..', '..', 'components', 'gallery', 'galleryVisit.css'), 'utf8');
    expect(gone).toMatch(/\.gv-gone__wash::before \{[^}]*mask-image: linear-gradient\(var\(--sem-page-bg\), var\(--sem-page-bg\)\), var\(--paper-strip-l\), var\(--paper-strip-r\), var\(--paper-strip-t\), var\(--paper-strip-b\);/);
    // as every page's since the one wide paper (2026-12-25; before: 240 px wider whatever the window left beside it)
    for (const s of ['l', 'r']) expect(gone).toContain(`--gone-d${s}: calc(var(--wash-d${s}) + clamp(0px, (100vw - var(--frame-max)) / 2 - var(--wash-d${s}) - 24px, 160px));`);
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
    expect(pop()).toMatch(/\.paper-pop/);
    expect(pop()).not.toMatch(/data-paper-pop="sign-in"/); // anchored: the same sheet is found to hold the pop-ups' rules on the line above
    expect(pop()).not.toMatch(/--head-(d|ds|len|ol|or|ot):/); // anchored: the same sheet is found to hold the pop-ups' rules above
    expect(pop()).not.toMatch(/filter\s*:/); // anchored: the same sheet is found to hold the pop-ups' rules above
  });
  it('the dialog\'s first child is the dark head band, its ground and words where they stood', () => {
    const src = readFileSync(join(OUT_DIR, '..', '..', 'components', 'AuthModal.jsx'), 'utf8');
    const m = /aria-labelledby="auth-modal-title"[\s\S]*?>\s*\{\/\* Header \*\/\}\s*<div style=\{\{([\s\S]*?)\}\}>\s*<h2 id="auth-modal-title"/.exec(src);
    expect(m, 'the band is the dialog\'s first element').not.toBeNull();
    expect(m[1]).toMatch(/background: `linear-gradient\(to right, \$\{STAYS\.INK\}, \$\{STAYS\.INK_DEEP\}\)`/); // the same two darks, by day and by night (theme.js, STAYS)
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
    expect(u, 'no anchor: an anchored layer is re-laid on scroll').not.toMatch(/anchor-name|position-anchor|anchor\(/); // anchored: the same sheet is found to hold the card's layer above
    // RE-AIMED (2026-12-24): the layer's sides reach past the card at every width, not at a phone's alone (at 820 px they gave the
    // page 76 px to scroll sideways), so the clip stands in no width's query; e2e/dossier-no-sideways.spec.js measures the page
    expect(u).toMatch(/\n\.page-wash\[data-sheet="dossier"\]\[data-paper\] main#main-content \{ overflow-x: clip; \}\n@media \(max-width: 600px\) \{/);
    expect(u).not.toMatch(/filter\s*:/); // anchored: the same sheet is found to hold the card's layer above
  });
  // PAPER 5, cure 2: the layer is drawn by the card, so it is shown and hidden with the card (red in
  // e2e/dossier-sheet-head.spec.js, which reads the sheet alone: the card and the bar shown, everything else hidden); at a phone
  // its sides are flat paper past the window's edge, as the ring's were (on a shared page, whose card stands in from the
  // window, the torn sides showed beside the dark bar, wider than the dark: red there at 390).
  it('the layer is the card\'s own, and at a phone its sides are flat paper past the window, its head and foot torn', () => {
    const u = unit();
    expect(u).not.toMatch(/\.lk-sheet-place::after|:has\(> \.dossier-ground\)(:not\(\.lk-sheet-place \*\))?::after/); // anchored: the same sheet is found to hold the card's own ::after on the line below
    expect(u).toMatch(/\n\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.dossier-ground::after \{\n {2}content: '';/);
    const phone = /@media \(max-width: 600px\) \{([\s\S]*?)\n\}/.exec(u)?.[1] || '';
    const side = /\.dossier-ground::after \{([^}]*)\}/.exec(phone)?.[1] || '';
    expect(side).toMatch(/mask-image: linear-gradient\(var\(--sem-page-bg\), var\(--sem-page-bg\)\), var\(--paper-strip-t\), var\(--paper-strip-b\);/);
    expect(side).not.toMatch(/--paper-strip-[lr]\)/); // anchored: the same rule is found to lay the head and foot strips on the line above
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
    expect(u).toMatch(/\.page-wash\[data-paper\] \.lk-dr \{ border-image: none; isolation: isolate; --box-len: 384px; \}/);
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
  // THE SIDE TOWARD THE SHEET (2026-12-25): a sheet ends with its last line and the bookmark stays, so at a long page's end, and beside a page
  // shorter than it, the box hangs past the sheet's foot; that side is torn outward too, by the strip of its own side, in the box's tone.
  it('the box\'s side toward the sheet is torn as well, outward, under the box\'s head', () => {
    const u = unit();
    const left = /\n {2}\.page-wash\[data-paper\] \.lk-dr::after \{([^}]*)\}/.exec(u)?.[1] || '';
    const right = /\.page-wash\[data-paper\] \.lk-dr-frame--right \.lk-dr::after \{([^}]*)\}/.exec(u)?.[1] || '';
    expect(left).toMatch(/\n {4}top: 2rem;\n {4}bottom: 0;\n {4}left: 100%;\n {4}width: var\(--wash-box-dr\);/);
    expect(right).toMatch(/\n {4}left: auto;\n {4}right: 100%;\n {4}width: var\(--wash-box-dl\);/);
    expect(left).toMatch(/var\(--paper-strip-r\), var\(--paper-strip-b\);/);
    expect(right).toMatch(/var\(--paper-strip-l\), var\(--paper-strip-b\);/);
    expect(u, 'of the same piece of skin as its other bands (the case of the box\'s skin below reads the tiles)').toContain('.page-wash[data-paper] .lk-dr, .page-wash[data-paper] .lk-dr::before, .page-wash[data-paper] .lk-dr::after {\n    background:');
    expect(left, 'no control under it is covered').toMatch(/pointer-events: none;/);
  });
  it('the box\'s layer ends at the box\'s foot, its foot\'s band its own border image, the mask reaching past the box', () => {
    const u = unit();
    const left = /\.page-wash\[data-paper\] \.lk-dr::before \{([^}]*)\}/.exec(u)?.[1] || '';
    const right = /\.page-wash\[data-paper\] \.lk-dr-frame--right \.lk-dr::before \{([^}]*)\}/.exec(u)?.[1] || '';
    expect(left).toMatch(/\n {4}bottom: 0;\n/);
    expect(right, 'the right side keeps the left\'s foot').not.toMatch(/bottom:/); // anchored: the same rule is found to set its mask below, with the left's
    expect(left).toMatch(/border-image: linear-gradient\(var\(--sem-page-bg\), var\(--sem-page-bg\)\) 0 fill \/ 0 \/ 0 0 var\(--wash-box-db\) 0;/);
    expect(left).not.toMatch(/box-shadow/); // anchored: the same rule is found to hold its border image on the line above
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
    expect(right, 'the right side keeps the left\'s top').not.toMatch(/\btop:/); // anchored: the same rule is found to set its box strips below
    expect(left).toMatch(/var\(--wash-box-dl\) var\(--box-len\), 128px var\(--wash-box-dt\), var\(--box-len\) var\(--wash-box-db\);/);
    expect(right).toMatch(/var\(--wash-box-dr\) var\(--box-len\), 128px var\(--wash-box-dt\), var\(--box-len\) var\(--wash-box-db\);/);
  });
  // PAPER 6, unit (3): THE GRAIN under a settlement's page and the box, by the skin's own tiles placed by the page's number
  // (the box's apart), the page's layer its own (the scroll measured); the card's two inline grounds give way by one property the
  // sheet hands, and the tab page's and the section list's surface grounds give way, on a page with its number alone.
  it('the page\'s layer and the box\'s are the skin, and the grounds over the page\'s layer give way', () => {
    const u = unit();
    const g = u.slice(u.indexOf('PAPER 6, unit (3)'));
    expect(g).toMatch(/\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.dossier-ground \{ --dossier-ground-paint: transparent; \}/);
    expect(g).toMatch(/\.dossier-ground \.oc-surface\.lk-sl,\n\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.dossier-ground \.oc-surface\.lk-page \{ background-color: transparent; \}/);
    const page = /\n\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.dossier-ground::after \{([^}]*)\}/.exec(g)?.[1] || '';
    // THE BOX IS ONE PIECE OF THE SKIN (2026-12-26): its ground, its layer (which lies over that ground) and the layer of its side toward the sheet draw it in step
    const box = /\.page-wash\[data-paper\] \.lk-dr, \.page-wash\[data-paper\] \.lk-dr::before, \.page-wash\[data-paper\] \.lk-dr::after \{\n( {4}background:[^}]*)\}/.exec(g)?.[1] || '';
    expect(page).toMatch(/background: var\(--skin-paper\);/);
    for (const [tile, x, y, size] of [['--vellum-tooth', 'ot', 'ol', 256], ['--skin-side', 'ot', 'ol', 704], ['--vellum-tone', 'ob', 'or', 1152]])
      expect(box).toContain(`var(${tile}) calc(1024px - var(--paper-${x}, 0px) + var(--in-x, 0px)) calc(1024px - var(--paper-${y}, 0px) + var(--in-y, 0px)) / ${size}px ${size}px`);
    expect(box).toMatch(/var\(--skin\);/);
    expect(g, 'the layer begins past the box\'s corner by its two bands').toContain('--in-x: var(--wash-box-dl);\n    --in-y: calc(var(--wash-box-dt) + 20px);');
    expect(g, 'on the right side the layer begins at the box').toContain('.page-wash[data-paper] .lk-dr-frame--right .lk-dr::before { --in-x: 0px; }');
    expect(g, 'and the side toward the sheet at the box\'s far side').toContain('--in-x: calc(0px - var(--lk-bm-w, var(--lk-bm-box)));\n    --in-y: -2rem;');
    expect(page, 'the page\'s layer its own, so a scroll does not repaint the grain').toMatch(/will-change: transform;/);
    expect(box, 'the box not a layer of its own (a seam at its side)').not.toMatch(/will-change/); // anchored: the same rule is found to hold the skin's tiles above
    expect(g).not.toMatch(/\.lk-dr(::before)? \{[^}]*will-change/); // anchored: the same block is found to hold the layer's rules above
    expect(g, 'the box\'s own ground stays painted').not.toMatch(/\.lk-dr \{[^}]*transparent/); // anchored: the same block is found to hold the layer's rules above
    expect(g, 'the foot band by the border image\'s bottom edge, no fill over the grain').toMatch(/border-image: linear-gradient\(var\(--sem-page-bg\), var\(--sem-page-bg\)\) 0 0 1 0 \/ 0 0 var\(--wash-box-db\) 0 \/ 0 0 var\(--wash-box-db\) 0;/);
    expect(g).not.toMatch(/filter\s*:/); // anchored: the same block is found to hold the layer's rules above
    const oc = readFileSync(join(OUT_DIR, '..', '..', 'components', 'OutputContainer.jsx'), 'utf8');
    expect(oc.match(/background: 'var\(--dossier-ground-paint, var\(--sem-page-bg\)\)'/g), 'the card\'s and the tab area\'s grounds').toHaveLength(2);
    expect(oc).not.toMatch(/background: 'var\(--sem-page-bg\)'/); // anchored: the same source is found to hold both painted grounds on the line above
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
    expect(row, 'the hairline\'s width kept').not.toMatch(/border-bottom(-width)?:\s*0/); // anchored: the same rule is found to clear its ground and line colour above
    const ds = Number(/--jump-ds: (\d+)px;/.exec(row)?.[1]), dt = Number(/--jump-dt: (\d+)px;/.exec(row)?.[1]);
    const db = Number(/--jump-db: (\d+)px;/.exec(row)?.[1]);
    expect([ds > 0 && ds < 16, dt >= 12 && dt / 2 < 8, db >= 12], 'the side bands narrower than the row\'s least padding (1rem); the top deep enough to tear, half of it past the row; the foot deep enough to tear').toEqual([true, true, true]);
    // the layer's rules, read together (its grain in a rule of its own, by the skin's law: no gradient beside its tiles)
    const layer = [...j.matchAll(/\n\.page-wash\[data-sheet="dossier"\]\[data-paper\] \.lk-sl-jump::before \{([^}]*)\}/g)].map((m) => m[1]).join('');
    expect(layer).toMatch(/position: absolute;/);
    expect(layer).toMatch(/z-index: -1;/);
    expect(layer).toMatch(/top: calc\(0px - var\(--jump-dt\) \/ 2\);/);
    expect(layer).toMatch(/bottom: calc\(0px - var\(--jump-db\)\);/);
    expect(layer).toMatch(/var\(--skin-side\) calc\(2048px - var\(--paper-ot, 0px\)\) calc\(2048px - var\(--paper-ol, 0px\)\)/);
    expect(layer).toMatch(/var\(--vellum-tooth\)[\s\S]*var\(--vellum-tone\)/);
    expect(layer).toMatch(/var\(--sem-page-bg\);/);
    expect(layer).toMatch(/mask-image: linear-gradient\(var\(--sem-page-bg\), var\(--sem-page-bg\)\), var\(--paper-strip-l\), var\(--paper-strip-r\), var\(--paper-strip-t\), var\(--paper-strip-b\);/);
    expect(layer).toMatch(/mask-size: 100% 100%, var\(--jump-ds\) 128px, var\(--jump-ds\) 128px, 128px var\(--jump-dt\), 128px var\(--jump-db\);/);
    expect(layer).toMatch(/calc\(2048px - var\(--paper-ol\)\)/);
    expect(layer).toMatch(/mask-composite: subtract, add, add, add, add;/);
    expect(j).not.toMatch(/filter\s*:/); // anchored: the same block is found to hold the row's layer above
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
    expect(back).toMatch(/var\(--skin-side\) calc\(2048px - var\(--paper-ot, 0px\) - var\(--jump-ds\)\) calc\(2048px - var\(--paper-ol, 0px\) - var\(--jump-dt\) \/ 2\)/);
    expect(back).toMatch(/var\(--vellum-tone\) calc\(2048px - var\(--paper-ob, 0px\) - var\(--jump-ds\)\) calc\(2048px - var\(--paper-or, 0px\) - var\(--jump-dt\) \/ 2\)/);
    expect(back).toMatch(/var\(--sem-page-bg\);/);
    expect(back).not.toMatch(/mask|gradient\(|filter/); // anchored: the same rule is found to hold its place and tiles above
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
    expect(row).not.toMatch(/border-bottom-color: transparent/); // anchored: the same rule is found to draw the hairline again on the line above
    expect(row, 'the band past the row\'s foot is none').toMatch(/--jump-db: 0px;/);
    expect(phone).not.toMatch(/border-bottom(-width)?:\s*0|background-color|filter\s*:/); // anchored: the same block is found to hold the row's rule above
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
    expect(back, 'the tiles in step with the layer\'s: shifted by the same depth').toMatch(/var\(--skin-side\) calc\(2048px - var\(--paper-ot, 0px\) - var\(--jump-ds\)\) calc\(2048px - var\(--paper-ol, 0px\) - var\(--jump-dt\) \/ 2 \+ var\(--jump-st\)\)/);
    expect(back).toMatch(/var\(--vellum-tone\) calc\(2048px - var\(--paper-ob, 0px\) - var\(--jump-ds\)\) calc\(2048px - var\(--paper-or, 0px\) - var\(--jump-dt\) \/ 2 \+ var\(--jump-st\)\)/);
    expect(back).toMatch(/var\(--sem-page-bg\);/);
    expect(back, 'no gradient, no mask, no filter in a rule of the skin').not.toMatch(/mask|gradient\(|filter/); // anchored: the same rule is found to hold its place and tiles above
    // at rest nothing moves: the (3d) backing's own rule above is the one at rest, and nothing but the query changes the row's pseudo-elements
    expect(blk.replace(q, '')).toContain('.lk-sl-jump');
    expect(blk.replace(q, '')).not.toMatch(/::before|::after/); // anchored: the same text is found to hold the row's rule on the line above
    // not in another lane's file
    const own = readFileSync(join(OUT_DIR, '..', '..', 'components', 'organic', 'sectionList.css'), 'utf8');
    expect(own).toMatch(/\.lk-sl-jump/);
    expect(own).not.toMatch(/scroll-state|--jump-st/); // anchored: the same sheet is found to hold the row's rule on the line above
  });
});
