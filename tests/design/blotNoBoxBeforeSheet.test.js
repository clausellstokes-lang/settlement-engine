/**
 * tests/design/blotNoBoxBeforeSheet.test.js: NO BUTTON SHOWS ITS BOX BEFORE THE LATE SHEET (BLOT EACH 1, (B3); the owner's
 * words of 2026-12-19: "not to show those borders"; the twenty-third chair's word of 05:48 UTC: "a box drawn until the late
 * sheet arrives is a box shown").
 *
 * A blot draws its line and its fill through `--blot-line` and `--blot-fill`, which the late sheet (src/styles/blot.css)
 * empties. Until it arrives the fallback is what shows. This file walks every place in src/ that draws a blot's line or fill
 * by hand, by name, and holds each fallback to `transparent`, with the words through `--blot-on` (the body's ink until the
 * sheet turns on the ink's own words). Two places are named and kept: the forging screen's step, which is no button (its
 * words turn colour at the brush's line, so a transparent fill would leave paper-coloured words on the paper), and the launch
 * skin's line, a purchase control hidden until launch and drawn as it is today.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(join(ROOT, 'src')).filter((p) => /\.(jsx?|css)$/.test(p) && !p.includes(`${join('src', 'styles', 'blot')}`));

/** The eleven places of the census (B0 (ii) (7)) and the shared ones, each with the words through --blot-on. */
const PLACES = [
  'src/components/HomeHero.jsx', 'src/components/generate/crChip.js', 'src/components/StaleNarrativeModal.jsx',
  'src/components/primitives/LockedDestination.jsx', 'src/components/primitives/ActionRail.jsx',
  'src/components/primitives/EditableText.jsx', 'src/components/primitives/CategorySelect.jsx',
  'src/components/primitives/AiOverlayViolations.jsx', 'src/components/gallery/GalleryReactionChips.jsx',
  'src/styles/createForms.css', 'src/components/primitives/Button.jsx', 'src/styles/siteGrammar.css',
];
const KEPT = {
  'src/components/generate/pipelineReveal.css': 'the forging screen\'s step, no button',
  // the launch skin: a purchase control, hidden until launch and drawn as it is today (the start file: not this lane's)
  'src/components/primitives/Button.jsx': '${launchSkin.border}',
};

describe('before the late sheet, no blot draws a line or a fill', () => {
  it('every fallback of --blot-line and --blot-fill in src/ is transparent, but the two named places', () => {
    const boxed = [];
    for (const p of files) {
      const rel = relative(ROOT, p).split('\\').join('/');
      const code = readFileSync(p, 'utf8');
      for (const m of code.matchAll(/var\(--blot-(line|fill),\s*([^)]*\)?)\)/g)) {
        if (m[2].trim() !== 'transparent' && !(KEPT[rel] && (rel.endsWith('.css') || m[2].includes(KEPT[rel])))) boxed.push(`${rel}: ${m[0]}`);
      }
    }
    expect(boxed).toEqual([]);
  });

  for (const rel of PLACES) {
    it(`${rel}: draws its blot through the fallbacks, transparent, with its words through --blot-on`, () => {
      const code = readFileSync(join(ROOT, rel), 'utf8');
      expect(code, 'presence control: the place draws a blot\'s fill or line').toMatch(/var\(--blot-(line|fill), transparent\)/);
      expect(code).toContain('var(--blot-on, var(--oc-ink-body))');
      expect(code).toContain('--blot-words');
    });
  }

  it('the one kept place still draws its brushed fill (named, not a button)', () => {
    expect(readFileSync(join(ROOT, 'src/components/generate/pipelineReveal.css'), 'utf8')).toContain('var(--blot-fill, var(--oc-btn-blotchosen))');
  });
});
