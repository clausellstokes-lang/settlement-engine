/**
 * @vitest-environment jsdom
 *
 * verbHintPlace.test.jsx: A HINT'S PANEL STAYS INSIDE THE WINDOW (LOOK LEDGER 7, unit K6; E-71 point 5 (c); ruled on the
 * measure by the eighteenth chair). A verb that carries a hint places the hint, when it is shown (a pointer in, the focus
 * in), through the kit's own measure of the "?" (Devices.jsx :: pillTipPlace, its horizontal part): the whole panel 8 px
 * inside each edge of the window; where it fits as it stands, no offset and its own width. The main verb's hint, static
 * under the verb, is not placed. The boxes are the measure's own (the verb at the left, the middle and the right of a page
 * at 1440, 390 and 320; a panel 309 px wide), handed to the elements as their layout. Each arm has a plant that reds it.
 */
import React from 'react';
import { act } from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Verb } from '../../src/components/organic/Devices.jsx';

const PANEL = 309;
const EDGE = 8;
const CASES = [[1440, 'left', 160], [1440, 'middle', 679], [1440, 'right', 1198], [390, 'left', 24], [390, 'middle', 155],
  [390, 'right', 287], [320, 'left', 24], [320, 'middle', 120], [320, 'right', 217]];

afterEach(cleanup);

/** Renders a hinted verb at `left` in a window `width` wide, shows its hint by `how`, and reads where its panel stands. */
async function shown(width, left, how, main = false) {
  window.innerWidth = width;
  const { container } = render(<Verb id="polish" onAction={() => {}} main={main} hint="Writes the whole dossier again from the record.">Polish with AI</Verb>);
  const line = container.querySelector('.lk-verbline');
  const tip = container.querySelector('.lk-verb__hint');
  line.getBoundingClientRect = () => ({ left, right: left + 110, top: 100, bottom: 120, width: 110, height: 20, x: left, y: 100 });
  tip.getBoundingClientRect = () => {
    const cap = parseFloat(tip.style.getPropertyValue('--lk-hint-width'));
    const w = Number.isFinite(cap) ? Math.min(cap, PANEL) : PANEL;
    const x = parseFloat(tip.style.getPropertyValue('--lk-hint-x')) || 0;
    return { left: left + x, right: left + x + w, top: 120, bottom: 180, width: w, height: 60, x: left + x, y: 120 };
  };
  if (how === 'focus') await act(async () => { container.querySelector('button').focus(); });
  else await act(async () => { fireEvent.pointerEnter(line); });
  const x = tip.style.getPropertyValue('--lk-hint-x');
  const w = tip.style.getPropertyValue('--lk-hint-width');
  const r = tip.getBoundingClientRect();
  return { x, w, left: r.left, right: r.right };
}

describe('(1) the shown panel stands 8 px inside each edge of the window', () => {
  for (const how of ['focus', 'pointer']) {
    test.each(CASES)(`${how}: at %i, the verb at the %s (%i)`, async (width, _at, left) => {
      const p = await shown(width, left, how);
      expect(p.left).toBeGreaterThanOrEqual(EDGE);
      expect(p.right).toBeLessThanOrEqual(width - EDGE);
    });
  }
});

describe('(2) where it fits as it stands, nothing moves', () => {
  test.each(CASES.filter(([w, , l]) => l >= EDGE && l + PANEL <= w - EDGE))('at %i, the verb at the %s: no offset, its own width', async (width, _at, left) => {
    const p = await shown(width, left, 'focus');
    expect(p.x).toBe('');
    expect(p.w).toBe('');
    expect(p.left).toBe(left); // anchored: the panel stands under the verb, where it stood
  });
});

describe('(3) the main verb\'s hint, static under the verb, is not placed', () => {
  test('no offset and no width on the main verb\'s hint', async () => {
    const p = await shown(320, 217, 'focus', true);
    expect(p.x).toBe('');
    expect(p.w).toBe('');
  });
});

describe('(4) the sheet reads the two properties, with today\'s values as fallbacks', () => {
  test('left and max-width of the shown hint', async () => {
    const { readFileSync } = await import('node:fs');
    const css = readFileSync('src/styles/organicDevices.css', 'utf8');
    const rule = css.match(/\.lk-verbline:hover > \.lk-verb__hint, \.lk-verbline:focus-within > \.lk-verb__hint \{([^}]*)\}/)[1];
    expect(rule).toContain('left: var(--lk-hint-x, 0)');
    expect(rule).toContain('max-width: var(--lk-hint-width, 18rem)');
  });
});
