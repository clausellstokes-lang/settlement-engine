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
