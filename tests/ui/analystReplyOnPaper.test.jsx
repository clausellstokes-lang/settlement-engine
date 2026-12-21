/** @vitest-environment jsdom */

/**
 * tests/ui/analystReplyOnPaper.test.jsx: CARDS 4, GROUP (f) (the chair's seating word of 2026-12-20). The analyst's reply in
 * the Surveyor's log (`AiAnalystPanel.jsx`; the file prints the cost line in credits) loses its two side bars. The cited answer
 * stands on the paper (its 2 px bar joins its left padding, so its words keep their place); the musings stand in the kit's
 * Quotation (`.lk-quote`, on the same element, so no element or role changes), so the two voices stay apart. Not one word,
 * label, `data-` attribute or order changes. The state needs the AI service: FORCED here, not walked.
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/store/index.js', () => ({ useStore: (sel) => sel({}) }));
vi.mock('../../src/hooks/useRoute.js', () => ({ useRoute: () => ({ view: 'home', params: {} }) }));

import AnalystReply from '../../src/components/AiAnalystPanel.jsx';

afterEach(() => cleanup());

describe("the analyst's reply is written on the paper", () => {
  test('the answer has no side bar and keeps its place; the musings stand in the kit\'s quotation', () => {
    render(<AnalystReply costLine="2 credits per answer" result={{
      answer: 'The mill feeds the garrison.', claims: [{ sourced: true, label: 'the ledger' }],
      musings: [{ text: 'Perhaps the miller keeps two books.' }],
    }} />);
    const answer = screen.getByText('The mill feeds the garrison.');
    expect(answer.style.borderLeft || '', 'no side bar on the answer').toBe('');
    expect(answer.style.paddingLeft, 'the bar\'s 2 px in its padding').toBe('10px');
    const musings = screen.getByTestId('analyst-musings');
    expect(musings.style.borderLeft || '', 'no side bar on the musings').toBe('');
    expect(musings.tagName, 'the same element').toBe('DIV');
    expect(musings.classList.contains('lk-quote'), 'the kit\'s quotation').toBe(true);
    expect(musings.textContent).toContain('The Surveyor muses · suggestions, not the record');
    expect(screen.getByTestId('surveyor-cost').textContent, 'the cost line stays').toBe('2 credits per answer');
  });
});
