/** @vitest-environment jsdom */
/**
 * "CHANGED" NAMES PAGES (TOWN PAGES 3; the twenty-third chair's word of 09:22 UTC on 2026-12-19): under "What changes", a
 * changed person, institution or power is named by the label of the page that shows it ("NPCs", "Institutions", "Power"),
 * never by its own name; what is added or removed keeps its own name.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector({});
  useStore.getState = () => ({});
  useStore.setState = () => {};
  return { useStore };
});

import { cleanup, render } from '@testing-library/react';
import { summary } from '../../src/components/townPages/TownAddingPage.jsx';
import { withNames } from '../../src/components/townPages/changeSummary.js';
import WhatChanges from '../../src/components/townPages/WhatChanges.jsx';
import { kindLines } from '../../src/copy/townPages.js';

afterEach(cleanup);

const town = { name: 'Eisenhausen', npcs: [{ id: 'p1', name: 'Umesh Nayak' }, { id: 'p2', name: 'Sona Kaur' }] };

describe('"Changed" names the page, not the thing', () => {
  test('changed people, institutions and powers fold into their pages\' labels; an added thing keeps its name', () => {
    const delta = [
      { op: 'add', thing: { kind: 'crisis', type: 'under_siege' }, cause: 'x' },
      { op: 'add', thing: { kind: 'power', name: 'War Council' }, cause: 'x' },
      { op: 'change', thing: { kind: 'person', id: 'p1' }, field: 'memberships', cause: 'x' },
      { op: 'change', thing: { kind: 'person', id: 'p2' }, field: 'memberships', cause: 'x' },
      { op: 'change', thing: { kind: 'institution', name: 'Mercenary hall' }, field: 'desc', cause: 'x' },
      { op: 'change', thing: { kind: 'power', name: 'Council of Notables' }, field: 'members', cause: 'x' },
      { op: 'change', thing: { kind: 'part', name: 'economicState' }, field: 'x', cause: 'x' },
    ];
    const shown = summary({ delta, left: [] }, town, town);
    // A to Z (LISTS 1, row 8); (T6, STEP 5, TOWN SECOND 3) a crisis's name in sentence case. RE-AIMED (the chair, 07:20 UTC on 2026-12-24): a power says
    // that it is one, after the names (copy/townPages.js, kindSaid)
    expect(shown.added).toEqual(['Under siege', 'Power: War Council']);
    expect(shown.changed).toEqual(['Economics', 'Institutions', 'NPCs', 'Power']); // A to Z as printed (LISTS 1, row 8)
    for (const name of ['Umesh Nayak', 'Sona Kaur', 'Mercenary hall', 'Council of Notables']) expect(shown.changed).not.toContain(name); // anchored: the same list is read whole on the line above
  });
});

describe('a power that another size calls by another name', () => {
  test('is one power: neither added nor removed, and the page that shows it counts as changed', () => {
    const at = (tier, faction) => ({ ...town, tier, powerStructure: { factions: [{ faction, power: 12 }, { faction: 'Military', power: 9 }] } });
    const delta = [
      { op: 'remove', thing: { kind: 'power', name: 'Manor' }, cause: 'x' }, { op: 'add', thing: { kind: 'power', name: 'Gentry' }, cause: 'x' },
      { op: 'remove', thing: { kind: 'power', name: 'Arcane' }, cause: 'x' },
    ];
    const told = summary({ delta, left: [] }, at('village', 'Manor'), at('town', 'Gentry'));
    expect([told.added, told.removed, told.changed]).toEqual([[], ['Power: Arcane'], ['Power']]);
    // the same two names at one size are two powers
    const swapped = summary({ delta, left: [] }, at('town', 'Manor'), at('town', 'Merchants'));
    expect(swapped.removed).toEqual(['Powers: Arcane', 'Manor']);
  });
});

describe('a person who comes or goes with an institution', () => {
  test('is named with the office as every page prints it', () => {
    const keeper = (id, name, title, face, gender) => ({ id, name, role: face, title, gender, institution: { kind: 'house', key: 'House', title: face } });
    const before = { name: 'Eisenhausen', npcs: [keeper('a', 'Gruzwib Dorn', 'the keeper of the sick', 'the hospitaller', 'male'), keeper('b', 'Hilda Dorn', 'the priestess', 'the priest', 'female'), keeper('c', 'Ulf Dorn', 'the miller', 'the miller', 'male')] };
    const delta = ['a', 'b', 'c'].map((id) => ({ op: 'remove', thing: { kind: 'person', id }, cause: 'x' }));
    expect(summary({ delta, left: [] }, before, { ...before, npcs: [] }, { withRole: true }).removed).toEqual(['Gruzwib Dorn, Keeper of the sick', 'Hilda Dorn, Priestess', 'Ulf Dorn, Miller']);
  });
});

/** THE CHAIR, 07:20 UTC on 2026-12-24: "one line for each kind of thing, the kind said once", in the order names, powers, exports, imports, A to Z inside a line. */
describe('what comes and what goes is one line a kind, the kind said once', () => {
  const thing = (op, kind, key, value) => ({ op, thing: { kind, [key]: value }, cause: 'x' });
  const delta = [
    thing('add', 'import', 'label', 'Timber'), thing('add', 'export', 'label', 'Milled timber'), thing('add', 'power', 'name', 'The Merchant Bloc'),
    thing('add', 'export', 'label', 'Cargo barges'), thing('add', 'crisis', 'type', 'under_siege'), thing('add', 'export', 'label', 'Fish oil'),
    thing('add', 'power', 'name', 'Nobility'), thing('add', 'import', 'label', 'Salted fish'), thing('add', 'crisis', 'type', 'famine'),
    thing('remove', 'export', 'label', 'Fish oil'), thing('remove', 'power', 'name', 'Gentry'), thing('remove', 'import', 'label', 'Timber'), thing('remove', 'export', 'label', 'Barley'),
  ];
  const told = { ...summary({ delta, left: [] }, town, town), rulers: [], prices: [] };
  test('the lines, many of a kind and one of a kind', () => {
    // a good that comes and goes under one label stands the same (row 378)
    // A to Z as every list of the site: a leading "The" does not count (design/organic/lookOrder.js)
    expect(kindLines(told.added)).toEqual(['Famine, Under siege', 'Powers: The Merchant Bloc, Nobility', 'Exports: Cargo barges, Milled timber', 'Import: Salted fish']);
    expect(kindLines(told.removed)).toEqual(['Power: Gentry', 'Export: Barley']);
    expect(kindLines([])).toEqual([]);
  });
  test('a name that holds a comma parts the names of its own line by a semicolon', () => {
    expect(kindLines(['Famine', 'Under siege', 'Exports: Pots, pans and kettles', 'Fish oil'])).toEqual(['Famine, Under siege', 'Exports: Pots, pans and kettles; Fish oil']);
  });
  test('more names stand among the names, before the kinds', () => {
    expect(kindLines(withNames(told.added, ['Marshlands']))[0]).toBe('Famine, Marshlands, Under siege');
    expect(kindLines(withNames(told.removed, ['Marshlands']))).toEqual(['Marshlands', 'Power: Gentry', 'Export: Barley']);
  });
  test('the column draws a line for each', () => {
    const { container } = render(<WhatChanges told={told} />);
    const lines = (which) => [...container.querySelectorAll(`[data-town-also="${which}"] .tp-changes__run`)].map((p) => p.textContent);
    expect(lines('added')).toEqual(kindLines(told.added));
    expect(lines('removed')).toEqual(kindLines(told.removed));
  });
});
