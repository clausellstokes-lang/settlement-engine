/** @vitest-environment jsdom */

/**
 * tests/ui/crierAsideOnPaper.test.jsx: CARDS 3, STEP 3 (e), THE ASIDES. The crier's line in the Market Prices section
 * (`MarketPricesSection.jsx`; the town's own prices, not the site's money) is written on the paper in the aside's form (the
 * chair's ruling of 06:56 UTC): the kit's Quotation (`.lk-quote`, indented italic lines, no rule at its left). Its words stay
 * letter for letter.
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import MarketPricesSection from '../../src/components/new/tabs/MarketPricesSection.jsx';

afterEach(() => cleanup());

describe("the crier's aside is written on the paper as the kit's quotation", () => {
  test('the crier\'s line in Market Prices', () => {
    const prices = {
      present: true, highlight: { id: 'salt', label: 'Salt', tag: 'dear', crierLine: 'Salt is dear this week!' },
      exports: [{ id: 'salt', label: 'Salt', phrase: 'well above its usual price', movement: 'up', tag: 'dear' }], imports: [],
    };
    render(<MarketPricesSection prices={prices} />);
    const line = screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === '\u201CSalt is dear this week!\u201D');
    expect(line.closest('blockquote.lk-quote'), 'the kit\'s quotation').toBeTruthy();
    expect(line.style.borderLeft || '', 'no side bar').toBe('');
  });
});
