/** @vitest-environment jsdom */
/**
 * "CHANGED" NAMES PAGES (TOWN PAGES 3; the twenty-third chair's word of 09:22 UTC on 2026-12-19): under "What changes", a
 * changed person, institution or power is named by the label of the page that shows it ("NPCs", "Institutions", "Power"),
 * never by its own name; what is added or removed keeps its own name.
 */
import { describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector({});
  useStore.getState = () => ({});
  useStore.setState = () => {};
  return { useStore };
});

import { summary } from '../../src/components/townPages/TownAddingPage.jsx';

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
    // A to Z (LISTS 1, row 8); (T6, STEP 5, TOWN SECOND 3) a crisis's name in sentence case; a power says that it is one (copy/townPages.js, powerLine)
    expect(shown.added).toEqual(['Power: War Council', 'Under siege']);
    expect(shown.changed).toEqual(['Economics', 'Institutions', 'NPCs', 'Power']); // A to Z as printed (LISTS 1, row 8)
    for (const name of ['Umesh Nayak', 'Sona Kaur', 'Mercenary hall', 'Council of Notables']) expect(shown.changed).not.toContain(name); // anchored: the same list is read whole on the line above
  });
});
