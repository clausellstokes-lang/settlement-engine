import { describe, it, expect } from 'vitest';
import { printedNotes } from '../../../src/domain/display/buildersNotes.js';
import { newsReasonPhrases, notesBeyondLine } from '../../../src/domain/display/newsBody.js';

describe('the notes the feed keeps and no page prints', () => {
  it('leaves out the three and keeps the rest', () => {
    const notes = [
      "Ashford's strategy chooser reached for the economic_pressure lever rather than a war move.",
      'The economic_pressure lever presses Penshaw: a bounded resentment/trust nudge.',
      'Occupation count fell from 2 to 0; the burden is no longer renewed.',
      'The granaries are full.',
    ];
    expect(printedNotes(notes)).toEqual(['The granaries are full.']);
    expect(newsReasonPhrases({ reasons: notes })).toEqual(['The granaries are full.']);
    expect(printedNotes(undefined)).toEqual([]);
  });

  it('leaves out a note that repeats the line above it', () => {
    expect(notesBeyondLine(['Trade ties can form.', 'The road is open.'], 'Trade ties can form.')).toEqual(['The road is open.']);
    expect(notesBeyondLine(['The road is open.'], '')).toEqual(['The road is open.']);
  });
});
