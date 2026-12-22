/** @vitest-environment jsdom */
/**
 * tests/design/compendiumFoldMark.test.jsx: THE COMPENDIUM'S FOLDS TAKE THE SITE'S FOLD MARK (TOWN FIT 4, unit F; the
 * owner's word on the pictures of the Institutions page, 2026-12-18: "Here you have the arrows pointing to the side when
 * collapsed. The rest of the site has them pointing up."). THE RULE (STYLE-GUIDE.md section 8 on the chair's record): a
 * triangle at the right end of the head, pointing down while open, pointing up while folded. A row of a section's roll
 * (`RollRow`, `src/components/compendium/CompendiumRoll.jsx`) drew the browser's own marker, at the left, pointing to the
 * side. It now draws the kit's pair (`src/styles/organicDevices.css`, `.lk-secfold__summary::after`) at the right end of
 * the row's head, in a slot of one width, so that the facts of a roll stay in one column under the roll's head word.
 *
 * Arms: (1) the page's sheet: the browser's marker not drawn, the pair equal to the kit's, the slot and the head word's
 * room equal, the 44 px press kept; (2) a roll mounted with a folded row, an open row and a row with no fact, each head
 * meeting the rule that draws its mark; (3) every fold of the Compendium is drawn by `RollRow`. Plants: STATE, unit F.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import { RollGroup, RollRow } from '../../src/components/compendium/CompendiumRoll.jsx';

const KIT = readFileSync(resolve(process.cwd(), 'src/styles/organicDevices.css'), 'utf8');
const PAGE = readFileSync(resolve(process.cwd(), 'src/styles/compendiumPage.css'), 'utf8');
/** The declarations of the one rule whose selector is exactly `sel` in a sheet ('' where there is none). */
const rule = (css, sel) => {
  const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = css.match(new RegExp(`(?:^|\\n)\\s*${esc} \\{([^}]*)\\}`));
  return m ? m[1] : '';
};
const mark = (r) => (r.match(/content: '([^']*)'/) || [])[1];
const decl = (r, prop) => (r.match(new RegExp(`(?:^|[;{\\s])${prop}: ([^;]+)`)) || [])[1]?.trim();

const SUMMARY = '.sg .cx-fold > summary';
const SHUT = '.sg .cx-fold > summary::after';
const OPEN = '.sg .cx-fold[open] > summary::after';
const HEAD = '.sg .cx-roll > li.cx-rollhead';

describe('(1) the page\'s sheet draws the kit\'s pair at the right end of a row\'s head', () => {
  it('the browser\'s own marker is not drawn', () => {
    const r = rule(PAGE, SUMMARY);
    expect(r).toMatch(/list-style: none/);
    expect(r).toMatch(/display: flex/);
    expect(r).not.toMatch(/list-item/); // anchored: the same rule is found to hold list-style: none above
    expect(rule(PAGE, `${SUMMARY}::-webkit-details-marker`)).toMatch(/display: none/);
    expect(PAGE).not.toMatch(/::marker/); // anchored: the same sheet is found to hold the summary's own rules above
  });
  it('folded: the up triangle; open: the down triangle; the kit\'s own pair, its face and its ink; never a sideways one', () => {
    const kitShut = mark(rule(KIT, 'details.lk-secfold > .lk-secfold__summary::after'));
    const kitOpen = mark(rule(KIT, 'details.lk-secfold[open] > .lk-secfold__summary::after'));
    expect(kitShut).toBe('▴');
    expect(kitOpen).toBe('▾');
    expect(mark(rule(PAGE, SHUT))).toBe(kitShut);
    expect(mark(rule(PAGE, OPEN))).toBe(kitOpen);
    expect(rule(PAGE, SHUT)).toMatch(/font-family: 'Nunito', system-ui, sans-serif/);
    expect(rule(PAGE, SHUT)).toMatch(/color: var\(--oc-ink-secondary\)/);
    for (const sideways of ['▸', '▶', '►', '▹', '◂', '◀']) expect(PAGE.includes(sideways), sideways).toBe(false);
  });
  it('the mark stands in a slot of one width, and the roll\'s head word stands clear of the same width', () => {
    const slot = decl(rule(PAGE, SHUT), 'flex');
    expect(slot).toMatch(/^0 0 \d+(\.\d+)?rem$/);
    expect(decl(rule(PAGE, HEAD), 'padding-right')).toBe(slot.replace(/^0 0 /, ''));
    expect(rule(PAGE, SHUT)).toMatch(/text-align: right/);
    expect(rule(PAGE, '.sg .cx-row')).toMatch(/flex: 1 1 auto/);
  });
  it('the whole head is the press: its pointer and its 44 px kept', () => {
    expect(rule(PAGE, SUMMARY)).toMatch(/cursor: pointer/);
    expect(rule(PAGE, SUMMARY)).toMatch(/min-height: 44px/);
  });
});

describe('(2) a roll mounted: each row\'s head meets the rule that draws its mark', () => {
  afterEach(() => cleanup());
  it('a folded row and an open row; a row with no fact prints its text beside its name, with nothing to press (second pass, row 1296)', () => {
    const { container } = render(
      <div className="sg">
        <RollGroup id="class-x" heading="X" head="Size">
          <RollRow id="a" name="Alpha" fact={{ label: 'Size', value: 'Village' }}><p>a</p></RollRow>
          <RollRow id="b" name="Beta" open fact={{ label: 'Size', value: 'Town' }}><p>b</p></RollRow>
          <RollRow id="c" name="Gamma"><p>c</p></RollRow>
        </RollGroup>
      </div>,
    );
    const folds = [...container.querySelectorAll('details.cx-fold')];
    expect(folds).toHaveLength(2);
    expect(container.querySelector('#c').matches('.cx-pair')).toBe(true);
    expect(container.querySelector('#c > .cx-body')?.textContent).toBe('c');
    const openSel = OPEN.replace('::after', '');
    for (const d of folds) {
      const s = d.querySelector(':scope > summary');
      expect(s.matches(SUMMARY)).toBe(true);
      expect(d.firstElementChild).toBe(s);
      expect(s.matches(openSel)).toBe(d.open);
    }
    expect(folds.map((d) => d.open)).toEqual([false, true]);
    expect(folds[0].querySelector('summary .cx-row .cx-fact')?.textContent).toBe('. Size: Village');
    expect(container.querySelector('li.cx-rollhead').matches(HEAD)).toBe(true);
  });
});

describe('(3) every fold of the Compendium is drawn by RollRow', () => {
  it('no other file of the Compendium writes a fold of the roll', () => {
    const dir = resolve(process.cwd(), 'src/components/compendium');
    const files = readdirSync(dir).filter((f) => /\.jsx?$/.test(f)).map((f) => join(dir, f));
    files.push(resolve(process.cwd(), 'src/components/CompendiumPanel.jsx'));
    const writers = files.filter((f) => /className="cx-fold"/.test(readFileSync(f, 'utf8')));
    expect(writers.map((f) => f.split('/').pop())).toEqual(['CompendiumRoll.jsx']);
  });
});
