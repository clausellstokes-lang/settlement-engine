/** @vitest-environment jsdom */
/**
 * buttonPickList.test.jsx: THE CHOSEN AND THE UNCHOSEN (LOOK BUTTONS 1, U4; the twenty-first chair's B4, which the
 * owner saw on the ninth sheet).
 *
 * Among square buttons that are the options of one choice (aria-pressed, aria-checked or aria-selected on a button
 * whose variant draws a square), ONLY THE CHOSEN ONE IS A BLOT, in black (ink-900, the paper's words). An unchosen
 * option is plain words in the body's ink: no fill and no line (the line's width stays, transparent, so the box is
 * the same to the px), with the hover, the focus ring, the cursor and the press target it has. A lone toggle follows
 * the same rule. A variant that draws no square (ghost) stays as it is in either state.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import Button from '../../src/components/primitives/Button.jsx';

afterEach(() => cleanup());
const one = (el) => render(el).container.firstElementChild;
const asColour = (c) => { const d = document.createElement('div'); d.style.color = c; return d.style.color; };
const BLACK = 'var(--oc-btn-blotchosen)';

describe('the chosen option is a black blot (B4)', () => {
  for (const [attr, on] of [['aria-pressed', true], ['aria-checked', true], ['aria-selected', true], ['aria-pressed', 'true']]) {
    it(`${attr}=${on} on a square variant`, () => {
      for (const variant of ['gold', 'secondary', 'primary', 'danger']) {
        const b = one(<Button variant={variant} {...{ [attr]: on }}>Pick</Button>);
        expect(b.classList.contains('sf-blot'), variant).toBe(true);
        expect(b.style.getPropertyValue('--blot-ink'), variant).toBe(BLACK);
        // BLOT EACH 1 (B1): no line and no fill until the late sheet; the words' colour is the ink's own through --blot-on
        expect(b.style.border, variant).toBe('1px solid var(--blot-line, transparent)');
        expect(b.style.getPropertyValue('--blot-words'), variant).toBe('var(--oc-btn-blotchosenink)');
        expect(b.style.color, variant).toBe(asColour('var(--blot-on, var(--oc-ink-body))'));
        cleanup();
      }
    });
  }
});

describe('the unchosen option is plain words in the body\'s ink (B4)', () => {
  for (const [attr, off] of [['aria-pressed', false], ['aria-checked', false], ['aria-selected', 'false']]) {
    it(`${attr}=${off}`, () => {
      for (const variant of ['gold', 'secondary', 'primary', 'danger']) {
        const b = one(<Button variant={variant} {...{ [attr]: off }}>Pick</Button>);
        expect(b.classList.contains('sf-blot'), variant).toBe(false);
        expect(b.style.getPropertyValue('--sf-btn-bg'), variant).toBe('transparent');
        expect(b.style.border, 'the line\'s width stays, transparent').toBe('1px solid transparent');
        expect(b.style.color).toBe(asColour('var(--oc-ink-body)'));
        expect(b.style.cursor).toBe('pointer');
        expect(b.style.minHeight).toBe('40px');
        cleanup();
      }
    });
  }
});

// THE CHAIR'S R3 (22:19 UTC on 2026-12-15): the rule of the chosen and the unchosen holds for primary, secondary, gold
// and danger ALONE. An ai, aiSolid, success, warning or info button with an aria state is its own ink's blot in both
// states: an AI control does not lose the AI colour by being pressed; its state is said by the attribute.
describe('the five hues keep their own ink in both states (R3)', () => {
  for (const [variant, key] of [['ai', 'ai'], ['aiSolid', 'aisolid'], ['success', 'success'], ['warning', 'warning'], ['info', 'info']]) {
    it(variant, () => {
      for (const on of [true, false]) {
        const b = one(<Button variant={variant} aria-pressed={on}>Pick</Button>);
        expect(b.classList.contains('sf-blot'), `${variant} ${on}`).toBe(true);
        expect(b.style.getPropertyValue('--blot-ink'), `${variant} ${on}`).toBe(`var(--oc-btn-blot${key})`);
        expect(b.getAttribute('aria-pressed')).toBe(String(on));
        cleanup();
      }
    });
  }
});

describe('what stays', () => {
  it('a variant that draws no square stays ghost in either state', () => {
    for (const on of [true, false]) {
      const b = one(<Button variant="ghost" aria-pressed={on}>Quiet</Button>);
      expect(b.classList.contains('sf-blot')).toBe(false);
      expect(b.style.getPropertyValue('--sf-btn-bg')).toBe('transparent');
      expect(b.style.border).toBe('1px solid transparent');
      cleanup();
    }
  });
  it('a pick that brings a look of its own keeps it', () => {
    const b = one(<Button variant="gold" aria-pressed style={{ border: '1px solid red' }}>Own</Button>);
    expect(b.classList.contains('sf-blot')).toBe(false);
    expect(b.style.getPropertyValue('--blot-ink')).toBe('');
  });
  it('a chosen option that cannot be pressed takes the wash', () => {
    const b = one(<Button variant="gold" aria-pressed disabled>Held</Button>);
    expect(b.style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotwash)');
  });
  it('anchored: a button with no aria state is drawn by its variant', () => {
    expect(one(<Button variant="gold">Act</Button>).style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotsepia)');
  });
});
