/** @vitest-environment jsdom */
/**
 * LOOK PANELS 1, part 3: THE EXPORT'S SHEET IN THE NEW LOOK (the guard of its mount).
 *
 * The owner's order of 2026-12-14 ("get rid of the old look now in favor for the new look on all surfaces"); the look's
 * laws: no filled box, no rounded corner, no shadow, no icon that is not a logo, no new colour. The export's sheet
 * (`src/components/settlement/ExportSheet.jsx`, opened by "Export Dossier" on a saved page and by a made draft's export)
 * stands as one sheet of the page's paper over the dimmed page, ruled by hairlines in the page's own ink: no shadow, no
 * icon; each kind of export an entry ruled off from the next, the picked one marked by its tick as before; the close a
 * verb. Every word, tip, choice and control is kept.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, within } from '@testing-library/react';

afterEach(cleanup);

const storeState = { phase: 'draft', eventLog: [], aiSettlement: { any: true } };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

const HAIRLINE = /1px solid var\(--oc-ink-hairline\)/;

async function mountSheet(extra = {}) {
  const ExportSheet = (await import('../../src/components/settlement/ExportSheet.jsx')).default;
  const props = { open: true, onClose: vi.fn(), onExport: vi.fn(), onExportFoundry: vi.fn(), exporting: false, ...extra };
  const view = render(<ExportSheet {...props} />);
  // RE-AIMED (POP-UPS 7, K2: the sheet unfolds in place): was view.getByRole('dialog').
  const dialog = view.getByRole('region', { name: 'Export dossier' });
  return { view, dialog, sheet: dialog.firstChild, props };
}

describe('the export sheet is one ruled sheet in the new look', () => {
  test('the sheet: no shadow, no rounded corner, an edge of hairline; no icon anywhere in it', async () => {
    const { dialog, sheet } = await mountSheet();
    expect(sheet.style.boxShadow, 'no shadow').toBe('');
    expect(sheet.style.borderRadius, 'no rounded corner').toBe('');
    // RE-AIMED (POP-UPS 7, K2: no box in the page's flow): was sheet.style.border, an edge all round; a hairline above and below.
    expect(sheet.style.borderTop, 'an edge of hairline').toMatch(HAIRLINE);
    expect(sheet.style.borderBottom, 'an edge of hairline').toMatch(HAIRLINE);
    expect(dialog.querySelectorAll('svg').length, 'no icon').toBe(0);
  });

  test('each kind of export is an entry: no fill, no box, ruled off by a hairline; its words and tick kept', async () => {
    storeState.phase = 'canon'; // the four kinds are an old canon settlement's alone (sheet 10 row 1200)
    const { dialog } = await mountSheet();
    storeState.phase = 'draft';
    const entries = [...dialog.querySelectorAll('button[aria-pressed]')].filter((b) => b.title !== '' && !/^(PDF|Foundry module|Without narrative|With narrative)$/.test(b.textContent));
    expect(entries.length).toBeGreaterThanOrEqual(3);
    for (const e of entries) {
      expect(e.style.background, 'no fill (a button says none)').toMatch(/^(none)?$/);
      expect(e.style.backgroundColor, 'no fill').toMatch(/^(transparent|initial)?$/);
      expect(e.style.border, 'no box').toMatch(/^(none|0(px)?( none)?)?$/);
      expect(e.style.borderBottom).toMatch(HAIRLINE);
    }
    const picked = entries.filter((e) => e.getAttribute('aria-pressed') === 'true');
    expect(picked.length).toBe(1);
    expect(picked[0].textContent).toContain('✓');
    expect(dialog.textContent).not.toContain('Available once the settlement is canonized.'); // anchored: the entries above
  });

  // sheet 10 row 1205: one word for leaving the part
  test('the way out is "Cancel", and it closes', async () => {
    const { dialog, props } = await mountSheet();
    expect(within(dialog).queryByRole('button', { name: 'Close' })).toBeNull(); // anchored: the Cancel below
    const close = within(dialog).getByRole('button', { name: 'Cancel' });
    fireEvent.click(close);
    expect(props.onClose).toHaveBeenCalled();
  });

  test('a pick, the format, the source and the export still work', async () => {
    const { dialog, props } = await mountSheet();
    fireEvent.click(within(dialog).getByRole('button', { name: /With narrative/ }));
    fireEvent.click(within(dialog).getByRole('button', { name: /^Export / }));
    expect(props.onExport).toHaveBeenCalledWith('draft_brief', true);
    fireEvent.click(within(dialog).getByRole('button', { name: /Foundry module/ }));
    fireEvent.click(within(dialog).getByRole('button', { name: /^Export / }));
    expect(props.onExportFoundry).toHaveBeenCalled();
  });
});
