/** @vitest-environment jsdom */
/**
 * helpMarkDrawing.test.jsx: THE HELP MARK "?" (shared controls, the build order's units 1
 * and 2). Two parts draw the mark: `compendium/HelpPopover.jsx` (Create's configuration) and
 * `primitives/InfoPill.jsx` (the made settlement's sections, on Create, the library and the
 * Gallery). They are ONE mark, so they are guarded together.
 *
 * UNIT 1, THE INK: the mark's computed ink is the ruled gold-800 token
 * (`color['gold-800']`, re-exported as `theme.GOLD_TXT`), not GOLD_DEEP (gold-700, 4.35 to 1
 * on paper, under the 4.5 floor). Read as the browser reads it, from the rendered button.
 *
 * UNIT 2, THE ONE DRAWING (proposal item 1): both marks draw the SAME box, the element that
 * carries `data-help-mark` inside the button: a 24 px square, a 1 px hairline and "?" at
 * 14 px, weight 800, both in gold-800; no ground and no ring image. Under the pointer the
 * hairline goes to the deepest ink (`INK.deepest`); focus is the product's ring (a11y.css,
 * untouched). The button around it keeps its act, its spoken name and, for HelpPopover,
 * its hit area (32 px high at a desk, 44 at 390), so the square sits inside it.
 */
import React from 'react';
import { describe, it, expect, afterEach, beforeAll } from 'vitest';
import { render, cleanup, screen, fireEvent } from '@testing-library/react';
import InfoPill from '../../src/components/primitives/InfoPill.jsx';
import HelpPopover from '../../src/components/compendium/HelpPopover.jsx';
import { color } from '../../src/design/tokens.js';
import { INK } from '../../src/design/organic/ink.js';

beforeAll(() => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
});
afterEach(() => cleanup());

/** '#RRGGBB' to the computed form jsdom prints, 'rgb(r, g, b)'. */
function rgbOf(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}

function infoPillMark() {
  render(<InfoPill text="Who is at odds with whom, and how badly." />);
  return screen.getByRole('button', { name: 'What this shows' });
}

function helpPopoverMark() {
  render(<HelpPopover topic="trade-route" />);
  return screen.getByRole('button', { name: /^Help: / });
}

describe('the help mark "?": unit 1, the ink', () => {
  const RULED = rgbOf(color['gold-800']);

  it('the ruled token is gold-800, #6A511F', () => {
    expect(color['gold-800'].toUpperCase()).toBe('#6A511F');
  });

  it("InfoPill's mark is inked in gold-800", () => {
    const mark = infoPillMark();
    expect(mark.textContent).toBe('?');
    expect(window.getComputedStyle(mark).color).toBe(RULED);
  });

  it("HelpPopover's mark is inked in gold-800", () => {
    const mark = helpPopoverMark();
    expect(mark.textContent).toBe('?');
    expect(window.getComputedStyle(mark).color).toBe(RULED);
  });
});

describe('the help mark "?": unit 2, one drawing for both marks', () => {
  const RULED = rgbOf(color['gold-800']);
  const DEEPEST = rgbOf(INK.deepest);
  const drawingOf = (button) => button.querySelector('[data-help-mark]');

  const cases = [['InfoPill', infoPillMark], ['HelpPopover', helpPopoverMark]];

  for (const [name, mount] of cases) {
    it(`${name}: the square, its hairline, its "?" at 14 px weight 800, no ground, no ring image`, () => {
      const button = mount();
      const box = drawingOf(button);
      expect(box, `${name} draws its mark in a [data-help-mark] box`).not.toBeNull();
      expect(box.textContent).toBe('?');
      const cs = window.getComputedStyle(box);
      expect(cs.width).toBe('24px');
      expect(cs.height).toBe('24px');
      expect(cs.boxSizing).toBe('border-box');
      expect(cs.borderTopWidth).toBe('1px');
      expect(cs.borderTopStyle).toBe('solid');
      expect(cs.borderTopColor).toBe(RULED);
      expect(cs.borderLeftColor).toBe(RULED);
      expect(cs.color).toBe(RULED);
      expect(cs.fontSize).toBe('14px');
      expect(cs.fontWeight).toBe('800');
      // no ground and no ring image, on the square or on the button around it
      for (const el of [box, button]) {
        const s = window.getComputedStyle(el);
        expect(s.backgroundImage === '' || s.backgroundImage === 'none').toBe(true);
        expect(['', 'none', 'transparent', 'rgba(0, 0, 0, 0)']).toContain(s.backgroundColor);
      }
    });

    it(`${name}: under the pointer the hairline goes to the deepest ink, and back`, () => {
      const button = mount();
      fireEvent.mouseEnter(button);
      expect(window.getComputedStyle(drawingOf(button)).borderTopColor).toBe(DEEPEST);
      fireEvent.mouseLeave(button);
      expect(window.getComputedStyle(drawingOf(button)).borderTopColor).toBe(RULED);
    });
  }

  it('both marks draw the same box (one drawing, every property the guard reads)', () => {
    const read = (button) => {
      const cs = window.getComputedStyle(button.querySelector('[data-help-mark]'));
      return ['width', 'height', 'boxSizing', 'borderTopWidth', 'borderTopStyle', 'borderTopColor', 'color',
        'fontSize', 'fontWeight', 'fontFamily', 'lineHeight', 'display', 'alignItems', 'justifyContent']
        .map((k) => `${k}=${cs[k]}`).join(';');
    };
    const a = read(infoPillMark());
    cleanup();
    const b = read(helpPopoverMark());
    expect(b).toBe(a);
  });

  it("HelpPopover keeps its hit area (the Button's own floor) around the square", () => {
    const button = helpPopoverMark();
    // jsdom has no layout: the floor is the Button's inline minHeight (32 at a desk; 44 at 390
    // by the Button's own phone floor), unchanged by the drawing.
    expect(button.style.minHeight).toBe('32px');
  });
});
