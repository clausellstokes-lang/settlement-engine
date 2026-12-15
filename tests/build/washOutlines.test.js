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
 */
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { outline, drift, OUT_DIR, fnv } from '../../scripts/generate-wash-outlines.mjs';
import { WASH_NAMES } from '../../src/config/pageBackgrounds.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const sha = (s) => createHash('sha256').update(s).digest('hex');

// The sample's masks (the sixteenth chair's gen-wash.cjs at its final settings), sha256 of each url("data:...").
const SAMPLE = {
  terms: {
    bands: [187, 204, 121, 191], phone: [96, 153],
    desk: '59be4e40b355d123717b2c911377ec5bc2a7ca1f7360a3d39366f3d743ef7251',
    phoneMask: 'b6e0736476d2503159cfd75037264f456365c4a2bee8cdde1529aeccbc09f1dd',
  },
  privacy: {
    bands: [209, 190, 113, 186], phone: [90, 149],
    desk: '7fc8edbbc86b86b13bdf1c316d3ee7e85eea291e5c2853dc378d3bed2f7f36ff',
    phoneMask: '8794c5f028eb902790e6b2510eb18e2c29cf639f1f2789c4ca30dad67487e6b9',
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
    it(`${name}: the bands and both masks equal the sample's`, () => {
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
      const x0 = l + 1, y0 = p.dt, q = w - (l + 1) - (r + 1), pp = h - p.dt - (p.db + 1);
      expect(q).toBeGreaterThan(0);
      expect(pp).toBeGreaterThan(0);
      const t = /<feTurbulence [^>]*>/.exec(s)?.[0] || '';
      expect(t).toContain('stitchTiles="stitch"');
      expect([/ x="([\d.]+)"/.exec(t)?.[1], / y="([\d.]+)"/.exec(t)?.[1], / width="([\d.]+)"/.exec(t)?.[1], / height="([\d.]+)"/.exec(t)?.[1]].map(Number)).toEqual([x0, y0, q, pp]);
      expect(s).toMatch(/<feTile [^>]*result="n"/);
      // the core cut out: the image paints nothing over the box but its one edge pixel
      expect(s).toContain(`M${x0} 0H${w - r - 1}V${h - p.db - 1}H${x0}Z`);
    });
  }
  it('the ring takes the head band from the corners: the slice and the widths carry the head band, the reach none', () => {
    const css = readFileSync(join(OUT_DIR, 'wash-dossier.css'), 'utf8');
    const p = o.params;
    expect(css).toContain(`--wash-paper-slice: ${p.dt} ${p.dr + 1} ${p.db + 1} ${p.dl + 1};`);
    expect(css).toContain(`--wash-paper-band: ${p.dt}px ${p.dr + 1}px ${p.db + 1}px ${p.dl + 1}px;`);
    expect(css).toContain(`--wash-paper-reach: 0 ${p.dr}px ${p.db}px ${p.dl}px;`);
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
