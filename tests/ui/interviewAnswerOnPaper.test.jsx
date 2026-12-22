/** @vitest-environment jsdom */

/**
 * tests/ui/interviewAnswerOnPaper.test.jsx: CARDS 4, GROUP (f) (the chair's seating word of 2026-12-20). The Interview's answer
 * (`InterviewPanel.jsx`; the file prints the cost in credits) loses its two side bars. A cited segment stands on the paper (its
 * 2 px bar joins its left padding, so its words keep their place); a conjecture stands in the kit's Quotation (`.lk-quote`, on
 * the same element, so no element, role or `data-` attribute changes), its own label kept, so the two registers stay apart.
 * The panel's own floating plate is a pop-up's and is not touched. Not one word changes. The answer needs the AI service:
 * FORCED here (the transport mocked), not walked.
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/store/index.js', () => ({ useStore: (sel) => sel({ savedSettlements: [], campaigns: [] }) }));
vi.mock('../../src/hooks/useRoute.js', () => ({ useRoute: () => ({ view: 'home', params: {} }) }));
vi.mock('../../src/lib/interview.js', () => ({
  askInterview: async () => ({ segments: [
    { register: 'cited', text: 'The mill feeds the garrison.', citations: [{ ref: 'r1', kind: 'npc', label: 'the miller' }] },
    { register: 'conjecture', text: 'Perhaps the miller keeps two books.' },
  ] }),
  recordInterviewFeedback: () => {},
}));

import InterviewPanel from '../../src/components/InterviewPanel.jsx';

afterEach(() => cleanup());

describe("the Interview's answer is written on the paper", () => {
  test('a cited segment has no side bar and keeps its place; a conjecture stands in the kit\'s quotation', async () => {
    render(<InterviewPanel open initialQuestion="Who feeds the garrison?" onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ask the world' }));
    const cited = (await screen.findByText('The mill feeds the garrison.')).parentElement;
    expect(cited.style.borderLeft || '', 'no side bar on a cited segment').toBe('');
    expect(cited.style.paddingLeft, 'the bar\'s 2 px in its padding').toBe('10px');
    const guess = screen.getByTestId('interview-conjecture');
    expect(guess.style.borderLeft || '', 'no side bar on a conjecture').toBe('');
    expect(guess.tagName, 'the same element').toBe('DIV');
    expect(guess.classList.contains('lk-quote'), 'the kit\'s quotation').toBe(true);
    expect(guess.textContent).toContain('Conjecture · not on record');
    expect(screen.getByTestId('interview-citation').textContent, 'its receipt stays').toContain('the miller');
    expect(screen.getByText('1 of 2 on record')).toBeTruthy();
  });
});
