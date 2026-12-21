/**
 * LOOK 2, row H1 (docs/chair/2026-12-21/twenty-fifth/look/STATE.md): the eye's failure lines (what the players' page
 * withholds), in the approved form: what was not done, then "Try again.". A HELD line: a commit of its own.
 */
import { describe, it, expect } from 'vitest';
import { EYE_FAILED } from '../../src/components/editKit/PartMarks.jsx';

describe('the eye\'s failure lines, in the approved form', () => {
  it('reads what was not done, then Try again.', () => {
    expect(EYE_FAILED.hide).toBe('This was not hidden. Try again.');
    expect(EYE_FAILED.show).toBe('This was not shown. Try again.');
  });
});
