/** @vitest-environment jsdom */
/**
 * reportInPlace.test.jsx: K6, THE REPORT FORM UNFOLDS IN PLACE (POP-UPS 7, unit (5); the owner's order of 13:01:52 UTC on
 * 2026-12-20: the sign-in is the one pop-up the site keeps). The form is drawn in the page's flow right after the press that
 * opened it: no fixed layer, no dimmed ground, no dialog, nothing modal. Its words are unchanged. Where the host hands a line
 * (the Gallery's bookmark) its Cancel and "Send report" are action lines; elsewhere (the party page's foot) they stay buttons.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import GalleryReportDialog from '../../src/components/gallery/GalleryReportDialog.jsx';
import { ActionLine } from '../../src/components/organic/ActionLine.jsx';

afterEach(cleanup);

const auth = { user: { id: 'u1', email: 'r@example.com' } };
const dossier = { id: 'd1', name: 'Holdfast' };

describe('K6: the report form in the page flow', () => {
  test('no layer, no dialog: a form named as before, right after its press', () => {
    const { container } = render(<div><GalleryReportDialog dossier={dossier} auth={auth} onReport={vi.fn()} /></div>);
    act(() => { fireEvent.click(screen.getByRole('button', { name: /Report/i })); });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(container.querySelector('.oc-m-warmdim')).toBeNull();
    expect([...container.querySelectorAll('*')].some((el) => el.style.position === 'fixed')).toBe(false);
    const form = screen.getByRole('form', { name: 'Report settlement' });
    const press = screen.getByRole('button', { name: /^Report/ });
    expect(press.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(form.textContent).toContain('Reports go to the site\u2019s team.');
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Send report' })).toBeTruthy();
  });

  test('the first field takes the mark; Escape inside folds it and the mark goes back to the press', () => {
    render(<GalleryReportDialog dossier={dossier} auth={auth} onReport={vi.fn()} />);
    const press = screen.getByRole('button', { name: /Report/i });
    press.focus();
    act(() => { fireEvent.click(press); });
    const form = screen.getByRole('form', { name: 'Report settlement' });
    expect(form.contains(document.activeElement)).toBe(true);
    act(() => { fireEvent.keyDown(document.activeElement, { key: 'Escape' }); });
    expect(screen.queryByRole('form', { name: 'Report settlement' })).toBeNull();
    expect(document.activeElement).toBe(press);
  });

  test('in a host that hands a line, Cancel and Send report are action lines; Send sends', async () => {
    const onReport = vi.fn().mockResolvedValue(true);
    render(<GalleryReportDialog dossier={dossier} auth={auth} onReport={onReport}
      trigger={({ onClick, disabled }) => <ActionLine words="Report" onClick={onClick} disabled={!!disabled} />} />);
    act(() => { fireEvent.click(screen.getByRole('button', { name: 'Report' })); });
    const send = screen.getByRole('button', { name: 'Send report' });
    const cancel = screen.getByRole('button', { name: 'Cancel' });
    expect(send.closest('.lk-act')).toBeTruthy();
    expect(cancel.closest('.lk-act')).toBeTruthy();
    await act(async () => { fireEvent.click(send); });
    expect(onReport).toHaveBeenCalledWith(dossier, 'unsafe_content', '');
    expect(screen.queryByRole('form', { name: 'Report settlement' })).toBeNull();
  });
});
