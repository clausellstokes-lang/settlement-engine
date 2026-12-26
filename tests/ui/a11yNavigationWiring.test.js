import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { describe, test, expect } from 'vitest';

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

  // One definition, one ring (docs/BRAND_AND_STYLE.md): the pale gold on the near-black, square, in one sheet, and the
  // ring of every other control, in the paper's colour on the painted wood.
  test('the skip-link is drawn once, pale gold on near-black, and wears the one ring', () => {
    const css = read('src/styles/a11y.css');
    const own = css.slice(css.search(/^\.skip-link\s*\{/m)).match(/\{([^}]*)\}/)[1].replace(/\/\*[\s\S]*?\*\//g, '');
    expect(own).toMatch(/min-height: 44px/);
    expect(own).toMatch(/background: var\(--stay-dark\);/); // the near-black that stays by night (styles/night.css): the same #1B1408
    expect(own).toMatch(/\bcolor: #e8c98a;/);
    expect(own).toMatch(/--sf-link-ink: #e8c98a;/);
    expect(own).toMatch(/--sf-focus: var\(--stay-paper\);/); // the paper's colour that stays by night
    expect(own).not.toMatch(/outline|radius/); // anchored: its height, ground and inks are read above
    const onFocus = css.match(/^\.skip-link:focus\s*\{([^}]*)\}/m)[1];
    expect(onFocus.trim()).toBe('top: 8px;');
    for (const other of ['src/index.css', 'src/styles/organic.css', 'src/styles/siteLate.css', 'src/styles/siteGrammar.css']) {
      expect(read(other).match(/^\s*\.skip-link\b/m), other).toBeNull();
    }
  });
});

describe('previously-bare aria-modal modals now back the promise with the shared focus trap', () => {
  // RE-AIMED (POP-UPS 7, K2: the export sheet unfolds in place): ExportSheet.jsx left this list; the case after it pins its new form.
  const MODALS = [
    'src/components/dossier/SimulationDrawer.jsx',
    'src/components/map/MapShareEditorOverlay.jsx',
    'src/components/settlement/SuccessorPrompt.jsx',
  ];

  test.each(MODALS)('%s imports the trap, attaches its ref, and declares aria-modal', (f) => {
    const src = read(f);
    expect(src, `${f} must use useDialogFocusTrap`).toMatch(/useDialogFocusTrap\(/);
    expect(src, `${f} must attach the trap ref`).toMatch(/ref=\{dialogRef\}/);
    expect(src, `${f} must declare aria-modal (the promise the trap backs)`).toMatch(/aria-modal="true"/);
  });

  test('src/components/settlement/ExportSheet.jsx is no modal now (K2, in place): no trap, no aria-modal, no dialog role', () => {
    const src = read('src/components/settlement/ExportSheet.jsx');
    expect(src).toMatch(/export /);
    expect(src).not.toMatch(/useDialogFocusTrap\(/); // anchored: the same source is found to hold an export on the line above
    expect(src).not.toMatch(/aria-modal="true"/); // anchored: the same source is found to hold an export above
    expect(src).not.toMatch(/role="dialog"/); // anchored: the same source is found to hold an export above
  });
});
