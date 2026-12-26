/** @vitest-environment jsdom */

/**
 * tests/ui/sessionNoticesOnPaper.test.jsx: CARDS 4, GROUP (f) (the chair's seating word of 2026-12-20). The dossier's session
 * notices (`DossierSessionNotices.jsx`; the AI error carries "View plans", the plans' opener, kept disabled while purchases are
 * closed) lose their side bars and their grounds. The AI error takes the warning's form (no ground, its ink, role and live
 * region kept; the bar's 3 px join its left padding); the partial refinement takes the notice's form (the kit's hairline
 * above; the bar's 3 px join its left padding, the hairline's 1 px comes out of its top). Not one word, condition or handler
 * changes. The states are FORCED here (an AI error and a partial refinement need the AI service), not walked.
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import DossierSessionNotices from '../../src/components/dossier/DossierSessionNotices.jsx';

afterEach(() => cleanup());

describe("the dossier's session notices are written on the paper", () => {
  test('the AI error: no ground, no side bar; its role, live region and plans\' opener stay', () => {
    render(<DossierSessionNotices aiError="Not enough credits." aiErrorIsCredits openCreditsMoment={() => {}} />);
    const alert = screen.getByRole('alert');
    expect(alert.style.borderLeft || '', 'no side bar').toBe('');
    expect(alert.style.background || alert.style.backgroundColor || '', 'no ground').toBe('');
    expect(alert.style.padding, 'the bar\'s 3 px in the left padding').toBe('8px 12px 8px 15px');
    expect(alert.getAttribute('aria-live')).toBe('assertive');
    expect(alert.textContent).toContain('Not enough credits.');
    // The plans' opener is drawn by the launch switch's own rule (`Button.jsx`: with the launch controls hidden, a press that
    // carries the launch pill is not drawn), as on the base; untouched here.
  });

  test('the partial refinement: no ground, no side bar; the kit\'s hairline above', () => {
    render(<DossierSessionNotices showNarrative partialFailure={{ failedFields: ['history'] }} />);
    const note = screen.getByText('Some parts were not enhanced and keep their simulated text: History.');
    expect(note.style.borderLeft || '', 'no side bar').toBe('');
    expect(note.style.background || note.style.backgroundColor || '', 'no ground').toBe('');
    expect(note.style.borderTop, 'the kit\'s hairline above').toBe('1px solid rgb(200, 184, 154)');
    expect(note.style.padding, 'the words keep their place').toBe('5px 0px 6px 13px');
  });
});
