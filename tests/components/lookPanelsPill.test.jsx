/** @vitest-environment jsdom */
/**
 * LOOK PANELS 5, unit 3: THE SHARED PILL IN THE NEW LOOK (the guard of the shared part's mount).
 *
 * The owner's order of 2026-12-14 and the look's laws: no filled box, no rounded corner, no icon outside the map. The
 * shared pill (`primitives/Pill.jsx`) is a word in the run of the line, as the shared badge is: the ground a caller hands
 * is not drawn; the ink a caller hands stays (it is the page's existing ink), and without one the pill takes the root's
 * secondary ink. Inside the map's gate the caller's icon stands as before. Every word, attribute and layout prop kept.
 */
import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import Pill from '../../src/components/primitives/Pill.jsx';
import { IconsContext } from '../../src/components/primitives/IconsContext.js';

afterEach(cleanup);

describe('the shared pill is a word on the paper', () => {
  test('a handed ground is not drawn; no corner; no side inset; the handed ink and the words kept', () => {
    const v = render(<Pill bg="#FBF5E6" color="#6b4f1a" data-testid="p">Open</Pill>);
    const pill = v.getByTestId('p');
    expect(['', 'none', 'transparent'], 'no fill').toContain(pill.style.background);
    expect(['', 'transparent', 'initial'], 'no fill').toContain(pill.style.backgroundColor);
    expect(['', '0', '0px'], 'no corner').toContain(pill.style.borderRadius);
    expect(pill.style.padding).toBe('2px 0px');
    expect(pill.style.color).toBe('rgb(107, 79, 26)');
    expect(pill.textContent).toBe('Open');
  });

  test('without a handed ink the pill takes the root\'s secondary ink; the corner layout and a caller\'s style kept', () => {
    const v = render(<Pill absolute style={{ top: 4 }} data-testid="p">-20%</Pill>);
    const pill = v.getByTestId('p');
    expect(pill.style.color).toBe('var(--oc-ink-secondary)');
    expect(pill.style.position).toBe('absolute');
    expect(pill.style.top).toBe('4px');
  });

  test('the icon: outside the map not drawn, inside the map\'s gate drawn as before', () => {
    const icon = <svg data-testid="pill-icon" />;
    const out = render(<Pill icon={icon}>Open</Pill>);
    expect(out.queryAllByTestId('pill-icon').length, 'no icon outside the map').toBe(0);
    cleanup();
    const inside = render(<IconsContext.Provider value={true}><Pill icon={icon}>Open</Pill></IconsContext.Provider>);
    expect(inside.getByTestId('pill-icon')).toBeTruthy();
  });
});
