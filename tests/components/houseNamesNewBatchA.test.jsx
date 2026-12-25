/** @vitest-environment jsdom */
/**
 * houseNamesNewBatchA.test.jsx - NAMES BUILD 1, unit 2 (CN-4), batch `src/components/new` (a): THE SERVICE ROW'S NAME AND
 * THE DM'S "WHO REALLY RUNS THIS TOWN" PANEL READ THE DOOR, handed the settlement their page hands them (the chair's N-8
 * point 4 (a) and (b); N-16 point 4 (a)).
 *
 * REDS WHEN: in a town of the five (or a blend) the service row's name, or a house the panel prints (a handler's, an
 * agent's, a front's), prints "Druid Circle" where the door's one row prints "Grove Circle"; or a town of the six, or a
 * record that names no culture, prints anything but "Druid Circle" there. The panel's view is planted by a module mock
 * (its rows are never a real town's): the site under test is the print, not the receipt.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/domain/people/patronage.js', async (importOriginal) => ({
  ...(/** @type {object} */ (await importOriginal())),
  dmPowerViewOf: () => ({
    tierNoun: 'town', ruler: null, rulingThree: [], hall: { label: 'The hall', line: 'A line.' }, boosts: [],
    answers: [{ guild: 'The Guild', boss: null, handlers: [{ id: 'npc.h', name: 'Hal', house: 'Druid Circle', agents: [{ id: 'npc.a', name: 'Ada', house: 'Druid Circle', brings: 'news' }] }] }],
    fronts: [{ id: 'npc.f', name: 'Fen', house: 'Druid Circle', guild: 'The Guild' }],
  }),
}));

window.matchMedia = window.matchMedia || ((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const { Service } = await import('../../src/components/new/tabs/ServicesTab.jsx');
const { PowerTab } = await import('../../src/components/new/tabs/PowerTab.jsx'); // the maker's part of the page Power, the one place that prints it

afterEach(cleanup);

/** @param {string | null} culture */
const townOf = (culture) => ({ name: 'Testford', tier: 'town', npcs: [], factions: [], ...(culture ? { config: { culture } } : {}), institutions: [{ name: 'Druid Circle', category: 'Religious' }] });
// RE-AIMED 2026-12-14 by NAMES ROWS B 1 (COMMON point 16 (a), N-96): the Germanic-inspired "Druid Circle" row is built (N-39 point 3 (e)), so a town of it prints "Grove Circle": the pin moved by exactly its ruled cell.
// RE-AIMED 2026-12-22 (RUN 2, row 392): the house prints in sentence case, "Grove circle" and "Druid circle"; the stored name is unchanged, and the word that may not print is refused in either case.
const CASES = /** @type {const} */ ([['south_asian', 'Grove circle', 'Druid circle'], ['east_asian', 'Grove circle', 'Druid circle'], ['mixed', 'Grove circle', 'Druid circle'], ['germanic', 'Grove circle', 'Druid circle'], [null, 'Druid circle', 'Grove circle']]);
/** @param {string} text @param {string} word */
const count = (text, word) => text.split(word).length - 1;

describe('unit 2, src/components/new (a): a house\'s name through the door', () => {
  test.each(CASES)('the service row\'s name, in a town of culture %s, prints "%s" and never "%s"', (culture, word, not) => {
    const { container } = render(<Service svc={{ name: 'Druid Circle', desc: '' }} sets={{}} settlement={townOf(culture)} />);
    expect(container.textContent).toContain(word);
    // anchored: the line above proves the same text holds the door's word, so the collection is the live print
    expect(container.textContent).not.toMatch(new RegExp(not, 'i'));
  });

  test.each(CASES)('the DM panel\'s three houses, in a town of culture %s, print "%s" and never "%s"', (culture, word, not) => {
    const { container } = render(<PowerTab powerStructure={{ factions: [] }} settlement={townOf(culture)} />);
    expect(container.querySelector('[data-testid="who-runs-this-town"]')).not.toBeNull();
    expect(count(container.textContent || '', word)).toBe(3);
    // anchored: the line above proves the same text holds the door's word three times, so the collection is the live print
    expect(container.textContent).not.toMatch(new RegExp(not, 'i'));
  });
});
