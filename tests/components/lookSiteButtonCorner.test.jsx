/** @vitest-environment jsdom */
/**
 * lookSiteButtonCorner.test.jsx (LOOK SITE 1, unit 1): THE SHARED BUTTON STANDS SQUARE.
 *
 * The look's law (no rounded corner) is cured on the site's pages by the one shared button,
 * in its own file, so that every page takes it at once. Two places keep the corner they had,
 * and each is pinned here beside the square one:
 *   1. the Realm map's subtree (the one place the icons Provider opts in): the map is not
 *      touched and its look does not move;
 *   2. the launch skin (the owner's ruling on Pricing's marks): a launch-locked control and
 *      `variant="launch"` keep the rounded edge the skin was drawn with.
 * The radius token itself is not changed: the map and the launch skin read it.
 */
import React from 'react';
import { describe, it, expect, afterEach, beforeAll } from 'vitest';
import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true'; // the launch-locked controls drawn (lib/launchGate.js :: launchControlsShown; the owner's word of 2026-12-18)
import { render, cleanup, screen } from '@testing-library/react';
import Button from '../../src/components/primitives/Button.jsx';
import AvailableAtLaunchPill from '../../src/components/primitives/AvailableAtLaunchPill.jsx';
import { IconsContext } from '../../src/components/primitives/IconsContext.js';
import { R } from '../../src/components/theme.js';

beforeAll(() => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
});
afterEach(() => cleanup());

const ROUNDED = `${R.sm}px`;
const radiusOf = (name) => screen.getByRole('button', { name }).style.borderRadius;

describe('the shared button is square on the site, rounded only where the map and the launch skin keep it', () => {
  it('every variant drawn on a page of the site has no rounded corner', () => {
    for (const variant of ['primary', 'secondary', 'ghost', 'danger', 'ai', 'aiSolid', 'success', 'warning', 'info', 'gold']) {
      render(<Button variant={variant}>{`Act ${variant}`}</Button>);
      expect(['0', '0px'], `square (${variant})`).toContain(radiusOf(`Act ${variant}`));
    }
  });

  it('inside the Realm map subtree the button keeps the radius token, as before', () => {
    expect(R.sm).toBeGreaterThan(0);
    render(<IconsContext.Provider value={true}><Button>Map act</Button></IconsContext.Provider>);
    expect(radiusOf('Map act')).toBe(ROUNDED);
  });

  it('the launch skin keeps its rounded edge, asked for or worn by the pill', () => {
    render(<Button variant="launch">Pass</Button>);
    expect(radiusOf('Pass')).toBe(ROUNDED);
    render(<Button variant="primary">Buy <AvailableAtLaunchPill /></Button>);
    expect(screen.getByRole('button', { name: /^Buy/ }).style.borderRadius).toBe(ROUNDED);
  });
});
