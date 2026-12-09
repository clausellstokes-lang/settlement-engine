/**
 * tests/build/washBalance.test.js: THE PAPER STANDS IN THE MIDDLE (GROUND SHAPES 1; the owner, 2026-12-09: "make sure
 * that the paper and text where ever appropriate and possible is centered in the middle of the graphic height and
 * length wise").
 *
 * For every outline, the figures are read from the generator's own output (its desk mask), and the visible shape of
 * the paper is computed from them (tests/helpers/washBalance.js, which reads within 0.7 px of Chromium's render). At
 * the paper height each page that stays a page had at 1440 by 900 (measured, GROUND SHAPES 1 unit 1), and at every
 * height two lines (48 px) either way, at both header heights (41 px at 1440, 33 at 1024), the shape's centre must
 * stand within 2.5 px of the window's centre line: the guarantee's 3 px less the model's own error. A page that grows
 * or shrinks by a line stays in. An outline used by a listed view is read at that view's sheet width.
 * The sign-in family's /signin, /register and /reset-password are leaving (the pop-up takes them): not held here.
 */
import { describe, it, expect } from 'vitest';
import { outline } from '../../scripts/generate-wash-outlines.mjs';
import { VIEW_GROUNDS } from '../../src/config/pageBackgrounds.js';
import { figuresOf, rowEdges, shapeOffset } from '../helpers/washBalance.js';

const CORE = { reading: 666, working: 1040, form: 572 };
// outline -> its sheet and each staying page's paper height (px) at 1440 by 900, measured on the base
const PAGES = {
  terms: { sheet: 'reading', pages: { '/terms and /refunds': 3937 } },
  privacy: { sheet: 'reading', pages: { '/privacy': 4096 } },
  'first-hundred': { sheet: 'reading', pages: { '/first-hundred': 1020 } },
  about: { sheet: 'reading', pages: { '/about/what-this-is': 5784 } },
  roadmap: { sheet: 'reading', pages: { '/roadmap': 1925 } },
  guide: { sheet: 'reading', pages: { '/about/guide': 11025 } },
  signin: { sheet: 'reading', pages: { '/set-new-password': 718, '/verify-email and /confirm-email': 584 } },
};
const LIMIT = 2.5;
const SPAN = 48;

/** The worst offset of an outline over its pages, +-2 lines, both header heights: [page, height, hdr, offset]. */
export function worst(name, entry = PAGES[name]) {
  const p = figuresOf(outline(name).desk);
  const core = CORE[entry.sheet];
  const hs = Object.values(entry.pages);
  const mid = rowEdges(p, core, Math.max(...hs) + SPAN + 8);
  let w = null;
  for (const [page, h] of Object.entries(entry.pages)) {
    for (let d = -SPAN; d <= SPAN; d += 8) {
      for (const hdr of [41, 33]) {
        const o = shapeOffset(p, core, h + d, hdr, mid);
        if (!w || Math.abs(o) > Math.abs(w[3])) w = [page, h + d, hdr, Math.round(o * 10) / 10];
      }
    }
  }
  return w;
}

describe('the visible paper stands on the window\'s centre line', () => {
  it('every listed view\'s outline is held here, at its own sheet', () => {
    for (const g of Object.values(VIEW_GROUNDS)) {
      const entries = g.pages ? Object.values(g.pages) : [g];
      for (const e of entries) {
        expect(Object.keys(PAGES), `outline ${e.wash}`).toContain(e.wash);
        expect(e.width, `outline ${e.wash}`).toBe(PAGES[e.wash].sheet);
      }
    }
  });

  for (const name of Object.keys(PAGES)) {
    it(`${name}: within ${LIMIT} px over its pages, two lines either way`, () => {
      const [page, h, hdr, o] = worst(name);
      expect(Math.abs(o), `${name} on ${page} at paper height ${h} (header ${hdr}): ${o} px off the line`).toBeLessThanOrEqual(LIMIT);
    });
  }

  it('the figures read back are the generator\'s own (the reader bites on what it reads)', () => {
    const o = outline('terms');
    const p = figuresOf(o.desk);
    expect([p.seed, p.dl, p.dr, p.dt, p.db, p.fx, p.fy, p.oct]).toEqual(
      [o.params.seed, o.params.dl, o.params.dr, o.params.dt, o.params.db, o.params.fx, o.params.fy, o.params.oct]);
    expect(p.slope).toBeCloseTo(o.params.slope, 3);
    expect(p.amp).toBeCloseTo(o.params.amp, 3);
  });
});
