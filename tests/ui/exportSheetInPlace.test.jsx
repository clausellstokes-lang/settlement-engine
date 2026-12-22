/** @vitest-environment jsdom */
/**
 * exportSheetInPlace.test.jsx: K2, THE EXPORT'S CHOICES UNFOLD IN PLACE (POP-UPS 7, unit (5); the owner's order of 13:01:52 UTC
 * on 2026-12-20: the sign-in is the one pop-up the site keeps). The export's sheet is a part of the page's flow: no fixed layer,
 * no dimmed ground, no dialog, nothing modal, no box (a hairline above and below). Every word, choice and control is kept. The
 * mark goes to its title when it opens; Escape inside it answers Close.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';

afterEach(cleanup);

const storeState = { phase: 'draft', eventLog: [], aiSettlement: null };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

describe('K2: the export sheet in the page flow', () => {
  test('no layer, no dialog, no box: a part named by its title, its controls kept', async () => {
    const ExportSheet = (await import('../../src/components/settlement/ExportSheet.jsx')).default;
    const { container } = render(<ExportSheet open onClose={vi.fn()} onExport={vi.fn()} exporting={false} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    const all = [container, ...container.querySelectorAll('*')];
    expect(all.some((el) => el.style?.position === 'fixed')).toBe(false);
    expect(all.some((el) => /rgba\(28, ?20, ?9, ?0\.5\)/.test(el.style?.background || ''))).toBe(false);
    const part = screen.getByRole('region', { name: 'Export dossier' });
    expect(part.getAttribute('aria-modal')).toBeNull();
    // no box: neither the part nor its sheet draws an edge all round (the blots keep their own outlines)
    for (const el of [part, part.firstChild]) expect(el.style.border || '').toBe('');
    expect(part.firstChild.style.borderTop).toMatch(/1px solid/);
    expect(part.contains(document.activeElement)).toBe(true);
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull(); // sheet 10 row 1205: "Cancel" is the one way out
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Export / })).toBeTruthy();
  });

  test('Escape inside answers Close; Escape elsewhere does nothing to it', async () => {
    const ExportSheet = (await import('../../src/components/settlement/ExportSheet.jsx')).default;
    const onClose = vi.fn();
    render(<div><button type="button">elsewhere</button><ExportSheet open onClose={onClose} onExport={vi.fn()} exporting={false} /></div>);
    fireEvent.keyDown(screen.getByRole('button', { name: 'elsewhere' }), { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole('button', { name: 'Cancel' }), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
