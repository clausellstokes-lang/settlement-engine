import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { describe, test, expect } from 'vitest';
import { everyRow } from '../helpers/everyRow.js';

/**
 * Structural guard for the a11y navigation fix (audit R7). The behavior is proven
 * behaviorally elsewhere (useFocusOnViewChange.test.jsx for view-change focus, the
 * Dialog focus-trap test for the modal trap); this pins that App and the four
 * previously-bare modals actually WIRE those mechanisms, so a future refactor can't
 * silently drop them the way the original "done" claim had.
 */
const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p) => readFileSync(join(root, p), 'utf8');

describe('a11y navigation is wired into App', () => {
  const app = read('src/App.jsx');

  test('a skip-to-content link targets #main-content', () => {
    expect(app).toMatch(/href="#main-content"[\s\S]{0,60}className="skip-link"|className="skip-link"[\s\S]{0,60}href="#main-content"/);
  });

  test('<main> is the skip target: id + tabIndex + ref', () => {
    expect(app).toMatch(/<main[^>]*id="main-content"/);
    expect(app).toMatch(/<main[^>]*tabIndex=\{-1\}/);
    expect(app).toMatch(/<main[^>]*ref=\{mainRef\}/);
  });

  test('focus-on-view-change is driven by the tested hook', () => {
    expect(app).toMatch(/useFocusOnViewChange\(view, mainRef\)/);
  });

  test('the skip-link CSS is live, not a commented placeholder', () => {
    const css = read('src/styles/a11y.css');
    expect(css).toMatch(/^\.skip-link\s*\{/m);
    expect(css).toMatch(/\.skip-link:focus\s*\{/m);
  });

  // The second pass, row 1025: one ground and one ink, the top bar's plates', at rest and on focus.
  test('the skip-link wears the pale gold on near-black, and no other sheet repaints it', () => {
    const rule = (css) => css.slice(css.search(/^\.skip-link\s*\{/m)).match(/\{([^}]*)\}/)[1].replace(/\/\*[\s\S]*?\*\//g, '');
    const own = rule(read('src/index.css'));
    expect(own).toMatch(/background: #1c1409;/);
    expect(own).toMatch(/\bcolor: #e8c98a;/);
    expect(own).toMatch(/--sf-link-ink: #e8c98a;/);
    const later = rule(read('src/styles/a11y.css'));
    expect(later).toMatch(/min-height: 44px/); // presence control: the later rule was read
    expect(later).not.toMatch(/background|color/); // anchored: its height is read above
  });
});

describe('previously-bare aria-modal modals now back the promise with the shared focus trap', () => {
  // RE-AIMED (POP-UPS 7, K2: the export sheet unfolds in place): ExportSheet.jsx left this list; the case after it pins its new form.
  const MODALS = [
    'src/components/dossier/SimulationDrawer.jsx',
    'src/components/map/MapShareEditorOverlay.jsx',
    'src/components/settlement/SuccessorPrompt.jsx',
  ];

  test('%s imports the trap, attaches its ref, and declares aria-modal', () => everyRow(MODALS, (f) => {
    const src = read(f);
    expect(src, `${f} must use useDialogFocusTrap`).toMatch(/useDialogFocusTrap\(/);
    expect(src, `${f} must attach the trap ref`).toMatch(/ref=\{dialogRef\}/);
    expect(src, `${f} must declare aria-modal (the promise the trap backs)`).toMatch(/aria-modal="true"/);
  }));

  test('src/components/settlement/ExportSheet.jsx is no modal now (K2, in place): no trap, no aria-modal, no dialog role', () => {
    const src = read('src/components/settlement/ExportSheet.jsx');
    expect(src).toMatch(/export /);
    expect(src).not.toMatch(/useDialogFocusTrap\(/); // anchored: the same source is found to hold an export on the line above
    expect(src).not.toMatch(/aria-modal="true"/); // anchored: the same source is found to hold an export above
    expect(src).not.toMatch(/role="dialog"/); // anchored: the same source is found to hold an export above
  });
});
