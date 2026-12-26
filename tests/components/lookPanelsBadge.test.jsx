/** @vitest-environment jsdom */
/**
 * LOOK PANELS 5, unit 2: THE SHARED BADGE IN THE NEW LOOK (the guard of the shared part's mount).
 *
 * The owner's order of 2026-12-14 and the look's laws: no filled box, no edge box, no rounded corner, no icon outside the
 * map, no new colour. The shared badge (`primitives/Badge.jsx`) is a word in the run of the line, as the state's badge
 * is (LOOK PANELS 1, part 1): each tone one of the page's own inks, read from the root. Its remove control, whose glyph was
 * its only face, prints its spoken name. Inside the map's gate (the icons' context) the old arm stands: the caller's icon
 * and the remove's icon. Every word, size, title and handler kept.
 */
import React from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import Badge from '../../src/components/primitives/Badge.jsx';
import { IconsContext } from '../../src/components/primitives/IconsContext.js';

afterEach(cleanup);

const ROOT_INK = /^var\(--oc-(ink-deepest|ink-strong|ink-body|ink-secondary|rubric|entry|red)\)$/;
const TONES = ['neutral', 'muted', 'gold', 'success', 'warning', 'danger', 'info', 'ai'];

describe('the shared badge is a word in the page\'s inks', () => {
  for (const tone of TONES) {
    for (const size of ['sm', 'md']) {
      test(`${tone}, ${size}: no fill, no edge, no corner; its ink a page ink; its words and title kept`, () => {
        const v = render(<Badge tone={tone} size={size} title="The tip">Great signs</Badge>);
        const badge = v.getByTitle('The tip');
        expect(['', 'none', 'transparent'], 'no fill').toContain(badge.style.background);
        expect(['', 'transparent', 'initial'], 'no fill').toContain(badge.style.backgroundColor);
        expect(['', 'none', '0px', '0'], 'no edge box').toContain(badge.style.border);
        expect(['', '0', '0px'], 'no corner').toContain(badge.style.borderRadius);
        expect(badge.style.color).toMatch(ROOT_INK);
        expect(badge.textContent).toBe('Great signs');
      });
    }
  }

  test('the remove control prints its spoken name, no glyph; its name and handler kept', () => {
    const onRemove = vi.fn();
    const v = render(<Badge onRemove={onRemove} title="Chip">Merchant League</Badge>);
    const remove = v.getByRole('button', { name: 'Remove' });
    expect(remove.textContent).toBe('Remove');
    expect(v.getByTitle('Chip').textContent).toBe('Merchant LeagueRemove');
    expect(remove.querySelector('svg'), 'no icon outside the map').toBeNull();
    fireEvent.click(remove);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  test('inside the map\'s gate the old arm stands: the caller\'s icon and the remove\'s icon', () => {
    const v = render(
      <IconsContext.Provider value={true}>
        <Badge onRemove={() => {}} icon={<svg data-testid="caller-icon" />} title="Chip">Merchant League</Badge>
      </IconsContext.Provider>,
    );
    expect(v.getByTestId('caller-icon')).toBeTruthy();
    const remove = v.getByRole('button', { name: 'Remove' });
    expect(remove.querySelector('svg'), 'the remove keeps its icon inside the gate').not.toBeNull();
    expect(remove.textContent).toBe('');
  });
});
