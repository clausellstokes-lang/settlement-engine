/** @vitest-environment jsdom */
/**
 * galleryReportDialogLine.test.jsx: THE REPORT BOX SAYS WHO READS A REPORT, IN THE OWNER'S LATER APPROVED WORDS.
 *
 * The chair's ruling of 2026-12-21 (WORDS 3, the later sheet over the earlier cut): the line under the report's
 * fields reads "Reports go to the site's team." letter for letter, where the old line stood; the old words
 * "Reports are reviewed by developer/admin accounts." are gone.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import GalleryReportDialog from '../../src/components/gallery/GalleryReportDialog.jsx';

afterEach(cleanup);

describe('the report box names who reads a report', () => {
  test('the line stands under the fields, before the actions, in the approved words', () => {
    render(<GalleryReportDialog dossier={{ id: 'd1', name: 'Holdfast' }} auth={{ user: { id: 'u1', email: 'r@example.com' } }} onReport={vi.fn()} />);
    act(() => { fireEvent.click(screen.getByRole('button', { name: /Report/i })); });
    // RE-AIMED (POP-UPS 7, K6: the form unfolds in place): was getByRole('dialog', ...).
    const dialog = screen.getByRole('form', { name: /Report settlement/i });
    const line = [...dialog.querySelectorAll('div')].find((d) => d.textContent.trim() === 'Reports go to the site\u2019s team.');
    expect(line, 'the line is drawn in the form').toBeTruthy();
    // Under the fields: after the last field's label, before the send button.
    const labels = [...dialog.querySelectorAll('label')];
    expect(labels.length).toBeGreaterThan(0);
    const lastLabel = labels[labels.length - 1];
    expect(lastLabel.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const send = screen.getByRole('button', { name: 'Send report' });
    expect(line.compareDocumentPosition(send) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // anchored: the dialog drew the line above, so the old words' absence is read on a drawn page.
    expect(dialog.textContent).not.toContain('Reports are reviewed by developer/admin accounts.');
  });
});
