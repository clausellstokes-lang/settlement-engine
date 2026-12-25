/**
 * @vitest-environment jsdom
 *
 * tests/ui/libraryBulkAlertOnPaper.test.jsx: CARDS 1, STEP 3 (a). THE BULK BAR'S EXPORT ERROR IS WRITTEN ON THE PAPER (the
 * owner's word of 2026-12-20, AA-9 point 4; the chair's ruling of 06:56 UTC: a warning is "the question's form without the
 * answers (its lead in the danger ink, any line under it in the body ink, no ground)").
 *
 * The state is FORCED (no browser road makes a bulk export fail on demand), so this case is a component case and the state is
 * named in STATE as not walked. THE PIN: the alert keeps its role and its words, stands in the danger ink, and draws no ground,
 * no border and no shadow of its own.
 */
import { describe, test, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { RED } from '../../src/components/theme.js';

afterEach(cleanup);

const bulk = {
  selectedIds: new Set(['a', 'b']),
  exportError: 'The export failed. Try again.', deleteConfirm: false,
  setDeleteConfirm: () => {}, clear: () => {},
  addToCampaignBulk: () => {}, canonizeBulk: () => {},
  exportBulk: () => {}, confirmDelete: () => {},
};

describe('the bulk bar\'s export error, on the paper', () => {
  test('the alert keeps its role and words, in the danger ink, with no ground, border or shadow', async () => {
    const BulkActionBar = (await import('../../src/components/settlements/BulkActionBar.jsx')).default;
    render(<BulkActionBar bulk={bulk} campaigns={[]} canManageCampaigns={false} />);
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toBe('The export failed. Try again.');
    const s = alert.style;
    const ink = document.createElement('i').style; ink.color = RED;
    expect(s.color, 'the danger ink').toBe(ink.color);
    expect([s.background, s.backgroundColor, s.border, s.borderLeft, s.boxShadow].filter(Boolean), 'no ground, border or shadow').toEqual([]);
  });
});
