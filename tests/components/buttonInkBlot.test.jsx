/** @vitest-environment jsdom */
/**
 * buttonInkBlot.test.jsx: A BUTTON IS AN INK BLOT (LOOK BUTTONS 1, U3; the owner's words of 2026-12-15; the
 * twenty-first chair's B1, B2 and its ruling on the cost, option (d)).
 *
 * The shared Button draws each square variant in its INK: at first paint a plain box of the ink (the Button's inline
 * style: its line and its fill in the ink, its words in their colour), and once the late sheet (src/styles/blot.css)
 * has arrived a masked patch behind the words. The swap moves custom properties only: the line is drawn through
 * `--blot-line` (falling back to the ink), so the late sheet can make it transparent without the box changing a px.
 * Ghost draws no square and stays; a use that brings a look of its own (its own class, or a background or a border
 * through `style`) stays exactly as it was. The late sheet is asked for by the Button's own module.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Button from '../../src/components/primitives/Button.jsx';

afterEach(() => cleanup());
const one = (el) => render(el).container.firstElementChild;
/** jsdom serialises a colour on its way in; read the expected one back the same way. */
const asColour = (c) => { const d = document.createElement('div'); d.style.color = c; return d.style.color; };
const SEPIA = ['var(--oc-btn-blotsepia)', 'var(--oc-btn-blotsepiaink)'];

describe('the inks (B2)', () => {
  const cases = [
    // the main action's ink by its token: the deeper gold on paper, today's gold re-pointed on a painting or the dark
    // (CURES LOOK B 1, unit (18))
    ['primary, the main action: the main gold by its token', { variant: 'primary' }, ['var(--oc-btn-blotgold)', 'var(--oc-btn-blotgoldink)']],
    ['secondary, an ordinary action: sepia', { variant: 'secondary' }, SEPIA],
    ['no variant named: secondary, sepia', {}, SEPIA],
    ['gold as an action: sepia', { variant: 'gold' }, SEPIA],
    ['danger: the rubric oxblood, the paper\'s words', { variant: 'danger' }, ['var(--oc-btn-blotred)', 'var(--oc-btn-blotredink)']],
    ['disabled: the faint wash, its words readable', { variant: 'primary', disabled: true }, ['var(--oc-btn-blotwash)', 'var(--oc-btn-blotwashink)']],
    ['busy: the faint wash', { variant: 'danger', busy: true }, ['var(--oc-btn-blotwash)', 'var(--oc-btn-blotwashink)']],
  ];
  for (const [name, props, [ink, words]] of cases) {
    it(name, () => {
      const b = one(<Button {...props}>Act</Button>);
      expect(b.classList.contains('sf-blot')).toBe(true);
      expect(b.style.getPropertyValue('--blot-ink')).toBe(ink);
      // BLOT EACH 1 (B1): no box at any moment; until the late sheet no fill and no line, the words in the body's ink, and
      // the sheet turns on the ink's own words (--blot-on) with the patch (G4 gives the plain box back where masks fail)
      expect(b.style.getPropertyValue('--sf-btn-bg'), 'no fill until the late sheet').toBe('var(--blot-fill, transparent)');
      expect(b.style.border, 'no line until the late sheet; the width stays').toBe('1px solid var(--blot-line, transparent)');
      expect(b.style.getPropertyValue('--blot-words')).toBe(words);
      expect(b.style.color).toBe(asColour('var(--blot-on, var(--oc-ink-body))'));
      expect(b.style.opacity).toBe('1');
    });
  }
});

describe('what stays as it is (B1)', () => {
  it('ghost draws no square and is no blot', () => {
    const b = one(<Button variant="ghost">Quiet</Button>);
    expect(b.classList.contains('sf-blot')).toBe(false);
    expect(b.style.getPropertyValue('--blot-ink')).toBe('');
  });
  it('a class of its own, or a background or a border through style: today\'s look exactly', () => {
    for (const el of [
      <Button variant="secondary" className="lk-verb">Verb</Button>,
      <Button variant="secondary" style={{ background: 'transparent' }}>Own fill</Button>,
      <Button variant="danger" style={{ borderColor: 'red' }}>Own line</Button>,
    ]) {
      const b = one(el);
      expect(b.classList.contains('sf-blot'), b.textContent).toBe(false);
      expect(b.style.getPropertyValue('--blot-ink'), b.textContent).toBe('');
      cleanup();
    }
    // anchored: a style that touches neither keeps the blot
    expect(one(<Button style={{ flexWrap: 'wrap' }}>Wraps</Button>).classList.contains('sf-blot')).toBe(true);
  });
  // U8: the signed table (B2 (7)): each keeps its own hue as a full ink, its words the paper's colour
  it('the signed table: ai, aiSolid, success, warning, info, each its own ink and the paper\'s words', () => {
    for (const [variant, key] of [['ai', 'ai'], ['aiSolid', 'aisolid'], ['success', 'success'], ['warning', 'warning'], ['info', 'info']]) {
      const b = one(<Button variant={variant}>V</Button>);
      expect(b.classList.contains('sf-blot'), variant).toBe(true);
      expect(b.style.getPropertyValue('--blot-ink'), variant).toBe(`var(--oc-btn-blot${key})`);
      expect(b.style.getPropertyValue('--blot-words'), variant).toBe(`var(--oc-btn-blot${key}ink)`);
      cleanup();
    }
  });
  it('a full-width button carries the mark the phone\'s rule reads', () => {
    expect(one(<Button fullWidth>Wide</Button>).classList.contains('sf-blot--full')).toBe(true);
  });
});

