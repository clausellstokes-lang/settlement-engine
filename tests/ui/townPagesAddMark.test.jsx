/** @vitest-environment jsdom */
/**
 * THE PLUS MARK (TOWN PAGES 1; the owner's words: "In the institution tab, somewhere appropriate, they can have a (+) symbol").
 * Drawn only on the maker's own saved page with Edit mode on, where the dossier provides the adding pages' door, on a town
 * that is not canon; anywhere else nothing at all (no mark, no name). Pressed, it opens its kind's adding page.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.getState = () => mocks.store;
  return { useStore };
});

import AddMark from '../../src/components/townPages/AddMark.jsx';
import { TownPagesOpen } from '../../src/components/townPages/townPagesOpen.js';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { everyRow } from '../helpers/everyRow.js';

afterEach(cleanup);
const KIT_ON = { ...INERT_KIT, owner: true, editing: true };
const row = (over = {}) => ({ id: 's1', settlement: { name: 'Eisenhausen' }, ...over });

function draw({ kit = KIT_ON, door = { saveId: 's1', open: vi.fn() }, rows = [row()] } = {}) {
  mocks.store = { savedSettlements: rows };
  const view = render(
    <EditKitContext.Provider value={kit}>
      <TownPagesOpen.Provider value={door}><AddMark kind="institution" label="Add an institution" /></TownPagesOpen.Provider>
    </EditKitContext.Provider>,
  );
  return { ...view, door };
}

describe('the plus mark', () => {
  // RE-AIMED (TOWN SECOND 2, R1 (a) of the twenty-fourth chair's word of 06:05 UTC on 2026-12-20: every plus leaves the pages, by
  // AddMark drawing nothing): was "on the maker's own page in Edit mode it is drawn, named, and opens its kind's page". The
  // opening is now the bookmark's adding action's (tests/ui/townPagesAddingActions.test.jsx), and here the plus draws nothing
  // and opens nothing even where it stood.
  test('on the maker\'s own page in Edit mode it draws nothing and opens nothing', () => {
    const { container, door } = draw();
    expect(container.innerHTML).toBe('');
    expect(door.open).not.toHaveBeenCalled();
  });
  test('draws nothing on %s', () => everyRow([
    ['a reader\'s page (the inert kit)', { kit: INERT_KIT }],
    ['the maker\'s page out of Edit mode', { kit: { ...KIT_ON, editing: false } }],
    ['a page with no adding pages\' door', { door: null }],
    ['a canon town', { rows: [row({ phase: 'canon' })] }],
    ['a row the store does not hold', { rows: [] }],
  ], (_name, opts) => {
    const { container } = draw(opts);
    expect(container.innerHTML).toBe('');
  }, cleanup));
});
