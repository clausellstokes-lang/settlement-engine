/** @vitest-environment jsdom */
/**
 * tests/design/compendiumHubPhone.test.jsx — P18 of the sixteenth chair's site defects
 * (section C): the Compendium hub can be read on a phone.
 *
 * Measured before the cure at /compendium, signed out, 390 wide: three columns of
 * 100 px tiles, the names wrapping inside them. The owner's word of 2026-11-10 ("three
 * columns not three rows") set the desktop grid, and the chair's H1 of that night left
 * the phone to "three columns on a phone too if the lettering holds the type floor,
 * else two, decided by the screens". The screens decided: two on a phone. The desktop
 * grid keeps its three columns (tests/ui/compendiumPanel.smoke.test.jsx pins it).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => true, getIsMobile: () => true }));

const { CompendiumHubGrid } = await import('../../src/components/compendium/CompendiumDashboard.jsx');

const SECTIONS = Array.from({ length: 12 }, (_, i) => ({ slug: `s${i}`, tab: `t${i}`, label: `Section ${i}` }));

describe('P18: the Compendium hub on a phone', () => {
  afterEach(() => cleanup());

  it('lays the twelve drawers in two columns at phone width', () => {
    const { container } = render(<CompendiumHubGrid sections={SECTIONS} onOpen={() => {}} />);
    const grid = container.querySelector('[data-compendium-grid]');
    expect(grid.style.gridTemplateColumns).toBe('repeat(2, minmax(0, 1fr))');
    expect(grid.querySelectorAll('li')).toHaveLength(12);
  });
});
