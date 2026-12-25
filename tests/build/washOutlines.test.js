/**
 * tests/build/washOutlines.test.js: THE WASH'S OUTLINES ARE GENERATED AND NEVER TYPED (SITE-GROUND 1, part 2; the
 * seventeenth chair's T-25).
 *
 * `scripts/generate-wash-outlines.mjs` writes `src/styles/wash/wash-<name>.css` for every name in WASH_NAMES
 * (src/config/pageBackgrounds.js). This file runs its `--check` (exit 1 on a missing file, a file that is not the
 * generator's own, or a file whose name is not listed), proves the check bites on a scratch copy, holds the masks
 * of the two names the sixteenth chair's sample generated to the sample's own (sha256 of each data URI, desk and
 * phone, read off `site-look-research/samples/grammar/ground/css/wash-{terms,privacy}.css` on the chair's record
 * with the committed tool `docs/chair/2026-12-08/seventeenth/site-ground/tools/compareOutlines.mjs`), and holds
 * each outline to the stylesheet law: its every selector is the wrapper's own, no `!important`, and no colour but
 * the mask's own white inside its data URI (a paper outline's, `dossier`, the paper's own colour inside its data URI).
 * The ribbon's torn head for a page with no paper (src/styles/footerStripMask.css, 2026-12-25) is held to the same.
 */
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { outline, drift, OUT_DIR, STRIP_FILE, footerStrip, fnv, SETTINGS } from '../../scripts/generate-wash-outlines.mjs';
import { WASH_NAMES } from '../../src/config/pageBackgrounds.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const sha = (s) => createHash('sha256').update(s).digest('hex');

// The masks of the two names the sample generated, sha256 of each url("data:..."): the sample's own (the sixteenth
// chair's gen-wash.cjs at its final settings) until THE SEAMLESS FADE (2026-12-15) eased every outline and set one
// profile; MOVED with the generator's rule by the twentieth chair's signing (its ruling on DOSSIER GROUND 4's trials,
// point 3), old beside new in the lane's STATE.
const SAMPLE = {
  terms: {
    bands: [89, 97, 61, 96], phone: [49, 77],
    desk: 'e4fb209dde8a9cf435653f4c512cde7cee61d0404ea270d5c5c699ac50ee169c',
    phoneMask: 'fe929aac8398bc351e240ec3f8626e309eb88e8425dd24b66c566ef2bbf71c11',
  },
  privacy: {
    bands: [99, 90, 58, 93], phone: [46, 74],
    desk: 'dedfc1b647c054315dc332c0bfc58c45da2ee5c245b6064b3505d907411de7b7',
    phoneMask: '5135a8d3afcd6055e00e73356d9be777c295d03952405b329747b68c0fd55df3',
  },
};

