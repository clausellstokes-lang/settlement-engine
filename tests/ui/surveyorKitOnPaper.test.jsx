/** @vitest-environment jsdom */

/**
 * tests/ui/surveyorKitOnPaper.test.jsx: CARDS 4, GROUP (f) (the chair's seating word of 2026-12-20). The Surveyor's panels' kit
 * (`surveyorPanelKit.jsx`; its refusal note says what a refused request was charged) loses its two side bars. The refusal note
 * takes the warning's form (its 2 px bar joins its left padding; its role, ink and words kept); the musings stand in the kit's
 * Quotation (`.lk-quote`, on the same element), as the analyst's do. Not one word or `data-` attribute changes. Both states need
 * the AI service: FORCED here, not walked.
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { RefusalNote, MusingsBlock } from '../../src/components/surveyor/surveyorPanelKit.jsx';

afterEach(() => cleanup());

describe("the Surveyor's refusal note and musings are written on the paper", () => {
  test('the refusal note: no side bar, its 2 px in its padding; its role and words stay', () => {
    render(<RefusalNote error="The Surveyor cannot do that here." refusalClass="stage_disabled" />);
    const note = screen.getByTestId('surveyor-refusal');
    expect(note.style.borderLeft || '', 'no side bar').toBe('');
    expect(note.style.paddingLeft, 'the bar\'s 2 px in its padding').toBe('10px');
    expect(note.getAttribute('role')).toBe('status');
    expect(note.textContent).toBe('The Surveyor cannot do that here.Nothing was charged.');
  });

  test('the musings: the kit\'s quotation on the same element, no side bar', () => {
    render(<MusingsBlock musings={[{ text: 'Perhaps the river floods.' }]} />);
    const m = screen.getByTestId('surveyor-musings');
    expect(m.style.borderLeft || '', 'no side bar').toBe('');
    expect(m.tagName).toBe('DIV');
    expect(m.classList.contains('lk-quote'), 'the kit\'s quotation').toBe(true);
    expect(m.textContent).toContain('The Surveyor muses · suggestions, not the record');
  });
});
