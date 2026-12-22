/** @vitest-environment jsdom */
/**
 * doorsCuresSectionHelp.test.jsx: THE INSTITUTIONS HELP (the doors lane, DOORS 26 unit 2 (b); the
 * chair's ruling E-51 point 5 (b), row 8 of the lane's table).
 *
 * Guaranteed: WHILE THE REALM IS CLOSED, THE INSTITUTIONS ? HELP SAYS "Each institution: what it is, who
 * it backs, what it offers." AND DOES NOT NAME THE LIVING WORLD. The words are made in one place
 * (src/copy/sectionHelp.js, SECTION_HELP), so every face that reads them (the live Institutions tab,
 * and any other face drawn from the same entry) prints the same sentence. With the Realm opened by
 * the one helper: the same one line (the owner's word of 2026-12-13, N-90 point 3 (a): the
 * sentence about the badge left, in both forms).
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';

const H = vi.hoisted(() => ({ open: null }));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});

import { SECTION_HELP } from '../../src/copy/sectionHelp.js';
import InfoPill from '../../src/components/primitives/InfoPill.jsx';

const LINE = 'Each institution: what it is, who it backs, what it offers.';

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
  // RE-AIMED (WORDS 2, group B, the owner's sheet of 2026-12-21): the Institutions "?" is cut, its words with it; a "?" with no
  // words left is not drawn. The guarantee re-aimed: no face draws the Institutions help, the Realm closed or opened.
  test('the one place the words were made holds none, and the Institutions tab draws no "?"', () => {
    const tab = readFileSync('src/components/new/tabs/InstitutionsTab.jsx', 'utf8');
    // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): the tab mounts no "?" and reads the words no longer; the one place the words were made holds none (WORDS 2, group B).
    expect(tab).toContain('lk-houses-head');
    expect(tab).not.toContain('InfoPill'); // anchored: the tab's own head is read from this same source one line above
    expect(tab).not.toContain('SECTION_HELP'); // anchored: the tab's own head is read from this same source two lines above
    expect(tab).not.toContain('sectionHelp'); // anchored: the tab's own head is read from this same source three lines above
  });

  test('the Realm closed: no help, and a pill handed none draws nothing', () => {
    expect(SECTION_HELP.institutions).toBeUndefined();
    const { container } = render(<InfoPill text={SECTION_HELP.institutions} />);
    expect(pillWords(container).trim()).toBe('');
    expect(Object.keys(SECTION_HELP)).toEqual(['systemsHealth']);
    expect(Object.values(SECTION_HELP).join(' ')).not.toContain(LINE); // anchored: the same record's keys are found to be the one entry on the line above
  });

  test('the Realm opened by the helper: still none', () => {
    H.open = ['realm'];
    expect(SECTION_HELP.institutions).toBeUndefined();
  });
});
