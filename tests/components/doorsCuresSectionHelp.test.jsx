/** @vitest-environment jsdom */
/**
 * doorsCuresSectionHelp.test.jsx: THE INSTITUTIONS HELP (the doors lane, DOORS 26 unit 2 (b); the
 * chair's ruling E-51 point 5 (b), row 8 of the lane's table).
 *
 * Guaranteed: WHILE THE REALM IS CLOSED, THE INSTITUTIONS ? HELP SAYS "Each house: what it is, who
 * it backs, what it offers. The badge says who put it here: you or a dependency." AND DOES NOT NAME
 * THE LIVING WORLD. The words are made in one place (src/copy/sectionHelp.js, SECTION_HELP), so
 * every face that reads them (the live Institutions tab, and any other face drawn from the same
 * entry) prints the same sentence. With the Realm opened by the one helper: today's sentence.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const H = vi.hoisted(() => ({ open: null }));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});

import { SECTION_HELP } from '../../src/copy/sectionHelp.js';
import InfoPill from '../../src/components/primitives/InfoPill.jsx';

const CLOSED = 'Each house: what it is, who it backs, what it offers. The badge says who put it here: you or a dependency.';
const TODAY = 'Each house: what it is, who it backs, what it offers. The badge says who put it here: you, the living world, or a dependency.';

/** Every word the pill carries, in text and in its spoken names. */
function pillWords(container) {
  const out = [container.textContent];
  for (const el of container.querySelectorAll('*')) {
    for (const a of ['aria-label', 'aria-description', 'title', 'data-tip']) if (el.hasAttribute(a)) out.push(el.getAttribute(a));
  }
  return out.join('\n');
}

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('(b) row 8: the Institutions help', () => {
  test('the one place the words are made, and the Institutions tab reads that place', () => {
    const tab = readFileSync('src/components/new/tabs/InstitutionsTab.jsx', 'utf8');
    expect(tab).toContain('<InfoPill text={SECTION_HELP.institutions} />');
  });

  test('the Realm closed: the help leaves the living world out', () => {
    expect(SECTION_HELP.institutions).toBe(CLOSED);
    const { container } = render(<InfoPill text={SECTION_HELP.institutions} />);
    const words = pillWords(container).toLowerCase();
    expect(words).toContain('you or a dependency');
    expectAbsentWithAnchor(SECTION_HELP.institutions.toLowerCase(), 'living world', 'who it backs', 'the Institutions help');
  });

  test('the Realm opened by the helper: today\'s sentence', () => {
    H.open = ['realm'];
    expect(SECTION_HELP.institutions).toBe(TODAY);
  });
});
