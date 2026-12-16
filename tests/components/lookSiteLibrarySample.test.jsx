/** @vitest-environment jsdom */
/**
 * lookSiteLibrarySample.test.jsx (LOOK SITE 1, unit 2): THE LIBRARY'S SAMPLE CARD KEEPS THE LOOK'S LAWS.
 *
 * The sample's mark stays the word "Sample", set as the kit's capitals label (the form of `.lk-entry__label`: sans,
 * weight 700, spaced capitals, the secondary ink) and no longer in a pill (no fill, no border, no rounded corner).
 * The card's coloured stripe at its left goes; its hairline all round stays. No word and no control moves.
 * (LIBRARY SHEET 1 re-aimed the card's edge: the hairline above it alone, no frame; see the case.)
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';
import { SampleCard } from '../../src/components/settlements/SampleCard.jsx';
import { BORDER, SECOND } from '../../src/components/theme.js';

beforeAll(() => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
});
afterEach(() => cleanup());

/** A value read back through the same CSS parser the element's style went through. */
const css = (prop, value) => { const el = document.createElement('div'); el.style[prop] = value; return el.style[prop]; };

describe('the Library\'s sample card: the mark a word, the stripe gone, the hairline kept', () => {
  for (const sample of SAMPLE_SETTLEMENTS) {
    test(sample.name, () => {
      const { container } = render(<SampleCard sample={sample} onFork={() => {}} forking={false} />);
      const mark = screen.getByText('Sample');
      expect(mark.style.background, 'no fill').toBe('');
      expect(mark.style.border, 'no border').toBe('');
      expect(mark.style.borderRadius, 'no rounded corner').toBe('');
      expect(mark.style.textTransform).toBe('uppercase');
      expect(mark.style.letterSpacing).toBe('0.06em');
      expect(mark.style.fontWeight).toBe('700');
      expect(mark.style.color).toBe(css('color', SECOND));

      // RE-AIMED BY LIBRARY SHEET 1 (unit 3; X-5 point 2 (i), point 32, the empty and the signed-out Library on the same
      // sheet): the card's frame went with the shelf's boxes; a sample is a line of the register, the hairline above it its
      // one edge. Still no stripe at its left, and no frame round it.
      const card = container.querySelector('article');
      expect(card.style.borderLeft, 'no stripe').toBe('');
      expect(card.style.border, 'no frame').toBe('');
      expect(card.style.background, 'no ground').toBe('');
      expect(card.style.borderTop, 'the hairline above').toBe(css('borderTop', `1px solid ${BORDER}`));

      // Every word and the one control stay.
      expect(screen.getByRole('heading', { name: sample.name })).toBeTruthy();
      expect(screen.getByRole('button', { name: `Visit ${sample.name}` })).toBeTruthy();
      // RE-AIMED BY LIBRARY SHEET 1 (unit 4, L-T; the chair's order of 01:07 UTC on 2026-12-16): the tags are one line of
      // plain words parted by a dot, as the Gallery's line of tags; every word kept, no box and no capitals by style.
      const line = screen.getByTestId('sample-tags');
      expect(line.textContent).toBe(sample.tags.join(' · '));
      for (const tag of sample.tags) expect(line.textContent).toContain(tag);
      expect(line.style.border, 'no box').toBe('');
      expect(line.style.background, 'no ground').toBe('');
      expect(line.style.textTransform, 'no capitals set by style').toBe('');
      expect(line.querySelectorAll('span').length, 'no tag drawn apart').toBe(0);
    });
  }
});
