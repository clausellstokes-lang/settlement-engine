/** @vitest-environment jsdom */
/**
 * howToInversion.test.jsx — P126 / HT-1 contract.
 *
 * The How-To "Quick Start" tab historically opened on a five-paragraph
 * concept essay, burying the actionable "First settlement in 60 seconds"
 * steps below the fold. HT-1 ("How-To inversion") flips that: the steps
 * lead and the essay is demoted to a "Why it works this way" coda.
 *
 * These tests pinned the order: the action steps before the concept essay.
 *
 * STRICT I 1 (the strict pass, 2026-12-16): THE ESSAY LEFT THE GUIDE (the account of why the thing works is another
 * page's work, the unit's file, item (d)). The pins moved with it: the steps lead the page's first section, and the
 * essay and its coda heading are absent, each anchored on the steps the same render prints.
 */

import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';

import HowToUse from '../../src/components/HowToUse.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

/** Order W2-e — the standalone About page collapses the Keeper's Handbook (which
 *  holds the Quick Start tab) by default; open it so the inversion is observable. */
function expandHandbook(container) {
  const btn = [...container.querySelectorAll('button[aria-expanded]')]
    .find(b => /Keeper/i.test(b.textContent));
  if (btn && btn.getAttribute('aria-expanded') === 'false') fireEvent.click(btn);
}

const STEPS_ANCHOR = 'Forge your first settlement';
const FIRST_STEP = 'and press'; // STRICT I 1, the chair's order of 09:30 UTC: the signed-out first step
// The About-Pricing reconciliation hoisted the living-world thesis ("It generates
// a town in seconds, then it runs the region for years.") into the single
// PageHeader subtitle, so that sentence now renders ABOVE the steps. The concept
// essay is anchored instead on its own opening claim ("Most generators roll on a
// table"), which is unique to the coda body. The inversion contract (steps lead,
// essay demoted under "Why it works this way") is unchanged.
// WORDS-BUILD B (RULED-1 C1, RULED-2 V1 and F5): the essay now opens on the line both
// registers share, "The town is simulated, so each piece explains the others."
const ESSAY_ANCHOR = /The town is simulated, so each piece explains the others/;
const ESSAY_TEXT = 'The town is simulated, so each piece explains the others';
const CODA_HEADER = 'Why it works this way';

describe('HowToUse — HT-1 Quick Start inversion', () => {
  afterEach(() => cleanup());

  it('the steps lead the first section, and the essay with its coda heading has left the Guide', () => {
    const { container } = render(<HowToUse />);
    const first = container.querySelector('#quick-start');
    expect(first.querySelector('h2').textContent).toBe(STEPS_ANCHOR);
    expect(first.querySelector('ol.guide-steps')?.textContent).toContain(FIRST_STEP);
    expectAbsentWithAnchor(container.textContent, ESSAY_TEXT, STEPS_ANCHOR, 'the essay has left the Guide');
    expectAbsentWithAnchor(container.textContent, CODA_HEADER, STEPS_ANCHOR, 'its coda heading too');
    expect(screen.queryByText(ESSAY_ANCHOR)).toBeNull();
  });

  it('the same in the standalone (full-page) layout', () => {
    const { container } = render(<HowToUse standalone />);
    expandHandbook(container); // inert: the page has no fold (handbookVoice.test pins it)
    expectAbsentWithAnchor(container.textContent, CODA_HEADER, STEPS_ANCHOR, 'the coda heading has left the Guide');
    expectAbsentWithAnchor(container.textContent, ESSAY_TEXT, STEPS_ANCHOR, 'the essay has left the Guide');
  });
});
