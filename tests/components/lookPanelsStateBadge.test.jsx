/** @vitest-environment jsdom */
/**
 * LOOK PANELS 1, part 1: THE STATE'S BADGE IN THE NEW LOOK (the guard of its mount).
 *
 * The owner's order of 2026-12-14 ("get rid of the old look now in favor for the new look on all
 * surfaces"); the look's laws: no filled box, no pill, no rounded corner, no shadow, no new colour.
 * The shared state's badge (`src/components/primitives/StateBadge.jsx`) is drawn on a saved
 * settlement's page head and on Home's demonstrations, so it takes the look in its own file, by
 * inline rules that read the page's own inks from the root (`src/styles/organicVars.css`, which the
 * first paint already loads): a state word, never a box.
 *
 * Every kind keeps what it carried: its role of status, its spoken name, its label and its suffix.
 */
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import StateBadge from '../../src/components/primitives/StateBadge.jsx';
import { tx } from '../../src/copy/index.js';

const KINDS = ['draft', 'canon', 'preplay', 'event_pending', 'narrated', 'raw'];
const ROOT_INK = /^var\(--oc-(ink-deepest|ink-strong|ink-body|ink-secondary|rubric|entry)\)$/;

function badge(props) {
  const { container } = render(<StateBadge {...props} />);
  return container.querySelector('[role="status"]');
}

describe('the state badge is a state word in the new look', () => {
  for (const kind of KINDS) {
    it(`${kind}: no fill, no edge, no corner; one of the page's inks; its words kept`, () => {
      const el = badge({ kind });
      expect(el, 'the badge keeps its role of status').not.toBeNull();
      expect(el.style.background, 'no filled box').toBe('');
      expect(el.style.backgroundColor, 'no filled box').toBe('');
      expect(el.style.border, 'no edge').toBe('');
      expect(el.style.borderRadius, 'no rounded corner').toBe('');
      expect(el.style.boxShadow, 'no shadow').toBe('');
      expect(el.style.color, 'an ink of the page, read from the root').toMatch(ROOT_INK);
      expect(el.textContent).toBe(tx('state.badges')?.[kind] || kind);
      expect(el.getAttribute('aria-label')).toBe(tx('state.tooltips')?.[kind] || `${tx('state.badges')?.[kind] || kind} state`);
    });
  }

  it('a tooltip and a suffix are kept as they were', () => {
    const el = badge({ kind: 'canon', size: 'sm', tooltip: 'Canonized', suffix: 3 });
    expect(el.getAttribute('aria-label')).toBe('Canonized');
    expect(el.getAttribute('title')).toBe('Canonized');
    expect(el.textContent).toContain('· 3');
  });

  it('an unknown kind still draws nothing', () => {
    expect(badge({ kind: 'nope' })).toBeNull();
  });
});
