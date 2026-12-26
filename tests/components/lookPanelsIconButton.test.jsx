/** @vitest-environment jsdom */
/**
 * LOOK PANELS 4, P4-1: THE SHARED ICON BUTTON IN THE NEW LOOK (the chair's ruling of the table, 10:07 UTC on
 * 2026-12-15; T-42 point 4 (c)).
 *
 * Outside the map's gate (`useIconsOn`, which only the map's subtree opens) the shared icon button prints a word, the
 * first word of its spoken name, or the word its caller hands it; no glyph and no icon stand alone; the spoken name and
 * the tip are not changed by one letter; the quiet form (no filled box, no rounded corner, no shadow) and the pressed
 * area's floor (the old box at a desk, 44 on a phone). INSIDE THE GATE the old form stands, byte for byte.
 */
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import IconButton from '../../src/components/primitives/IconButton.jsx';
import { IconsContext } from '../../src/components/primitives/IconsContext.js';
import { dayOf } from '../helpers/dayColour.js';

afterEach(cleanup);

const Sword = ({ size }) => <svg data-testid="lucide" width={size} />;
const inMap = (node) => <IconsContext.Provider value={true}>{node}</IconsContext.Provider>;

function quiet(el) {
  expect(['', 'none', 'transparent']).toContain(el.style.background);
  expect(['', 'transparent', 'initial']).toContain(el.style.backgroundColor);
  expect(['', 'none', '0', '0px']).toContain(el.style.border);
  expect(['', '0', '0px']).toContain(el.style.borderRadius);
  expect(['', 'none']).toContain(el.style.boxShadow);
}

describe('the shared icon button in the new look', () => {
  test('outside the gate a glyph caller prints the first word of its spoken name; no glyph; the name and tip kept', () => {
    const v = render(<IconButton glyph="×" label="Clear search" tone="ghost" size="sm" />);
    const b = v.getByRole('button', { name: 'Clear search' });
    expect(b.textContent).toBe('Clear');
    expect(b.getAttribute('title')).toBe('Clear search');
    quiet(b);
  });

  test('outside the gate an Icon caller prints its word and draws no icon', () => {
    const v = render(<IconButton Icon={Sword} label="Dismiss this warning" tone="danger" />);
    expect(v.queryByTestId('lucide')).toBeNull();
    expect(v.getByRole('button', { name: 'Dismiss this warning' }).textContent).toBe('Dismiss');
  });

  test('a word the caller hands is printed in place of the first word; the spoken name unchanged', () => {
    const v = render(<IconButton glyph="✓" word="Helpful" label="Answer was helpful" />);
    expect(v.getByRole('button', { name: 'Answer was helpful' }).textContent).toBe('Helpful');
  });

  test('a first word that ends in a stop prints without it', () => {
    const v = render(<IconButton glyph="✓" label="Delayed: matures in 2 ticks" disabled />);
    expect(v.getByRole('button').textContent).toBe('Delayed');
  });

  test('the pressed area keeps the old box as its floor', () => {
    const v = render(<IconButton glyph="×" label="Close" size="lg" />);
    const b = v.getByRole('button');
    expect(b.style.minWidth).toBe('36px');
    expect(b.style.minHeight).toBe('36px');
  });

  test('a toggle keeps aria-pressed', () => {
    const v = render(<IconButton glyph="✓" label="Approve" pressed />);
    expect(v.getByRole('button').getAttribute('aria-pressed')).toBe('true');
  });

  test('inside the gate the old form stands, byte for byte', () => {
    const OLD_GLYPH = '<button type="button" aria-label="Close" title="Close" class="oc-m-press sf-btn" style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;--sf-btn-bg:transparent;--sf-btn-hover-bg:rgba(160,118,42,0.08);color:#6b5340;border:1px solid transparent;border-radius:4px;cursor:pointer;opacity:1;transition:background 120ms, border-color 120ms"><span aria-hidden="true" style="font-size:15px;line-height:1;font-weight:700">×</span></button>';
    expect(dayOf(renderToStaticMarkup(inMap(<IconButton glyph="×" label="Close" tone="ghost" />)))).toBe(OLD_GLYPH); // by day, to the byte: its ink has a name since the dark look
    const icon = renderToStaticMarkup(inMap(<IconButton Icon={Sword} label="Undo" />));
    expect(icon).toContain('data-testid="lucide"');
    expect(icon).toContain('border-radius:4px');
  });
});
