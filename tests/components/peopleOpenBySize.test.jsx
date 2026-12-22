/** @vitest-environment jsdom */
/**
 * peopleOpenBySize.test.jsx: A PERSON'S CARD BY THE PAGE'S SIZE (NO FOLDS F5; the owner's words of about 20:55 UTC on 2026-12-21,
 * "Remember there are no collapsible in the dossier.", and the chair's ruling on their words of about 21:42 UTC): on a desk and a
 * tablet every card stands open and nothing on it is pressed; on a phone (the site's one rule, hooks/useIsMobile.js) each person
 * keeps the one-line entry that opens on a press, and a card reached by a link or by its name typed whole in the dossier's
 * search stands open. The same words on both.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';

const mocks = vi.hoisted(() => ({ mobile: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => mocks.mobile, getIsMobile: () => mocks.mobile }));

import { useStore } from '../../src/store/index.js';
import { NPCsTab } from '../../src/components/new/tabs/NPCsTab.jsx';
import DossierSearchResults from '../../src/components/dossier/DossierSearchResults.jsx';
import { entityIdFor } from '../../src/domain/dossier/entityLinks.js';

const LINE = { Mara: 'Mara keeps the harbour books.', Odo: 'Odo keeps the tally sticks.' };
const town = () => ({
  id: 'town-1', name: 'Testford', tier: 'town',
  npcs: [
    { id: 'npc_0', name: 'Mara Voss', role: 'reeve', memberships: [{ power: 'Council', rank: 1 }], structuralPosition: LINE.Mara },
    { id: 'npc_1', name: 'Odo Penn', role: 'clerk', memberships: [{ power: 'Council', rank: 2 }], structuralPosition: LINE.Odo },
  ],
  relationships: [],
  powerStructure: { factions: [{ faction: 'Council', category: 'civic' }], conflicts: [] },
});
const personIn = (root, name) => [...root.querySelectorAll('.lk-people-person')].find((el) => el.querySelector('.lk-entry__name')?.textContent === name);
const mountPeople = () => { const t = town(); return { t, ...render(<NPCsTab npcs={t.npcs} settlement={t} />) }; };
const mountSearch = (query) => {
  const t = town();
  return render(<DossierSearchResults settlement={t} query={query} tabs={[{ id: 'npcs', label: 'NPCs' }]} onOpenTab={() => {}} />);
};

beforeEach(() => {
  mocks.mobile = false;
  Element.prototype.scrollIntoView = vi.fn();
  useStore.setState({ settlement: null, savedSettlements: [], editMode: false, focusedEntity: null });
});
afterEach(cleanup);

describe('a desk and a tablet: every card stands open, no press', () => {
  test('the People tab: the open form, its words shown, no fold and no control that opens one', () => {
    const { container } = mountPeople();
    for (const [name, line] of [['Mara Voss', LINE.Mara], ['Odo Penn', LINE.Odo]]) {
      const card = personIn(container, name);
      expect(card.querySelector(':scope > .lk-fold--open').textContent).toContain(line);
      expect(card.querySelector('details, summary, [aria-expanded]')).toBeNull();
    }
  });

  test('the dossier search: a person found by a part of the name stands open too', () => {
    const { container } = mountSearch('Odo');
    expect(personIn(container, 'Odo Penn').querySelector(':scope > .lk-fold--open').textContent).toContain(LINE.Odo);
  });
});

describe('a phone: the one-line entry that opens on a press', () => {
  beforeEach(() => { mocks.mobile = true; });

  test('every card is shut at first paint, and a press opens the one pressed', () => {
    const { container } = mountPeople();
    const folds = [...container.querySelectorAll('.lk-people-person > details.lk-fold')];
    expect(folds).toHaveLength(2);
    expect(folds.map((d) => d.open)).toEqual([false, false]);
    const mara = personIn(container, 'Mara Voss');
    fireEvent.click(mara.querySelector('summary'));
    expect(mara.querySelector('details').open).toBe(true);
    expect(personIn(container, 'Odo Penn').querySelector('details').open).toBe(false);
  });

  test('a link to a person opens that card and no other', async () => {
    const { container, t } = mountPeople();
    await act(async () => { useStore.getState().focusEntity(entityIdFor('npc', t.npcs[1])); });
    expect(personIn(container, 'Odo Penn').querySelector('details').open).toBe(true);
    expect(personIn(container, 'Mara Voss').querySelector('details').open).toBe(false);
  });

  test('the dossier search: a name typed whole lands open; a part of it lands shut', () => {
    const whole = mountSearch('Odo Penn').container;
    expect(personIn(whole, 'Odo Penn').querySelector('details').open).toBe(true);
    cleanup();
    expect(personIn(mountSearch('Odo').container, 'Odo Penn').querySelector('details').open).toBe(false);
  });

  test('the card prints the same words as on a desk', () => {
    const words = () => { const { container } = mountPeople(); const w = container.textContent; cleanup(); return w; };
    const phone = words();
    mocks.mobile = false;
    expect(words()).toBe(phone);
  });
});
