/** @vitest-environment jsdom */
/**
 * lookSiteLibrarySample.test.jsx (LOOK SITE 1, unit 2): THE LIBRARY'S SAMPLE CARD KEEPS THE LOOK'S LAWS.
 *
 * The sample's mark stays the word "Sample", set as the kit's capitals label (the form of `.lk-entry__label`: sans,
 * weight 700, spaced capitals, the secondary ink) and no longer in a pill (no fill, no border, no rounded corner).
 * The card's coloured stripe at its left goes; its hairline all round stays. No word and no control moves.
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

      const card = container.querySelector('article');
      expect(card.style.borderLeft, 'no stripe').toBe(css('borderLeft', `1px solid ${BORDER}`));
      expect(card.style.border).toBe(css('border', `1px solid ${BORDER}`));

      // Every word and the one control stay.
      expect(screen.getByRole('heading', { name: sample.name })).toBeTruthy();
      expect(screen.getByRole('button', { name: `Visit ${sample.name}` })).toBeTruthy();
      for (const tag of sample.tags) expect(screen.getByText(tag)).toBeTruthy();
    });
  }
});