describe('the late sheet (the chair\'s ruling on the cost, option (d))', () => {
  const ROOT = join(__dirname, '../..');
  const src = () => readFileSync(join(ROOT, 'src/components/primitives/Button.jsx'), 'utf8');
  const sheet = () => readFileSync(join(ROOT, 'src/styles/blot.css'), 'utf8');
  it('is asked for by the Button\'s own module, by a dynamic import, and nothing imports it statically', () => {
    // BLOT EACH 1 (B1): through the late chunk's one module, which brings the sheet and the hit layers' measuring
    expect(src()).toContain("import('../../lib/blotLate.js')");
    expect(readFileSync(join(ROOT, 'src/lib/blotLate.js'), 'utf8')).toContain("import('../styles/blot.css')");
    // anchored: the same source is asserted on the line above to hold the dynamic import (the module was read)
    expect(src()).not.toMatch(/^import\s+['"][^'"]*(blot\.css|blotLate\.js)['"]/m);
  });
  it('pulls in the generated shapes and turns the line and the fill, never the box', () => {
    expect(sheet()).toContain("@import './blot/blot-outlines.css';");
    const code = sheet().replace(/\/\*[\s\S]*?\*\//g, '');
    expect(code).toContain('--blot-line: transparent;');
    // nothing in the late sheet sets a size, a padding, a margin, a border width or a font: the box cannot move
    // anchored: the same code is asserted above to hold the line's transparent ink (the sheet was read)
    expect(code).not.toMatch(/(^|[\s;{])(width|height|min-width|min-height|padding|margin|font-size|border-width|line-height)\s*:/);
    // G4: only where masks are supported and colours are not forced
    expect(code).toMatch(/@supports \(\(mask-image: none\) or \(-webkit-mask-image: none\)\)\s*\{\s*@media not \(forced-colors: active\)/);
  });
});

// THE KIT'S BUTTONS (LOOK BUTTONS 1, U5): the site grammar's main and plain actions are the same blots, drawn through
// the same custom properties: a plain box of their ink at first paint, the patch once the late sheet arrives.
describe('the kit\'s .sg-btn, the main and the plain (U5)', () => {
  const ROOT = join(__dirname, '../..');
  const read = (p) => readFileSync(join(ROOT, p), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rule = (css, sel) => new RegExp(`${sel.replace(/[.()[\]]/g, '\\$&')}\\s*\\{([^}]*)\\}`).exec(css)?.[1] || '';
  it('the main is the gold ink, the plain the sepia, each its line through --blot-line', () => {
    const kit = read('src/styles/siteGrammar.css');
    const main = rule(kit, '.sg .sg-btn--main');
    const plain = rule(kit, '.sg .sg-btn--plain');
    // RE-AIMED (NEW WORDS 2, row 42): the kit's main is the shared Button's main gold, ink and words
    expect(main).toContain('--blot-ink: var(--oc-btn-blotgold);');
    expect(main).toContain('--blot-words: var(--oc-btn-blotgoldink);');
    expect(plain).toContain('--blot-ink: var(--oc-btn-blotsepia);');
    expect(plain).toContain('--blot-words: var(--oc-btn-blotsepiaink);');
    // BLOT EACH 1 (B1): no line and no fill until the late sheet; the words in the body's ink until it turns them
    for (const r of [main, plain]) {
      expect(r).toContain('background: var(--blot-fill, transparent);');
      expect(r).toContain('border: 1px solid var(--blot-line, transparent);');
      expect(r).toContain('color: var(--blot-on, var(--oc-ink-body));');
    }
  });
  it('the late sheet draws them as it draws the shared Button, and the shapes are theirs by place', () => {
    const late = read('src/styles/blot.css');
    expect(late).toContain(':is(.sf-blot, .sg .sg-btn--main, .sg .sg-btn--plain)::before');
    expect(late).toContain('.sg .sg-btn.sg-btn--main, .sg .sg-btn.sg-btn--plain { background-color: transparent; }');
    expect(read('src/styles/blot/blot-outlines.css')).toContain(':is(.sf-blot, .sg-btn) {');
  });
});

// THE LAUNCH SKIN'S LETTERS (B2 (6), G1): they are the button's own background clipped to its text, so the patch must
// not lie inside a stacking context of the button's own, where it would paint over them (seen on the pricing page in
// the seat's own build: "Subscribe" unseen).
describe('the launch skin\'s letters stand on its patch', () => {
  it('the launch blot opens no stacking context of its own', () => {
    const late = readFileSync(join(__dirname, '../..', 'src/styles/blot.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(late).toMatch(/\.sf-blot\[data-skin='launch'\]\s*\{\s*isolation: auto;\s*\}/);
    // anchored: every other blot keeps its own context
    expect(late).toMatch(/\{\s*position: relative;\s*isolation: isolate;/);
  });
});
