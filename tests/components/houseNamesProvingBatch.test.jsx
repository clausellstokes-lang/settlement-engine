/** @vitest-environment jsdom */
/**
 * houseNamesProvingBatch.test.jsx - NAMES ROWS BUILD 7, unit 3 (START-NAMES-ROWS-BUILD-7 point 3; N-119 point 6 (a)): THE
 * MEETING'S RED, CURED ON THE ROWS' LANE. A HOUSE'S NAME PRINTS THROUGH THE ONE DOOR ON THE NEW LOOK'S PAGES: the proving
 * Power register's owner's panel (a handler's house, an agent's house, a front's house), the proving People roll's card
 * (the person's house), the proving Institutions roll's Services line (a service's link) and the proving Services bill's
 * row (its name), each handed the record its page hands it, as its live twin is.
 *
 * REDS WHEN: in a town of a culture whose row is built (or a blend) one of those sites prints "Druid Circle" where the door's
 * one row prints "Grove Circle"; or a town of the Celtic-inspired, or a record that names no culture, prints anything but
 * "Druid Circle" there. The owner's panel's view is planted by a module mock (its rows are never a real town's): the site
 * under test is the print, not the receipt.
 */
import React from 'react';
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

const { PowerTab: PowerRegister } = await import('../../src/components/new/tabs/PowerTab.jsx'); // the register is the Power tab since TABS SWITCH F 1
const { NPCsTab: PeopleRoll } = await import('../../src/components/new/tabs/NPCsTab.jsx');
const { InstitutionsTab: InstitutionsRoll } = await import('../../src/components/new/tabs/InstitutionsTab.jsx');
const { rowOf } = await import('../../src/components/new/tabs/servicesView.js');

afterEach(cleanup);

/** @param {string | null} culture */
const townOf = (culture) => ({
  name: 'Testford', tier: 'town', ...(culture ? { config: { culture } } : {}),
  institutions: [{ name: 'Druid Circle', category: 'Religious' }],
  availableServices: { Religious: [{ name: 'Druid Circle', desc: '', institution: 'Druid Circle' }] },
  npcs: [], factions: [],
});
/** RE-AIMED (row 535): the house's name keeps one capital. [culture, the word printed, the word never printed] */
const CASES = /** @type {const} */ ([
  ['latin', 'Grove circle', 'Druid circle'], ['south_asian', 'Grove circle', 'Druid circle'], ['mixed', 'Grove circle', 'Druid circle'],
  ['celtic', 'Druid circle', 'Grove circle'], [null, 'Druid circle', 'Grove circle'],
]);
/** @param {string} text @param {string} word */
const count = (text, word) => text.split(word).length - 1;
const NO_SETS = Object.freeze({ impaired: new Set(), degraded: new Set(), vulnerable: new Set(), depReasons: {} });

describe('unit 3: a house\'s name through the door on the new look\'s pages', () => {
  test.each(CASES)('the owner\'s panel of the Power register, in a town of culture %s, prints "%s" three times and never "%s"', (culture, word, not) => {
    const town = townOf(culture);
    const { container } = render(<PowerRegister powerStructure={{ factions: [] }} settlement={town} />);
    const text = String(container.textContent);
    expect(text).toContain('handled by');
    expect(count(text, word)).toBe(3);
    expect(count(text, not)).toBe(0);
  });

  test.each(CASES)('a person\'s house on the People roll, in a town of culture %s, prints "%s" and never "%s"', (culture, word, not) => {
    const npc = { id: 'npc.p', name: 'Pia', role: 'priest', institution: { kind: 'house', name: 'Druid Circle', title: '' } };
    const town = { ...townOf(culture), npcs: [npc] };
    const { container } = render(<PeopleRoll npcs={[npc]} settlement={town} />);
    const text = String(container.textContent);
    expect(text).toContain('Pia');
    expect(count(text, word)).toBeGreaterThan(0);
    expect(count(text, not)).toBe(0);
  });

  test.each(CASES)('a service on the Institutions roll, in a town of culture %s, prints "%s" and never "%s"', (culture, word, not) => {
    const { container } = render(<InstitutionsRoll settlement={townOf(culture)} />);
    const services = container.querySelector('[data-testid="institution-services"]');
    expect(services).not.toBeNull();
    const text = String(services?.textContent);
    expect(text).toContain(word);
    expect(count(text, not)).toBe(0);
  });

  test.each(CASES)('the Services bill\'s row, in a town of culture %s, prints "%s"', (culture, word, not) => {
    const row = rowOf({ name: 'Druid Circle', desc: '' }, NO_SETS, false, townOf(culture));
    expect(row.displayName).toBe(word);
    expect(row.displayName).not.toBe(not);
  });
});
