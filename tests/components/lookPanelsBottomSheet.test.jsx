/** @vitest-environment jsdom */
/**
 * LOOK PANELS 6, unit 3: THE SHARED BOTTOM SHEET IN THE NEW LOOK (the guard of the shared part's mount).
 *
 * The owner's order of 2026-12-14 and the look's laws: no rounded corner, no shadow, no header band. The shared bottom
 * sheet (`primitives/BottomSheet.jsx`) is one sheet of the paper over the dimmed page, as the export's sheet is: square,
 * no shadow, its top edge and the rule under its head the root's hairline (the forge's gold rim when the editor's halo is
 * lit), the head on the sheet's own paper, the title and the close in the page's inks. The scrim, the trigger, the
 * dialog's role, name and focus contract, the close's name and glyph, and every word are unchanged.
 */
import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import BottomSheet from '../../src/components/primitives/BottomSheet.jsx';
import { IconsContext } from '../../src/components/primitives/IconsContext.js';

afterEach(cleanup);

const NO_FILL = ['', 'none', 'transparent'];

function opened(props = {}) {
  const v = render(<BottomSheet title="Filters" count={2} {...props}><p>body</p></BottomSheet>);
  fireEvent.click(v.getByRole('button', { name: /Filters/ }));
  const sheet = v.getByRole('dialog');
  return { ...v, sheet, head: sheet.querySelector(':scope > header') };
}

describe('the shared bottom sheet is one sheet of the paper', () => {
  test('the sheet: square, no shadow, its top edge the root\'s hairline', () => {
    const { sheet } = opened();
    for (const corner of ['borderTopLeftRadius', 'borderTopRightRadius', 'borderRadius']) {
      expect(['', '0', '0px'], `no corner (${corner})`).toContain(sheet.style[corner]);
    }
    expect(['', 'none'], 'no shadow').toContain(sheet.style.boxShadow);
    expect(sheet.style.borderTop).toBe('1px solid var(--oc-ink-hairline)');
  });

  test('the head: no band, no corner, the rule under it the root\'s hairline; the inks the page\'s', () => {
    const { head } = opened();
    expect(NO_FILL, 'no band').toContain(head.style.background);
    expect(NO_FILL, 'no band').toContain(head.style.backgroundColor);
    expect(['', '0', '0px'], 'no corner').toContain(head.style.borderTopLeftRadius);
    expect(head.style.borderBottom).toBe('1px solid var(--oc-ink-hairline)');
    expect(head.querySelector('h2').style.color).toBe('var(--oc-ink-deepest)');
    const close = head.querySelector('button[aria-label="Close"]');
    expect(close.style.color).toBe('var(--oc-ink-secondary)');
    // LOOK PANELS 7, unit (a) (the twenty-first chair's seating message, point 5 (2); T-42 point 4): outside the map's
    // gate the close prints its spoken name, as the shared door does; the name and the 44 floor kept.
    expect(close.textContent).toBe('Close');
    expect(close.style.minWidth).toBe('44px');
    expect(close.style.minHeight).toBe('44px');
  });

  test('inside the map\'s gate the close is the icon it was', () => {
    const v = render(
      <IconsContext.Provider value={true}>
        <BottomSheet title="Filters"><p>body</p></BottomSheet>
      </IconsContext.Provider>,
    );
    fireEvent.click(v.getByRole('button', { name: /Filters/ }));
    const close = v.getByRole('dialog').querySelector('header button[aria-label="Close"]');
    expect(close.querySelector('svg')).not.toBeNull();
    expect(close.textContent).toBe('');
  });

  test('the halo lit keeps the forge\'s gold rim, square and with no shadow', () => {
    const { sheet } = opened({ editorHalo: true });
    expect(sheet.style.borderTop).not.toBe('1px solid var(--oc-ink-hairline)');
    expect(sheet.style.borderTop.startsWith('1px solid')).toBe(true);
    expect(['', 'none'], 'no shadow').toContain(sheet.style.boxShadow);
    expect(['', '0', '0px'], 'no corner').toContain(sheet.style.borderTopLeftRadius);
  });

  test('the words, the name and the close kept', () => {
    const { sheet, getByRole, queryByRole } = opened();
    expect(sheet.getAttribute('aria-modal')).toBe('true');
    expect(document.getElementById(sheet.getAttribute('aria-labelledby')).textContent).toBe('Filters');
    expect(sheet.textContent).toContain('body');
    fireEvent.click(getByRole('button', { name: 'Close' }));
    expect(queryByRole('dialog')).toBeNull();
  });
});
