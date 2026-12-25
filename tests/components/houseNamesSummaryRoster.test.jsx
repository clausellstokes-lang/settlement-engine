/** @vitest-environment jsdom */
/**
 * houseNamesSummaryRoster.test.jsx - NAMES BUILD 1, unit 2 (CN-4), batch `src/components/new` (b): THE SUMMARY TAB'S
 * INSTITUTIONS ROSTER AND ITS QUARTERS' LANDMARKS READ THE DOOR, handed the settlement the tab is handed; THE ROSTER'S
 * A-TO-Z ORDER IS THE ORDER OF THE PRINTED NAME (the chair's N-8 point 4 (a) and (b)).
 *
 * REDS WHEN: in a town of the five (or a blend) the roster or a landmark prints "Druid Circle" where the door's one row
 * prints "Grove Circle", or the roster orders the house by its stored name (before "Ferry shrine", a house of the user's
 * own that passes through unchanged); or a town of the six, or a record that names no culture, prints or orders anything
 * but as before.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

window.matchMedia = window.matchMedia || ((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const { default: SummaryTab } = await import('../../src/components/new/SummaryTab.jsx');

afterEach(cleanup);

/** @param {string | null} culture */
const townOf = (culture) => ({
  name: 'Testford', tier: 'village', population: 300, ...(culture ? { config: { culture } } : { config: {} }),
  institutions: [{ name: 'Druid Circle', category: 'Religious' }, { name: 'Ferry shrine', category: 'Religious' }],
  spatialLayout: { layout: 'A cluster of houses.', quarters: [{ name: 'The Grove', location: 'west', landmarks: ['Druid Circle'] }] },
});
// RE-AIMED 2026-12-22 (RUN 2, row 392): the house prints in sentence case, "Grove circle" and "Druid circle"; the stored name is unchanged, and the word that may not print is refused in either case.
const CASES = /** @type {const} */ ([
  ['south_asian', ['Ferry shrine', 'Grove circle'], 'Druid circle'], ['mesoamerican', ['Ferry shrine', 'Grove circle'], 'Druid circle'],
  ['mixed', ['Ferry shrine', 'Grove circle'], 'Druid circle'], ['norse', ['Ferry shrine', 'Grove circle'], 'Druid circle'], [null, ['Druid circle', 'Ferry shrine'], 'Grove circle'],
]);

describe('unit 2, src/components/new (b): the Summary roster and landmarks through the door', () => {
  test.each(CASES)('in a town of culture %s the roster prints and orders %j, and a landmark prints the house\'s name; never "%s"', (culture, order, not) => {
    const { container } = render(<SummaryTab settlement={townOf(culture)} />);
    fireEvent.click(screen.getByRole('button', { name: /Institutions/ }));
    fireEvent.click(screen.getByRole('button', { name: /Setting and Context/ }));
    const pills = [...container.querySelectorAll('span[id^="dossier-institution-"]')].map((n) => n.textContent);
    expect(pills).toEqual(order);
    const word = order.find((w) => /circle/.test(w));
    expect(container.textContent).toContain(`The Grove`);
    expect((container.textContent || '').split(/** @type {string} */ (word)).length - 1).toBe(2);
    // anchored: the lines above prove the same text holds the roster's words, so the collection is the live print
    expect(container.textContent).not.toMatch(new RegExp(not, 'i'));
  });
});
