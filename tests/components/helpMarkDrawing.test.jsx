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
 */
import React from 'react';
import { describe, it, expect, afterEach, beforeAll } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
import InfoPill from '../../src/components/primitives/InfoPill.jsx';
import HelpPopover from '../../src/components/compendium/HelpPopover.jsx';
import { color } from '../../src/design/tokens.js';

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
