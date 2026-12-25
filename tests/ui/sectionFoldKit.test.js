/**
 * sectionFoldKit.test.js: THE SECTION FOLD'S FORM IS THE KIT'S (LOOK LEDGER 7, unit K5; E-67 point 3 as E-68 point 2 amends
 * it; ruled on the measure by the eighteenth chair). A section fold looks and works as a section fold wherever it is drawn:
 * the kit's sheet (src/styles/organicDevices.css) gives it its rule above, its room above and below its head, its marker
 * shut and open, its pointer and its target of 44 px; the ledger's sheet (src/styles/organicEconomicsLedger.css), which drew
 * them for the ledger's page alone, gives none of them; and the marker's two marks are the kit's small fold's. Each arm has
 * a plant that reds it (STATE, LOOK LEDGER 7, K5).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';

const KIT = readFileSync(resolve(process.cwd(), 'src/styles/organicDevices.css'), 'utf8');
const LEDGER = readFileSync(resolve(process.cwd(), 'src/styles/organicEconomicsLedger.css'), 'utf8');
/** The declarations of the one rule whose selector is exactly `sel` in a sheet ('' where there is none). */
const rule = (css, sel) => {
  const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = css.match(new RegExp(`(?:^|\\n)${esc} \\{([^}]*)\\}`));
  return m ? m[1] : '';
};

describe('(1) the kit\'s sheet draws the section fold, unscoped', () => {
  test('its rule above and its room', () => {
    expect(rule(KIT, '.lk-secfold')).toMatch(/border-top: 1px solid var\(--_rule\)/); // the strong line: by day the strong ink, by night a tone behind the letters
    expect(readFileSync(resolve(process.cwd(), 'src/styles/organicKit.css'), 'utf8')).toMatch(/--_rule: var\(--oc-rule, var\(--_ink-strong\)\);/);
    expect(rule(KIT, '.lk-secfold')).toMatch(/padding: 1\.2rem 0 0\.9rem/);
    expect(rule(KIT, '.lk-secfold__body')).toMatch(/padding-top: 0\.4rem/);
  });
  // RE-AIMED BY CURES AFTER 12 (unit C7, Z-15 point 5: a settlement's section does not fold): the pointer, the browser's marker
  // hidden and the marker shut and open stand on a disclosure under the kit's classes (the bookmark's two folds), each value
  // letter for letter; the head's height of 44 px stays on every head. A plain head's lack of them: sectionHeadsDoNotFold.test.jsx.
  test('its pointer and its target of 44 px, the browser\'s marker hidden', () => {
    expect(rule(KIT, 'details.lk-secfold > .lk-secfold__summary')).toMatch(/cursor: pointer/);
    expect(rule(KIT, '.lk-secfold__summary')).toMatch(/min-height: 2\.75rem/);
    expect(rule(KIT, 'details.lk-secfold > .lk-secfold__summary')).toMatch(/list-style: none/);
    expect(rule(KIT, 'details.lk-secfold > .lk-secfold__summary::-webkit-details-marker')).toMatch(/display: none/);
  });
  test('its marker, shut and open', () => {
    expect(rule(KIT, 'details.lk-secfold > .lk-secfold__summary::after')).toMatch(/content: '▴'/);
    expect(rule(KIT, 'details.lk-secfold[open] > .lk-secfold__summary::after')).toMatch(/content: '▾'/);
  });
  test('the summary\'s margin 0 outranks the section head\'s own margin by standing after it', () => {
    expect(KIT.indexOf('\n.lk-secfold__summary {')).toBeGreaterThan(KIT.indexOf('\n.lk-sechead {'));
  });
});

describe('(2) the ledger\'s sheet draws none of it', () => {
  test('no rule of the ledger\'s sheet names the section fold', () => {
    expect(LEDGER).toMatch(/\.lk-ledger-/); // anchored: the ledger's sheet is read and holds its own rules
    expect(LEDGER).not.toMatch(/lk-secfold/);
  });
});

describe('(3) the marker\'s two marks are the kit\'s small fold\'s', () => {
  test('shut and open, the same marks in the same face, size and ink', () => {
    const mark = (r) => (r.match(/content: '([^']*)'/) || [])[1];
    expect(mark(rule(KIT, 'details.lk-secfold > .lk-secfold__summary::after'))).toBe(mark(rule(KIT, '.lk-fold__summary::after')));
    expect(mark(rule(KIT, 'details.lk-secfold[open] > .lk-secfold__summary::after'))).toBe(mark(rule(KIT, '.lk-fold[open] > .lk-fold__summary::after')));
    for (const part of ['font-family: var(--_sans)', 'font-size: var(--lk-t5)', 'color: var(--_ink-secondary)']) {
      expect(rule(KIT, '.lk-fold__summary::after')).toContain(part);
      expect(rule(KIT, 'details.lk-secfold > .lk-secfold__summary::after')).toContain(part);
    }
  });
});
