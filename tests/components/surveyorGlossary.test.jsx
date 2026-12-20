/** @vitest-environment jsdom */
/**
 * surveyorGlossary.test.jsx — W-GUIDE-2 §6 "what am I reading?" affordance contract.
 *
 * Pins the honesty gate (a word with no backing glossary entry is never made
 * clickable), the popover open/close a11y, the code-truthful definition, and the
 * Compendium deep-link (?tab= + #anchor).
 */

import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import SurveyorGlossary from '../../src/components/guidance/SurveyorGlossary.jsx';
import { glossaryEntryFor } from '../../src/domain/display/glossary.js';

describe('SurveyorGlossary — the in-place glossary affordance', () => {
  afterEach(() => cleanup());

  it('renders an accessible trigger for a real glossary term', () => {
    render(<SurveyorGlossary id="stability-strained">Strained</SurveyorGlossary>);
    const trigger = screen.getByRole('button', { name: /what is/i });
    expect(trigger).toBeTruthy();
    expect(screen.getByText('Strained')).toBeTruthy();
  });

  it('honesty gate: an unknown id renders children as PLAIN text (no button)', () => {
    render(<SurveyorGlossary id="no-such-term">Mystery</SurveyorGlossary>);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Mystery')).toBeTruthy();
  });

  it('honesty gate: an unknown id with no children renders nothing', () => {
    const { container } = render(<SurveyorGlossary id="no-such-term" />);
    expect(container.firstChild).toBeNull();
  });

  // RE-AIMED BY POP-UPS 1, unit (3) (the owner's order of 13:01 UTC on 2026-12-20, "the only pop up in the whole site is now just
  // the sign in"): the note unfolds in place, the note the word controls; was: opens a dialog
  it('unfolds its note in place with the code-truthful definition and a Compendium deep-link', () => {
    render(<SurveyorGlossary id="stability-strained">Strained</SurveyorGlossary>);
    fireEvent.click(screen.getByRole('button', { name: /what is/i }));
    const word = screen.getByRole('button', { name: /what is/i });
    const note = document.getElementById(word.getAttribute('aria-controls'));
    expect(note).toBeTruthy();
    // The definition IS the code BAND_HINT (never invented).
    const entry = glossaryEntryFor('stability-strained');
    expect(screen.getByText(entry.definition)).toBeTruthy();
    const link = screen.getByRole('link', { name: /compendium/i });
    // The section's own page (the owner, 2026-11-10: each compendium section is a page).
    // (The pattern admits no query string, so no ?tab= address can pass it.)
    expect(link.getAttribute('href')).toMatch(/^\/compendium\/[a-z-]+#[a-z0-9-]+$/);
  });

  // RE-AIMED BY POP-UPS 1, unit (3): Escape folds the note in place; was: Escape closes the dialog
  it('Escape folds the note', () => {
    render(<SurveyorGlossary id="capture-capture">Capture</SurveyorGlossary>);
    const word = screen.getByRole('button', { name: /what is/i });
    fireEvent.click(word);
    expect(document.getElementById(word.getAttribute('aria-controls'))).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(word.getAttribute('aria-expanded')).toBe('false');
    expect(document.querySelector('.lk-note')).toBeNull();
  });
});