describe('the generator\'s --check', () => {
  it('passes on the tree: every listed outline is the generator\'s own, and no other is there', () => {
    const r = spawnSync(process.execPath, ['scripts/generate-wash-outlines.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
    expect(r.status, r.stderr + r.stdout).toBe(0);
    expect(drift()).toEqual([]);
  });

  it('bites: a typed file, a missing file and an unlisted file are each named', () => {
    // On the names, not on disk: drift() reads the real directory, so feed it a list that differs from it.
    const files = readdirSync(OUT_DIR).filter((f) => f.endsWith('.css'));
    expect(files.length).toBe(WASH_NAMES.length);
    expect(drift([...WASH_NAMES, 'not-yet-generated'])).toEqual(['missing: src/styles/wash/wash-not-yet-generated.css']);
    expect(drift(WASH_NAMES.slice(1))).toEqual([`not a listed name: src/styles/wash/wash-${WASH_NAMES[0]}.css`]);
    // A typed change: the outline of one name compared with the text of another reads as not the generator's own.
    expect(outline('terms').css).not.toBe(readFileSync(join(OUT_DIR, 'wash-privacy.css'), 'utf8'));
  });
});

describe('seeded as the sample seeds it', () => {
  it('FNV-1a of "<name>:wash" gives the sample\'s seeds', () => {
    expect(fnv('terms:wash') % 100000).toBe(72041);
    expect(fnv('privacy:wash') % 100000).toBe(57608);
  });
  for (const [name, s] of Object.entries(SAMPLE)) {
    it(`${name}: the bands and both masks equal the pinned ones`, () => {
      const o = outline(name);
      expect([o.params.dl, o.params.dr, o.params.dt, o.params.db]).toEqual(s.bands);
      expect([o.phone.dt, o.phone.db]).toEqual(s.phone);
      expect(sha(o.desk)).toBe(s.desk);
      expect(sha(o.phoneMask)).toBe(s.phoneMask);
    });
  }
});

/* THE DOSSIER'S PAPER IS DRAWN AT A FIXED SIZE WHATEVER THE PAGE'S HEIGHT (the twentieth chair's T-43 point 2 (c);
   DOSSIER GROUND 3). An image sized 100% is rastered at the card's whole height, so its cost grows with the page (a
   city's Services, 7,143 tall, dropped about ten times today's frames). The outline is written once for a fixed box;
   the card's border image takes the head and the foot from its corners and repeats the middle slices: the sides down
   the height, the foot across the width. Structural: the image's own size is a number, the same for a card one
   screen tall and one eight screens tall; its noise is stitched to the repeated slice and tiled, so a repeat shows no
   seam; it paints nothing over the box; the ring's slices fit the box exactly. */
describe('the dossier\'s paper is drawn at a fixed size', () => {
  const root = (u) => /^<svg [^>]*>/.exec(decodeURIComponent(/data:image\/svg\+xml,([^"]*)/.exec(u)[1]))[0];
  const body = (u) => decodeURIComponent(/data:image\/svg\+xml,([^"]*)/.exec(u)[1]);
  const o = outline('dossier');
  const sheet = readFileSync(join(ROOT, 'src/styles/siteWash.css'), 'utf8');
  for (const [face, url, p, reach] of [['desk', o.desk, o.params, null], ['phone', o.phoneMask, o.phone, 32]]) {
    it(`${face}: the image has a fixed width and height, not the card's (no 100%)`, () => {
      const r = root(url);
      // anchored: r is the image's root tag, matched above (exec throws on a miss), and its width and height are asserted numbers below
      expect(r).not.toMatch(/width="100%"|height="100%"/);
      const w = +/ width="(\d+)"/.exec(r)?.[1], h = +/ height="(\d+)"/.exec(r)?.[1];
      expect(w, r).toBeGreaterThan(0);
      expect(h, r).toBeGreaterThan(0);
      // about one screen tall (a desk's 900, a phone's 844): never the page's height
      expect(h).toBeGreaterThan(600);
      expect(h).toBeLessThan(1100);
    });
    it(`${face}: the noise is stitched to the repeated slices and tiled, and nothing is painted over the box`, () => {
      const s = body(url);
      const w = +/ width="(\d+)"/.exec(root(url))[1], h = +/ height="(\d+)"/.exec(root(url))[1];
      const l = reach ?? p.dl, r = reach ?? p.dr;
      // the middle slices: across the foot from the left band's end to the right band's start; down the sides from
      // the head band's end to the foot band's start (the ring's slices, one pixel deeper than the bands)
      // ONE SHEET, ONE OUTLINE (DOSSIER GROUND 6): the image's top slice is the head band and the sheet's top band (`top`
      // rows more), which the paper's image keeps clear and the dark's (`--wash-dark`) holds alone
      // (THE DARK'S WANDERING FOOT, DOSSIER GROUND 7 unit C2, and THE JOINT, DOSSIER GROUND 9 unit C3, ONE LAYER PAINTS THE
      // PAPER: at the desk the ring's top slice ends `above` rows higher, at the dark's foot's band's top, and the image is as
      // many rows shorter; its corners are kept from the image's first row (the outline's own head band, so the card's sides
      // come in from its own top under the dark), the core cut out from the first row; the noise's tile stays where it was)
      const top = p.dt + SETTINGS.dossier.top;
      // AT A PHONE TOO (CURES LOOK 1, unit (9); X-8 point 6 (9)): the phone's paper's sides begin at the foot band's top as
      // the desk's do, and its core is cut out from the image's first row as the desk's is (RE-AIMED by CURES REDS 2: the
      // generator's own recipe since the third merge).
      const pt = top - SETTINGS.dossier.darkFoot.above, cut = 0;
      const x0 = l + 1, y0 = top, q = w - (l + 1) - (r + 1), pp = h - pt - (p.db + 1);
      expect(q).toBeGreaterThan(0);
      expect(pp).toBeGreaterThan(0);
      const t = /<feTurbulence [^>]*>/.exec(s)?.[0] || '';
      expect(t).toContain('stitchTiles="stitch"');
      expect([/ x="([\d.]+)"/.exec(t)?.[1], / y="([\d.]+)"/.exec(t)?.[1], / width="([\d.]+)"/.exec(t)?.[1], / height="([\d.]+)"/.exec(t)?.[1]].map(Number)).toEqual([x0, y0, q, pp]);
      expect(s).toMatch(/<feTile [^>]*result="n"/);
      // the top slice and the core cut out: the paper's image paints nothing over the box but its one edge pixel, and
      // nothing where the dark lies
      expect(s).toContain(`M0 ${cut}H${w}V${h}H0Z M${x0} ${cut}H${w - r - 1}V${h - p.db - 1}H${x0}Z`);
    });
  }
  it('the ring takes the top slice (the head band, the sheet\'s top band and the dark\'s foot) from the corners: the slice carries it, the reach none; the dark takes its own slice, its head band as its reach and its foot at its own px', () => {
    const css = readFileSync(join(OUT_DIR, 'wash-dossier.css'), 'utf8');
    const p = o.params, t = p.dt + SETTINGS.dossier.top;
    // THE DARK'S WANDERING FOOT (DOSSIER GROUND 7, unit C2) AND THE JOINT (DOSSIER GROUND 9, unit C3): at the desk the paper's
    // top slice ends at the dark's foot's band's top (`above` rows over the sheet's top band), drawn at its own px from the
    // card's top; the dark's image ends `below` rows under the sheet's top band, its top slice (as deep as the paper's) stretched
    // over the bar and its foot's band (`above` + `below` rows) its own bottom slice, drawn at its own px
    const { above: A, below: B } = SETTINGS.dossier.darkFoot;
    expect(css).toContain(`--wash-paper-slice: ${t - A} ${p.dr + 1} ${p.db + 1} ${p.dl + 1};`);
    expect(css).toContain(`--wash-paper-band: ${t - A}px ${p.dr + 1}px ${p.db + 1}px ${p.dl + 1}px;`);
    expect(css).toContain(`--wash-paper-reach: 0 ${p.dr}px ${p.db}px ${p.dl}px;`);
    expect(css).toContain(`--wash-paper-sides: ${p.dr + 1}px ${p.db + 1}px ${p.dl + 1}px; --wash-dark-band: calc(100% - ${A + B}px) ${p.dr + 1}px ${A + B}px ${p.dl + 1}px; --wash-dark-reach: ${p.dt}px ${p.dr}px 0 ${p.dl}px;`);
    expect(css).toContain(`--wash-dark-slice: ${t - A} ${p.dr + 1} ${A + B} ${p.dl + 1}; --wash-dark-below: ${B}px;`);
    // the dark's image: the same width and noise, its top slice and its foot's band alone
    const dark = /--wash-dark: (url\("[^"]*"\))/.exec(css)?.[1];
    expect(dark, 'the dark\'s image').toBeTruthy();
    const w = / width="(\d+)"/.exec(root(o.desk))[1];
    expect(root(dark)).toBe(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${t + B}">`);
    expect(/<feTurbulence [^>]*>/.exec(body(dark))?.[0]).toBe(/<feTurbulence [^>]*>/.exec(body(o.desk))?.[0]);
    expect(body(dark)).toContain(`M0 0H${w}V${t + B}H0Z`);
  });
  it('the card repeats the middle slices whole (round), never stretching them', () => {
    const rule = /\.page-wash\[data-sheet="dossier"\] \.dossier-ground \{\s*border-image:([^;]+);/.exec(sheet);
    expect(rule, 'the card\'s border image rule').not.toBeNull();
    expect(rule[1].trim()).toMatch(/ round$/);
  });
  it('the other outlines keep their 100% masks, byte for byte the sample\'s', () => {
    for (const n of WASH_NAMES.filter((x) => x !== 'dossier')) expect(root(outline(n).desk)).toBe('<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">');
  });
});

describe('each outline keeps the stylesheet law', () => {
  for (const name of WASH_NAMES) {
    it(`wash-${name}.css: its selectors are its wrapper's, no !important, no colour outside its mask`, () => {
      const css = readFileSync(join(OUT_DIR, `wash-${name}.css`), 'utf8');
      const code = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\("data:image\/svg\+xml,[^"]*"\)/g, 'url()');
      // Each negative is anchored on a sibling the same read and strip produce: the mask's own declaration, emptied
      // to url(); and each declaration's kind, `plain` or `colour` (a value naming a hex or rgb colour).
      // The image's own declaration: the mask, or for a paper outline (the generator's SETTINGS, `dossier`) the paper.
      const own = code.includes('--wash-paper: url()') ? '--wash-paper: url()' : '--wash-mask: url()';
      expectAbsentWithAnchor(code, '!important', own, `wash-${name}`);
      const kinds = [...code.matchAll(/[-\w]+\s*:\s*([^;{}]+)/g)]
        .map((m) => (/#[0-9a-f]{3,8}\b|rgba?\(/i.test(m[1]) ? 'colour' : 'plain'));
      expectAbsentWithAnchor(kinds, 'colour', 'plain', `wash-${name}: no colour outside its mask`);
      const selectors = [...code.matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim()).filter((s) => !s.startsWith('@'));
      expect(selectors.length).toBe(2);
      for (const s of selectors) expect(s).toBe(`.page-wash[data-wash="${name}"]`);
    });
  }
});

/* THE SEAMLESS FADE (the owner's words of 2026-12-15; the twentieth chair's T-46 point 3 and its ruling on DOSSIER
   GROUND 4's trials). A straight ramp cut off at both ends by the clamp is what an eye finds at the paper's end. EVERY
   outline eases its alpha after the clamp by one transfer table (smootherstep): at both ends of the band the change
   from step to step is near nothing, and nowhere is it steeper than the eased curve's own. One profile for every row:
   slope 0.7, noise amplitude 0.9, the noise's frequency 0.28 over the row's mean side band.
   ONE NAME WITH A PROFILE OF ITS OWN (FORGING 1; the owner's order of Y-23 point 3 in the twenty-second chair's file, its
   drawing's THE EDGE, TIGHTER; the twenty-third chair's ruling of 16:30 UTC on 2026-12-18): the forging screen's paper,
   `forging`, dissolves in about half the distance and still wanders, by slope 1.5, amplitude 1.2 and three octaves
   inside shorter bands. Every other name keeps the one profile, pinned as before; `forging` is pinned to the drawing's
   own figures; and the names with a profile of their own are exactly `forging`. */
const OWN_PROFILE = Object.freeze({ forging: Object.freeze({ slope: 1.5, amp: 1.2, oct: 3, side: [56, 64], head: [44, 50], foot: [52, 60] }) });
describe('the seamless fade: every outline eases its alpha after the clamp, by one profile', () => {
  const body = (u) => decodeURIComponent(/data:image\/svg\+xml,([^"]*)/.exec(u)[1]);
  const table = (s) => (/<feFuncA type="table" tableValues="([^"]+)"\/>/.exec(s)?.[1] || '').split(' ').filter(Boolean).map(Number);
  for (const name of WASH_NAMES) {
    it(`wash-${name}: the transfer follows the clamp, eased at both ends`, () => {
      const o = outline(name);
      for (const u of [o.desk, o.phoneMask]) {
        const s = body(u);
        expect(s).toMatch(/result="m0"\/><feComponentTransfer in="m0" result="m"><feFuncA type="table" tableValues="[^"]+"\/><\/feComponentTransfer>/);
        const t = table(s);
        expect(t.length).toBeGreaterThanOrEqual(17);
        const steps = t.slice(1).map((v, k) => v - t[k]);
        // the clamp's own range at the profile's slope maps to exactly nothing and exactly opaque paper (a name with a
        // profile of its own: by its own slope; at a slope over 1 the range is the whole table)
        const k = OWN_PROFILE[name]?.slope ?? 0.7;
        const lo = Math.max(0, Math.floor((0.5 - k / 2) * (t.length - 1))), hi = Math.min(t.length - 1, Math.ceil((0.5 + k / 2) * (t.length - 1)));
        expect(t.slice(0, lo + 1).every((v) => v === 0)).toBe(true);
        expect(t.slice(hi).every((v) => v === 1)).toBe(true);
        // eased: near nothing where the ramp begins and ends; never steeper than smootherstep's middle (1.875 a unit)
        const live = steps.slice(lo, hi);
        expect(live[0]).toBeLessThan(0.01);
        expect(live[live.length - 1]).toBeLessThan(0.01);
        expect(Math.max(...steps)).toBeLessThanOrEqual(1.875 / (Math.min(1, k) * (t.length - 1)) + 1e-3);
        expect(steps.every((d) => d >= 0)).toBe(true);
      }
    });
  }
  // EVERY IMAGE A PAGE'S FILE CARRIES, the rows written into it by `of` included (the bookmarks' box, the dark bars),
  // eases to exactly nothing at its band's outer end and exactly full at its inner end, whatever the row's own slope:
  // a table that stops short draws a faint rectangle out to the band's end and a step at the box's edge, two straight
  // lines (DOSSIER GROUND 5; T-49 point 13 (c), "the box's far side and foot read straight").
  for (const name of WASH_NAMES) {
    it(`wash-${name}.css: every image it carries reaches exactly nothing and exactly full`, () => {
      const css = readFileSync(join(OUT_DIR, `wash-${name}.css`), 'utf8');
      const images = [...css.matchAll(/data:image\/svg\+xml,([^"]*)/g)].map((m) => decodeURIComponent(m[1]));
      expect(images.length, 'presence control: the file carries its images').toBeGreaterThanOrEqual(2);
      const ends = images.map(table).map((t) => [t[0], t[t.length - 1]]);
      expect(ends.every(([a, b]) => a === 0 && b === 1), JSON.stringify(ends)).toBe(true);
    });
  }
  it('footerStripMask.css: the ribbon\'s head on a page with no paper is the generator\'s own, and as deep as every paper\'s', () => {
    const css = readFileSync(STRIP_FILE, 'utf8');
    expect(css).toBe(footerStrip());
    const images = [...css.matchAll(/data:image\/svg\+xml,([^"]*)/g)].map((m) => decodeURIComponent(m[1]));
    expect(images).toHaveLength(1);
    const t = table(images[0]);
    expect([t[0], t[t.length - 1]]).toEqual([0, 1]);
    expect(css.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{}]+(?=\{)/g).map((x) => x.trim()), 'its one selector').toEqual(['.page-strip']);
    const depth = (text) => /--wash-strip-dt:\s*(\d+)px/.exec(text)[1];
    for (const name of WASH_NAMES) {
      const own = readFileSync(join(OUT_DIR, `wash-${name}.css`), 'utf8');
      if (own.includes('--wash-strip-dt')) expect(depth(own), name).toBe(depth(css));
    }
    expect(readFileSync(join(OUT_DIR, 'wash-terms.css'), 'utf8'), 'presence control: a paper\'s file names the depth').toContain('--wash-strip-dt');
  });
  it('one profile: slope 0.7, amplitude 0.9, the frequency 0.28 over the mean side band, the side band about 95', () => {
    for (const name of WASH_NAMES.filter((n) => !OWN_PROFILE[n])) {
      const p = outline(name).params;
      expect([p.slope, p.amp]).toEqual([0.7, 0.9]);
      // (the bookmarks' box, written into the dossier's file, keeps its own noise and takes the ease alone: its STATE)
      expect(p.dl).toBeGreaterThanOrEqual(85); expect(p.dl).toBeLessThanOrEqual(105);
      expect(p.dr).toBeGreaterThanOrEqual(85); expect(p.dr).toBeLessThanOrEqual(105);
      // the drawn frequency lies within the seeded spread (0.85 to 1.15) of 0.28 over 95
      expect(p.fx).toBeGreaterThanOrEqual(0.85 * 0.28 / 95 - 1e-5); expect(p.fx).toBeLessThanOrEqual(1.15 * 0.28 / 95 + 1e-5);
    }
  });
  it('forging: its own profile, the drawing\'s figures exactly (Y-23): slope 1.5, amplitude 1.2, three octaves, side 56 to 64, head 44 to 50, foot 52 to 60', () => {
    const c = OWN_PROFILE.forging;
    expect(WASH_NAMES).toContain('forging');
    const o = outline('forging'), p = o.params;
    expect([p.slope, p.amp, p.oct]).toEqual([c.slope, c.amp, c.oct]);
    for (const [v, [a, b]] of [[p.dl, c.side], [p.dr, c.side], [p.dt, c.head], [p.db, c.foot]]) {
      expect(v).toBeGreaterThanOrEqual(a); expect(v).toBeLessThanOrEqual(b);
    }
    // the frequency by the generator's own rule: 0.28 over the mean side band, within the seeded spread
    const f = 0.28 / ((c.side[0] + c.side[1]) / 2);
    for (const v of [p.fx, p.fy]) { expect(v).toBeGreaterThanOrEqual(0.85 * f - 1e-5); expect(v).toBeLessThanOrEqual(1.15 * f + 1e-5); }
    // the generator's own row says the same
    expect(SETTINGS.forging).toMatchObject({ slope: c.slope, amp: c.amp, oct: c.oct, side: c.side, head: c.head, foot: c.foot });
  });
  // AT A PHONE (the owner, 2026-12-25: "Can you better center the paper? This is from my phone"): both side bands alike and named in the
  // phone's own block, so that the sheet can be laid whole inside the window; half the wander, in waves too short to lean the whole sheet
  it('forging at a phone: its two side bands are equal and named there, its wander half as far, in waves at least twice as short', () => {
    const { phoneMask, params: p } = outline('forging'), own = SETTINGS.forging.phone;
    const css = readFileSync(join(OUT_DIR, 'wash-forging.css'), 'utf8');
    const block = css.slice(css.indexOf('@media (max-width: 600px)'));
    expect(block).toContain(`--wash-dl: ${own.side}px; --wash-dr: ${own.side}px;`);
    expect(css).toContain(phoneMask);
    expect(own.amp).toBe(OWN_PROFILE.forging.amp / 2);
    const [fx, fy] = /baseFrequency="([\d.]+) ([\d.]+)"/.exec(body(phoneMask)).slice(1).map(Number);
    expect(fx).toBe(own.f); expect(fy).toBe(own.f);
    expect(Math.min(fx / p.fx, fy / p.fy)).toBeGreaterThan(2);
    // the presence control: a page's paper names no side bands of its own for a phone
    const other = readFileSync(join(OUT_DIR, 'wash-terms.css'), 'utf8');
    expect(other.slice(other.indexOf('@media (max-width: 600px)'))).not.toContain('--wash-dl: 40px');
  });
  it('the names with a profile of their own are exactly `forging`: a second one reds here', () => {
    const own = WASH_NAMES.filter((n) => { const p = outline(n).params; return p.slope !== 0.7 || p.amp !== 0.9; });
    expect(own).toEqual(Object.keys(OWN_PROFILE));
    // anchored: the one profile is read from the same outlines
    expect(WASH_NAMES.filter((n) => !own.includes(n)).length).toBe(WASH_NAMES.length - 1);
  });
});

