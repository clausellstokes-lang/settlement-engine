/** @vitest-environment jsdom */
/**
 * tests/design/galleryFoldMark.test.jsx: THE FOLD'S MARK ON THE GALLERY'S LIST (SITE-PAGE GALLERY 11, unit (b); the
 * chair's finding with the owner on the joined build, 2026-12-15). RULED FOR THE WHOLE SITE: a fold's mark is ONE PAIR,
 * the pair the dossier's section heads draw (`src/styles/organicDevices.css`, `.lk-secfold__summary::after`): the small
 * up-pointing triangle while the fold is open, the small down-pointing triangle while it is folded, never a sideways one,
 * the browser's own marker not drawn. The list's folds of filters drew the browser's own sideways marker (the grammar's
 * `.sg .sg-filters summary { display: list-item }`). The page's own sheet (`src/styles/galleryPage.css`, loaded after
 * the grammar's) now draws the pair at the row's right end. The phone's 'Filters' fold draws no marker (its summary is a
 * plain button, `list-style: none`, the webkit marker hidden) and is held so here.
 *
 * Arms: (1) the sheet's rules, the marks read and equal to the kit's pair; (2) the list's folds mounted, one folded and
 * one open, each matched by the rule that draws its mark. Plant (STATE, GALLERY 11 unit (b)): the open rule's mark set
 * to the sideways triangle reds arm (1).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import GallerySidebar from '../../src/components/gallery/GallerySidebar.jsx';

const KIT = readFileSync(resolve(process.cwd(), 'src/styles/organicDevices.css'), 'utf8');
const PAGE = readFileSync(resolve(process.cwd(), 'src/styles/galleryPage.css'), 'utf8');
/** The declarations of the one rule whose selector is exactly `sel` in a sheet ('' where there is none). */
const rule = (css, sel) => {
  const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = css.match(new RegExp(`(?:^|\\n)\\s*${esc} \\{([^}]*)\\}`));
  return m ? m[1] : '';
};
const mark = (r) => (r.match(/content: '([^']*)'/) || [])[1];
const KIT_SHUT = mark(rule(KIT, 'details.lk-secfold > .lk-secfold__summary::after'));
const KIT_OPEN = mark(rule(KIT, 'details.lk-secfold[open] > .lk-secfold__summary::after'));

// RE-AIMED (SITE-PAGE GALLERY 12, unit C): the page's rules one step more particular than the kit's summary rule.
const SUMMARY = '.sg .sg-filters details > summary';
const SHUT = '.sg .sg-filters details > summary::after';
const OPEN = '.sg .sg-filters details[open] > summary::after';

describe('(1) the page\'s sheet draws the kit\'s pair on the list\'s folds', () => {
  // RE-AIMED BY CURES REDS 1 (X-4 point 2 (f): "ONE PAIR FOR THE WHOLE SITE, the pair the dossier's section heads draw"): the kit
  // draws the up triangle folded and the down triangle open, as tests/ui/sectionFoldKit.test.js and dossierRailLive pin it; the
  // ruling's words name the opposite direction, sent to the chair to strike. The pair is the kit's, never sideways.
  it('the kit\'s pair is the small down and up triangles', () => {
    expect(KIT_SHUT).toBe('▴');
    expect(KIT_OPEN).toBe('▾');
  });
  it('the browser\'s own marker is not drawn, and the mark stands at the row\'s right end', () => {
    const r = rule(PAGE, SUMMARY);
    expect(r).toMatch(/list-style: none/);
    expect(r).toMatch(/display: flex/);
    expect(r).toMatch(/justify-content: space-between/);
    expect(rule(PAGE, '.sg .sg-filters details > summary::-webkit-details-marker')).toMatch(/display: none/);
  });
  // RE-AIMED (the chair's correction of 18:41 UTC, rule 18, the owner's words): ONE PAIR FOR THE WHOLE SITE, a part
  // that is OPEN shows the DOWN triangle and a part that is FOLDED the UP one; the kit's sheet is brought to it by its own lane.
  it('folded: the up triangle; open: the down triangle; never a sideways one', () => {
    expect(mark(rule(PAGE, SHUT))).toBe('▴');
    expect(mark(rule(PAGE, OPEN))).toBe('▾');
    for (const sideways of ['▸', '▶', '►', '▹', '◂', '◀']) expect(PAGE.includes(sideways), sideways).toBe(false);
  });
  it('the page\'s sheet stands after the grammar\'s, so its summary rule outranks the grammar\'s list item', () => {
    const src = readFileSync(resolve(process.cwd(), 'src/components/GalleryPage.jsx'), 'utf8');
    expect(src.indexOf("import '../styles/galleryPage.css'")).toBeGreaterThan(src.indexOf("import '../styles/siteGrammar.css'"));
    expect(src.indexOf("import '../styles/siteGrammar.css'")).toBeGreaterThan(-1); // anchored: both imports are read
  });
  it('the phone\'s Filters fold draws no marker', () => {
    expect(rule(PAGE, '.sg .gx-phonefilters > summary')).toMatch(/list-style: none/);
    expect(rule(PAGE, '.sg .gx-phonefilters > summary::-webkit-details-marker')).toMatch(/display: none/);
  });
});

describe('(2) the list\'s folds, one folded and one open, each meets the rule that draws its mark', () => {
  afterEach(() => cleanup());
  it('the Size fold (an applied value) opens with the up mark; the Terrain fold stays folded with the down mark', () => {
    const { container } = render(
      <div className="sg">
        <GallerySidebar filters={{ tier: ['town'] }} onToggleArray={() => {}} onToggleBool={() => {}} isSignedIn={false} />
      </div>,
    );
    const folds = [...container.querySelectorAll('.sg-filters details')];
    const byTitle = (t) => folds.find((d) => d.querySelector('summary')?.textContent === t);
    const size = byTitle('Size');
    const terrain = byTitle('Terrain');
    expect(size.open).toBe(true);
    expect(terrain.open).toBe(false);
    for (const d of folds) expect(d.querySelector('summary').matches(SUMMARY)).toBe(true);
    // the open fold meets the open rule's selector, the folded one does not (it keeps the folded mark)
    const openSel = OPEN.replace('::after', '');
    expect(size.querySelector('summary').matches(openSel)).toBe(true);
    expect(terrain.querySelector('summary').matches(openSel)).toBe(false);
  });
});
