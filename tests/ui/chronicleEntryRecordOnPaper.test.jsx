/** @vitest-environment jsdom */

/**
 * tests/ui/chronicleEntryRecordOnPaper.test.jsx: CARDS 3, STEP 3 (e), THE RECORDS. A chronicle's entry in the opened log
 * (`ChroniclePanel.jsx`'s entry card) is written on the paper in the record's form (the chair's ruling of 06:56 UTC): the
 * page's own entry, parted from the next by the kit's hairline above it, with no ground, no box and no side bar. Its chips,
 * its time, its words and its "Read full" stay.
 */

import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ChroniclePanel from '../../src/components/ChroniclePanel.jsx';

afterEach(() => cleanup());

describe("a chronicle's entry is written on the paper as a record", () => {
  test('no ground, no box, no side bar; the kit\'s hairline above; its words and its press stay', () => {
    const entry = { id: 'c1', reason: 'progression', mode: 'full', createdAt: '2026-07-19T12:00:00.000Z', thesis: 'The town holds its breath.' };
    render(<ChroniclePanel entries={[entry]} />);
    fireEvent.click(screen.getByRole('button', { name: /Narrative Chronicles/ }));
    const card = screen.getByText('The town holds its breath.').parentElement;
    const s = card.style;
    expect(s.background || s.backgroundColor || '', 'no ground').toBe('');
    expect(s.borderLeft || '', 'no side bar').toBe('');
    expect(s.border || '', 'no box').toBe('');
    expect(s.borderTop, 'the kit\'s hairline above').toMatch(/^1px solid/);
    expect(screen.getByRole('button', { name: /Read full/ }), 'its press stays').toBeTruthy();
    expect(card.textContent).toContain('Progression');
  });
});
