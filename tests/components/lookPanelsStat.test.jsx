/** @vitest-environment jsdom */
/**
 * LOOK PANELS 6, unit 4: THE SHARED STAT IN THE NEW LOOK (the guard of the shared part's mount).
 *
 * The owner's order of 2026-12-14 and the look's laws: no box, no new colour, the page's inks alone. The shared stat
 * (`primitives/Stat.jsx`) was already an unboxed label over a figure; it now reads both inks from the root
 * (`organicVars.css`, which the first paint loads): the label the secondary ink, the figure the deepest ink unless the
 * caller hands a tone. No box, no fill. The words, the sizes and the map's icon gate are unchanged.
 */
import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import Stat from '../../src/components/primitives/Stat.jsx';
import { IconsContext } from '../../src/components/primitives/IconsContext.js';

afterEach(cleanup);

describe('the shared stat is a label over a figure in the page\'s inks', () => {
  test('the label in the secondary ink, the figure in the deepest; no box, no fill', () => {
    const { container } = render(<Stat size="sm" label="Credits" value={12} />);
    const root = container.firstElementChild;
    const [label, value] = root.firstElementChild.children;
    expect(label.textContent).toBe('Credits');
    expect(label.style.color).toBe('var(--oc-ink-secondary)');
    expect(value.textContent).toBe('12');
    expect(value.style.color).toBe('var(--oc-ink-deepest)');
    for (const el of [root, root.firstElementChild, label, value]) {
      expect(['', 'none', 'transparent'], 'no fill').toContain(el.style.background);
      expect(['', 'none', '0', '0px'], 'no edge').toContain(el.style.border);
    }
  });

  test('a handed tone stays; the icon only inside the map\'s gate', () => {
    const Icon = () => <svg data-testid="stat-icon" />;
    const out = render(<Stat label="Warnings" value={3} tone="#8B2E2E" icon={Icon} />);
    expect(out.container.firstElementChild.firstElementChild.children[1].style.color).toBe('rgb(139, 46, 46)');
    expect(out.queryAllByTestId('stat-icon').length, 'no icon outside the map').toBe(0);
    cleanup();
    const inside = render(<IconsContext.Provider value={true}><Stat label="Warnings" value={3} icon={Icon} /></IconsContext.Provider>);
    expect(inside.getByTestId('stat-icon')).toBeTruthy();
  });
});
