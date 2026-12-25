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
import { SampleDashboard } from '../../src/components/settlements/SampleDashboard.jsx';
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
      const { container } = render(<SampleCard sample={sample} />);
      // RE-AIMED BY STRICT F 1 (row 26; W1): the card's own "Sample" mark is gone, said once by the group's label above
      // the samples (the test below); the card's name stands, so the absence is of the mark and not of the card.
      expect(screen.getByRole('heading', { name: sample.name })).toBeTruthy();
      expect(screen.queryByText('Sample'), 'no mark of its own').toBeNull();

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
      // RE-AIMED BY STRICT F 1 (row 30): the act is Create's; since 2026-12-25 it is a visit (the owner).
      // This render is a visitor's: every sample is open to one, the city too (RE-AIMED 2026-12-25, the owner; it was refused from 2026-12-22).
      // A link since SAMPLE WORDS I (2026-12-25): it leads to the sample's page in the Gallery; was a press that forged.
      expect(screen.getByRole('link', { name: `Visit ${sample.name}` })).toBeTruthy();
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

// MOVED BY STRICT F 1 (row 23 and 26): the samples' mark is one word over the group, the kit's capitals label: no fill,
// no border, no rounded corner, spaced capitals, its weight and ink as the label has stood (no ink moved by the pass).
describe('the Library\'s samples: one mark over the group, a word in the kit\'s capitals', () => {
  test('the label', () => {
    render(<SampleDashboard tier="free" />);
    const mark = screen.getByText('Samples');
    expect(mark.style.background, 'no fill').toBe('');
    expect(mark.style.border, 'no border').toBe('');
    expect(mark.style.borderRadius, 'no rounded corner').toBe('');
    expect(mark.style.textTransform).toBe('uppercase');
    expect(mark.style.letterSpacing).toBe('0.06em');
    expect(mark.style.fontWeight).toBe('800');
    // RE-AIMED to the ruled ink (the Library's letters of the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19): the samples' ink
    // RE-AIMED (the second pass, sheet 8, row 805): one ink for the page's small capitals, the table heads'.
    expect(mark.style.color).toBe(css('color', SECOND));
    expect(screen.queryAllByText('Sample'), 'no card repeats it').toHaveLength(0);
  });
});
