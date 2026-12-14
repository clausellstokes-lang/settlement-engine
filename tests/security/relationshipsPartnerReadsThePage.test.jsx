/** @vitest-environment jsdom */
/**
 * ON A READER'S PAGE EVERY PART OF A DOSSIER'S PAGE DRAWS FROM THE RECORD THE PAGE IS HANDED AND NOTHING ELSE; on the
 * maker's own page, not a shared one, a part reads as today (N-16 point 4 (a)). The Relationships tab's lines that name a
 * partner in another settlement, on both faces of a shared page, in every state of the app's own store this file makes,
 * with the maker's own page as the control.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { useStore } from '../../src/store/index.js';
import { RelationshipsTab } from '../../src/components/new/tabs/RelationshipsTab.jsx';

const PARTNER = Object.freeze({ id: 'npc_7', name: 'Matrona Kamytzes', gender: 'female', role: 'Elder Priest', title: 'the priestess', institution: { title: 'the priest' } });
const ELSEWHERE = Object.freeze({ id: 'sav_dul', name: 'Dulwich', npcs: [PARTNER] });
const PAGE = Object.freeze({
  id: 'sav_athen', name: 'Athenadion', npcs: [{ id: 'npc_1', name: 'Oren Vask', role: 'Reeve' }], relationships: [],
  interSettlementRelationships: [
    { npcId: 'npc_1', npcName: 'Oren Vask', npcRole: 'Reeve', partnerName: PARTNER.name, partnerRole: 'Elder Priest', partnerSettlement: 'Dulwich', relType: 'ally', description: 'They trade letters.' },
    { type: 'conflict', npcId: 'npc_1', npcName: 'Oren Vask', npcRole: 'Reeve', partnerName: PARTNER.name, partnerRole: 'Elder Priest', partnerSettlement: 'Dulwich', relType: 'rival', conflictNature: 'trade', description: 'A quarrel over tolls on the ford.' },
  ],
});

const STORE_EMPTY = { campaigns: [], savedSettlements: [] };
const STATES = {
  'nothing': {},
  'a saved town of the partner settlement\'s name': { savedSettlements: [{ id: 'sav_dul', name: 'Dulwich', settlement: ELSEWHERE }] },
};
const FACES = {
  'a shared page, the switch off': { playerView: true, publicDossier: true },
  'a shared page, the switch on': { publicDossier: true },
};
const shown = (props, store) => {
  act(() => { useStore.setState({ ...STORE_EMPTY, ...store }); });
  const { container, unmount } = render(<RelationshipsTab settlement={PAGE} {...props} />);
  const text = container.textContent || '';
  unmount();
  return text;
};

afterEach(() => { cleanup(); act(() => { useStore.setState(STORE_EMPTY); }); });

describe("the Relationships tab's lines naming a partner elsewhere draw nothing on a reader's page that the record does not carry", () => {
  for (const [face, props] of Object.entries(FACES)) {
    test(`${face}: what prints in every state of the store is what an empty store prints`, () => {
      const empty = shown(props, {});
      expect(empty).toContain(PARTNER.name);
      for (const [state, store] of Object.entries(STATES)) expect(shown(props, store), state).toBe(empty);
    });
  }
  test("the maker's own page (the control): the partner's office reads from the maker's own saved towns, as today", () => {
    const own = shown({ saveId: 'sav_athen' }, STATES["a saved town of the partner settlement's name"]);
    expect(own).toContain('Elder Priestess');
    expect(own).not.toBe(shown({ saveId: 'sav_athen' }, {}));
  });
});
